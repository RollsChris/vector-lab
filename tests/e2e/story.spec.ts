import { test, expect, type Page } from "@playwright/test";

/** Each stop played from its first step to its last, at phone size. A number sets the slider; words press a button. */
const RUNS: Record<string, (string | number)[]> = {
  "faraday-lines": ["Look at the space", "Charge the ball", "Feel it", 6, "Is it the ball or the place?", "Put two there", "Add the other kind", "Charge them both", "So what did it change?"],
  rumford: ["Watch it", "Walk for an hour", "Another half hour", "What will it be next?", "Try it", "Keep going", "Walk on", "What’s it made from?", "Push twice as hard", "Go twice as far", "So what did it change?"],
  schweigger: ["Try one loop", "Connect the battery", "Add more loops", 20, "What is it counting?", "Count for 2 seconds", "Count for 4 seconds", "So what did it change?"],
  pixii: ["Turn the handle", "Turn it once", "Keep it spinning", 4, "How long is one wave?", "Turn it 5 times a second", "So what did it change?"],
  "faraday-weigh": ["Run it", "Run it for 100 seconds", "Now 200 seconds", "Change the current", "Half an amp, 200 seconds", "Try another metal", "Run it for 100 seconds", "So what did it change?"],
  jars: ["Fill them up", "Connect it", "Take the battery away", "Fit more in", 5, "Can plates hold more?", 1, "Faraday’s big find", "Slide it in", "So what did it change?"],
  kirchhoff: ["Try the split", 2, "Check it", 5, "What about volts?", 2, "Check that too", 4, "So what did it change?"],
  poggendorff: ["Slide it", 50, "Is it a rule?", 25, "What did he use it for?", 55, "So what did it change?"],
  wheatstone: ["Add another", 2, "Is it a rule?", 4, "Now the clever bit", 6, "Put it on trial", 4, "So what did it change?"],
  cable: ["Look closer", 4, "Send a signal", "Press the key", "Make it twice as long", "Press the key", "Put it on trial", "Press the key", "So what did it change?"],
  braun: ["Test it", "Connect it", "Turn the battery round", "Does it follow Ohm at all?", 0.6, "Put it on trial", 0.65, "What’s it good for?", "Send it through", "So what did it change?"],
  millikan: ["Catch one", 600, "Change its charge", "Flash it", 400, "Flash it again", "Flash it", 300, "Look at the three numbers", "Find a drop with one", 1200, "So what did it change?"],
  black: ["Work the grid", 0, 10, "So what was the problem?", 50, "Black’s idea", "Join the wire back round", 50, "So what did it change?"],
};
const wide = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);

for (const [id, steps] of Object.entries(RUNS)) test(`${id} plays through to the end`, async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`/electronics/experiment.html#${id}`);
  await expect(page.locator("#sofar")).toContainText(/^After /);
  for (const step of steps) {
    if (typeof step === "number") {
      await page.locator("#dial").fill(String(step));
      // Two settings in a row need a moment each to be noticed.
      await page.waitForTimeout(80);
    } else await page.getByRole("button", { name: step, exact: true }).click();
    expect(await wide(page), String(step)).toBeLessThanOrEqual(0);
  }
  await expect(page.locator("#chain")).toBeVisible();
  expect(await page.locator("#chain .recap li").count()).toBeGreaterThanOrEqual(5);
  await expect(page.locator("#chain .links li")).toHaveCount(4);
  expect(await wide(page)).toBeLessThanOrEqual(0);
  expect(errors).toEqual([]);
});

test("Black: half done tells you what is left", async ({ page }) => {
  await page.goto("/electronics/experiment.html#black");
  await page.getByRole("button", { name: "Work the grid" }).click();
  await page.locator("#dial").fill("10");
  await expect(page.locator("#nudge")).toHaveText("They’re pouring through. Now shut it.");
  await page.locator("#dial").fill("0");
  await expect(page.locator("#line")).toContainText("controls the whole crowd");
});

test("a scene with movement on keeps running from its first frame", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/electronics/experiment.html#kirchhoff");
  await page.getByRole("button", { name: "Try the split" }).click();
  await page.locator("#dial").fill("2");
  await expect(page.locator("#line")).toHaveText("The other 4 go down wire B.");
  expect(errors).toEqual([]);
});

test("Kirchhoff: both wires are named in the picture, with what each one carries", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/electronics/experiment.html#kirchhoff");
  const labels = page.locator("#labels"), line = page.locator("#line");
  await expect(labels).toContainText("Wire A");
  await expect(labels).toContainText("Wire B");
  await page.getByRole("button", { name: "Try the split" }).click();
  await expect(line).toContainText("6 lots of charge");
  await expect(labels.locator("span")).toHaveText(["Wire A: 3", "Wire B: 3"]);
  // 6 go in: 2 and 4, then 5 and 1. The names stay once each part is solved.
  await page.locator("#dial").fill("2");
  await expect(line).toHaveText("The other 4 go down wire B.");
  await expect(labels.locator("span")).toHaveText(["Wire A: 2", "Wire B: 4"]);
  await page.getByRole("button", { name: "Check it" }).click();
  await page.locator("#dial").fill("5");
  await expect(line).toHaveText("1 left for wire B, as it should be.");
  await expect(labels.locator("span")).toHaveText(["Wire A: 5", "Wire B: 1"]);
  // No label covers another.
  await page.reload();
  await page.getByRole("button", { name: "Start again" }).click();
  await expect(labels.locator("span")).toHaveCount(3);
  await page.waitForTimeout(1500);
  const boxes = await labels.locator("span").evaluateAll((all) => all.map((n) => n.getBoundingClientRect().toJSON() as DOMRect));
  boxes.forEach((a, i) => boxes.slice(i + 1).forEach((b) => expect(a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top).toBe(true)));
});

test("Wheatstone: both paths are named in the picture, and the dial's label follows the slider", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/electronics/experiment.html#wheatstone");
  const labels = page.locator("#labels span"), line = page.locator("#line"), body = page.locator("#body");
  const press = (name: string) => page.getByRole("button", { name, exact: true }).click(), set = (v: string) => page.locator("#dial").fill(v);
  // No label covers another, once the view has settled.
  const apart = async () => {
    await page.waitForTimeout(1500);
    const boxes = await labels.evaluateAll((all) => all.map((n) => n.getBoundingClientRect().toJSON() as DOMRect));
    boxes.forEach((a, i) => boxes.slice(i + 1).forEach((b) => expect(a.right <= b.left || b.right <= a.left || a.bottom <= b.top || b.bottom <= a.top).toBe(true)));
  };
  await press("Add another");
  await set("2");
  await press("Is it a rule?");
  await set("4");
  await press("Now the clever bit");
  await expect(labels).toHaveText(["Path A", "Path B", "Dial: 200", "Mystery"]);
  await expect(body).toContainText("Path B has the dial and the mystery one.");
  await apart();
  await set("6");
  await expect(line).toHaveText("Level at 600 ohms, so the mystery one is 600 too.");
  await expect(labels).toHaveText(["Path A", "Path B", "Dial: 600", "Mystery"]);
  await press("Put it on trial");
  await expect(line).toContainText("path A’s second resistor is double its first");
  await expect(labels).toHaveText(["Path A", "Path B", "Dial: 100", "Mystery", "Double the first"]);
  await apart();
  await set("4");
  await expect(line).toHaveText("Level at 400. It works for any pair.");
  await expect(labels.nth(2)).toHaveText("Dial: 400");
});
