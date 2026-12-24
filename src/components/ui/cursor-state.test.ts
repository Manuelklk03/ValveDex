import { describe, expect, it } from "vitest";
import { getCursorState } from "./cursor-state";

// Simula closest(): el elemento «coincide» con los selectores que contienen alguna de sus marcas
const element = (...marks: string[]) =>
  ({
    closest: (selector: string) =>
      marks.some((mark) => selector.split(", ").includes(mark)) ? {} : null,
  }) as unknown as Element;

describe("getCursorState", () => {
  it("distingue enlace, texto, arrastre y desactivado", () => {
    expect(getCursorState(element("a[href]"), "")).toBe("link");
    expect(getCursorState(element("input"), "")).toBe("text");
    expect(getCursorState(element('input[type="range"]', "input"), "")).toBe(
      "grab",
    );
    expect(getCursorState(element("button", ":disabled"), "")).toBe("disabled");
  });

  it("sin control, sigue a la escena 3D", () => {
    expect(getCursorState(element(), "pointer")).toBe("link");
    expect(getCursorState(element(), "")).toBe("default");
  });
});
