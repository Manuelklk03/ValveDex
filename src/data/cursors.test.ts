import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const dir = path.join(process.cwd(), "public", "cursors");

describe("cursores", () => {
  it("cada cursor dibuja algo y el de enlace se distingue del normal", () => {
    const files = readdirSync(dir);
    expect(files).toHaveLength(10);
    for (const file of files.filter((name) => !name.endsWith("-link.svg"))) {
      const base = readFileSync(path.join(dir, file), "utf8");
      const link = readFileSync(
        path.join(dir, file.replace(".svg", "-link.svg")),
        "utf8",
      );
      for (const svg of [base, link])
        expect(svg).toMatch(/<(path|circle|ellipse)/);
      expect(link).not.toBe(base);
    }
  });
});
