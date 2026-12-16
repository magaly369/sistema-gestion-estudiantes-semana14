package com.universidad.estudiantes;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import com.universidad.estudiantes.controller.EstudianteController;
import com.universidad.estudiantes.entity.Estudiante;
import com.universidad.estudiantes.exception.GlobalExceptionHandler;
import com.universidad.estudiantes.repository.EstudianteRepository;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

class EstudianteControllerTest {

    private EstudianteRepository repository;
    private MockMvc mockMvc;

    private static final String JSON_VALIDO = """
            {"nombres":"Ana","apellidos":"Torres",
             "dni":"12345678","correo":"ana@correo.com",
             "edad":20,"carrera":"Sistemas"}
            """;

    private static final String JSON_INVALIDO = """
            {"nombres":"","apellidos":"Perez",
             "dni":"123","correo":"abc",
             "edad":20,"carrera":"Sistemas"}
            """;

    @BeforeEach
    void preparar() {
        repository = mock(EstudianteRepository.class);
        mockMvc = MockMvcBuilders
                .standaloneSetup(new EstudianteController(repository))
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();
    }

    @Test
    void registrarValidoDevuelve201() throws Exception {
        Estudiante guardado = new Estudiante();
        guardado.setId(1L);
        guardado.setNombres("Ana");
        when(repository.save(any(Estudiante.class))).thenReturn(guardado);

        mockMvc.perform(post("/api/estudiantes")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(JSON_VALIDO))
                .andExpect(status().isCreated());
    }

    @Test
    void registrarInvalidoDevuelve400() throws Exception {
        mockMvc.perform(post("/api/estudiantes")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(JSON_INVALIDO))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.estado").value(400))
                .andExpect(jsonPath("$.detalle.dni").exists());
    }

    @Test
    void buscarInexistenteDevuelve404() throws Exception {
        when(repository.findById(9999L)).thenReturn(Optional.empty());

        mockMvc.perform(get("/api/estudiantes/9999"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.estado").value(404));
    }

    @Test
    void eliminarInexistenteDevuelve404() throws Exception {
        when(repository.existsById(9999L)).thenReturn(false);

        mockMvc.perform(delete("/api/estudiantes/9999"))
                .andExpect(status().isNotFound());
    }

    @Test
    void registrarDuplicadoDevuelve409() throws Exception {
        when(repository.save(any(Estudiante.class)))
                .thenThrow(new DataIntegrityViolationException("duplicado"));

        mockMvc.perform(post("/api/estudiantes")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(JSON_VALIDO))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.estado").value(409));
    }
}