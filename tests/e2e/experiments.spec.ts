import { test, expect, type Page } from "@playwright/test";

const line = (page: Page) => page.locator("#line");
const press = (page: Page, name: string | RegExp) => page.getByRole("button", { name }).click();

test("you run Coulomb's experiment, test his rule and see what it led to", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/electronics/experiment.html#coulomb");
  await press(page, "Step up to it");
  await press(page, "Charge both balls");
  await expect(line(page)).toContainText("stopped 36° away");
  // The top never moved, so all 36 comes from the ball's end of the wire.
  await expect(page.locator(".sum")).toContainText("0 + 36 = 36");
  await expect(page.locator("#labels")).toContainText("This end is held still: 0°");
  await expect(page.locator("#labels")).toContainText("This end swung 36°");
  await press(page, "Write it down");
  // The two ends turn opposite ways, which is why their angles add.
  await expect(page.locator("#body")).toContainText("the opposite way to the ball, like wringing out a towel");
  await page.locator("#dial").fill("126");
  await expect(line(page)).toHaveText("Half the gap took four times the push.");
  await expect(page.locator(".sum")).toContainText("126 + 18 = 144");
  await expect(page.locator("#labels")).toContainText("↻ Top: 126° this way");
  await expect(page.locator("#labels")).toContainText("↺ Ball: 18° the other way");
  await press(page, "Write it down");
  await page.locator("#dial").fill("567");
  await expect(line(page)).toHaveText("Four times again. It wasn’t a fluke.");
  // Where 3 × 3 comes from is shown before anyone is asked to use it.
  await press(page, "Show me why");
  await press(page, "3× away");
  await expect(page.locator(".sum")).toContainText("3 wide × 3 tall = 9 tiles");
  await press(page, "Now go closer instead");

  // Coming back later carries on from here, with the readings still in the notebook.
  await page.reload();
  await expect(line(page)).toContainText("put the rule on trial");
  await expect(page.locator("#book tbody tr")).toHaveCount(3);
  await page.locator("#dial").fill("312");
  await expect(line(page)).toHaveText("324, just as the rule said.");
  // On a phone the notebook is at its tallest here, and it must not cover the label on the wire.
  const book = (await page.locator("#book").boundingBox())!, top = (await page.locator("#labels span", { hasText: "Top: 312°" }).boundingBox())!;
  expect(top.y).toBeGreaterThan(book.y + book.height);
  await press(page, "See what Coulomb got");
  await expect(page.locator(".his")).toContainText("8½° → 575½");
  await press(page, "So what did it change?");
  // The end runs through every step again, including where 3 × 3 comes from.
  await expect(page.locator("#chain .recap li")).toHaveCount(7);
  await expect(page.locator("#chain .recap")).toContainText("3 × 3 = 9 tiles share it");
  await expect(page.locator("#chain .links li")).toHaveCount(4);
  await expect(page.getByRole("link", { name: "Next: Faraday, 1840s" })).toHaveAttribute("href", "/electronics/experiment.html#faraday-lines");
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  await press(page, "Start again");
  await expect(line(page)).toContainText("How much harder?");
  expect(errors).toEqual([]);
});

test("the brass top itself can be dragged round", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.addInitScript(() => localStorage.setItem("ink.path.v1", JSON.stringify({ beats: { coulomb: 2 }, done: [] })));
  await page.goto("/electronics/experiment.html#coulomb");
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

test("the reading never looks finished when it isn't", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => localStorage.setItem("ink.path.v1", JSON.stringify({ beats: { coulomb: 3 }, done: [] })));
  await page.goto("/electronics/experiment.html#coulomb");
  // 508 at the top leaves the balls 9.5 degrees apart: not there yet, and the page has to say so.
  await page.locator("#dial").fill("508");
  await expect(page.locator("#gapNow")).toContainText("9.5°");
  await expect(page.locator("#nudge")).toHaveText("Still too far apart. Wind it up more.");
  await page.locator("#dial").fill("620");
  await expect(page.locator("#nudge")).toHaveText("Too close now. Turn it back a bit.");
  // Close enough counts: 540 is 9.2 degrees.
  await page.locator("#dial").fill("540");
  await expect(line(page)).toHaveText("Four times again. It wasn’t a fluke.");
});

/** Opens an experiment at phone size with movement turned off, and hands back anything that went wrong. */
async function open(page: Page, id: string) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`/electronics/experiment.html#${id}`);
  return errors;
}
async function finish(page: Page, errors: string[]) {
  await expect(page.locator("#chain .links li")).toHaveCount(4);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  expect(errors).toEqual([]);
}

test("Gilbert: rubbing is what makes amber turn the needle, and metals don't", async ({ page }) => {
  const errors = await open(page, "gilbert"), dial = page.locator("#dial");
  await press(page, "Try it");
  await dial.fill("-80");
  await expect(line(page)).toHaveText("Nothing. The needle ignores it.");
  await press(page, "Now rub it on the cloth");
  await expect(line(page)).toHaveText("Now carry it round again.");
  for (const v of ["-60", "-20"]) { await dial.fill(v); await page.waitForTimeout(120); }
  await expect(line(page)).toContainText("It follows you round");
  await press(page, "How far does it reach?");
  await dial.fill("10");
  await expect(line(page)).toContainText("Start far away");
  await dial.fill("100");
  await expect(line(page)).toContainText("Close enough, and it swings");
  await press(page, "Is it only amber?");
  for (const name of ["Glass", "Sulphur", "Silver"]) {
    await press(page, name);
    await expect(page.locator("#body")).toContainText(name.toLowerCase());
  }
  await press(page, "Copper");
  await expect(page.locator("#body")).toContainText("Turns it: glass, sulphur");
  await expect(page.locator("#body")).toContainText("Doesn’t: silver, copper");
  await press(page, "So what is it?");
  await dial.fill("100");
  await expect(line(page)).toContainText("The minuses shuffle away");
  await press(page, "So what did it change?");
  await finish(page, errors);
});

test("Galileo: the page says which way to move the string until it lands on the beat", async ({ page }) => {
  const errors = await open(page, "galileo"), dial = page.locator("#dial");
  const drop = async (v: string) => { await dial.fill(v); await dial.dispatchEvent("change"); };
  await press(page, "Let it go");
  await press(page, "Roll the ball");
  await press(page, "Move the strings");
  await drop("3");
  await expect(page.locator("#nudge")).toContainText("Too soon");
  await drop("5.5");
  await expect(page.locator("#nudge")).toContainText("Too late");
  await drop("4.1");
  await expect(line(page)).toContainText("four times as far");
  await press(page, "Now the third beat");
  await drop("9");
  await press(page, "Is it a rule?");
  await press(page, "Roll the ball");
  await expect(line(page)).toHaveText("Right on the beat.");
  await press(page, "What if it’s steeper?");
  await drop("20");
  await press(page, "See Galileo’s own numbers");
  await expect(page.locator(".his")).toContainText("2104");
  await press(page, "So what did it change?");
  await finish(page, errors);
});

test("Ørsted: current turns the needle, and turning it round or moving the wire flips it", async ({ page }) => {
  const errors = await open(page, "orsted"), dial = page.locator("#dial");
  await press(page, "Set it up");
  await press(page, "Connect the battery");
  await press(page, "Disconnect it");
  await expect(line(page)).toContainText("Back to north");
  await press(page, "Try it backwards");
  await press(page, "Turn the battery round");
  await press(page, "Now put the wire underneath");
  await expect(line(page)).toContainText("It flips again");
  await press(page, "Follow it round");
  await dial.fill("360");
  await expect(line(page)).toHaveText("It goes in circles.");
  await press(page, "Can it measure anything?");
  await dial.fill("9");
  await expect(page.locator("#nudge")).toContainText("Take some away");
  await dial.fill("5");
  await expect(line(page)).toContainText("The needle is a meter");
  await press(page, "So what did it change?");
  await finish(page, errors);
});

test("Ohm: your readings follow his rule, beside the ones he wrote down", async ({ page }) => {
  const errors = await open(page, "ohm"), dial = page.locator("#dial");
  await press(page, "See the meter");
  await press(page, "Clip in the wire");
  await dial.fill("300");
  await expect(page.locator("#nudge")).toContainText("Turn the top further");
  await dial.fill("327");
  await press(page, "Write it down");
  await dial.fill("241");
  await press(page, "Try a longer one");
  await dial.fill("134");
  // Both numbers in the rule are found from the three readings, before the rule is used.
  await expect(page.locator("#body")).not.toContainText("7285");
  await press(page, "Work it out");
  await dial.fill("5");
  await expect(page.locator(".his")).toContainText("2289");
  await expect(page.locator("#nudge")).toContainText("Add more");
  await dial.fill("30");
  await expect(page.locator("#nudge")).toContainText("Take some off");
  await dial.fill("20.25");
  await expect(line(page)).toHaveText("20¼ extra inches, and all three nearly match.");
  for (const answer of ["7276", "7290", "7270"]) await expect(page.locator(".his")).toContainText(answer);
  await expect(page.locator("#body")).toContainText("Ohm used 7285");
  await press(page, "Put that on trial");
  await dial.fill("84");
  await expect(line(page)).toContainText("The rule knew before the needle did");
  await press(page, "What does 7285 mean?");
  await dial.fill("50");
  await expect(line(page)).toHaveText("Half the push, half the current.");
  await press(page, "See Ohm’s own numbers");
  await expect(page.locator(".his")).toContainText("326¾");
  await press(page, "So what did it change?");
  await finish(page, errors);
  await page.getByRole("link", { name: "Back to the timeline" }).click();
  await expect(page.locator("#stop-ohm")).toContainText("Done");
});

test("a change of scene can't lose what you do straight after it", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("ink.path.v1", JSON.stringify({ beats: { orsted: 3 }, done: [] })));
  await page.goto("/electronics/experiment.html#orsted");
  await page.locator("#dial").fill("360");
  await press(page, "Can it measure anything?");
  await page.getByText("Pairs of discs in the battery").waitFor();
  await page.locator("#dial").fill("5");
  // The needle takes a few swings to settle.
  await expect(line(page)).toContainText("The needle is a meter", { timeout: 20_000 });
});

test("the timeline has every stop, and picks up where you left off", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => localStorage.setItem("ink.path.v1", JSON.stringify({ beats: { gilbert: 5 }, done: ["gilbert"] })));
  await page.goto("/electronics/experiment.html");
  await expect(page.locator("#road li")).toHaveCount(26);
  await expect(page.locator("#stop-gilbert")).toContainText("Done");
  // A finished stop says what it settled, so the timeline reads as one story.
  await expect(page.locator("#stop-gilbert .leaves")).toContainText("you need a way to measure a pull");
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  await expect(page.locator("#path header")).toContainText("1 of 26 stops done");
  await page.getByRole("link", { name: "Carry on: Egypt’s builders" }).click();
  await expect(line(page)).toContainText("you need something to count");
  await page.getByRole("link", { name: "← Timeline" }).click();
  await page.locator("#stop-galileo a").click();
  await expect(line(page)).toContainText("Drop a stone");
  await page.getByRole("link", { name: "← Timeline" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("How we worked out electricity");
});

test("a lesson leads to the next experiment, and an experiment to its sums", async ({ page }) => {
  await page.goto("/electronics/discovery.html#balance");
  await page.getByRole("link", { name: "Next · Galileo, early 1600s" }).click();
  await expect(page).toHaveURL(/experiment\.html#galileo$/);
  await expect(line(page)).toContainText("Drop a stone");
  await page.goto("/electronics/discovery.html#speedup");
  await expect(page.locator("#stop a[aria-current]")).toHaveText("Speeding up");
  await expect(page.getByRole("link", { name: "Run the experiment" })).toHaveAttribute("href", "experiment.html#galileo");
});

test("the old Discovery address opens the timeline, and old lesson links still work", async ({ page }) => {
  await page.goto("/electronics/discovery.html");
  await expect(page).toHaveURL(/experiment\.html$/);
  await expect(page.locator("#road li")).toHaveCount(26);
  await page.goto("/electronics/discovery.html#tree");
  await expect(page.locator("#tree button")).toHaveCount(36);
});

test("Hooke: every weight adds the same stretch, and too much pull ruins the spring", async ({ page }) => {
  const errors = await open(page, "hooke"), dial = page.locator("#dial");
  await press(page, "Try it");
  for (const next of ["Write it down", "One more", "Is it a rule?"]) { await press(page, "Add a weight"); await press(page, next); }
  await press(page, "Hang all five");
  await expect(line(page)).toHaveText("50, right on the line.");
  await press(page, "So what’s it good for?");
  await press(page, "Take the stone out");
  await dial.fill("5");
  await expect(page.locator("#nudge")).toContainText("Too heavy");
  await dial.fill("3.5");
  await expect(line(page)).toContainText("The spring weighed the stone");
  await press(page, "Does it ever go wrong?");
  // Letting go early shows it still springs back, and never leaves you stuck.
  await dial.fill("50");
  await expect(page.locator("#nudge")).toContainText("Keep pulling");
  await press(page, "Let go");
  await expect(page.locator("#nudge")).toContainText("came all the way back");
  await dial.fill("100");
  await expect(page.locator("#nudge")).toContainText("Now let go");
  await press(page, "Let go");
  await expect(line(page)).toContainText("It didn’t come back to 0");
  await press(page, "So what did it change?");
  await finish(page, errors);
});

test("Newton: the same gain every second, shared over the weight", async ({ page }) => {
  const errors = await open(page, "newton");
  await press(page, "See it balance");
  await press(page, "Nudge it");
  await press(page, "Now push it");
  for (const next of ["Push for longer", "Put that on trial", "What sets the 6?"]) { await press(page, "Let it go"); await press(page, next); }
  await press(page, "Double the push");
  await expect(page.locator(".his")).toContainText("12 in/s");
  await press(page, "Double the weight");
  await expect(page.locator(".his")).toContainText("3 in/s");
  await press(page, "Try both at once");
  await press(page, "Let it go");
  await expect(line(page)).toContainText("6 again");
  await press(page, "See Atwood’s numbers");
  await press(page, "So what did it change?");
  await finish(page, errors);
});

test("Du Fay: glass pushes the leaf away and resin pulls it in", async ({ page }) => {
  const errors = await open(page, "dufay"), dial = page.locator("#dial");
  await press(page, "Try it");
  await press(page, "Rub it and drop the leaf");
  await press(page, "Chase it");
  await dial.fill("6");
  await press(page, "Try something else on it");
  await dial.fill("100");
  await expect(line(page)).toContainText("It leapt straight onto it");
  await press(page, "Sort the others");
  for (const name of ["Rock crystal", "Amber", "Wool", "Silk"]) { await press(page, name); await expect(page.locator("#body p").filter({ hasText: name.toLowerCase() })).toHaveCount(1); }
  await expect(page.locator("#body")).toContainText("like glass: rock crystal, wool");
  await expect(page.locator("#body")).toContainText("like copal: amber, silk");
  await press(page, "So what are the two kinds?");
  await press(page, "Flip the left one");
  await expect(page.locator("#body")).toContainText("Different kinds: they pull together.");
  await press(page, "Flip the right one");
  await expect(page.locator("#body")).toContainText("Same kind: they push apart.");
  await press(page, "Flip the left one");
  await press(page, "So what did it change?");
  await finish(page, errors);
});

test("Volta: a wet card makes the push, pairs add up, and one missing card stops it all", async ({ page }) => {
  const errors = await open(page, "volta"), dial = page.locator("#dial"), volts = page.locator("#gapNow");
  await press(page, "Build one");
  await press(page, "Stack the two metals");
  await expect(volts).toContainText("0.00 V");
  await press(page, "Slip in a wet card");
  await expect(volts).toContainText("0.76 V");
  await press(page, "Stack more");
  await dial.fill("14");
  await expect(page.locator("#nudge")).toContainText("Take some off");
  await dial.fill("10");
  await expect(line(page)).toContainText("7.6");
  await press(page, "How strong?");
  await dial.fill("20");
  await expect(page.locator("#body")).toContainText("it reaches the elbow");
  await dial.fill("42");
  await press(page, "Make it do something");
  await press(page, "Pull out one wet card");
  await expect(line(page)).toHaveText("Everything stops.");
  await press(page, "Put it back");
  await press(page, "Where does the push come from?");
  await press(page, "So what did it change?");
  await finish(page, errors);
});

test("Faraday: only a moving magnet makes a current", async ({ page }) => {
  const errors = await open(page, "faraday-coil"), dial = page.locator("#dial");
  await press(page, "Try it");
  await dial.fill("100");
  await expect(line(page)).toHaveText("It kicked, then went back to nothing.");
  await press(page, "Now pull it out");
  await dial.fill("0");
  await expect(line(page)).toHaveText("It kicked the other way.");
  await press(page, "Does speed matter?");
  await press(page, "Take two seconds");
  await press(page, "Take one second");
  await press(page, "Is it a rule?");
  await press(page, "Take half a second");
  await expect(line(page)).toContainText("12.");
  await press(page, "Use more wire");
  await press(page, "Two layers");
  await expect(page.locator("#body")).toContainText("2 × 6 = 12");
  await press(page, "Three layers");
  await press(page, "What did he do first?");
  await press(page, "Connect the battery");
  await expect(line(page)).toContainText("though the battery’s still on");
  await press(page, "Disconnect it");
  await press(page, "So what did it change?");
  await finish(page, errors);
});

test("Egypt’s builders: a pull gets a number, and pulls add up", async ({ page }) => {
  const errors = await open(page, "rods"), dial = page.locator("#dial");
  await expect(page.locator("#sofar")).toContainText("After Gilbert:");
  await press(page, "Measure a block");
  await expect(page.locator("#sofar")).toBeHidden();
  await dial.fill("7");
  await press(page, "Weigh something");
  await dial.fill("3");
  await press(page, "Is it a rule?");
  await dial.fill("6");
  await expect(line(page)).toHaveText("Six. Pulls add up.");
  await press(page, "So what did it change?");
  await expect(page.locator("#chain .recap li")).toHaveCount(5);
  expect(errors).toEqual([]);
});

test("Archimedes: weight times distance is 48 every time", async ({ page }) => {
  const errors = await open(page, "lever"), dial = page.locator("#dial");
  await press(page, "Try it");
  for (const [out, next] of [["48", "Write it down"], ["12", "Is it a rule?"], ["8", "So what did it change?"]]) {
    await dial.fill(out);
    await expect(page.locator(".sum")).toContainText("= 48");
    await press(page, next);
  }
  await expect(page.locator("#chain .recap li")).toHaveCount(5);
  expect(errors).toEqual([]);
});

test("Stevin: four on the long slope balance two on the short one", async ({ page }) => {
  const errors = await open(page, "wedge");
  await press(page, "Try it");
  await page.locator("#dial").fill("4");
  await press(page, "Why exactly double?");
  await press(page, "Let the four win");
  await press(page, "Let it be real");
  await press(page, "So what did it change?");
  await expect(page.locator("#chain .recap li")).toHaveCount(5);
  expect(errors).toEqual([]);
});

test("Schweigger: it says what is being counted, and that nobody could count it then", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("ink.path.v1", JSON.stringify({ beats: { schweigger: 3 }, done: [] })));
  const errors = await open(page, "schweigger"), body = page.locator("#body");
  await expect(body).toContainText("Nobody could see charge in 1820");
  await expect(body).toContainText("Each blue bead stands for one bit of it");
  await press(page, "Count for 2 seconds");
  await expect(line(page)).toHaveText("10 bits in 2 seconds.");
  await press(page, "Count for 4 seconds");
  await expect(page.locator(".sum")).toContainText("5 a second");
  await expect(body).toContainText("6 billion billion electrons every second");
  await expect(body).toContainText("weighing the metal");
  await press(page, "So what did it change?");
  await finish(page, errors);
});
