package cl.duoc.ferreteria.ventas.util;

/**
 * Validación de RUT chileno por formato: 7 u 8 dígitos, guion y dígito verificador (número o K).
 * Es la misma regla de ms-usuarios y del front. Acepta puntos y "k" minúscula, y normaliza a "12345678-K".
 */
public final class ValidadorRut {

    /** 7 u 8 dígitos, guion, y un dígito o K al final. */
    private static final String FORMATO = "\\d{7,8}-[\\dK]";

    private ValidadorRut() { }

    /** ¿El RUT tiene el formato correcto? null o vacío → false. */
    public static boolean esValido(String rut) {
        return rut != null && limpiar(rut).matches(FORMATO);
    }

    /** Devuelve el RUT normalizado ("12345678-5") o null si es inválido. */
    public static String normalizar(String rut) {
        return esValido(rut) ? limpiar(rut) : null;
    }

    /** "12.345.678-k" → "12345678-K" */
    private static String limpiar(String rut) {
        return rut.replace(".", "").replace(" ", "").trim().toUpperCase();
    }
}
