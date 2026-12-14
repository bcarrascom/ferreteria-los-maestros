// Reglas del formulario de inicio de sesión. Son las mismas que aplica ms-usuarios en LoginEntrada:
// correo obligatorio con formato válido y contraseña obligatoria.
// A la contraseña no se le aplica la regla del registro (8 a 64 caracteres): al ingresar solo importa
// si coincide con la guardada, y eso lo decide el servidor.
import { esCorreoValido } from "./correo";

// Mismo largo máximo que el correo de una cuenta (columna correo de ms-usuarios)
export const MAXIMO_CORREO_ACCESO = 120;

// Devuelve el mensaje de error de un campo, o "" si está bien
export function validarCampoAcceso(campo, valor) {
  if (campo === "correo") {
    const texto = valor.trim();
    if (!texto) return "Ingresa tu correo";
    if (texto.length > MAXIMO_CORREO_ACCESO) return `Máximo ${MAXIMO_CORREO_ACCESO} caracteres`;
    if (!esCorreoValido(texto)) return "Formato de correo inválido (ejemplo: nombre@correo.cl)";
  }

  if (campo === "password" && !valor) {
    return "Ingresa tu contraseña";
  }

  return "";
}

// Valida los 2 campos. Devuelve solo los que tienen error: { correo: "..." }
export function validarAcceso(datos) {
  const errores = {};

  ["correo", "password"].forEach((campo) => {
    const mensaje = validarCampoAcceso(campo, datos[campo]);
    if (mensaje) {
      errores[campo] = mensaje;
    }
  });

  return errores;
}
