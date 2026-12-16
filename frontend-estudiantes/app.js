// ==========================================
// 1. CONEXIÓN CON SPRING BOOT
// ==========================================

const API_URL = 'http://localhost:8081/api/estudiantes';

// Elementos HTML
const tabla = document.getElementById('tablaEstudiantes');
const form = document.getElementById('formEstudiante');
const mensaje = document.getElementById('mensaje');
const titulo = document.getElementById('tituloFormulario');

const btnRegistrar = document.getElementById('btnRegistrar');
const btnActualizar = document.getElementById('btnActualizar');
const btnCancelar = document.getElementById('btnCancelar');

const CAMPOS = ['nombres', 'apellidos', 'dni', 'correo', 'edad'];

// ==========================================
// 2. MENSAJES Y ERRORES POR CAMPO
// (textContent evita XSS: nunca usamos innerHTML)
// ==========================================

function mostrarMensaje(texto, tipo) {
    const alerta = document.createElement('div');
    alerta.className = `alert alert-${tipo}`;
    alerta.textContent = texto;
    mensaje.replaceChildren(alerta);
}

function limpiarErrores() {
    CAMPOS.forEach(campo => {
        document.getElementById(campo).classList.remove('is-invalid');
        document.getElementById(`error-${campo}`).textContent = '';
    });
}

// errores = { campo: "mensaje", ... }
function mostrarErroresCampos(errores) {
    Object.entries(errores).forEach(([campo, texto]) => {
        if (!CAMPOS.includes(campo)) return;
        document.getElementById(campo).classList.add('is-invalid');
        document.getElementById(`error-${campo}`).textContent = texto;
    });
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

        mostrarEstudiantes(await respuesta.json());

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

function crearBoton(texto, clase, accion) {
    const boton = document.createElement('button');
    boton.type = 'button';
    boton.className = `btn btn-sm ${clase} me-1`;
    boton.textContent = texto;
    boton.addEventListener('click', accion);
    return boton;
}

function mostrarEstudiantes(estudiantes) {
    tabla.replaceChildren();

    if (!Array.isArray(estudiantes)) {
        mostrarMensaje('La API no devolvió una lista válida.', 'danger');
        return;
    }

    if (estudiantes.length === 0) {
        const fila = tabla.insertRow();
        const celda = fila.insertCell();
        celda.colSpan = 7;
        celda.className = 'text-center text-muted';
        celda.textContent = 'No hay estudiantes registrados.';
        return;
    }

    estudiantes.forEach(e => {
        const fila = tabla.insertRow();

        [e.id, e.nombres, e.apellidos, e.dni, e.correo, e.edad].forEach(valor => {
            fila.insertCell().textContent = valor ?? '';
        });

        const acciones = fila.insertCell();
        acciones.append(
            crearBoton('Editar', 'btn-warning', () => prepararEdicion(e)),
            crearBoton('Eliminar', 'btn-danger', () => eliminarEstudiante(e))
        );
    });
}

// ==========================================
// 5. OBTENER Y VALIDAR DATOS DEL FORMULARIO
// ==========================================

function obtenerDatosFormulario() {
    return {
        nombres: document.getElementById('nombres').value.trim(),
        apellidos: document.getElementById('apellidos').value.trim(),
        dni: document.getElementById('dni').value.trim(),
        correo: document.getElementById('correo').value.trim(),
        edad: document.getElementById('edad').value === ''
            ? null
            : Number(document.getElementById('edad').value)
    };
}

// Devuelve un objeto { campo: mensaje }. Vacío = todo correcto.
function validar(e) {
    const errores = {};

    if (!e.nombres) {
        errores.nombres = 'Los nombres son obligatorios.';
    } else if (e.nombres.length < 2 || e.nombres.length > 60) {
        errores.nombres = 'Los nombres deben tener entre 2 y 60 caracteres.';
    }

    if (!e.apellidos) {
        errores.apellidos = 'Los apellidos son obligatorios.';
    } else if (e.apellidos.length < 2 || e.apellidos.length > 60) {
        errores.apellidos = 'Los apellidos deben tener entre 2 y 60 caracteres.';
    }

    if (e.edad === null || Number.isNaN(e.edad)) {
        errores.edad = 'La edad es obligatoria.';
    } else if (!Number.isInteger(e.edad) || e.edad < 15 || e.edad > 100) {
        errores.edad = 'La edad debe estar entre 15 y 100 años.';
    }

    if (!e.dni) {
        errores.dni = 'El DNI es obligatorio.';
    } else if (!/^[0-9]{8}$/.test(e.dni)) {
        errores.dni = 'El DNI debe tener exactamente 8 dígitos.';
    }

    if (!e.correo) {
        errores.correo = 'El correo es obligatorio.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.correo)) {
        errores.correo = 'Ingresa un correo electrónico válido.';
    }

    return errores;
}

// El DNI solo acepta números (también al pegar texto)
document.getElementById('dni').addEventListener('input', function () {
    this.value = this.value.replace(/\D/g, '').slice(0, 8);
});

// ==========================================
// 6. LEER ERRORES QUE ENVÍA EL BACKEND
// ==========================================

async function manejarErrorHttp(respuesta) {
    let cuerpo = {};
    try {
        cuerpo = await respuesta.json();
    } catch (e) {
        // La respuesta no era JSON
    }

    if (respuesta.status === 400 && cuerpo.detalle) {
        mostrarErroresCampos(cuerpo.detalle);
        mostrarMensaje('Revisa los datos marcados en rojo.', 'warning');
    } else if (respuesta.status === 409) {
        mostrarMensaje(
            cuerpo.mensaje || 'El DNI o el correo ya están registrados.',
            'warning'
        );
    } else if (respuesta.status === 404) {
        mostrarMensaje(cuerpo.mensaje || 'Estudiante no encontrado.', 'warning');
        await listarEstudiantes();
    } else {
        mostrarMensaje('Ocurrió un error en el servidor. Intenta más tarde.', 'danger');
    }
}

// ==========================================
// 7. GUARDAR (POST o PUT)
// ==========================================

async function guardar(metodo, url, textoExito) {
    limpiarErrores();

    const estudiante = obtenerDatosFormulario();
    const errores = validar(estudiante);

    if (Object.keys(errores).length > 0) {
        mostrarErroresCampos(errores);
        mostrarMensaje('Revisa los datos marcados en rojo.', 'warning');
        return;
    }

    btnRegistrar.disabled = true;
    btnActualizar.disabled = true;

    try {
        const respuesta = await fetch(url, {
            method: metodo,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(estudiante)
        });

        if (!respuesta.ok) {
            await manejarErrorHttp(respuesta);
            return;
        }

        mostrarMensaje(textoExito, 'success');
        salirModoEdicion();
        await listarEstudiantes();

    } catch (error) {
        console.error('Error de conexión:', error);
        mostrarMensaje(
            'No hay conexión con el servidor. Verifica que Spring Boot esté en ejecución.',
            'danger'
        );
    } finally {
        btnRegistrar.disabled = false;
        btnActualizar.disabled = false;
    }
}

function registrarEstudiante(evento) {
    evento.preventDefault();
    guardar('POST', API_URL, '¡Estudiante registrado correctamente!');
}

function actualizarEstudiante() {
    const id = document.getElementById('idEstudiante').value;
    guardar('PUT', `${API_URL}/${encodeURIComponent(id)}`,
            '¡Estudiante actualizado correctamente!');
}

// ==========================================
// 8. EDITAR
// ==========================================

function prepararEdicion(e) {
    limpiarErrores();
    document.getElementById('idEstudiante').value = e.id;
    document.getElementById('nombres').value = e.nombres ?? '';
    document.getElementById('apellidos').value = e.apellidos ?? '';
    document.getElementById('dni').value = e.dni ?? '';
    document.getElementById('correo').value = e.correo ?? '';
    document.getElementById('edad').value = e.edad ?? '';

    titulo.textContent = `Editar estudiante #${e.id}`;
    btnRegistrar.classList.add('d-none');
    btnActualizar.classList.remove('d-none');
    btnCancelar.classList.remove('d-none');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function salirModoEdicion() {
    form.reset();
    limpiarErrores();
    document.getElementById('idEstudiante').value = '';
    titulo.textContent = 'Registrar estudiante';
    btnRegistrar.classList.remove('d-none');
    btnActualizar.classList.add('d-none');
    btnCancelar.classList.add('d-none');
}

// ==========================================
// 9. ELIMINAR (con confirmación)
// ==========================================

async function eliminarEstudiante(e) {
    const ok = confirm(`¿Eliminar a ${e.nombres} ${e.apellidos}? Esta acción no se puede deshacer.`);
    if (!ok) return;

    try {
        const respuesta = await fetch(`${API_URL}/${encodeURIComponent(e.id)}`, {
            method: 'DELETE'
        });

        if (!respuesta.ok) {
            await manejarErrorHttp(respuesta);
            return;
        }

        mostrarMensaje('Estudiante eliminado correctamente.', 'success');
        await listarEstudiantes();

    } catch (error) {
        console.error('Error al eliminar:', error);
        mostrarMensaje('No se pudo eliminar. Verifica la conexión con el servidor.', 'danger');
    }
}

// ==========================================
// 10. EVENTOS E INICIO
// ==========================================

form.addEventListener('submit', registrarEstudiante);
btnActualizar.addEventListener('click', actualizarEstudiante);
btnCancelar.addEventListener('click', salirModoEdicion);

document.addEventListener('DOMContentLoaded', listarEstudiantes);
