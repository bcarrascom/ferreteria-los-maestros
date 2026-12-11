import { esCorreoValido } from "./correo";

describe("esCorreoValido", () => {
  it("acepta un correo con @ y dominio", () => {
    expect(esCorreoValido("juan@correo.cl")).toBe(true);
  });

  it("rechaza correos sin @, sin dominio o con espacios", () => {
    expect(esCorreoValido("juan.correo.cl")).toBe(false);
    expect(esCorreoValido("juan@correo")).toBe(false);
    expect(esCorreoValido("juan perez@correo.cl")).toBe(false);
  });
});
