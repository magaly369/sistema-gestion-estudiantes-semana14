package com.universidad.estudiantes;

import static org.junit.jupiter.api.Assertions.*;

import com.universidad.estudiantes.entity.Estudiante;
import jakarta.validation.Validation;
import jakarta.validation.Validator;
import org.junit.jupiter.api.Test;

class EstudianteValidacionTest {

    private final Validator validator =
            Validation.buildDefaultValidatorFactory().getValidator();

    private Estudiante valido() {
        Estudiante e = new Estudiante();
        e.setNombres("Ana");
        e.setApellidos("Torres");
        e.setDni("12345678");
        e.setCorreo("ana@correo.com");
        e.setCarrera("Sistemas");
         e.setEdad(20);
        return e;
    }

    @Test
    void estudianteValidoNoTieneErrores() {
        assertTrue(validator.validate(valido()).isEmpty());
    }

    @Test
    void nombresVacioEsInvalido() {
        Estudiante e = valido();
        e.setNombres("");
        assertFalse(validator.validate(e).isEmpty());
    }

    @Test
    void dniConMenosDe8DigitosEsInvalido() {
        Estudiante e = valido();
        e.setDni("123");
        assertFalse(validator.validate(e).isEmpty());
    }

    @Test
    void dniConLetrasEsInvalido() {
        Estudiante e = valido();
        e.setDni("1234567a");
        assertFalse(validator.validate(e).isEmpty());
    }

    @Test
    void correoSinFormatoEsInvalido() {
        Estudiante e = valido();
        e.setCorreo("abc");
        assertFalse(validator.validate(e).isEmpty());
    }
}