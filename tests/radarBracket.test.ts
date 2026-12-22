import { describe, expect, it } from "vitest";
import { screwFit } from "../src/radarBracket/fit";

/** Foot 2.2 mm under the head + arm 1.6 mm = 3.8 mm before a tip shows. Collar is 2.7 mm below the arm, case 6.7 mm. */
describe("the screws that hold the bracket to the servo's arm", () => {
  it("says a 3 mm screw is too short to hold", () => {
    expect(screwFit(3, 12).kind).toBe("short");
  });
  it("lets an 8 mm screw through in an outer hole", () => {
    const fit = screwFit(8, 12);
    expect(fit.kind).toBe("clear");
    expect(fit.poke).toBeCloseTo(4.2);
    expect(fit.gap).toBeCloseTo(2.5);
  });
  it("catches the same screw scraping the bump from an inner hole", () => {
    const fit = screwFit(8, 7);
    expect(fit.kind).toBe("hits");
    expect(fit.on).toContain("bump");
  });
  it("catches a 12 mm screw reaching the case even in an outer hole", () => {
    expect(screwFit(12, 12)).toMatchObject({ kind: "hits", on: "the top of the case" });
  });
  it("is happy with a 6 mm screw in any hole", () => {
    for (let out = 7; out <= 13; out++) expect(screwFit(6, out).kind, `${out}`).toBe("clear");
  });
});
