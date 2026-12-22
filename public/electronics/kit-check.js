// Checks a build's needs against parts-data.js and shows have / check / get.
// A need is {part: id in the parts list, or none if it isn't owned, qty, name, note, value: true when its value must be read first}.
{
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
  const byId = new Map(window.partsList.map((p) => [p.id, p]));
  const R = (qty, name) => ({ part: "res-box", qty, name: name + " resistor", value: true });
  const get = (qty, name, note) => ({ qty, name, note });
  const scope = [{ part: "scope", qty: 1 }, { part: "sig-gen", qty: 1 }];
  const psu = { part: "bench-psu", qty: 1 };
  const nF100 = { part: "capset", qty: 1, name: "100 nF capacitor", note: "From the Velleman set." };

  const builds = {
    "volume-control": [{ part: "pot10k", qty: 1 }, R(1, "1 kΩ"), ...scope],
    "5-v-supply": [
      get(1, "L7805CV regulator", "Or skip this stage: the bench supply set to 5 V, 80 mA limit, does the same job for 03 to 06."),
      { part: "capset", qty: 3, name: "100 nF capacitors, side by side", note: "Three make 300 nF, close to the 330 nF asked for." },
      nF100, R(1, "1 kΩ"), get(1, "100 Ω, 1 W resistor", "The power rating matters here."), psu],
    "transistor-buffer": [
      { part: "pn2222", qty: 1, note: "Stands in for the 2N3904. Check its own leg order." },
      R(2, "47 kΩ"), R(1, "2.2 kΩ"), R(1, "1 kΩ"), nF100, get(1, "1 µF film capacitor"), get(1, "10 µF electrolytic capacitor"), ...scope, psu],
    "op-amp-preamp": [
      get(1, "MCP6002 op-amp"), R(2, "47 kΩ"), R(3, "10 kΩ"), nF100, get(1, "1 µF film capacitor"), get(1, "10 µF electrolytic capacitor"), ...scope, psu],
    "tone-control": [
      get(1, "MCP6002 op-amp", "The spare half of the one in the preamp."), { part: "pot10k", qty: 1, note: "It has to be a second one if the volume knob stays connected." },
      R(1, "1 kΩ"), { part: "capset", qty: 1, name: "10 nF capacitor", note: "From the Velleman set." }, ...scope],
    "speaker-amplifier": [
      get(1, "LM386N-1 amplifier"), get(1, "8 Ω speaker, 0.5 W or more"), get(1, "8.2 Ω, 1 W resistor"), get(1, "1 µF film capacitor"),
      get(1, "470 µF electrolytic capacitor"), get(1, "220 µF electrolytic capacitor"), nF100,
      { part: "capset", qty: 1, name: "47 nF capacitor", note: "Ceramic from the Velleman set, in place of film." }, R(1, "10 Ω"), ...scope, psu],
    "ghost-finder": [
      { part: "pn2222", qty: 3, note: "Stands in for the 2N3904. It needs a chain of three." }, R(1, "1 MΩ"), R(1, "680 Ω"),
      { part: "leds", qty: 1, name: "Red LED" }, { part: "bat9", qty: 1 }, { part: "clip9", qty: 1 }],
  };
  for (const b of window.buildGuides ?? []) builds[b.id] = b.needs;

  function state(need) {
    const part = byId.get(need.part);
    if (!part) return ["get", "Get"];
    if (part.qty != null && part.qty < need.qty && part.type !== "Capacitors") return ["get", `Get ${need.qty - part.qty} more`];
    if (!part.seen) return ["check", "Find it"];
    if (need.value) return ["check", "Check the box"];
    if (part.qty == null) return ["check", "Count them"];
    return ["have", "Have"];
  }
  const tally = (id) => {
    const states = builds[id].map((n) => state(n)[0]);
    const n = (s) => states.filter((x) => x === s).length;
    return { have: n("have"), check: n("check"), get: n("get"), total: states.length };
  };
  const summary = (id) => {
    const t = tally(id);
    const words = t.get ? `${t.get} to get` : t.check ? `${t.check} to check` : "Everything is here";
    return `<span class="kit ${t.get ? "get" : t.check ? "check" : "have"}">${words}</span>`;
  };
  const list = (id) => `<ul class="kitlist">${builds[id].map((need) => {
    const [kind, words] = state(need);
    return `<li><span class="kit ${kind}">${words}</span><span>${esc(need.qty)} × ${esc(need.name ?? byId.get(need.part)?.name)}${need.note ? `<small>${esc(need.note)}</small>` : ""}</span></li>`;
  }).join("")}</ul>`;
  window.kitCheck = { builds, state, tally, summary, list };

  const style = document.createElement("style");
  style.textContent = `.kit{display:inline-block;font:12px/1.5 "JetBrains Mono",Consolas,monospace;border:1px solid;border-radius:20px;padding:1px 10px;white-space:nowrap}
.kit.have{color:#6fd6a4;border-color:#2c6a50}.kit.check{color:#e9c349;border-color:#6d5f2b}.kit.get{color:#9fb3c2;border-color:#3a4a5b}
.kitlist{list-style:none;margin:14px 0 0;padding:0}.kitlist li{display:grid;grid-template-columns:128px minmax(0,1fr);gap:12px;align-items:start;margin:0;padding:9px 0;border-bottom:1px solid #213040}.kitlist li:last-child{border:0}.kitlist .kit{justify-self:start}
main .kitlist small{display:block;color:#9cb4c6;font:13px/1.5 Inter,"Segoe UI",sans-serif}`;
  document.head.append(style);

  // On a build guide: put the check above its parts list. On the projects page: badge each card.
  const page = location.pathname.split("/").pop().replace(/\.html$/, "");
  if (builds[page]) {
    document.getElementById("parts")?.insertAdjacentHTML("beforebegin", `<div class="module" id="kit"><div class="tag">Checked against the parts list</div><h2>What’s already here</h2>${list(page)}<p style="margin:14px 0 0"><a href="parts.html">See the parts list →</a></p></div>`);
  }
  for (const card of document.querySelectorAll("a[href$='.html'],a[data-build]")) {
    const id = card.dataset.build ?? card.getAttribute("href").replace(".html", "");
    if (page === "projects" && builds[id]) card.querySelector(".tag")?.insertAdjacentHTML("afterend", `<div style="margin:8px 0">${summary(id)}</div>`);
  }
}
