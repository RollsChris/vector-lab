import { test, expect, type Page } from "@playwright/test";
import fs from "node:fs";

function trackErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on("console", (m) => m.type() === "error" && errors.push(`console: ${m.text()}`));
  page.on("pageerror", (e) => errors.push(`pageerror: ${e.message}`));
  page.on("response", (r) => r.status() >= 400 && errors.push(`${r.status()} ${r.url()}`));
  return errors;
}

test("home shows both subjects, and progress saved before it existed", async ({ page }) => {
  const errors = trackErrors(page);
  await page.addInitScript(() => {
    localStorage.setItem("vector-lab:progress:v1", JSON.stringify({ completed: ["pythagoras"], last: "quadratics" }));
    localStorage.setItem("ink.path.v1", JSON.stringify({ beats: { gilbert: 8 }, done: ["gilbert"] }));
    localStorage.setItem("ink.discovery.v1", JSON.stringify({ scale: { done: true }, lever: { done: true } }));
  });
  await page.goto("/");
  const maths = page.locator(".subject", { hasText: "Maths" });
  await expect(maths).toContainText("1 of 78 lessons");
  await expect(maths.getByRole("link", { name: /^Continue/ })).toHaveAttribute("href", "/maths/index.html#quadratics");
  const electronics = page.locator(".subject", { hasText: "Electronics" });
  await expect(electronics).toContainText("1 of 26 stops");
  await expect(electronics.getByRole("link", { name: /^Continue/ })).toHaveAttribute("href", "/electronics/experiment.html#rods");
  await expect(page.locator(".bridge")).toHaveCount(7);
  expect(errors).toEqual([]);
});

test("one search covers both subjects and opens the page", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".bridge").first()).toBeVisible();
  await page.getByLabel("Search everything").fill("wave");
  await expect(page.locator(".hit", { hasText: "Maths" }).first()).toBeVisible();
  await expect(page.locator(".hit", { hasText: "Electronics" }).first()).toBeVisible();
  await page.getByLabel("Search everything").fill("zzzz");
  await expect(page.locator("#matches")).toContainText("Nothing found");
  await page.getByLabel("Search everything").fill("pythagoras");
  await page.locator(".hit").first().click();
  await expect(page).toHaveURL(/\/maths\/index\.html#pythagoras$/);
  await expect(page.locator("#info h2")).toContainText(/Pythagoras/i);
});

test("old maths links still open their lesson", async ({ page }) => {
  await page.goto("/#pythagoras");
  await expect(page).toHaveURL(/\/maths\/index\.html#pythagoras$/);
  await expect(page.locator("#info h2")).toContainText(/Pythagoras/i);
});

test("an old maths link works when home is already open", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => { location.hash = "pythagoras"; });
  await expect(page).toHaveURL(/\/maths\/index\.html#pythagoras$/);
});

test("search results show without scrolling on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.locator(".bridge").first()).toBeVisible();
  await page.getByLabel("Search everything").fill("resonance");
  await expect(page.locator(".hit").first()).toBeInViewport();
});

test("the bar moves between subjects and marks where you are", async ({ page }) => {
  await page.goto("/");
  await page.locator(".site-bar").getByRole("link", { name: "Maths" }).click();
  await expect(page.locator("#sidebar .site-bar [aria-current]")).toHaveText("Maths");
  await page.locator(".site-bar").getByRole("link", { name: "Electronics" }).click();
  await expect(page.locator(".site-bar [aria-current]")).toHaveText("Electronics");
  await page.locator(".site-bar").getByRole("link", { name: "Home" }).click();
  await expect(page.locator("h1")).toHaveText("Learning Lab");
});

test("electronics search still works from its own front page", async ({ page }) => {
  await page.goto("/electronics/index.html");
  await page.locator("#find").fill("inductor");
  await expect(page.locator("#results a").first()).toBeVisible();
  await page.locator("#find").fill("battery life");
  await expect(page.locator("#results a").first()).toHaveAttribute("href", "#look-battery");
});

const pages = fs.readdirSync("public/electronics").filter((name) => name.endsWith(".html"));
for (const name of pages) {
  test(`electronics/${name} runs cleanly and fits a phone`, async ({ page }) => {
    const errors = trackErrors(page);
    // Discovery lessons open from the timeline, so on its own that address moves on.
    await page.goto(`/electronics/${name}${name === "discovery.html" ? "#static" : ""}`);
    await expect(page.locator(".site-bar")).toBeVisible();
    await expect(page.locator("h1").first()).not.toBeEmpty();
    await page.setViewportSize({ width: 390, height: 844 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });
}

const guides = (JSON.parse(fs.readFileSync("public/electronics/catalogue.json", "utf8")) as { name: string; href: string }[])
  .filter((entry) => entry.href.startsWith("bench-builds.html#"));
test("every bench build opens at its own address, fits a phone and keeps your place", async ({ page }) => {
  const errors = trackErrors(page);
  await page.setViewportSize({ width: 390, height: 844 });
  expect(guides.length).toBe(9);
  for (const guide of guides) {
    await page.goto(`/electronics/${guide.href}`);
    await expect(page.locator("h1")).toHaveText(guide.name);
    await expect(page.getByRole("tab", { name: "Goal" })).toHaveAttribute("aria-selected", "true");
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), guide.name).toBeLessThanOrEqual(0);
  }
  const build = async () => page.getByRole("tab", { name: "Build" }).click();
  await build();
  await page.getByRole("button", { name: "Got them" }).click();
  await page.getByRole("button", { name: "Next" }).click();
  await page.reload();
  await build();
  await expect(page.locator("#panel")).toContainText("Step 2 of");
  // A link can open one tab, and an address nobody knows goes to the list.
  await page.goto("/electronics/bench-builds.html#parking/Code");
  await expect(page.getByRole("tab", { name: "Code" })).toHaveAttribute("aria-selected", "true");
  await page.goto("/electronics/bench-builds.html#nothing");
  await expect(page).toHaveURL(/projects\.html$/);
  expect(errors).toEqual([]);
});

/** Opens one step of a project's Build tab. */
async function buildStep(page: Page, id: string, step: number) {
  await page.goto(`/electronics/bench-builds.html#${id}/Build`);
  await page.getByRole("button", { name: "Got them" }).click();
  await page.getByRole("button", { name: `Step ${step}`, exact: true }).click();
}
const seen = (page: Page) => expect.poll(() => page.locator("#picture image").evaluate((picture) => { const img = new Image(); img.src = picture.getAttribute("href")!; return img.decode().then(() => img.naturalWidth); })).toBeGreaterThan(0);

test("the weather station shows how the shield fits the Uno", async ({ page }) => {
  await buildStep(page, "weather", 2);
  await expect(page.locator("#panel")).toContainText("furthest from the USB");
  await seen(page);
});

test("every bench build says where the scope goes, and to clip only to 0 V", async ({ page }) => {
  for (const guide of guides) {
    await page.goto(`/electronics/${guide.href}/Probe`);
    await expect(page.locator("#panel"), guide.name).toContainText("Where to attach");
    await expect(page.locator("#picture"), guide.name).toContainText("Ground clip");
    await page.getByRole("button", { name: /What you’ll see/ }).click();
    await expect(page.locator("#picture"), guide.name).toContainText("Channel 1");
  }
});

for (const [build, sensor, name, tab, link] of [["weather", "dht11", "DHT11", "Goal/3", "DHT11 sensor"], ["parking", "hcsr04", "HC-SR04", "Goal/2", "HC-SR04 sensor"], ["radar", "hcsr04", "HC-SR04", "Plan/1", "HC-SR04 sensor"]] as const) test(`the ${build} bench build links to its sensor breakdown`, async ({ page }) => {
  const errors = trackErrors(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`/electronics/bench-builds.html#${build}/${tab}`);
  await page.locator("#panel").getByRole("link", { name: link }).click();
  await expect(page).toHaveURL(new RegExp(`sensors\\.html#${sensor}$`));
  await expect(page.locator("h1")).toContainText(name);
  await expect(page.getByRole("tab", { name: "Basics" })).toHaveAttribute("aria-selected", "true");
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  // The circuit you're building is still at the same step when you come back.
  await page.getByRole("tab", { name: "Example" }).click();
  await page.getByRole("button", { name: "Got them" }).click();
  await page.getByRole("button", { name: "Next" }).click();
  await expect(page.locator("#panel")).toContainText("Step 2 of");
  await page.reload();
  await page.getByRole("tab", { name: "Example" }).click();
  await expect(page.locator("#panel")).toContainText("Step 2 of");
  expect(errors).toEqual([]);
});

test("a build opens straight from the electronics home page and goes back to the projects", async ({ page }) => {
  await page.goto("/electronics/index.html");
  await page.locator("#projects").getByRole("link", { name: /^Sweeping radar/ }).click();
  await expect(page.locator("h1")).toHaveText("Sweeping radar");
  await page.getByRole("link", { name: "All projects" }).click();
  await expect(page).toHaveURL(/projects\.html$/);
});

test("the radar explains its capacitor and links to a page about it", async ({ page }) => {
  const errors = trackErrors(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/electronics/bench-builds.html#radar/Test/4");
  await expect(page.locator("#panel")).toContainText("looked no different by eye");
  await buildStep(page, "radar", 3);
  await expect(page.locator("#panel")).toContainText("Check the stripe is on 0 V");
  await page.getByRole("button", { name: "Step 2", exact: true }).click();
  await page.locator("#panel").getByRole("link", { name: /only works one way round/ }).click();
  await expect(page.locator("h1")).toHaveText("Electrolytic capacitor");
  await page.getByRole("tab", { name: "How" }).click();
  await page.getByRole("button", { name: /The skin is the gap/ }).click();
  await expect(page.locator("#panel")).toContainText("Aluminium oxide");
  // 10,000 × 0.0001 = 1 s, and five of those is 5 s. With 100,000 it's ten times longer.
  await page.getByRole("tab", { name: "Charge" }).click();
  await expect(page.locator("#says")).toContainText("63% full at 1 s");
  await page.getByRole("button", { name: /How long to charge/ }).click();
  await expect(page.locator("#says")).toContainText("charged in 5 s");
  await page.getByLabel(/Resistor/).fill("3");
  await expect(page.locator("#says")).toContainText("charged in 50 s");
  await page.getByRole("button", { name: /How long to discharge/ }).click();
  await expect(page.locator("#says")).toContainText("empty in 50 s");
  await expect(page.locator("#panel")).not.toContainText("555");
  // The servo's gulp is the first sum on the Size tab.
  await page.getByRole("tab", { name: "Size" }).click();
  await expect(page.locator("#says")).toContainText("0.5 A × 0.001 s ÷ 0.5 V");
  await page.getByRole("tab", { name: "Limits" }).click();
  await expect(page.getByRole("link", { name: /Adafruit 1589/ })).toHaveAttribute("href", "https://www.adafruit.com/product/1589");
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  expect(errors).toEqual([]);
});

test("the radar has a needle test before its main code", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/electronics/bench-builds.html#radar/Code");
  const copied = async (name: string) => { await page.getByRole("button", { name }).click(); return page.evaluate(() => navigator.clipboard.readText()); };
  expect(await copied("Copy the needle sketch")).toContain("glide there");
  await page.getByRole("button", { name: /Stop by itself/ }).click();
  await expect(page.locator("#picture")).toContainText("lastHeard");
  expect(await copied("Copy the radar sketch")).toContain("closing the screen is safe");
});

test("the radar shows how to fix the sensor to the servo", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await buildStep(page, "radar", 11);
  await expect(page.locator("#panel")).toContainText("Print the fit tests first");
  await seen(page);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});

test("the radar bracket goes together in 3D and warns about long screws", async ({ page }) => {
  const errors = trackErrors(page);
  await buildStep(page, "radar", 11);
  await page.locator("#panel").getByRole("link", { name: /each step in 3D/ }).click();
  await expect(page.locator("#view[data-ready]")).toBeVisible();
  await expect(page.locator("#title")).toHaveText("Drop the servo into the stand");
  for (let i = 0; i < 3; i++) await page.locator("#next").click();
  await expect(page.locator("#title")).toHaveText("Screw the bracket to the arm");
  await expect(page.locator("#says")).toContainText("misses the servo by 2.5 mm");
  await page.locator("#length").fill("12");
  await expect(page.locator("#says")).toContainText("Too long");
  await page.locator("#steps button").last().click();
  const before = await page.locator("#angleNow").textContent();
  await expect(page.locator("#angleNow")).not.toHaveText(before!);
  await page.locator("#angle").fill("20");
  await expect(page.locator("#play")).toHaveText("Play");
  await page.reload();
  await expect(page.locator("#title")).toHaveText("Watch it sweep");
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  for (const link of await page.locator("a[download]").all()) expect((await page.request.head((await link.getAttribute("href"))!)).ok()).toBe(true);
  await expect(page.locator("a[download]")).toHaveCount(4);
  expect(errors).toEqual([]);
});

test("the capacitor example shows where the scope goes and what it draws", async ({ page }) => {
  await page.goto("/electronics/sensors.html#capacitor/Example");
  await page.getByRole("button", { name: "Scope", exact: true }).click();
  await expect(page.locator("#picture").getByText("Probe tip")).toBeVisible();
  await expect(page.locator("#picture").getByText("0 V only")).toBeVisible();
  await page.getByRole("button", { name: /Measure the fade/ }).click();
  await expect(page.locator("#picture").getByText("4.4 V", { exact: true })).toBeVisible();
  await expect(page.locator("#picture").getByText("2.8 V", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Breadboard", exact: true }).click();
  await expect(page.locator("#panel")).toContainText("Get these out first");
  await page.getByRole("tab", { name: "Charge" }).click();
  await expect(page.getByRole("button", { name: "Scope", exact: true })).toBeHidden();
});

test("the capacitor example swaps circuit and size, and keeps the choice", async ({ page }) => {
  await page.goto("/electronics/sensors.html#capacitor/Example");
  await page.getByRole("button", { name: "Ceramic" }).click();
  await page.getByLabel("Capacitor size").selectOption({ label: "440 nF: two 224s side by side" });
  await expect(page.locator("#panel .kit")).toContainText("220 nF ceramics, printed 224");
  await page.reload();
  await expect(page.locator("#panel .kit")).toContainText("220 nF ceramics, printed 224");
  await page.getByRole("button", { name: "Big can" }).click();
  await expect(page.locator("#panel .kit")).toContainText("4700 µF 10 V capacitor");
});

test("the safety page keeps your ticks and works out how long a capacitor takes to empty", async ({ page }) => {
  await page.goto("/electronics/bench-safety.html");
  const says = page.locator("#says"), checks = page.getByRole("checkbox");
  await expect(checks).toHaveCount(6);
  await checks.nth(0).click();
  await checks.nth(1).press("Enter");
  await expect(says).toContainText("2 of 6 ticked");
  await page.reload();
  await expect(checks.nth(0)).toBeChecked();
  for (const i of [2, 3, 4, 5]) await checks.nth(i).click();
  await expect(says).toContainText("All six done");
  await page.getByRole("button", { name: "Start the checks again" }).click();
  await expect(says).toContainText("0 of 6 ticked");
  // The capacitor page links straight to emptying one. Five lots of 1,000 ohms x 0.0047 F is 23.5 s.
  await page.goto("/electronics/sensors.html#capacitor/Limits");
  await page.getByRole("link", { name: /empty one safely/i }).click();
  await expect(page.getByRole("tab", { name: "Empty" })).toHaveAttribute("aria-selected", "true");
  await expect(says).toContainText("= 23.5 s");
  // Half of 0.0047 F x 5 V x 5 V is 0.0588 J.
  await page.getByRole("tab", { name: "Voltage" }).click();
  await expect(says).toContainText("= 0.0588 J");
  await page.getByRole("tab", { name: "Sparks" }).click();
  await expect(says).toContainText("= 3,000 V");
});

test("the two-light project shows the capacitor filling, emptying and filling again", async ({ page }) => {
  await page.goto("/electronics/sensors.html#capacitor/Limits");
  await page.getByRole("link", { name: /two lights/ }).click();
  await expect(page.locator("h1")).toHaveText("Watch a capacitor fill and empty");
  await page.getByRole("tab", { name: "Watch" }).click();
  // One R x C is 4.7 s: 63% of 3.2 V is 2.0 V, and 37% of 3.2 mA is 1.2 mA.
  const says = page.locator("#says");
  await expect(says).toContainText("capacitor 2.0 V. Filling light 1.2 mA, emptying light off");
  // Pressed when full: (3.2 - 1.8) / 220 is about 6.2 mA, as it's not quite at 3.2 V yet.
  await page.getByRole("button", { name: /Press/ }).click();
  await expect(says).toContainText("emptying light 6.2 mA");
  // Still held at 23.5 s, it has settled near 2.1 V.
  await page.locator("#tt").fill("23.5");
  await expect(says).toContainText("capacitor 2.1 V");
  // Three lots of 2,200 ohms x 0.0047 F is 31 s.
  await page.getByRole("tab", { name: "Next" }).click();
  await expect(says).toContainText("= 31 s");
});

test("the capacitor page works out a size for each job", async ({ page }) => {
  await page.goto("/electronics/sensors.html#capacitor/Size");
  const says = page.locator("#says");
  // 0.5 A for 1 ms with a 0.5 V dip needs 1000 uF; with a 0.1 V dip it needs 5000 uF.
  await expect(says).toContainText("Buy 1000 µF, electrolytic");
  await page.locator("#sag").fill("0.1");
  await expect(says).toContainText("= 5000 µF. Buy 10000 µF, electrolytic");
  // 0.22 s through 1 megohm is 220 nF.
  await page.getByRole("button", { name: /Set a time/ }).click();
  await expect(says).toContainText("= 220 nF. Nearest you can buy: 220 nF, ceramic");
  // 8 ohms down to 100 Hz is 199 uF; a 10 kilohm input needs only 159 nF.
  await page.getByRole("button", { name: /Pass sound/ }).click();
  await expect(says).toContainText("= 199 µF. Buy 220 µF, electrolytic");
  await page.locator("#into").fill("2");
  await expect(says).toContainText("= 159 nF. Buy 220 nF, ceramic");
});

test("the capacitor lesson picks a part for a job", async ({ page }) => {
  const errors = trackErrors(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/electronics/sensors.html#capacitor");
  await page.getByRole("button", { name: /What it’s for/ }).click();
  await page.getByRole("link", { name: /How to choose a capacitor/i }).click();
  await expect(page.locator("h1")).toHaveText("Choosing a capacitor");
  await expect(page.locator("#answer")).toContainText("100 nF");
  await page.locator("#job").selectOption({ label: "Steady a servo or motor" });
  await expect(page.locator("#answer")).toContainText("stripe to 0 V");
  // 0.5 A for 1 ms with a 0.5 V dip needs 1000 uF; with a 0.1 V dip it needs 5000 uF.
  await expect(page.locator("#says")).toHaveText("You need at least 1000 µF. The next size you can buy is 1000 µF.");
  await page.locator("#dip").fill("0.1");
  await expect(page.locator("#says")).toHaveText("You need at least 5000 µF. The next size you can buy is 10000 µF.");
  await expect(page.locator("#codeSays")).toContainText("= 100 nF");
  await page.locator("#code").fill("220");
  await expect(page.locator("#codeSays")).toContainText("= 22 pF");
  await page.locator("#checks input").first().check();
  await page.reload();
  await expect(page.locator("#done")).toHaveText("1 / 5 steps done");
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  expect(errors).toEqual([]);
});

test("the Components tile leads to every part, and each link opens a real page", async ({ page, request }) => {
  const errors = trackErrors(page);
  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/electronics/index.html");
    await page.locator(".jump").getByRole("link", { name: /Components/ }).click();
    await expect(page.locator("#components h2")).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  }
  const links = await page.locator("#components .list a").evaluateAll((all) => all.map((a) => (a as HTMLAnchorElement).href));
  expect(new Set(links).size).toBe(24);
  for (const link of new Set(links.map((l) => l.split("#")[0]))) expect((await request.get(link)).ok(), link).toBe(true);
  await page.locator("#components").getByRole("link", { name: /^Capacitor/ }).click();
  await expect(page.locator("h1")).toHaveText("Electrolytic capacitor");
  await page.getByRole("link", { name: "All components" }).click();
  await expect(page.locator("#components h2")).toBeInViewport();
  expect(errors).toEqual([]);
});

test("the radar keeps the two supplies apart", async ({ page }) => {
  await buildStep(page, "radar", 6);
  await expect(page.locator("#panel")).toContainText("Never join bench +5 V to Uno 5V");
});

test("the sensor breakdowns show what was really measured", async ({ page }) => {
  await page.goto("/electronics/bench-builds.html#parking/Test/3");
  await page.locator("#panel").getByRole("link", { name: /real results/ }).click();
  await expect(page.getByRole("tab", { name: "Bench" })).toHaveAttribute("aria-selected", "true");
  await expect(page.locator("#picture")).toContainText("460 µs");
  await expect(page.locator("#picture")).toContainText("1180 µs");
  await page.goto("/electronics/sensors.html#dht11/Bench");
  await expect(page.locator("h1")).toHaveText("DHT11 sensor");
  await expect(page.locator("#panel")).toContainText("24 or 70 µs");
});

test("the sensor breakdowns work their examples out", async ({ page }) => {
  await page.goto("/electronics/sensors.html#hcsr04/Echo");
  await page.getByRole("button", { name: /How long is Echo/ }).click();
  // 40 cm there and back at 343 m/s is 1165 us.
  await expect(page.locator("#says")).toContainText("1165 µs");
  await page.goto("/electronics/sensors.html#dht11");
  await page.getByRole("tab", { name: "Bits" }).click();
  await page.getByRole("button", { name: /Eight bits each/ }).click();
  await expect(page.locator("#says")).toContainText("51 is 00110011");
  await page.getByRole("button", { name: /The check/ }).click();
  // 51 + 0 + 21 + 4 = 76, and 51 is 00110011.
  await expect(page.locator("#says")).toContainText("51 + 0 + 21 + 4 = 76");
});

test("the parking sensor's scope view covers Trig as well as Echo", async ({ page }) => {
  await page.goto("/electronics/bench-builds.html#parking/Probe/1");
  await expect(page.locator("#panel")).toContainText("Put it on Trig");
  await page.getByRole("button", { name: /What you’ll see/ }).click();
  await expect(page.locator("#picture")).toContainText("1,160 µs");
});

test("the parking sensor shows the currents, sensor included", async ({ page }) => {
  await page.goto("/electronics/bench-builds.html#parking/Current");
  // 30 mA for the buzzer, 4.3 mA for the base and 15 mA for the sensor.
  for (const amps of ["30 mA", "4.3 mA", "15 mA"]) await expect(page.locator("#picture")).toContainText(amps);
  await expect(page.locator("#panel")).toContainText("49.3 mA goes back to GND");
  await page.getByRole("button", { name: /Quiet/ }).click();
  await expect(page.locator("#picture")).toContainText("0 mA");
});

test("the project sliders work their sums out", async ({ page }) => {
  const says = page.locator("#says"), slide = async (at: string, name: RegExp, value: string, words: string) => {
    await page.goto(`/electronics/bench-builds.html#${at}`);
    await page.getByLabel(name).fill(value);
    await expect(says).toContainText(words);
  };
  await slide("parking/Goal", /Distance/, "50", "300 ms of quiet"); // 50 cm × 6 ms
  await slide("parking/Goal", /Distance/, "9", "One solid tone");
  await slide("parking/Goal", /Distance/, "150", "Silent");
  await slide("weather/Test/3", /Damp/, "50", "9.3 °C"); // the dew point of 20 °C air at 50%
  await slide("door-alarm/Plan/2", /resistor/, "2", "2.1 mA"); // 4.3 V ÷ 2 kΩ = 2.15 mA
  await slide("bare-chip/Plan/4", /LED resistor/, "1.5", "2.0 mA");
  await slide("wireless/Goal", /Joystick/, "1023", "180°");
  await slide("doorbell-camera/Next/0", /Presses/, "100", "9.0 GB a month");
});

test("the parts list searches, filters and links to the builds that use a part", async ({ page }) => {
  await page.goto("/electronics/parts.html");
  await page.locator("#find").fill("hc-sr04");
  await expect(page.locator("#rows tr")).toHaveCount(1);
  await page.locator("#rows").getByRole("link", { name: "Parking sensor" }).click();
  await expect(page.locator("h1")).toHaveText("Parking sensor");
});

test("a part's photo opens large", async ({ page }) => {
  await page.goto("/electronics/parts.html");
  await page.locator("#find").fill("uln2003");
  await page.getByRole("button", { name: /Bigger picture: ULN2003/ }).click();
  await expect(page.locator("#big")).toBeVisible();
  await expect.poll(() => page.locator("#bigPic").evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(300);
  await page.keyboard.press("Escape");
  await expect(page.locator("#big")).toBeHidden();
});

test("existing projects show which parts are here", async ({ page }) => {
  await page.goto("/electronics/projects.html");
  await expect(page.locator("#builds .kit")).toHaveCount(6);
  await page.goto("/electronics/transistor-buffer.html");
  await expect(page.locator("#kit")).toContainText("Stands in for the 2N3904");
});

const labs = (JSON.parse(fs.readFileSync("public/electronics/catalogue.json", "utf8")) as { href: string }[])
  .map((entry) => entry.href)
  .filter((href) => href.includes("#lab-"));
test("every lab link opens its own lab", async ({ page }) => {
  test.setTimeout(120_000);
  const seen = new Set<string>();
  for (const href of new Set(labs)) {
    await page.goto("about:blank");
    await page.goto(`/electronics/${href}`);
    const [file] = href.split("#");
    // A part's page opens at a tab and a choice on it; every other course shows one lab at a time.
    const tab = page.getByRole("tab", { selected: true });
    const heading = (await tab.count()) ? `${await tab.innerText()} ${(await page.locator('#panel [aria-pressed="true"]').allInnerTexts()).join()}` : await page.locator("h1").innerText();
    seen.add(`${file} ${heading}`);
  }
  expect(seen.size).toBe(new Set(labs).size);
});

test("the dice project shows its lights, keeps a tally and ticks off parts", async ({ page }) => {
  const errors = trackErrors(page), tab = (name: string) => page.getByRole("tab", { name, exact: true }), panel = page.locator("#panel");
  await page.goto("/electronics/dice.html");
  await tab("Test").click();
  await expect(panel.locator("#says")).toContainText("1 tick: 1");
  await panel.getByRole("button", { name: /Speed it up/ }).click();
  // 1.44 / ((1k + 2 x 10k) x 220 nF) is 312 a second.
  await expect(panel.locator("#says")).toContainText("312 ticks a second");
  await panel.getByRole("button", { name: /Is it fair/ }).click();
  for (const n of ["3", "6", "3"]) await panel.getByRole("button", { name: n, exact: true }).click();
  await panel.getByRole("button", { name: "Undo" }).click();
  await expect(panel.locator("#says")).toContainText("58 to go");
  await tab("Parts").click();
  await panel.getByLabel(/555 timer/).check();
  await page.reload();
  await tab("Parts").click();
  await expect(panel.getByLabel(/555 timer/)).toBeChecked();
  await expect(panel.locator("#says")).toContainText("1 of 12");
  await tab("Test").click();
  await panel.getByRole("button", { name: /Is it fair/ }).click();
  await expect(panel.locator("#says")).toContainText("58 to go");
  expect(errors).toEqual([]);
});

test("the no-code dice and the warm fan guides open, and their parts explain themselves", async ({ page }) => {
  const errors = trackErrors(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/electronics/bench-builds.html#dice");
  // Old links to the dice still land on it.
  await expect(page).toHaveURL(/dice\.html/);
  await expect(page.locator("h1")).toHaveText("Dice with no code");
  await page.goto("/electronics/bench-builds.html#warm-fan");
  await page.getByRole("tab", { name: "Code" }).click();
  await expect(page.locator("#picture")).toContainText("ON_AT = 26");
  for (const [part, says] of [["ls90/Count", "Count 7"], ["nand/How", "output is low"], ["esp32/Divider", "3.3 V"]]) {
    await page.goto(`/electronics/sensors.html#${part}`);
    await expect(page.locator("#says")).toContainText(says);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), part).toBeLessThanOrEqual(0);
  }
  expect(errors).toEqual([]);
});

test("the RC page fits on one screen, does its sums, and links both ways with the 555", async ({ page }) => {
  const errors = trackErrors(page);
  const tab = (name: string) => page.getByRole("tab", { name, exact: true }), panel = page.locator("#panel"), says = page.locator("#says");
  const fits = (at: string) => page.evaluate(() => {
    const box = document.querySelector("[role=tabpanel]")!, root = document.documentElement;
    return [root.scrollHeight - innerHeight, root.scrollWidth - innerWidth, box.scrollHeight - box.clientHeight].map((n) => Math.max(0, n));
  }).then((over) => expect(over, at).toEqual([0, 0, 0]));
  for (const [width, height] of [[1280, 720], [390, 844]]) {
    await page.setViewportSize({ width, height });
    await page.goto("/electronics/rc-circuit.html");
    for (const [name, steps] of [["Basics", 4], ["Uses", 5], ["Filling", 3], ["Curve", 3], ["Equation", 5], ["555", 4], ["Scope", 5]] as const) {
      await tab(name).click();
      for (let i = 0; i < steps; i++) {
        await panel.locator(`[data-pick="${i}"]`).click();
        await expect(page.locator("#picture svg")).toBeInViewport({ ratio: 0.99 });
        await fits(`${name} ${i + 1} at ${width}`);
      }
    }
    await tab("Example").click();
    await page.getByRole("button", { name: "Got them" }).click();
    for (let i = 1; i <= 6; i++) {
      await fits(`step ${i} at ${width}`);
      await page.getByRole("button", { name: i < 6 ? "Next" : "Switched on" }).click();
    }
    await expect(panel).toContainText("5 s: 3.3 V");
    await fits(`finished at ${width}`);
    await page.evaluate(() => localStorage.clear());
  }
  // By hand: 1,000 × 0.0047 = 4.7 s, and 5 × (1 − 0.368) = 3.16 V.
  // It opens by saying what the thing is, then what it's for.
  await page.reload();
  await expect(page.getByRole("tab").first()).toHaveText("Basics");
  await expect(tab("Basics")).toHaveAttribute("aria-selected", "true");
  await expect(panel).toContainText("Join them in a row and you have an RC circuit");
  await tab("Uses").click();
  await expect(panel.getByRole("link", { name: /555/ })).toHaveAttribute("href", "sensors.html#ne555");
  for (const use of ["Measure time", "Smooth out noise", "Clean up a button", "Make an in-between voltage", "Let only changes through"]) await expect(panel).toContainText(use);
  await tab("Filling").click();
  await panel.getByRole("button", { name: /Half full/ }).click();
  await expect(says).toContainText("2.5 V + 2.5 V = 5 V");
  await tab("Curve").click();
  await expect(says).toContainText("1,000 × 0.0047 = 4.7 s");
  await page.getByLabel(/Resistor/).fill("3");
  await expect(says).toContainText("2,200 × 0.0047 = 10.3 s");
  await tab("Equation").click();
  await panel.getByRole("button", { name: /Walk it/ }).click();
  await expect(says).toContainText("0.75 multiplied 4 times = 0.316");
  await panel.getByRole("button", { name: /The equation/ }).click();
  await expect(says).toContainText("(1 − 0.368) = 3.16 V");
  await page.getByLabel(/Time, t/).fill("10");
  await expect(says).toContainText("4.40 V");
  // The scope experiment: 10,000 × 0.0000001 = 1 ms, and 0.693 of that from one third to two thirds.
  await tab("Scope").click();
  await panel.getByRole("button", { name: /See the curve/ }).click();
  await expect(says).toContainText("R × C = 1 ms");
  await panel.getByRole("button", { name: /Time the middle/ }).click();
  await expect(says).toContainText("0.693 ms");
  await panel.getByRole("button", { name: /Now the 555/ }).click();
  await expect(says).toContainText("Low 0.693 ms, high 0.762 ms");
  await expect(says).toContainText("687 times a second");
  await page.getByLabel(/Resistor/).fill("1");
  await expect(says).toContainText("Low 0.568 ms");
  // There and back. Coming back lands on the tab you left.
  await tab("555").click();
  await panel.getByRole("link", { name: /Back to the 555/ }).click();
  await expect(page.locator("h1")).toHaveText("555 timer");
  await tab("Waveform").click();
  await expect(panel.getByRole("link", { name: /555 project/ })).toHaveAttribute("href", "dice.html");
  await panel.getByRole("link", { name: /RC circuit/ }).click();
  await expect(page.locator("h1")).toHaveText("RC circuit");
  await page.goBack();
  await expect(tab("Waveform")).toHaveAttribute("aria-selected", "true");
  expect(errors).toEqual([]);
});

test("the 555 page fits on one screen, with the board beside every tab", async ({ page }) => {
  const errors = trackErrors(page);
  const tab = (name: string) => page.getByRole("tab", { name });
  const fits = (at: string) => page.evaluate(() => {
    const panel = document.querySelector("[role=tabpanel]")!, root = document.documentElement;
    return [root.scrollHeight - innerHeight, root.scrollWidth - innerWidth, panel.scrollHeight - panel.clientHeight].map((n) => Math.max(0, n));
  }).then((over) => expect(over, at).toEqual([0, 0, 0]));
  for (const [width, height] of [[1280, 720], [1920, 1080], [390, 844]]) {
    await page.setViewportSize({ width, height });
    await page.goto("/electronics/sensors.html#ne555");
    for (const name of ["Basics", "Pins", "How", "Waveform", "Speed", "Example", "Change", "Limits"]) {
      await tab(name).click();
      await expect(page.locator("#picture svg")).toBeInViewport({ ratio: 0.99 });
      await fits(`${name} at ${width}`);
    }
    // It opens by saying what the chip does. Then every pin is numbered, named and explained.
    await page.reload();
    await expect(page.getByRole("tab").first()).toHaveText("Basics");
    await expect(tab("Basics")).toHaveAttribute("aria-selected", "true");
    await tab("Pins").click();
    for (const [n, name] of ["Ground", "Trigger", "Output", "Reset", "Control", "Threshold", "Discharge", "Supply"].entries()) {
      await page.locator(`#picture [data-pin="${n + 1}"]`).click();
      await expect(page.locator("#panel h2")).toHaveText(`Pin ${n + 1}: ${name}`);
      await fits(`pin ${n + 1} at ${width}`);
    }
    await page.getByRole("button", { name: "Pin 1", exact: true }).click();
    await page.getByRole("button", { name: "Next" }).click();
    await expect(page.locator("#panel h2")).toHaveText("Pin 2: Trigger");
    await page.getByRole("button", { name: "Pin 8", exact: true }).click();
    await page.getByRole("button", { name: "Build it" }).click();
    await expect(tab("Example")).toHaveAttribute("aria-selected", "true");
    // Every step has to fit as well, not just the first.
    await tab("Example").click();
    await page.getByRole("button", { name: "Got them" }).click();
    for (let step = 1; step <= 10; step++) {
      await expect(page.locator("#panel")).toContainText(`Step ${step} of 10`);
      // A hole's name is spelled out, and marked on the board.
      if (step === 3) {
        await expect(page.locator("#panel")).toContainText("j5 means row j, column 5");
        await expect(page.locator("#picture").getByText("j5", { exact: true })).toHaveCount(1);
      }
      await fits(`step ${step} at ${width}`);
      await page.getByRole("button", { name: step < 10 ? "Next" : "Switched on" }).click();
    }
    await expect(page.locator("#panel")).toContainText("It should blink about three times a second");
    await fits(`finished at ${width}`);
    // It remembers where you got to, and you can go back to any step.
    await page.reload();
    await tab("Example").click();
    await expect(page.locator("#panel")).toContainText("It should blink about three times a second");
    await page.getByRole("button", { name: "Step 3", exact: true }).click();
    await expect(page.locator("#panel")).toContainText("Step 3 of 10");
    await page.evaluate(() => localStorage.clear());
    await page.reload();
  }
  // The schematic is one press away, follows the same tabs, and stays chosen.
  await tab("Example").click();
  await page.getByRole("button", { name: "Schematic" }).click();
  for (const name of ["Basics", "Pins", "How", "Waveform", "Speed", "Example", "Change", "Limits"]) {
    await tab(name).click();
    await expect(page.locator("#picture svg")).toBeInViewport({ ratio: 0.99 });
    await fits(`${name} with the schematic`);
  }
  await page.reload();
  await tab("Example").click();
  await expect(page.locator("#picture svg")).toHaveAttribute("aria-label", /Schematic/);
  await page.getByRole("button", { name: "Breadboard" }).click();
  // What you pick beside the board changes the board.
  // Inside the chip, one part at a time, and then all of it running.
  const says = page.locator("#says"), memory = page.locator("#picture [data-part=memory]"), drain = page.locator("#picture [data-part=drain]");
  await tab("How").click();
  for (const name of [/Two marks/, /Two watchers/, /A memory/, /A drain/, /Run it/]) {
    await page.getByRole("button", { name }).click();
    await expect(page.locator("#picture svg")).toBeInViewport({ ratio: 0.99 });
    await fits(`${name} inside the chip`);
  }
  await page.locator("#round").fill("0");
  await expect(says).toContainText("1.7 V");
  await expect(memory).toContainText("ON");
  // Half way up and half way down are both between the marks. Only the memory tells them apart.
  await page.locator("#round").fill("24");
  await expect(memory).toContainText("ON");
  await expect(drain).toContainText("not draining");
  await page.locator("#round").fill("50");
  await expect(says).toContainText("3.3 V");
  await expect(memory).toContainText("OFF");
  await page.locator("#round").fill("76");
  await expect(memory).toContainText("OFF");
  await expect(drain).toHaveText("draining");
  await fits("half way down");
  // Every current, with the light on and with it off. What goes in comes back out.
  await tab("Example").click();
  await page.getByRole("button", { name: "Currents", exact: true }).click();
  await page.getByRole("button", { name: /Light on/ }).click();
  await expect(page.locator("#picture svg")).toHaveAttribute("aria-label", /light on.*4 mA/i);
  await expect(page.locator("#picture").getByText("4 mA", { exact: true })).toHaveCount(2);
  await fits("light on");
  await page.getByRole("button", { name: /Light off/ }).click();
  await expect(page.locator("#picture").getByText("8 mA", { exact: true })).toHaveCount(2);
  await expect(page.locator("#picture").getByText("5 mA", { exact: true })).toHaveCount(1);
  await expect(page.locator("#picture").getByText("0 mA", { exact: true })).toHaveCount(1);
  await fits("light off");
  // The output wave. Timings by hand: 0.693 × (top + bottom) × C on, 0.693 × bottom × C off.
  await tab("Waveform").click();
  const facts = page.locator("#facts"), wave = page.locator("#picture [data-trace=output]"), why = page.locator("#why");
  await expect(facts).toContainText("On 0.153 s");
  await expect(facts).toContainText("Off 0.152 s");
  await expect(facts).toContainText("3.3 a second");
  const before = await wave.getAttribute("d");
  await page.getByLabel(/Top resistor/).fill("9");
  await expect(facts).toContainText("On 0.305 s");
  await expect(facts).toContainText("Off 0.152 s");
  await expect(facts).toContainText("On for 67%");
  await expect(why).toContainText("only the filling");
  expect(await wave.getAttribute("d")).not.toBe(before);
  await fits("the wave with a bigger top resistor");
  await page.getByRole("button", { name: "Back to the one you built" }).click();
  await expect(facts).toContainText("On 0.153 s");
  await page.getByLabel(/Bottom resistor/).fill("6");
  await expect(facts).toContainText("Off 15.2 ms");
  await fits("the wave with a smaller bottom resistor");
  // The slowest and the fastest still draw a couple of whole blinks.
  for (const [top, bottom, cap] of [["9", "9", "6"], ["0", "0", "0"]]) {
    await page.getByLabel(/Top resistor/).fill(top);
    await page.getByLabel(/Bottom resistor/).fill(bottom);
    await page.getByLabel(/Capacitor/).fill(cap);
    expect((await wave.getAttribute("d"))!.split("L").length).toBeGreaterThan(6);
    await fits(`the wave at ${top} ${bottom} ${cap}`);
  }
  await tab("Change").click();
  await page.getByRole("button", { name: /Add a second 220 nF/ }).click();
  await expect(page.locator("#picture [data-id=C2]")).toHaveCount(1);
  await tab("Limits").click();
  await expect(page.locator("#picture [data-id=C2]")).toHaveCount(0);
  await tab("Speed").click();
  // 1 MΩ and 220 nF: R × C is 0.22 s, it fills through both resistors and empties through one.
  const panel = page.locator("#panel"), lit = (id: string) => page.locator(`#picture .now[data-id=${id}]`);
  await page.getByRole("button", { name: /Start with R × C/ }).click();
  await expect(panel).toContainText("1,000,000 × 0.00000022 = 0.22 s");
  await page.getByRole("button", { name: /Filling/ }).click();
  await expect(panel).toContainText("0.693 × 1,001,000 × 0.00000022 = 0.1526 s");
  await expect(lit("RA")).toHaveCount(1);
  await expect(lit("RB")).toHaveCount(1);
  await page.getByRole("button", { name: /Emptying/ }).click();
  await expect(panel).toContainText("0.693 × 1,000,000 × 0.00000022 = 0.1525 s");
  await expect(lit("RA")).toHaveCount(0);
  // Charge drains through the big resistor into pin 7. None goes into pin 2 or 6, so those wires stay dark.
  await page.getByRole("button", { name: "Schematic" }).click();
  await expect(lit("drain")).toHaveCount(1);
  await expect(lit("trig")).toHaveCount(0);
  await expect(lit("sense")).toHaveCount(0);
  await expect(lit("RB")).toHaveCount(1);
  await page.getByRole("button", { name: /One blink/ }).click();
  await expect(panel).toContainText("0.1526 + 0.1525 = 0.3051 s");
  await expect(panel).toContainText("3.3 blinks a second");
  // 1 µF instead: 0.693 × 2,001,000 × 0.000001 = 1.3867 s.
  await page.locator("#C").fill("4");
  await expect(panel).toContainText("1.3867 s");
  await page.getByRole("button", { name: /Filling/ }).click();
  await expect(page.locator("#picture [data-id=C1]")).toContainText("1 µF");
  // Every step of the sums has to fit on a phone too.
  for (const name of [/Start with R × C/, /Filling/, /Emptying/, /One blink/]) {
    await page.getByRole("button", { name }).click();
    await fits(`${name} on a phone`);
  }
  await tab("Change").click();
  await page.getByRole("button", { name: /Swap the 1 MΩ for 220 kΩ/ }).click();
  await expect(page.locator("#picture [data-id=RB]")).toContainText("220 kΩ");
  await tab("Change").press("ArrowRight");
  await expect(tab("Limits")).toHaveAttribute("aria-selected", "true");
  expect(errors).toEqual([]);
});

test("the safety page shows that current does the harm and voltage pushes it", async ({ page }) => {
  await page.goto("/electronics/bench-safety.html");
  const says = page.locator("#says"), picture = page.locator("#picture");
  await page.getByRole("tab", { name: "Shock" }).click();
  // 5 V through 100,000 ohms of dry skin is 0.05 mA. Wet skin is about 1,000 ohms, so 12 V gives 12 mA.
  await expect(says).toContainText("= 0.05 mA");
  await expect(picture).toContainText("You won’t feel it");
  await page.getByRole("button", { name: /What holds it back/ }).click();
  await expect(says).toContainText("= 12 mA");
  await expect(picture).toContainText("Your muscles can lock");
  // Dry skin doesn't save you from the mains: about 1,350 ohms at 230 V is 170 mA.
  await page.getByRole("button", { name: /Why the mains kills/ }).click();
  await expect(says).toContainText("= 170 mA");
  await expect(picture).toContainText("Your heart can stop");
  await page.getByRole("tab", { name: "Tesla" }).click();
  await page.getByRole("button", { name: /Why it didn’t kill/ }).click();
  await expect(page.locator("#panel")).toContainText("too fast for nerves and muscles");
});

test("the motor page shows 2.5 V collapsing when the motor goes on a divider", async ({ page }) => {
  await page.goto("/electronics/index.html");
  await page.locator('#lessons a[href="motor-on-a-divider.html"]').click();
  const says = page.locator("#says"), slide = (name: string) => page.getByRole("slider", { name });
  await expect(says).toContainText("2.5 V");
  await slide("Motor").fill("1");
  await expect(says).toContainText("0.05 V");
  await expect(page.locator("#picture svg")).toHaveAttribute("aria-label", /not turning/);
  // A 10 megohm meter hardly loads it. The motor's 10 ohms flattens it.
  await page.getByRole("tab", { name: "Signals" }).click();
  await slide("What you connect").fill("6");
  await expect(says).toContainText("2.5 V");
  await slide("What you connect").fill("0");
  await expect(says).toContainText("0.05 V");
  // On for half the time averages half of 5 V.
  await page.getByRole("tab", { name: "Instead" }).click();
  await page.locator('#panel [data-pick="1"]').first().click();
  await slide("On for").fill("50");
  await expect(says).toContainText("2.5 V");
});

test("the motor page works out the voltage at the divide, one line at a time", async ({ page }) => {
  await page.goto("/electronics/motor-on-a-divider.html");
  const says = page.locator("#says"), pick = (n: number) => page.locator(`#panel [data-pick="${n - 1}"]`).first().click();
  await page.getByRole("tab", { name: "The sums" }).click();
  await expect(says).toContainText("1,000 + 1,000 = 2,000 Ω");
  await pick(2);
  await expect(says).toContainText("5 ÷ 2,000 = 0.0025 A");
  await pick(3);
  await expect(says).toContainText("0.0025 × 1,000 = 2.5 V");
  // 4.7 k on top: 5 / 5,700 = 0.0008772 A, and x 1,000 = 0.877 V. Both ways of doing it agree.
  await page.getByRole("slider", { name: "Top resistor" }).fill("4");
  await expect(says).toContainText("0.0008772 × 1,000 = 0.877 V");
  await pick(4);
  await expect(says).toContainText("5 × 1,000 ÷ 5,700 = 0.877 V");
  await page.getByRole("tab", { name: "Motor sums" }).click();
  await expect(says).toContainText("1,000 × 10 ÷ 1,010 = 9.9 Ω");
  await pick(2);
  await expect(says).toContainText("5 ÷ 1,009.9 = 0.004951 A");
  await pick(3);
  await expect(says).toContainText("0.004951 × 9.9 = 0.049 V");
  await pick(4);
  await expect(says).toContainText("0.049 ÷ 10 = 0.0049 A");
});

test("the motor page starts from the volts and amps on the label", async ({ page }) => {
  await page.goto("/electronics/motor-on-a-divider.html");
  const says = page.locator("#says"), pick = (n: number) => page.locator(`#panel [data-pick="${n - 1}"]`).first().click();
  await page.getByRole("tab", { name: "The label" }).click();
  await expect(page.locator("#picture svg")).toHaveAttribute("aria-label", /2\.5 volts, 100 milliamps/);
  // All the motor's current comes through the top resistor, so 5 V / 1,000 ohms is the most it can get.
  await pick(2);
  await expect(says).toContainText("5 ÷ 1,000 = 0.005 A");
  await expect(says).toContainText("can’t work");
  // 5 / 47 is 106 mA: enough on paper, so this check alone can't rule it out.
  await page.getByRole("slider", { name: "Top resistor" }).fill("3");
  await expect(says).toContainText("5 ÷ 47 = 0.106 A");
  await expect(says).not.toContainText("can’t work");
  // Only the stall current gives the resistance.
  await pick(3);
  await expect(says).toContainText("2.5 ÷ 0.25 = 10 Ω");
  await expect(page.locator("#picture")).toContainText("2.5 ÷ 0.1= 25 Ωnot its resistance");
});
