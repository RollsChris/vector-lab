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
    add(dir, "Woodwork", "Recursion");
    add(dir, "Woodwork", "Big O");
    expect(JSON.parse(read("woodwork/catalogue.json"))).toEqual([
      { kind: "Lesson", name: "Recursion", words: "", href: "recursion.html" },
      { kind: "Lesson", name: "Big O", words: "", href: "big-o.html" },
    ]);
    expect(read("woodwork/recursion.html")).toContain('id="got-it"');
    expect(read("site-bar.js").match(/id: "woodwork"/g)).toHaveLength(1);
  });

  it("never overwrites a page", () => {
    add(dir, "Woodwork", "Recursion");
    fs.writeFileSync(path.join(dir, "woodwork/recursion.html"), "my work");
    expect(() => add(dir, "Woodwork", "Recursion")).toThrow(/already exists/);
    expect(read("woodwork/recursion.html")).toBe("my work");
    expect(JSON.parse(read("woodwork/catalogue.json"))).toHaveLength(1);
  });

  it("explains itself when it can't help", () => {
    expect(() => add(dir)).toThrow(/Say what to add/);
    expect(() => add(dir, "Maths", "Knots")).toThrow(/src\/lessons/);
  });
});
