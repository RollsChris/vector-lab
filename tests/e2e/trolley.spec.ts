import { test, expect } from "@playwright/test";

const url = (id: string) => `/electronics/discovery.html#${id}`;

test("speeding up: set the gain, move the clock, read speed and distance", async ({ page }) => {
  await page.goto(url("speedup"));
  await page.getByRole("button", { name: "3 s", exact: true }).click();
  await expect(page.locator("#runSpeed")).toHaveText("9 m/s");
  await expect(page.locator("#runDistance")).toHaveText("13.5 m");
  await page.locator("#rate").fill("2");
  await expect(page.locator("#runSpeed")).toHaveText("6 m/s");
  await expect(page.locator("#runDistance")).toHaveText("9 m");
  await expect(page.locator("#runTable tbody tr")).toHaveText([/^1\s*2\s*1\s*1$/, /^2\s*4\s*4\s*3$/, /^3\s*6\s*9\s*5$/]);
});

test("the clock runs, and the five second answer stays hidden until it is predicted", async ({ page }) => {
  await page.goto(url("speedup"));
  await expect(page.locator("#clock")).toHaveAttribute("max", "3");
  await page.getByRole("button", { name: "Let go" }).click();
  await expect(page.locator("#runClock")).toHaveText("3.0 s", { timeout: 6000 });
  await page.getByLabel("Prediction").fill("15");
  await page.getByRole("button", { name: "Check", exact: true }).click();
  await expect(page.locator("#runClock")).toHaveText("5.0 s");
  await expect(page.locator("#runSpeed")).toHaveText("15 m/s");
  await expect(page.locator("#answer")).toBeVisible();
});

test("time and motion: a steady speed covers the same distance each second", async ({ page }) => {
  await page.goto(url("motion"));
  await page.getByRole("button", { name: "3 s", exact: true }).click();
  await expect(page.locator("#runDistance")).toHaveText("6 m");
  await expect(page.locator("#runTable tbody tr").last()).toHaveText(/^3\s*2\s*6\s*2$/);
});
