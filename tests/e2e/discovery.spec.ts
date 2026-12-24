import { test, expect } from "@playwright/test";
import type {} from "../../src/experiments/path";

const url = (id: string) => `/electronics/discovery.html#${id}`;

test("the maths is on the page from the start and builds one line at a time", async ({ page }) => {
  await page.goto(url("motion"));
  await expect(page.locator("h1")).toHaveText("Which journey was faster: 4 metres in 2 seconds or 6 in 3?");
  await expect(page.locator("#brief")).toContainText("length = end − start");
  const steps = page.locator("#clickSteps li");
  await expect(steps).toHaveCount(1);
  await page.locator("#clickNext").click();
  await expect(steps).toHaveCount(2);
  await expect(steps.last()).toContainText("6 m in 3 s");
  await expect(page.locator("#aha")).toBeHidden();
  await page.getByRole("button", { name: "Show all" }).click();
  await expect(steps).toHaveCount(5);
  await expect(page.locator("#aha")).toContainText("speed = distance ÷ time");
  await page.reload();
  await expect(page.locator("#aha")).toBeVisible();
});

test("each page ends on the words the next one starts with", async ({ page }) => {
  await page.goto(url("static"));
  const trail = await page.evaluate(() => window.discoveryPath.stops.flatMap((s) => s.lessons));
  expect(trail).toHaveLength(36);
  for (const id of trail.slice(1)) {
    const ending = await page.locator("#onward").innerText();
    await page.evaluate((hash) => { location.hash = hash; }, id);
    await expect(page.locator("article")).toHaveAttribute("data-key", id);
    expect(await page.locator("#brief .why").innerText()).toBe(ending);
  }
  await expect(page.locator("article")).toHaveAttribute("data-key", "gain");
});

test("the real experiment comes first and its findings come with the click", async ({ page }) => {
  await page.goto(url("distance"));
  await expect(page.locator("#past")).toContainText("1785 · Coulomb");
  await expect(page.locator("#saw")).toBeHidden();
  await page.getByRole("button", { name: "Show all" }).click();
  // The lesson fills in a table of its own further down. It must not touch theirs.
  for (const [id, last] of [["distance", "575½"], ["speedup", "2104"], ["force", "18"]]) {
    await page.goto(url(id));
    await page.reload();
    if (id !== "distance") await page.getByRole("button", { name: "Show all" }).click();
    await expect(page.locator("#saw tbody tr").last()).toContainText(last);
  }
});

test("a volt opens up into mass, length, time and charge", async ({ page }) => {
  await page.goto(url("voltage"));
  await page.getByRole("button", { name: "Show all" }).click();
  const layers = page.locator("#inside li");
  await expect(layers).toHaveCount(1);
  for (let i = 0; i < 3; i++) await page.getByRole("button", { name: "Open it up" }).click();
  await expect(layers.last()).toContainText("1 kg × 1 m ÷ 1 s ÷ 1 s × 1 m ÷ 1 C");
  await expect(page.locator("#openUp")).toBeHidden();
});

test("going back to a step brings its own picture back", async ({ page }) => {
  await page.goto(url("lever"));
  await page.getByRole("button", { name: "Show all" }).click();
  await expect(page.locator("#clickPic")).toContainText("4 × 12 = 48");
  await page.locator("#clickSteps button").nth(1).click();
  await expect(page.locator("#clickPic")).toContainText("1 × 48 = 48");
});

test("every lesson opens, reaches its click and draws a picture for each step", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(url("static"));
  const ids = await page.evaluate(() => window.discoveryPath.stops.flatMap((s) => s.lessons));
  expect(ids).toHaveLength(36);
  for (const id of ids) {
    await page.evaluate((hash) => { location.hash = hash; }, id);
    await expect(page.locator("article")).toHaveAttribute("data-key", id);
    for (let i = 0; i < 6 && (await page.locator("#aha").isHidden()); i++) {
      expect(await page.locator("#clickPic").innerHTML(), id).not.toMatch(/NaN|undefined/);
      expect(await page.locator("#clickPic g *").count(), id).toBeGreaterThan(2);
      await page.locator("#clickNext").click();
    }
    await expect(page.locator("#aha"), id).toBeVisible();
  }
  expect(errors).toEqual([]);
});
