// Reglas de los datos de una cuenta. Son las mismas que aplica ms-usuarios
// (UsuarioRegistro y PATRON_PASSWORD en UsuarioService). En el front sirven para avisar
// mientras se escribe: el backend vuelve a validar y además revisa que correo y RUT no se repitan.
import { esCorreoValido } from "./correo";
import { esRutValido } from "./rut";

export const MAXIMOS_CUENTA = {
  nombre: 60,
  apellidos: 80,
  correo: 120,
  password: 64,
  telefono: 20,
  region: 60,
  comuna: 60,
  direccion: 150,
};

// Entre 8 y 64 caracteres, con al menos una letra y un número
const FORMATO_PASSWORD = /^(?=.*[A-Za-z])(?=.*\d).{8,64}$/;

const OBLIGATORIOS = {
  rut: "Ingresa tu RUT",
  nombre: "Ingresa tu nombre",
  apellidos: "Ingresa tus apellidos",
  correo: "Ingresa tu correo",
  password: "Ingresa una contraseña",
  confirmacion: "Repite la contraseña",
};

// Devuelve el mensaje de error de un campo, o "" si está bien.
// Recibe todos los datos porque la confirmación se compara con la contraseña.
export function validarCampoCuenta(campo, datos) {
  const valor = datos[campo] ?? "";
  // La contraseña se revisa tal cual: un espacio también es un carácter
  const texto = campo === "password" || campo === "confirmacion" ? valor : valor.trim();

  if (!texto) return OBLIGATORIOS[campo] ?? "";

  const maximo = MAXIMOS_CUENTA[campo];
  if (maximo && texto.length > maximo) return `Máximo ${maximo} caracteres`;

  if (campo === "rut" && !esRutValido(texto)) {
    return "RUT inválido. Escríbelo con guion y dígito verificador, por ejemplo 12345678-5";
  }
  if (campo === "correo" && !esCorreoValido(texto)) {
    return "Formato de correo inválido (ejemplo: nombre@correo.cl)";
  }
  if (campo === "password" && !FORMATO_PASSWORD.test(texto)) {
    return "Debe tener entre 8 y 64 caracteres, con al menos una letra y un número";
  }
  if (campo === "confirmacion" && texto !== datos.password) {
    return "Las contraseñas no coinciden";
  }

  return "";
}

// Valida todos los campos del formulario. Devuelve solo los que tienen error: { correo: "..." }
export function validarCuenta(datos) {
  const errores = {};

  Object.keys(datos).forEach((campo) => {
    const mensaje = validarCampoCuenta(campo, datos);
    if (mensaje) {
      errores[campo] = mensaje;
    }
  });

  return errores;
}
