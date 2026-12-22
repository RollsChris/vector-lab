/**
 * Places where two subjects explain the same thing. Add a row to join any two pages;
 * the names shown come from the catalogues. `tests/home.test.ts` checks both links land.
 */
export interface Bridge {
  from: string;
  to: string;
  why: string;
}

export const BRIDGES: readonly Bridge[] = [
  { from: "/maths/index.html#number-sense-fractions", to: "/electronics/circuit-analysis.html#lab-10", why: "Two resistors side by side is adding fractions: 1/R = 1/R1 + 1/R2." },
  { from: "/maths/index.html#rearranging-equations", to: "/electronics/circuit-analysis.html#lab-9", why: "Choosing a resistor means getting R on its own on one side." },
  { from: "/maths/index.html#simultaneous-equations", to: "/electronics/circuit-analysis.html#lab-7", why: "Two loops give two equations. Solve them together to get both currents." },
  { from: "/maths/index.html#exponential-log-graphs", to: "/electronics/electronics-bench-lab.html#lab-6", why: "A charging capacitor draws this curve on your scope." },
  { from: "/maths/index.html#differentiation", to: "/electronics/electronics-bench-lab.html#lab-9", why: "A coil’s voltage follows how fast its current is changing. That’s a slope." },
  { from: "/maths/index.html#waveforms", to: "/electronics/electronics-bench-lab.html#lab-7", why: "Amplitude, frequency and phase are sliders in one and scope readings in the other." },
  { from: "/maths/index.html#complex-numbers", to: "/electronics/electronics-bench-lab.html#lab-10", why: "Coils and capacitors push in opposite directions. At resonance they cancel." },
];
