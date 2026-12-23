import { test, expect, type Page } from "@playwright/test";

const line = (page: Page) => page.locator("#line");
const press = (page: Page, name: string | RegExp) => page.getByRole("button", { name }).click();

test("you run Coulomb's experiment, predict a reading and see what it led to", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/electronics/coulomb.html");
  await press(page, "Step up to it");
  await press(page, "Charge both balls");
  await expect(line(page)).toContainText("stopped 36° away");
  // The top never moved, so all 36 comes from the ball's end of the wire.
  await expect(page.locator(".sum")).toContainText("0 + 36 = 36");
  await expect(page.locator("#labels")).toContainText("This end is held still: 0°");
  await expect(page.locator("#labels")).toContainText("This end swung 36°");
  await press(page, "Write it down");
  await page.locator("#dial").fill("126");
  await expect(line(page)).toHaveText("Half the gap took four times the push.");
  await press(page, "Write it down");
  await expect(page.locator("#body")).toContainText("36 became 144");
  await press(page, /Four times/);
  await page.locator("#dial").fill("567");
  await expect(line(page)).toHaveText("You predicted it: 576. Four times the push, again.");
  await press(page, "Write it down");

  // Coming back later carries on from here, with the readings still in the notebook.
  await page.reload();
  await expect(line(page)).toContainText("predict one you haven’t measured");
  await expect(page.locator("#book tbody tr")).toHaveCount(3);

  await page.locator("#third").fill("108");
  await press(page, "Check");
  await expect(page.locator("#body")).toContainText("it gave 2 × 2");
  await page.locator("#third").fill("324");
  await press(page, "Check");
  await page.locator("#dial").fill("312");
  await expect(line(page)).toContainText("324. You knew that before you measured it");
  await press(page, "But why squared?");
  await press(page, "3× away");
  await press(page, "See what Coulomb got");
  await expect(page.locator(".his")).toContainText("8½° → 575½");
  await press(page, "So what did it change?");
  await expect(page.locator("#chain li")).toHaveCount(4);
  await expect(page.getByRole("link", { name: /Ohm’s experiment/ })).toHaveAttribute("href", "/electronics/discovery.html#wire");
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  await press(page, "Start again");
  await expect(line(page)).toContainText("How much harder?");
  expect(errors).toEqual([]);
});

test("the brass top itself can be dragged round", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.addInitScript(() => localStorage.setItem("ink.coulomb.v1", JSON.stringify({ beat: 2, guesses: {} })));
  await page.goto("/electronics/coulomb.html");
  const label = (await page.locator("#labels span").boundingBox())!;
  const x = label.x - 18, y = label.y + 24;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x - 40, y, { steps: 4 });
  await expect(page.locator("#turned")).toHaveText("64°");
  await page.mouse.move(x - 79, y, { steps: 4 });
  await page.mouse.up();
  await expect(line(page)).toHaveText("Half the gap took four times the push.");
});
