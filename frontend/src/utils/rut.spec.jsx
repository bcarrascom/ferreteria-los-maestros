// src/utils/rut.spec.jsx
import { esRutValido, normalizarRut } from "./rut";

describe("RUT", () => {
  it("acepta un RUT bien escrito con y sin puntos", () => {
    expect(esRutValido("12345678-5")).toBe(true);
    expect(esRutValido("12.345.678-5")).toBe(true);
    expect(esRutValido("1234567-8")).toBe(true);
  });

  it("acepta la K en minúscula", () => {
    expect(normalizarRut("10.000.013-k")).toBe("10000013-K");
    expect(esRutValido("10000013-k")).toBe(true);
  });

  it("los RUT de los usuarios de demo son válidos", () => {
    expect(esRutValido("11111111-1")).toBe(true);
    expect(esRutValido("22222222-2")).toBe(true);
    expect(esRutValido("33333333-3")).toBe(true);
  });

  it("rechaza vacío y formatos incorrectos", () => {
    expect(esRutValido("")).toBe(false);
    expect(esRutValido("12345678")).toBe(false); // sin guion
    expect(esRutValido("123456-7")).toBe(false); // muy corto
    expect(esRutValido("123456789-0")).toBe(false); // muy largo
    expect(esRutValido("12345678-X")).toBe(false); // verificador que no es número ni K
    expect(esRutValido("abc-5")).toBe(false);
  });
});
