import { beforeEach, describe, expect, it } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
// @ts-expect-error plain JS script
import { add } from "../scripts/add.mjs";

let dir: string;
const read = (name: string) => fs.readFileSync(path.join(dir, name), "utf8");

beforeEach(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), "lab-add-"));
  fs.copyFileSync(path.resolve(__dirname, "../public/site-bar.js"), path.join(dir, "site-bar.js"));
});

describe("npm run add", () => {
  it("makes a subject that the bar and home page can see", () => {
    add(dir, "C# & .NET");
    expect(read("site-bar.js")).toContain('{ id: "c-net", name: "C# & .NET", href: "/c-net/index.html", blurb: "" },');
    expect(read("c-net/index.html")).toContain("<h1>C# &amp; .NET</h1>");
    expect(JSON.parse(read("c-net/catalogue.json"))).toEqual([]);
  });

  it("adds searchable pages to a subject", () => {
    add(dir, "Programming", "Recursion");
    add(dir, "Programming", "Big O");
    expect(JSON.parse(read("programming/catalogue.json"))).toEqual([
      { kind: "Lesson", name: "Recursion", words: "", href: "recursion.html" },
      { kind: "Lesson", name: "Big O", words: "", href: "big-o.html" },
    ]);
    expect(read("programming/recursion.html")).toContain('id="got-it"');
    expect(read("site-bar.js").match(/id: "programming"/g)).toHaveLength(1);
  });

  it("never overwrites a page", () => {
    add(dir, "Programming", "Recursion");
    fs.writeFileSync(path.join(dir, "programming/recursion.html"), "my work");
    expect(() => add(dir, "Programming", "Recursion")).toThrow(/already exists/);
    expect(read("programming/recursion.html")).toBe("my work");
    expect(JSON.parse(read("programming/catalogue.json"))).toHaveLength(1);
  });

  it("explains itself when it can't help", () => {
    expect(() => add(dir)).toThrow(/Say what to add/);
    expect(() => add(dir, "Maths", "Knots")).toThrow(/src\/lessons/);
  });
});
