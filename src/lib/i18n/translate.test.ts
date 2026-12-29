import { describe, expect, it } from "vitest";
import { createTranslator, localePath, stripLocale } from "./translate";

describe("i18n", () => {
  it("translates with values and falls back to Spanish", () => {
    const t = createTranslator("en", { "{n} fichas": "{n} entries" });
    expect(t("{n} fichas", { n: 3 })).toBe("3 entries");
    expect(t("sin traducir")).toBe("sin traducir");
    expect(createTranslator("es", { a: "b" })("a")).toBe("a");
  });

  it("adds the prefix only for English internal links", () => {
    expect(localePath("es", "/valve")).toBe("/valve");
    expect(localePath("en", "/")).toBe("/en");
    expect(localePath("en", "/?universo=portal")).toBe("/en?universo=portal");
    expect(localePath("en", "/valve")).toBe("/en/valve");
    expect(localePath("en", "/en/valve")).toBe("/en/valve");
    expect(localePath("en", "#top")).toBe("#top");
  });

  it("strips both prefixes", () => {
    expect(stripLocale("/en/universos/portal")).toBe("/universos/portal");
    expect(stripLocale("/es")).toBe("/");
    expect(stripLocale("/explorar")).toBe("/explorar");
    expect(stripLocale("/english")).toBe("/english");
  });
});
