
// ==========================================
// 1. CONEXIÓN CON SPRING BOOT
// ==========================================

const API_URL = (location.hostname === 'localhost' || location.hostname === '127.0.0.1')
    ? 'http://localhost:8081/api/estudiantes'
    : 'https://sistema-gestion-estudiantes-semana14-53b9.onrender.com/api/estudiantes';
// Elementos HTML
const tabla = document.getElementById('tablaEstudiantes');
const form = document.getElementById('formEstudiante');
const mensaje = document.getElementById('mensaje');

const btnRegistrar = document.getElementById('btnRegistrar');

// ==========================================
// 2. MOSTRAR MENSAJES
// ==========================================

function mostrarMensaje(texto, tipo) {

    const alerta = document.createElement('div');

    alerta.className = `alert alert-${tipo}`;
    alerta.textContent = texto;

    mensaje.replaceChildren(alerta);

}

// ==========================================
// 3. LISTAR ESTUDIANTES (GET)
// ==========================================

async function listarEstudiantes() {

    try {

        const respuesta = await fetch(API_URL);

        if (!respuesta.ok) {
            throw new Error(`Error HTTP ${respuesta.status}`);
        }

        const estudiantes = await respuesta.json();

        mostrarEstudiantes(estudiantes);

    } catch (error) {

        console.error('Error al listar:', error);

        mostrarMensaje(
            'No se pudo cargar la lista. Verifica Spring Boot y la conexión.',
            'danger'
        );

    }

}

// ==========================================
// 4. MOSTRAR DATOS EN LA TABLA
// ==========================================

function mostrarEstudiantes(estudiantes) {

    tabla.replaceChildren();

    if (!Array.isArray(estudiantes)) {

        mostrarMensaje('La API no devolvió una lista válida.', 'danger');
        return;

    }

    if (estudiantes.length === 0) {

        const fila = tabla.insertRow();
        const celda = fila.insertCell();

        celda.colSpan = 6;
        celda.className = 'text-center text-muted';

        celda.textContent = 'No hay estudiantes registrados.';

        return;

    }

    estudiantes.forEach(e => {

        const fila = tabla.insertRow();

        [
            e.id,
            e.nombres,
            e.apellidos,
            e.dni,
            e.correo
        ].forEach(valor => {

            fila.insertCell().textContent = valor ?? '';

        });

        fila.insertCell().textContent = '—';

    });

}

// ==========================================
// 5. OBTENER DATOS DEL FORMULARIO
// ==========================================

function obtenerDatosFormulario() {

    return {

        nombres: document.getElementById('nombres').value.trim(),

        apellidos: document.getElementById('apellidos').value.trim(),

        dni: document.getElementById('dni').value.trim(),

        correo: document.getElementById('correo').value.trim()

    };

}

// ==========================================
// 6. VALIDAR LOS DATOS
// ==========================================

function validar(estudiante) {

    if (
        !estudiante.nombres ||
        !estudiante.apellidos ||
        !estudiante.dni ||
        !estudiante.correo
    ) {

        return 'Todos los campos son obligatorios.';

    }

    if (!/^[0-9]{8}$/.test(estudiante.dni)) {

        return 'El DNI debe tener 8 dígitos numéricos.';

    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(estudiante.correo)) {

        return 'Ingresa un correo electrónico válido.';

    }

    return null;

}

// ==========================================
// 7. REGISTRAR ESTUDIANTE (POST)
// ==========================================

async function registrarEstudiante(evento) {

    evento.preventDefault();

    const estudiante = obtenerDatosFormulario();

    const error = validar(estudiante);

    if (error) {

        mostrarMensaje(error, 'warning');
        return;

    }

    btnRegistrar.disabled = true;

    try {

        const respuesta = await fetch(API_URL, {

            method: 'POST',

            headers: {
                'Content-Type': 'application/json'
            },

            body: JSON.stringify(estudiante)

        });

        if (!respuesta.ok) {

            const detalle = await respuesta.text();

            throw new Error(
                `Error HTTP ${respuesta.status}: ${detalle}`
            );

        }

        mostrarMensaje(
            '¡Estudiante registrado correctamente!',
            'success'
        );

        form.reset();

        await listarEstudiantes();

    } catch (error) {

        console.error('Error al registrar:', error);

        mostrarMensaje(
            'No se pudo registrar. Verifica el DNI, el correo y la consola de NetBeans.',
            'danger'
        );

    } finally {

        btnRegistrar.disabled = false;

    }

}

// ==========================================
// 8. EVENTO DEL FORMULARIO
// ==========================================

form.addEventListener('submit', registrarEstudiante);

// ==========================================
// 9. CARGAR DATOS AL ABRIR LA PÁGINA
// ==========================================

document.addEventListener('DOMContentLoaded', listarEstudiantes);
