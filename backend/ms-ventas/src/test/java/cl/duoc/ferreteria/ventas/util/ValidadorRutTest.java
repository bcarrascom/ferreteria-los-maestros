package cl.duoc.ferreteria.ventas.util;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

class ValidadorRutTest {

    @Test
    void rutValidoConYSinPuntos() {
        assertTrue(ValidadorRut.esValido("12.345.678-5"));
        assertTrue(ValidadorRut.esValido("12345678-5"));
        assertTrue(ValidadorRut.esValido("1234567-8"));
    }

    @Test
    void digitoVerificadorConKMinuscula() {
        assertTrue(ValidadorRut.esValido("15.236.783-k"));
        assertEquals("15236783-K", ValidadorRut.normalizar("15.236.783-k"));
    }

    @Test
    void normalizaASinPuntosYConGuion() {
        assertEquals("12345678-5", ValidadorRut.normalizar("12.345.678-5"));
    }

    @Test
    void rutConFormatoIncorrecto() {
        assertFalse(ValidadorRut.esValido("123456785"));      // sin guion
        assertFalse(ValidadorRut.esValido("123456-7"));       // muy corto
        assertFalse(ValidadorRut.esValido("12345678-X"));     // verificador que no es número ni K
        assertNull(ValidadorRut.normalizar("123456785"));
    }

    @Test
    void rutNuloOVacioOBasura() {
        assertFalse(ValidadorRut.esValido(null));
        assertFalse(ValidadorRut.esValido("  "));
        assertFalse(ValidadorRut.esValido("abc-def"));
    }
}
