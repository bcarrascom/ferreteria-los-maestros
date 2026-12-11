import { formatearFechaCorta } from "./fecha";

describe("formatearFechaCorta", () => {
  it("muestra la fecha en español de Chile sin correrse un día", () => {
    expect(formatearFechaCorta("2026-11-20")).toBe("20 de noviembre de 2026");
    expect(formatearFechaCorta("2026-12-01")).toBe("1 de diciembre de 2026");
  });
});
