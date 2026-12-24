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
  await expect(electronics).toContainText("2 of 26 stops");
  await expect(electronics.getByRole("link", { name: /^Continue/ })).toHaveAttribute("href", "/electronics/discovery.html#weight");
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
test("every bench build opens, fits a phone and keeps its ticks", async ({ page }) => {
  const errors = trackErrors(page);
  await page.setViewportSize({ width: 390, height: 844 });
  for (const guide of guides) {
    await page.goto(`/electronics/${guide.href}`);
    await expect(page.locator("h1")).toHaveText(guide.name);
    await expect(page.locator("#kit li").first()).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), guide.name).toBeLessThanOrEqual(0);
  }
  await page.locator("#step0").check();
  await page.reload();
  await expect(page.locator("#step0")).toBeChecked();
  expect(errors).toEqual([]);
});

test("the weather station shows how the shield fits the Uno", async ({ page }) => {
  await page.goto("/electronics/bench-builds.html#weather");
  await expect(page.locator("#fitting li")).toHaveCount(5);
  await expect(page.locator("#fitting")).toContainText("furthest from the USB");
  await expect.poll(() => page.locator("#fitting img").evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
});

for (const [build, steps] of [["weather", 8], ["parking", 9], ["radar", 7]] as const) test(`the ${build} bench build explains how to see its signal on a scope`, async ({ page }) => {
  await page.goto(`/electronics/bench-builds.html#${build}`);
  await expect(page.locator("#scope li")).toHaveCount(steps);
  await expect(page.locator("#scope")).toContainText("to GND only");
  await expect.poll(() => page.locator("#scope img").evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
});

for (const [build, sensor, name] of [["weather", "dht11", "DHT11"], ["parking", "hcsr04", "HC-SR04"], ["radar", "hcsr04", "HC-SR04"]] as const) test(`the ${build} bench build links to its sensor breakdown`, async ({ page }) => {
  const errors = trackErrors(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`/electronics/bench-builds.html#${build}`);
  await page.locator("#sensorLink a").click();
  await expect(page).toHaveURL(new RegExp(`sensors\\.html#${sensor}$`));
  await expect(page.locator("h1")).toContainText(name);
  await expect(page.locator("#tests .check")).toHaveCount(8);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  await page.locator("#test0").check();
  await page.reload();
  await expect(page.locator("#test0")).toBeChecked();
  expect(errors).toEqual([]);
});

test("a build opens straight from the electronics home page and goes back to the projects", async ({ page }) => {
  await page.goto("/electronics/index.html");
  await page.locator("#projects").getByRole("link", { name: /^Sweeping radar/ }).click();
  await expect(page.locator("h1")).toHaveText("Sweeping radar");
  await page.getByRole("link", { name: "← All projects" }).click();
  await expect(page).toHaveURL(/projects\.html$/);
});

test("the radar explains its capacitor and links to a page about it", async ({ page }) => {
  const errors = trackErrors(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/electronics/bench-builds.html#radar");
  await expect(page.locator("#fitting")).toContainText("Striped side to the supply’s 0 V");
  await expect(page.locator("#fitting")).toContainText("looked no different by eye");
  await page.locator("#fitting").getByRole("link", { name: /only works one way round/ }).click();
  await expect(page.locator("h1")).toHaveText("Electrolytic capacitor");
  await expect(page.locator("#tests .check")).toHaveCount(5);
  await expect(page.locator("#deeper")).toContainText("aluminium oxide");
  // 0.5 A for 1 ms out of 4700 uF is 0.11 V; out of 100 uF it would be 5 V, so it is empty.
  await expect(page.locator("#says")).toContainText("0.11 V");
  await page.locator("#b").fill("0");
  await expect(page.locator("#says")).toContainText("empty");
  await expect(page.getByRole("link", { name: /Adafruit 1589/ })).toHaveAttribute("href", "https://www.adafruit.com/product/1589");
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  expect(errors).toEqual([]);
});

test("the radar has a needle test before its main code", async ({ page }) => {
  await page.goto("/electronics/bench-builds.html#radar");
  await expect(page.locator("#tryFirst pre")).toContainText("glide there");
  await expect(page.locator("#mainCode pre")).toContainText("closing the screen is safe");
});

test("the radar shows how to fix the sensor to the servo", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/electronics/bench-builds.html#radar");
  await expect(page.locator("#mount li")).toHaveCount(9);
  await expect(page.locator("#mount")).toContainText("printed parts");
  await expect.poll(() => page.locator("#mount img").evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  await page.goto("/electronics/bench-builds.html#door-alarm");
  await expect(page.locator("#mainCode")).toBeVisible();
  await expect(page.locator("#mount")).toHaveCount(0);
});

test("the radar bracket goes together in 3D and warns about long screws", async ({ page }) => {
  const errors = trackErrors(page);
  await page.goto("/electronics/bench-builds.html#radar");
  await page.locator("#mount").getByRole("link", { name: /step by step in 3D/ }).click();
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

test("the capacitor lesson picks a part for a job", async ({ page }) => {
  const errors = trackErrors(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/electronics/sensors.html#capacitor");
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
  expect(new Set(links).size).toBe(23);
  for (const link of new Set(links.map((l) => l.split("#")[0]))) expect((await request.get(link)).ok(), link).toBe(true);
  await page.locator("#components").getByRole("link", { name: /^Capacitor/ }).click();
  await expect(page.locator("h1")).toHaveText("Electrolytic capacitor");
  await page.getByRole("link", { name: "← All components" }).click();
  await expect(page.locator("#components h2")).toBeInViewport();
  expect(errors).toEqual([]);
});

test("the radar shows its wiring picture and keeps the two supplies apart", async ({ page }) => {
  await page.goto("/electronics/bench-builds.html#radar");
  await expect.poll(() => page.locator('#guide img[src="wiring-radar.svg"]').evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  await expect(page.locator("#guide")).toContainText("Never join bench +5 V to Uno 5V");
});

test("the sensor breakdowns show what was really measured", async ({ page }) => {
  await page.goto("/electronics/bench-builds.html#parking");
  await page.locator("#scope").getByRole("link", { name: /real results/ }).click();
  await expect(page.locator("#seen")).toContainText("460 µs");
  await expect(page.locator("#seen")).toContainText("1180 µs");
  await expect.poll(() => page.locator("#seen img").evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  await page.goto("/electronics/sensors.html#dht11");
  await expect(page.locator("#seen")).toContainText("70 µs");
});

test("the sensor breakdowns work their examples out", async ({ page }) => {
  await page.goto("/electronics/sensors.html#hcsr04");
  // 40 cm there and back at 343 m/s is 1165 us.
  await expect(page.locator("#says")).toContainText("1165 µs");
  await page.goto("/electronics/sensors.html#dht11");
  // 51 + 0 + 21 + 4 = 76, and 51 is 00110011.
  await expect(page.locator("#says")).toContainText("51 + 0 + 21 + 4 = 76");
  await expect(page.locator("#sums")).toContainText("00110011");
});

test("the parking sensor's scope section covers Trig as well as Echo", async ({ page }) => {
  await page.goto("/electronics/bench-builds.html#parking");
  await expect(page.locator("#scope h2")).toHaveText("Watch Trig and Echo on the scope");
  await expect(page.locator("#scope")).toContainText("channel 1");
  await expect(page.locator("#scope")).toContainText("channel 2");
});

test("the parking sensor shows the voltages and currents, sensor included", async ({ page }) => {
  await page.goto("/electronics/bench-builds.html#parking");
  const circuit = page.locator("#circuit");
  // Opens with the buzzer sounding, so the numbers are not all zero.
  await expect(circuit.locator("#iBase")).toHaveText("4.3 mA");
  await expect(circuit.locator("#iSensor")).toHaveText("15 mA");
  await expect(circuit.locator("#iSupply")).toHaveText("45 mA");
  await expect(circuit.locator("#state")).toContainText("49.3 mA goes back to GND");
  // Trig and Echo are drawn as wires, and take turns going high.
  await expect(circuit.locator("#vEcho")).toHaveText("5 V");
  await expect(circuit.locator("#iEcho")).toHaveText("under 1 µA");
  await expect(circuit.locator("#vTrig")).toHaveText("0 V");
  await circuit.locator("#moment").fill("1");
  await expect(circuit.locator("#vTrig")).toHaveText("5 V");
  await expect(circuit.locator("#vEcho")).toHaveText("0 V");
  await expect(circuit.locator("#vCollector")).toHaveText("0.2 V");
  await circuit.locator("#baseR").fill("0");
  await expect(circuit.locator("#verdict")).toContainText("Too much for the pin");
  await circuit.locator("#baseR").fill("1");
  await expect(circuit.locator("#verdict")).toContainText("close to the pin");
  await circuit.locator("#sounding").uncheck();
  await expect(circuit.locator("#iBase")).toHaveText("0 mA");
  await expect(circuit.locator("#iSensor")).toHaveText("15 mA");
  await expect(circuit.locator("#iSupply")).toHaveText("15 mA");
  await expect(circuit.locator("#state")).toContainText("sensor still takes its 15 mA");
  await page.reload();
  await expect(circuit.locator("#sounding")).not.toBeChecked();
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
  await page.getByRole("button", { name: /Bigger picture/ }).click();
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
    const [file, lab] = href.split("#");
    // The power module is one long page; every other course shows one lab at a time.
    if (file.startsWith("breadboard")) await expect(page.locator(`#${lab}`)).toBeVisible();
    const heading = file.startsWith("breadboard") ? lab : await page.locator("h1").innerText();
    seen.add(`${file} ${heading}`);
  }
  expect(seen.size).toBe(new Set(labs).size);
});

test("the no-code dice and the warm fan guides open, and their parts explain themselves", async ({ page }) => {
  const errors = trackErrors(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/electronics/bench-builds.html#dice");
  await expect(page.locator("#mainCode")).toHaveCount(0);
  // 1.44 / ((1k + 2 x 1M) x 660 nF) is 1.1 a second.
  await expect(page.locator("#prediction")).toContainText("1.1 ticks");
  await page.goto("/electronics/bench-builds.html#warm-fan");
  await expect(page.locator("#mainCode pre")).toContainText("ON_AT = 26");
  for (const [part, says] of [["ne555", "1.1 ticks"], ["ls90", "Count 7"], ["nand", "output is low"], ["relay", "71 mA"], ["esp32", "3.3 V"]]) {
    await page.goto(`/electronics/sensors.html#${part}`);
    await expect(page.locator("#says")).toContainText(says);
    await expect.poll(() => page.locator("img").first().evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), part).toBeLessThanOrEqual(0);
  }
  expect(errors).toEqual([]);
});
