import { validarCampoContacto, validarContacto } from "./contacto";

describe("reglas del formulario de contacto", () => {
  it("los tres campos son obligatorios", () => {
    expect(validarContacto({ nombre: " ", correo: "", comentario: "" })).toEqual({
      nombre: "Ingresa tu nombre",
      correo: "Ingresa tu correo",
      comentario: "Escribe tu consulta",
    });
  });

  it("el correo debe tener formato válido", () => {
    expect(validarCampoContacto("correo", "juan@correo")).toMatch(/Formato de correo inválido/);
  });

  it("respeta el máximo de cada campo: 100 para nombre y correo, 500 para el comentario", () => {
    expect(validarCampoContacto("nombre", "a".repeat(101))).toBe("Máximo 100 caracteres");
    expect(validarCampoContacto("comentario", "a".repeat(500))).toBe("");
    expect(validarCampoContacto("comentario", "a".repeat(501))).toBe("Máximo 500 caracteres");
  });

  it("con datos correctos no hay errores", () => {
    expect(validarContacto({ nombre: "Juan Pérez", correo: "juan@correo.cl", comentario: "¿Tienen cemento blanco?" }))
      .toEqual({});
  });
});
