import { expect, test } from "@playwright/test";

test("the live radar sweeps a pretend room, and can show only what's new", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/electronics/bench-builds.html#radar");
  await expect(page.locator("#learned li")).toHaveCount(4);
  await page.getByRole("link", { name: "Open the radar screen" }).click();
  await expect(page.locator("#go")).toBeDisabled();
  await page.getByRole("button", { name: "Try a pretend room" }).click();
  await expect(page.locator("#cm")).toHaveText(/^\d+ cm$/, { timeout: 10_000 });
  await page.getByRole("button", { name: "Show only what’s new" }).click();
  await expect(page.locator("#says")).toHaveText("Watching for anything new.", { timeout: 15_000 });
  await page.getByRole("button", { name: "Stop" }).click();
  await expect(page.locator("#says")).toHaveText("Stopped. The servo is resting.");
  expect(errors).toEqual([]);
});
