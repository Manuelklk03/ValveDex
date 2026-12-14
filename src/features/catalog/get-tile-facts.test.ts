import { describe, expect, it } from "vitest";
import { getEntries } from "@/features/catalog/get-entries";
import { getTileFacts } from "./get-entry-facts";

describe("datos de una tarjeta de apartado", () => {
  const find = (id: string) => {
    const entry = getEntries().find((item) => item.id === id);
    if (!entry) throw new Error(`Falta la ficha ${id}`);
    return entry;
  };

  it("quita el paréntesis de la etiqueta y conserva el valor", () => {
    const labels = getTileFacts(find("crowbar"), 10).map((fact) => fact.label);

    expect(labels).toContain("Daño");
    expect(labels.some((label) => label.includes("("))).toBe(false);
  });

  it("no pasa del máximo pedido", () => {
    expect(getTileFacts(find("crowbar"), 2)).toHaveLength(2);
  });

  it("una ficha sin datos devuelve una lista vacía", () => {
    expect(getTileFacts(find("goldsrc-engine"))).toEqual([]);
  });
});
