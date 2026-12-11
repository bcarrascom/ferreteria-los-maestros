package cl.duoc.ferreteria.usuarios.service;

/**
 * Validación de RUT chileno por formato: 7 u 8 dígitos, guion y dígito verificador (número o K).
 * La misma regla está en ms-ventas y en el front.
 */
public final class ValidadorRut {

    /** 7 u 8 dígitos, guion, y un dígito o K al final. */
    private static final String FORMATO = "\\d{7,8}-[\\dK]";

    private ValidadorRut() { }

    /** "12.345.678-k" → "12345678-K" */
    public static String normalizar(String rut) {
        return rut == null ? null : rut.replace(".", "").replace(" ", "").trim().toUpperCase();
    }

    public static boolean esValido(String rut) {
        String r = normalizar(rut);
        return r != null && r.matches(FORMATO);
    }
}
