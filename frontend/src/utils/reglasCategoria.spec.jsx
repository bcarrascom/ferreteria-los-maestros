import { validarCampoCategoria, validarCategoria } from "./reglasCategoria";

describe("reglas de categoría", () => {
  it("el nombre es obligatorio y tiene hasta 60 caracteres", () => {
    expect(validarCampoCategoria("nombre", "  ")).toBe("Ingresa el nombre de la categoría");
    expect(validarCampoCategoria("nombre", "a".repeat(60))).toBe("");
    expect(validarCampoCategoria("nombre", "a".repeat(61))).toBe("Máximo 60 caracteres");
  });

  it("la descripción es opcional, pero tiene hasta 255 caracteres", () => {
    expect(validarCampoCategoria("descripcion", "")).toBe("");
    expect(validarCampoCategoria("descripcion", "a".repeat(256))).toBe("Máximo 255 caracteres");
  });

  it("valida el formulario completo y devuelve solo los campos con error", () => {
    expect(validarCategoria({ nombre: "", descripcion: "" })).toEqual({ nombre: "Ingresa el nombre de la categoría" });
    expect(validarCategoria({ nombre: "Pinturas", descripcion: "Látex y esmaltes" })).toEqual({});
  });
});
