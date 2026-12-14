import { validarAcceso, validarCampoAcceso } from "./acceso";

describe("validación del inicio de sesión", () => {
  it("el correo es obligatorio y debe tener formato válido", () => {
    expect(validarCampoAcceso("correo", "   ")).toBe("Ingresa tu correo");
    expect(validarCampoAcceso("correo", "admin@ferreteria")).toMatch(/Formato de correo inválido/);
    expect(validarCampoAcceso("correo", " admin@ferreteria.cl ")).toBe("");
  });

  it("el correo admite hasta 120 caracteres", () => {
    const largo = `${"a".repeat(112)}@correo.cl`;    // 122 caracteres
    expect(validarCampoAcceso("correo", largo)).toBe("Máximo 120 caracteres");
  });

  it("la contraseña solo es obligatoria: su largo no se revisa al ingresar", () => {
    expect(validarCampoAcceso("password", "")).toBe("Ingresa tu contraseña");
    expect(validarCampoAcceso("password", "abc")).toBe("");
  });

  it("validarAcceso devuelve solo los campos con error", () => {
    expect(validarAcceso({ correo: "", password: "x" })).toEqual({ correo: "Ingresa tu correo" });
    expect(validarAcceso({ correo: "admin@ferreteria.cl", password: "x" })).toEqual({});
  });
});
