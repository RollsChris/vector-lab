/** The picture at the top: one curve that is both an exponential and a charging capacitor. */
const LEFT = 48;
const RIGHT = 500;
const TOP = 28;
const BOTTOM = 214;
const SPAN_MS = 3;
const CAPACITOR_UF = 0.1;

export function startCurve(): void {
  const svg = document.getElementById("curve")!;
  const slider = document.getElementById("ohms") as HTMLInputElement;
  const x = (ms: number) => LEFT + (ms / SPAN_MS) * (RIGHT - LEFT);
  const y = (level: number) => BOTTOM - level * (BOTTOM - TOP);
  const level = (ms: number, tau: number) => 1 - Math.exp(-ms / tau);
  let tau = 1;

  svg.innerHTML = `
    <path class="axis" d="M${LEFT} ${TOP - 8}V${BOTTOM}H${RIGHT}" fill="none"/>
    <text x="${LEFT - 10}" y="${TOP + 4}" text-anchor="end">5 V</text>
    <text x="${LEFT - 10}" y="${BOTTOM + 4}" text-anchor="end">0</text>
    <text x="${RIGHT}" y="${BOTTOM + 24}" text-anchor="end">${SPAN_MS} ms</text>
    <path class="guide" fill="none"/><text class="tau"></text>
    <path class="line"/><circle class="dot" r="5"/>`;
  const line = svg.querySelector(".line")!;
  const guide = svg.querySelector(".guide")!;
  const label = svg.querySelector(".tau")!;
  const dot = svg.querySelector(".dot")!;

  const place = (ms: number) => {
    dot.setAttribute("cx", String(x(ms)));
    dot.setAttribute("cy", String(y(level(ms, tau))));
  };
  const draw = () => {
    const kiloohms = slider.valueAsNumber;
    tau = kiloohms * CAPACITOR_UF;
    const points = Array.from({ length: 121 }, (_, i) => (i / 120) * SPAN_MS);
    line.setAttribute("d", "M" + points.map((ms) => `${x(ms).toFixed(1)} ${y(level(ms, tau)).toFixed(1)}`).join("L"));
    guide.setAttribute("d", `M${LEFT} ${y(level(tau, tau))}H${x(tau)}V${BOTTOM}`);
    label.setAttribute("x", String(x(tau) + 10));
    label.setAttribute("y", String(BOTTOM - 12));
    label.textContent = `τ = ${tau.toFixed(2)} ms, 63% there`;
    document.getElementById("ohmsOut")!.textContent = `${kiloohms} kΩ`;
    document.getElementById("curveBench")!.textContent = `A 100 nF capacitor charging through ${kiloohms}\u00a0kΩ`;
    place(tau);
  };
  slider.addEventListener("input", draw);
  draw();

  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const tick = (now: number) => {
    place(Math.min(((now / 1000) % 4) / 3, 1) * SPAN_MS);
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
