import { prepararComprador, validarCampoComprador, validarComprador } from "./comprador";

describe("validación del comprador invitado", () => {
  it("nombre y correo son obligatorios", () => {
    expect(validarCampoComprador("nombre", "   ")).toBe("Ingresa tu nombre");
    expect(validarCampoComprador("correo", "")).toBe("Ingresa tu correo");
  });

  it("rechaza más de 120 caracteres", () => {
    expect(validarCampoComprador("nombre", "a".repeat(121))).toBe("Máximo 120 caracteres");
    expect(validarCampoComprador("nombre", "a".repeat(120))).toBe("");
  });

  it("revisa el formato del correo", () => {
    expect(validarCampoComprador("correo", "juan@correo")).toMatch(/Formato de correo inválido/);
    expect(validarCampoComprador("correo", "juan@correo.cl")).toBe("");
  });

  it("el RUT es opcional, pero si se escribe debe tener el formato 12345678-5", () => {
    expect(validarCampoComprador("rut", "")).toBe("");
    expect(validarCampoComprador("rut", "12345678")).toMatch(/RUT inválido/);
    expect(validarCampoComprador("rut", "12.345.678-5")).toBe("");
  });

  it("validarComprador devuelve solo los campos con error", () => {
    expect(validarComprador({ nombre: "Juan", correo: "malo", rut: "" })).toEqual({
      correo: expect.stringMatching(/Formato/),
    });
    expect(validarComprador({ nombre: "Juan", correo: "juan@correo.cl", rut: "" })).toEqual({});
  });

  it("prepararComprador limpia espacios, normaliza el RUT y omite el RUT vacío", () => {
    expect(prepararComprador({ nombre: " Juan ", correo: "juan@correo.cl ", rut: "12.345.678-5" })).toEqual({
      nombre: "Juan",
      correo: "juan@correo.cl",
      rut: "12345678-5",
    });
    expect(prepararComprador({ nombre: "Juan", correo: "juan@correo.cl", rut: "" })).not.toHaveProperty("rut");
  });
});
