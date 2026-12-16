package com.universidad.estudiantes.exception;

public class EstudianteNoEncontradoException extends RuntimeException {

    public EstudianteNoEncontradoException(Long id) {
        super("No se encontró el estudiante con id " + id);
    }
}