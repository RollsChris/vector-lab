import fs from "node:fs";
import vm from "node:vm";
import { expect, test } from "@playwright/test";

test("the live radar sweeps a pretend room, and can show only what's new", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/electronics/bench-builds.html#radar/Next");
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

test("a board on the Wi-Fi hands out the radar and streams its readings", async ({ page }) => {
  const js = fs.readFileSync("public/electronics/builds/wifi-radar.js", "utf8");
  const window = { bench: {}, circuits: {} as Record<string, { code: { main: string } }> };
  vm.runInNewContext(js, { window });
  const handedOut = /PAGE\[\] = R"\(([\s\S]*?)\)";/.exec(window.circuits["wifi-radar"].code.main)![1];
  await page.route("http://192.168.1.50/**", (route) => route.request().url() === "http://192.168.1.50/" ? route.fulfill({ contentType: "text/html", body: handedOut }) : route.fulfill({ status: 404, body: "" }));
  await page.route("https://math-lab-delta.vercel.app/electronics/radar.html", (route) => route.fulfill({ contentType: "text/html", headers: { "Access-Control-Allow-Origin": "*" }, body: fs.readFileSync("public/electronics/radar.html", "utf8") }));
  const sent: string[] = [];
  await page.routeWebSocket("ws://192.168.1.50:81/", (ws) => {
    ws.onMessage((m) => { sent.push(String(m)); if (String(m).includes("g")) for (const angle of [82, 86, 90, 94, 98, 102, 106]) ws.send(`angle:${angle},cm:${angle < 100 ? "60.0" : "-1"}\n`); });
    ws.send("ready\n");
  });
  await page.goto("http://192.168.1.50/");
  await expect(page.locator("#go")).toBeEnabled();
  await page.locator("#go").click();
  await expect(page.locator("#cm")).toHaveText("60 cm");
  expect(sent.join("")).toContain("g");
});

test("the Wi-Fi radar guide shows its schematic, and what a wrong resistor does", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/electronics/bench-builds.html#wifi-radar/Goal/2");
  await expect(page.locator("#panel")).toContainText("Not built yet");
  await page.getByRole("tab", { name: "Build" }).click();
  await page.getByRole("button", { name: "Got them" }).click();
  await page.getByRole("button", { name: "Schematic" }).click();
  await expect(page.locator("#picture")).toContainText("NodeMCU");
  await page.getByRole("tab", { name: "Plan" }).click();
  await page.getByRole("button", { name: /Three resistors/ }).click();
  // 5 V over 1 k and 2 k leaves 3.3 V; over 1 k and 5 k it is 4.2 V.
  await expect(page.locator("#says")).toContainText("3.3 V. Safe");
  await page.getByLabel(/Resistance below D5/).fill("5");
  await expect(page.locator("#says")).toContainText("4.2 V. Too much");
  await page.getByRole("button", { name: /One board does it all/ }).click();
  await page.locator("#panel").getByRole("link", { name: "NodeMCU board" }).click();
  await expect(page.locator("h1")).toContainText("ESP8266");
  // The same sum is on that page's Divider tab, with a way back to the radar.
  await page.getByRole("tab", { name: "Divider" }).click();
  await page.getByRole("button", { name: /With 1 kΩ resistors/ }).click();
  await expect(page.locator("#says")).toContainText("3.3 V");
  await expect(page.getByRole("link", { name: "Used in radar over Wi-Fi →" })).toBeVisible();
  await page.locator("#low").fill("1");
  await expect(page.locator("#says")).toContainText("2.5 V");
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});
