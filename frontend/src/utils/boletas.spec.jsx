import { datosEstado, formatearFecha } from "./boletas";

describe("utilidades de boletas", () => {
  it("traduce cada estado del backend a una etiqueta y un color", () => {
    expect(datosEstado("EN_PREPARACION")).toEqual({ etiqueta: "En preparación", color: "warning" });
    expect(datosEstado("ANULADA")).toEqual({ etiqueta: "Anulada", color: "danger" });
  });

  it("un estado desconocido se muestra tal cual, en gris", () => {
    expect(datosEstado("OTRO")).toEqual({ etiqueta: "OTRO", color: "secondary" });
  });

  it("formatea la fecha en español de Chile", () => {
    expect(formatearFecha("2026-12-06T10:15:30")).toMatch(/6 de diciembre de 2026/);
  });
});
