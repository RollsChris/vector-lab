import type { Fn1 } from "./expr";

/** Coefficients known exactly: the k-th slope at a, already divided by k!. */
const EXACT: Record<string, (a: number, k: number) => number> = {
  "sin(x)": (a, k) => Math.sin(a + (k * Math.PI) / 2) / factorial(k),
  "exp(x)": (a, k) => Math.exp(a) / factorial(k),
  "1/(1-x)": (a, k) => 1 / (1 - a) ** (k + 1),
  "log(1+x)": (a, k) => (k === 0 ? Math.log(1 + a) : (k % 2 ? 1 : -1) / (k * (1 + a) ** k)),
};
const exact = (expr: string) => EXACT[expr.replace(/\s+/g, "")];

/** The highest degree worth drawing. Slopes of slopes estimated by subtraction lose their digits fast, so a typed formula stops at 4. */
export const mostTerms = (expr: string): number => (exact(expr) ? 12 : 4);

/** The Taylor coefficients of f about a, lowest power first. Empty when f has no value at a. */
export function taylorCoefficients(expr: string, f: Fn1, a: number, n: number): number[] {
  if (!Number.isFinite(f(a))) return [];
  const rule = exact(expr);
  const all = Array.from({ length: Math.min(n, mostTerms(expr)) + 1 }, (_, k) => (rule ? rule(a, k) : slope(f, a, k) / factorial(k)));
  return all.every(Number.isFinite) ? all : [];
}

/** The polynomial's height at x. */
export const taylorAt = (coefficients: number[], a: number, x: number): number =>
  coefficients.length ? coefficients.reduceRight((sum, c) => sum * (x - a) + c, 0) : NaN;

/** The k-th slope, estimated by central differences. */
function slope(f: Fn1, x: number, k: number): number {
  if (k === 0) return f(x);
  const h = k < 3 ? 1e-3 : 1e-2;
  let sum = 0, ways = 1;
  for (let i = 0; i <= k; i++) {
    sum += (i % 2 ? -1 : 1) * ways * f(x + (k / 2 - i) * h);
    ways = (ways * (k - i)) / (i + 1);
  }
  return sum / h ** k;
}

function factorial(n: number): number {
  let result = 1;
  for (let i = 2; i <= n; i++) result *= i;
  return result;
}
