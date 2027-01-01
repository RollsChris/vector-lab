import { expect, test } from "@playwright/test";

/** Every one-screen part page: each tab, each choice on it, at laptop, monitor and phone sizes. */
const PAGES: Record<string, string> = {
  ne555: "sensors.html#ne555", rc: "rc-circuit.html",
  hcsr04: "sensors.html#hcsr04", dht11: "sensors.html#dht11", ls90: "sensors.html#ls90", nand: "sensors.html#nand", relay: "sensors.html#relay", fc66: "sensors.html#fc66",
  esp8266: "sensors.html#esp8266", esp32: "sensors.html#esp32", capacitor: "sensors.html#capacitor",
  dice: "dice.html", safety: "bench-safety.html", twolights: "two-lights.html", "night-light": "night-light.html", motordivider: "motor-on-a-divider.html",
  parking: "bench-builds.html#parking", weather: "bench-builds.html#weather", radar: "bench-builds.html#radar", "wifi-radar": "bench-builds.html#wifi-radar", "warm-fan": "bench-builds.html#warm-fan",
  "door-alarm": "bench-builds.html#door-alarm", "bare-chip": "bench-builds.html#bare-chip", wireless: "bench-builds.html#wireless", "doorbell-camera": "bench-builds.html#doorbell-camera",
  led: "inside-an-led.html", diode: "inside-a-diode.html", power: "breadboard-power-module.html",
};
const only = process.env.PART?.split(",");

for (const [id, url] of Object.entries(PAGES)) {
  if (only && !only.includes(id)) continue;
  for (const [width, height] of [[1280, 720], [1920, 1080], [390, 844]]) {
    test(`${id} fits on one screen at ${width}`, async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
      page.on("response", (r) => { if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`); });
      await page.setViewportSize({ width, height });
      await page.goto(`/electronics/${url}`);
      const problems: string[] = [];
      const check = async (where: string) => {
        const [down, across, panel, bad, off] = await page.evaluate(() => {
          const root = document.documentElement, box = document.querySelector("#panel")!, svg = document.querySelector("#picture svg")!, r = svg.getBoundingClientRect();
          const said = document.querySelector("main")!.textContent + svg.outerHTML;
          return [root.scrollHeight - innerHeight, root.scrollWidth - innerWidth, box.scrollHeight - box.clientHeight, /NaN|undefined|Infinity|\[object/.exec(said)?.[0] ?? "", r.bottom > innerHeight + 1 || r.right > innerWidth + 1 || r.width < 200];
        });
        if (Number(down) > 0 || Number(across) > 0 || Number(panel) > 0) problems.push(`${where}: too big by ${down} down, ${across} across, ${panel} in the panel`);
        if (bad) problems.push(`${where}: shows ${bad}`);
        if (off) problems.push(`${where}: the picture is off the screen`);
      };
      const tabs = page.getByRole("tab"), count = await tabs.count();
      expect(count, "it has tabs").toBeGreaterThan(3);
      for (let t = 0; t < count; t++) {
        await tabs.nth(t).click();
        const name = await tabs.nth(t).textContent();
        if (name === "Example" || name === "Build") {
          await check("Build, the parts");
          await page.getByRole("button", { name: "Got them" }).click();
          for (let n = 1; await page.getByRole("button", { name: /^(Next|Switched on)$/ }).count(); n++) {
            await check(`Build, step ${n}`);
            await page.getByRole("button", { name: /^(Next|Switched on)$/ }).click();
          }
          await check("Build, finished");
          for (const view of ["Schematic", /^(Breadboard|Wiring)$/]) { await page.getByRole("button", { name: view }).click(); await check(`Build, ${view}`); }
          for (const view of ["Currents", "Scope"]) {
            const button = page.getByRole("button", { name: view, exact: true });
            if (view === "Scope") expect(await button.count(), "it has a Scope view").toBe(1);
            if (!await button.count()) continue;
            await button.click();
            for (let p = 0; p < await page.locator("#panel [data-pick]").count(); p++) { await page.locator(`#panel [data-pick="${p}"]`).click(); await check(`${view}, choice ${p + 1}`); }
          }
          continue;
        }
        const picks = await page.locator("#panel [data-pick]").count();
        if (!picks) await check(name!);
        // Pins has Back and Next as well as a button for each pin, so go by the number on it.
        const numbers = await page.locator("#panel [data-pick]").evaluateAll((all) => [...new Set(all.map((b) => (b as HTMLElement).dataset.pick!))]);
        for (const p of name === "Pins" ? await page.locator("#panel .pips [data-pick]").evaluateAll((all) => all.map((b) => (b as HTMLElement).dataset.pick!)) : numbers) {
          await page.locator(`#panel [data-pick="${p}"]`).first().click();
          await check(`${name}, choice ${Number(p) + 1}`);
          const sliders = await page.locator("#panel input[type=range]").evaluateAll((all) => all.map((s) => s.id));
          for (const s of sliders) for (const end of ["min", "max"]) {
            const slider = page.locator(`#panel input[id="${s}"]`);
            await slider.fill((await slider.getAttribute(end))!);
            await check(`${name}, choice ${Number(p) + 1}, ${s} at its ${end}`);
          }
        }
      }
      expect(problems).toEqual([]);
      expect(errors).toEqual([]);
    });
  }
}
