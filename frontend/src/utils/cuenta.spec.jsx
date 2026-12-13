import { validarCampoCuenta, validarCuenta } from "./cuenta";

const cuentaValida = {
  rut: "12.345.678-5",
  nombre: "María",
  apellidos: "Soto Díaz",
  correo: "maria@correo.cl",
  password: "Clave2026x",
  confirmacion: "Clave2026x",
  telefono: "",
  region: "",
  comuna: "",
  direccion: "",
};

// Valida un solo campo con el resto de la cuenta válida
function validar(campo, valor) {
  return validarCampoCuenta(campo, { ...cuentaValida, [campo]: valor });
}

describe("validación de una cuenta", () => {
  it("RUT, nombre, apellidos, correo, contraseña y confirmación son obligatorios", () => {
    expect(validar("rut", "")).toBe("Ingresa tu RUT");
    expect(validar("nombre", "   ")).toBe("Ingresa tu nombre");
    expect(validar("apellidos", "")).toBe("Ingresa tus apellidos");
    expect(validar("correo", "")).toBe("Ingresa tu correo");
    expect(validar("password", "")).toBe("Ingresa una contraseña");
    expect(validar("confirmacion", "")).toBe("Repite la contraseña");
  });

  it("los datos de despacho son opcionales, pero tienen largo máximo", () => {
    expect(validar("telefono", "")).toBe("");
    expect(validar("telefono", "9".repeat(21))).toBe("Máximo 20 caracteres");
    expect(validar("direccion", "a".repeat(150))).toBe("");
    expect(validar("direccion", "a".repeat(151))).toBe("Máximo 150 caracteres");
  });

  it("aplica los mismos largos máximos que ms-usuarios", () => {
    expect(validar("nombre", "a".repeat(61))).toBe("Máximo 60 caracteres");
    expect(validar("apellidos", "a".repeat(81))).toBe("Máximo 80 caracteres");
  });

  it("revisa el formato del RUT y del correo", () => {
    expect(validar("rut", "12345678")).toMatch(/RUT inválido/);
    expect(validar("rut", "12.345.678-k")).toBe("");
    expect(validar("correo", "maria@correo")).toMatch(/Formato de correo inválido/);
  });

  it("la contraseña necesita entre 8 y 64 caracteres, una letra y un número", () => {
    expect(validar("password", "Clave1")).toMatch(/entre 8 y 64/);
    expect(validar("password", "soloLetras")).toMatch(/entre 8 y 64/);
    expect(validar("password", "12345678")).toMatch(/entre 8 y 64/);
    expect(validar("password", "a1" + "x".repeat(63))).toBe("Máximo 64 caracteres");
    expect(validar("password", "Clave2026x")).toBe("");
  });

  it("la confirmación debe ser igual a la contraseña", () => {
    expect(validar("confirmacion", "Otra2026x")).toBe("Las contraseñas no coinciden");
    expect(validar("confirmacion", "Clave2026x")).toBe("");
  });

  it("validarCuenta devuelve solo los campos con error", () => {
    expect(validarCuenta(cuentaValida)).toEqual({});
    expect(validarCuenta({ ...cuentaValida, correo: "malo", confirmacion: "" })).toEqual({
      correo: expect.stringMatching(/Formato/),
      confirmacion: "Repite la contraseña",
    });
  });
});
