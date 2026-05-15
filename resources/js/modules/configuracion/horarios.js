// =============================================
// CONFIGURACIÓN Y CONSTANTES
// =============================================
const HORARIOS_CONFIG = {
    selectores: {
        tabla: '#tablaHorarios',
        tbody: '#horarios-data',
        modalDelete: '#modalConfirmDeleteHorario',
        loading: '#horarioLoading',
        configGrid: '#asistencia-cards',
        configContent: '#asistenciaContent',
        configDetail: '#asistenciaDetailContent',
        template: '#nuevaPoliticaHorarioTemplate',
        horariosTemplate: '#horariosTemplate'
    },
    endpoints: {
        horarios: '/api/horarios'
    },
    mensajes: {
        campoRequerido: 'Complete todos los campos obligatorios',
        guardadoExito: 'Política guardada correctamente',
        actualizadoExito: 'Política actualizada correctamente',
        eliminadoExito: 'Política eliminada correctamente',
        errorCarga: 'Error al cargar los datos',
        errorConexion: 'Error de conexión'
    }
};

// =============================================
// UTILERÍAS
// =============================================
const HorarioUtils = {
    getToken: () => document.querySelector('meta[name="csrf-token"]')?.content,

    toTimeString: (timeStr) => {
        if (!timeStr) return "00:00:00";
        const parts = timeStr.split(':');
        if (parts.length === 2) return `${parts[0]}:${parts[1]}:00`;
        if (parts.length === 3) return timeStr;
        return "00:00:00";
    },

    minutesToTimeString: (minutes) => {
        const mins = parseInt(minutes) || 0;
        const hours = Math.floor(mins / 60);
        const remainingMins = mins % 60;
        return `${String(hours).padStart(2, '0')}:${String(remainingMins).padStart(2, '0')}:00`;
    },

    extractTime: (timeStr) => {
        if (!timeStr) return '';
        return timeStr.substring(0, 5);
    },

    extractMinutes: (timeStr) => {
        if (!timeStr) return 0;
        const parts = timeStr.split(':');
        return parts.length >= 2 ? parseInt(parts[0]) * 60 + parseInt(parts[1]) : 0;
    },

    mostrarLoading: (mostrar = true) => {
        const loading = document.querySelector(HORARIOS_CONFIG.selectores.loading);
        if (loading) loading.style.display = mostrar ? 'flex' : 'none';
    },

    mostrarAlerta: (icono, titulo, texto, timer = 1500) => {
        Swal.fire({
            icon: icono,
            title: titulo,
            text: texto,
            timer,
            showConfirmButton: false
        });
    },

    mostrarAlertaEliminar: (icono, titulo, texto, timer = 1500) => {
        Swal.fire({
            icon: icono,
            title: titulo,
            text: texto,
            timer,
            showConfirmButton: true
        });
    },

    destruirDataTable: () => {
        const selector = HORARIOS_CONFIG.selectores.tabla;
        if ($.fn?.DataTable && $.fn.DataTable.isDataTable(selector)) {
            const table = $(selector).DataTable();

            if (table.table().node().parentNode) {
                table.destroy();
            }
        }
    },

    async parseResponse(response) {
        try {
            const text = await response.text();
            try {
                return JSON.parse(text);
            } catch {
                return {
                    success: false,
                    message: 'La respuesta del servidor no es válida'
                };
            }
        } catch (error) {
            return {
                success: false,
                message: 'Error al procesar la respuesta del servidor'
            };
        }
    }
};

// =============================================
// API SERVICE
// =============================================
const HorarioApi = {
    async request(url, options = {}) {
        const headers = {
            'X-CSRF-TOKEN': HorarioUtils.getToken(),
            'Accept': 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
            ...(options.body && !(options.body instanceof FormData) && {
                'Content-Type': 'application/json'
            })
        };

        try {
            const response = await fetch(url, {
                ...options,
                headers,
                credentials: 'same-origin'
            });

            if (!response.ok) {
                return {
                    success: false,
                    message: `Error del servidor: ${response.status}`
                };
            }

            return await HorarioUtils.parseResponse(response);

        } catch (error) {
            return {
                success: false,
                message: error.message || 'Error de conexión'
            };
        }
    },

    obtenerTodos() {
        const urlBusqueda = `${HORARIOS_CONFIG.endpoints.horarios}?_t=${new Date().getTime()}`;
        return this.request(urlBusqueda);
    },

    obtenerPorId(id) {
        return this.request(`${HORARIOS_CONFIG.endpoints.horarios}/${id}`);
    },

    guardar(data, esNuevo) {
        const payload = {
            ...data,
            tieneTolerancia: Boolean(data.tieneTolerancia),
            tieneTiempoExtra: Boolean(data.tieneTiempoExtra || data.tieneRedondeo),
            esPoliticaEspecial: Boolean(data.esPoliticaEspecial),
            tieneHoraComida: Boolean(data.tieneHoraComida)
        };

        return this.request(HORARIOS_CONFIG.endpoints.horarios, {
            method: esNuevo ? 'POST' : 'PATCH',
            body: JSON.stringify(payload)
        });
    },

    eliminar(id) {
        return this.request(`${HORARIOS_CONFIG.endpoints.horarios}/baja`, {
            method: 'PATCH',
            body: JSON.stringify({ idPoliticaHorario: parseInt(id) })
        });
    }
};

// =============================================
// GESTIÓN DE FORMULARIO
// =============================================
const HorarioForm = {
    getEl: (id) => document.getElementById(id),

    getData() {
        const id = this.getEl('idPoliticaHorario')?.value || '0';

        return {
            idPoliticaHorario: parseInt(id),
            nombre: this.getEl('nombrePolitica')?.value?.trim() || '',
            horaEntrada: HorarioUtils.toTimeString(this.getEl('horaEntrada')?.value),
            horaSalida: HorarioUtils.toTimeString(this.getEl('horaSalida')?.value),
            tieneTolerancia: this.getEl('tieneTolerancia')?.checked || false,
            tiempoTolerancia: HorarioUtils.minutesToTimeString(this.getEl('tiempoTolerancia')?.value || '0'),
            tieneTiempoExtra: this.getEl('tieneRedondeo')?.checked || false,
            tiempoRedondeo: HorarioUtils.minutesToTimeString(this.getEl('tiempoRedondeo')?.value || '0'),
            esPoliticaEspecial: false,
            tieneHoraComida: this.getEl('tieneHoraComida')?.checked || false,
            inicioComida: HorarioUtils.toTimeString(this.getEl('inicioComida')?.value),
            finComida: HorarioUtils.toTimeString(this.getEl('finComida')?.value),
            tiempoComida: HorarioUtils.minutesToTimeString(this.getEl('tiempoComida')?.value || '0')
        };
    },

    setData(data) {
        if (!data) return;

        // IDs de los elementos del formulario
        const formElements = {
            'idPoliticaHorario': data.idPoliticaHorario || 0,
            'nombrePolitica': data.nombre || '',
            'horaEntrada': HorarioUtils.extractTime(data.horaEntrada),
            'horaSalida': HorarioUtils.extractTime(data.horaSalida),
            'tieneTolerancia': Boolean(data.tieneTolerancia),
            'tiempoTolerancia': HorarioUtils.extractMinutes(data.tiempoTolerancia),
            'tieneRedondeo': Boolean(data.tieneTiempoExtra),
            'tiempoRedondeo': HorarioUtils.extractMinutes(data.tiempoRedondeo),
            'tieneHoraComida': Boolean(data.tieneHoraComida),
            'inicioComida': HorarioUtils.extractTime(data.inicioComida),
            'finComida': HorarioUtils.extractTime(data.finComida),
            'tiempoComida': HorarioUtils.extractMinutes(data.tiempoComida)
        };

        // Asignar valores
        Object.entries(formElements).forEach(([id, value]) => {
            const element = this.getEl(id);
            if (element) {
                if (element.type === 'checkbox') {
                    element.checked = value;
                } else {
                    element.value = value;
                }
            }
        });

        // Mostrar/ocultar campos dependientes
        const toleranciaField = this.getEl('toleranciaField');
        if (toleranciaField) {
            toleranciaField.style.display = formElements.tieneTolerancia ? 'block' : 'none';
        }

        const redondeoField = this.getEl('redondeoField');
        if (redondeoField) {
            redondeoField.style.display = formElements.tieneRedondeo ? 'block' : 'none';
        }

        const comidaFields = this.getEl('comidaFields');
        if (comidaFields) {
            comidaFields.style.display = formElements.tieneHoraComida ? 'block' : 'none';
        }
    },

    limpiar() {
        ['nombrePolitica', 'horaEntrada', 'horaSalida', 'tiempoTolerancia',
            'tiempoRedondeo', 'inicioComida', 'finComida', 'tiempoComida'].forEach(
                id => { if (this.getEl(id)) this.getEl(id).value = ''; }
            );

        ['tieneTolerancia', 'tieneRedondeo', 'tieneHoraComida'].forEach(
            id => { if (this.getEl(id)) this.getEl(id).checked = false; }
        );

        ['toleranciaField', 'redondeoField', 'comidaFields'].forEach(
            id => {
                const field = this.getEl(id);
                if (field) field.style.display = 'none';
            }
        );

        const idField = this.getEl('idPoliticaHorario');
        if (idField) idField.value = '0';
    },

    validar() {
        const nombre = this.getEl('nombrePolitica')?.value?.trim();
        const entrada = this.getEl('horaEntrada')?.value;
        const salida = this.getEl('horaSalida')?.value;

        if (!nombre || !entrada || !salida) {
            HorarioUtils.mostrarAlerta('error', 'Campos requeridos', HORARIOS_CONFIG.mensajes.campoRequerido);
            return false;
        }
        return true;
    },

    configurarEventos() {
        // Tolerancia
        const tieneTolerancia = this.getEl('tieneTolerancia');
        if (tieneTolerancia) {
            tieneTolerancia.addEventListener('change', (e) => {
                const field = this.getEl('toleranciaField');
                if (field) field.style.display = e.target.checked ? 'block' : 'none';
            });
        }

        // Redondeo
        const tieneRedondeo = this.getEl('tieneRedondeo');
        if (tieneRedondeo) {
            tieneRedondeo.addEventListener('change', (e) => {
                const field = this.getEl('redondeoField');
                if (field) field.style.display = e.target.checked ? 'block' : 'none';
            });
        }

        // Comida
        const tieneHoraComida = this.getEl('tieneHoraComida');
        if (tieneHoraComida) {
            tieneHoraComida.addEventListener('change', (e) => {
                const field = this.getEl('comidaFields');
                if (field) field.style.display = e.target.checked ? 'block' : 'none';
            });
        }
    }
};

// =============================================
// RENDERIZADO DE TABLA
// =============================================
const HorarioTable = {
    renderLoading() {
        const tbody = document.querySelector(HORARIOS_CONFIG.selectores.tbody);
        if (!tbody) return;

        tbody.innerHTML = `
            <tr>
                <td colspan="6" style="text-align: center; padding: 40px;">
                    <div class="spinner-border text-primary" role="status">
                        <span class="visually-hidden">Cargando...</span>
                    </div>
                </td>
            </tr>
        `;
    },

    renderHorarios(horarios) {
        const tablaSelector = HORARIOS_CONFIG.selectores.tabla;
        const tbodySelector = HORARIOS_CONFIG.selectores.tbody;

        // 1. Destrucción segura: Solo destruimos la lógica, NO el HTML
        if ($.fn.DataTable && $.fn.DataTable.isDataTable(tablaSelector)) {
            $(tablaSelector).DataTable().destroy();
        }

        // 2. Buscamos el tbody DESPUÉS de destruir la instancia anterior
        const tbody = document.querySelector(tbodySelector);

        // Si el tbody no existe, es que el template no se cargó bien
        if (!tbody) {
            console.error("No se encontró el contenedor de datos (#horarios-data)");
            return;
        }

        // 3. Limpiamos y llenamos
        const filas = horarios.map(item => {
            const entrada = HorarioUtils.extractTime(item.horaEntrada) || '00:00';
            const salida = HorarioUtils.extractTime(item.horaSalida) || '00:00';
            const tolerancia = item.tieneTolerancia ? (HorarioUtils.extractTime(item.tiempoTolerancia) || 'Sí') : 'No';
            const comida = item.tieneHoraComida ? (HorarioUtils.extractTime(item.tiempoComida) || 'Sí') : 'No';

            return `
            <tr>
                <td>${item.nombre || 'Sin nombre'}</td>
                <td>${entrada}</td>
                <td>${salida}</td>
                <td>${tolerancia}</td>
                <td>${comida}</td>
                <td class="text-center">
                    <div style="display: flex; gap: 5px; justify-content: center;">
                        <button class="btn-accion editar" onclick="editarHorario(${item.idPoliticaHorario})">
                            <i class="fas fa-pencil-alt"></i>
                        </button>
                        <button class="btn-accion eliminar" onclick="confirmarEliminarHorario(${item.idPoliticaHorario}, '${item.nombre?.replace(/'/g, "\\'") || ''}')">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>`;
        }).join('');

        tbody.innerHTML = filas;

        // 4. Reiniciamos la lógica de DataTable
        this.inicializarDataTable();
    },

    inicializarDataTable() {
        if (!$.fn?.DataTable) return;
        const tablaSelector = HORARIOS_CONFIG.selectores.tabla;

        if ($.fn.DataTable.isDataTable(tablaSelector)) {
            $(tablaSelector).DataTable().destroy();
        }

        // Inicializamos con la configuración limpia
        $(tablaSelector).DataTable({
            language: {
                url: '/js/datatables/es-ES.json'
            },
            pageLength: 10,
            responsive: true,
            autoWidth: false,
            ordering: true,
            order: [[0, 'asc']]
        });
    }
};

// =============================================
// FUNCIONES DE NAVEGACIÓN
// =============================================
function abrirFormularioHorario(id = null) {
    // Destruir tabla actual antes de cambiar a la vista de formulario
    if ($.fn.DataTable.isDataTable(HORARIOS_CONFIG.selectores.tabla)) {
        $(HORARIOS_CONFIG.selectores.tabla).DataTable().destroy();
    }
    const configContent = document.querySelector(HORARIOS_CONFIG.selectores.configContent);
    const configDetail = document.querySelector(HORARIOS_CONFIG.selectores.configDetail);
    const template = document.querySelector(HORARIOS_CONFIG.selectores.template);

    if (!configContent || !configDetail || !template) {
        return;
    }

    configContent.style.display = 'block';
    configDetail.innerHTML = template.innerHTML;

    const titulo = document.getElementById('tituloPagina');
    const subtitulo = document.getElementById('subtituloPagina');

    if (id && id !== 0) {
        titulo.textContent = 'Editar Política de Horario';
        subtitulo.innerHTML = 'Modificar política existente';
        document.getElementById('idPoliticaHorario').value = id;

        // Configurar eventos primero
        setTimeout(() => {
            HorarioForm.configurarEventos();
            configurarEventosFormularioHorario();
            // Luego cargar datos
            cargarDatosHorario(id);
        }, 100);
    } else {
        titulo.textContent = 'Nueva Política de Horario';
        subtitulo.innerHTML = 'Crear nueva política de horario';
        document.getElementById('idPoliticaHorario').value = '0';

        setTimeout(() => {
            HorarioForm.limpiar();
            HorarioForm.configurarEventos();
            configurarEventosFormularioHorario();
        }, 100);
    }
}

window.cancelarEdicionHorario = function () {
    const configContent = document.querySelector(HORARIOS_CONFIG.selectores.configContent);
    const configDetail = document.querySelector(HORARIOS_CONFIG.selectores.configDetail);
    const horariosTemplate = document.querySelector(HORARIOS_CONFIG.selectores.horariosTemplate);
    const tablaId = HORARIOS_CONFIG.selectores.tabla;

    // 1. Destruir lógica previa (sin borrar el HTML físico todavía)
    if ($.fn.DataTable.isDataTable(tablaId)) {
        try {
            $(tablaId).DataTable().destroy();
        } catch (e) { }
    }

    if (!configDetail || !horariosTemplate) return;

    // 2. Restaurar el HTML desde el template 
    // ESTO DEBE INCLUIR: <table id="tablaHorarios">...<tbody id="horarios-data"></tbody>...</table>
    configDetail.innerHTML = horariosTemplate.innerHTML;
    configContent.style.display = 'block';

    // 3. Cargar datos (esto llamará a renderHorarios que ahora es más robusto)
    cargarHorarios();
    configurarEventosHorarios();
};
// =============================================
// CONFIGURACIÓN DE EVENTOS
// =============================================
function configurarEventosHorarios() {
    const btnNuevo = document.getElementById('btnNuevaPoliticaHorario');
    if (btnNuevo) {
        // Remover eventos anteriores
        const newBtn = btnNuevo.cloneNode(true);
        btnNuevo.parentNode.replaceChild(newBtn, btnNuevo);

        newBtn.addEventListener('click', (e) => {
            e.preventDefault();
            abrirFormularioHorario();
        });
    }

    // Botones del modal
    const closeModalBtn = document.getElementById('closeModalDeleteHorario');
    if (closeModalBtn) {
        const newCloseBtn = closeModalBtn.cloneNode(true);
        closeModalBtn.parentNode.replaceChild(newCloseBtn, closeModalBtn);

        newCloseBtn.addEventListener('click', (e) => {
            e.preventDefault();
            cerrarModalDeleteHorario();
        });
    }

    const cancelarBtn = document.getElementById('cancelarEliminarHorario');
    if (cancelarBtn) {
        const newCancelBtn = cancelarBtn.cloneNode(true);
        cancelarBtn.parentNode.replaceChild(newCancelBtn, cancelarBtn);

        newCancelBtn.addEventListener('click', (e) => {
            e.preventDefault();
            cerrarModalDeleteHorario();
        });
    }

    const confirmBtn = document.getElementById('confirmarEliminarHorario');
    if (confirmBtn) {
        const newConfirmBtn = confirmBtn.cloneNode(true);
        confirmBtn.parentNode.replaceChild(newConfirmBtn, confirmBtn);

        newConfirmBtn.addEventListener('click', (e) => {
            e.preventDefault();
            eliminarHorario();
        });
    }
}

function configurarEventosFormularioHorario() {
    const backBtn = document.getElementById('backToHorariosFromTemplate');
    if (backBtn) {
        // Clonar para limpiar eventos previos
        const newBackBtn = backBtn.cloneNode(true);
        backBtn.parentNode.replaceChild(newBackBtn, backBtn);

        newBackBtn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation(); // Evita que el evento suba
            window.cancelarEdicionHorario(); // Llama a la función centralizada
        });
    }

    const limpiarBtn = document.getElementById('limpiarFormularioHorario');
    if (limpiarBtn) {
        const newLimpiarBtn = limpiarBtn.cloneNode(true);
        limpiarBtn.parentNode.replaceChild(newLimpiarBtn, limpiarBtn);

        newLimpiarBtn.addEventListener('click', (e) => {
            e.preventDefault();
            HorarioForm.limpiar();
        });
    }

    const guardarBtn = document.getElementById('btnGuardarHorario');
    if (guardarBtn) {
        const newGuardarBtn = guardarBtn.cloneNode(true);
        guardarBtn.parentNode.replaceChild(newGuardarBtn, guardarBtn);

        newGuardarBtn.addEventListener('click', (e) => {
            e.preventDefault();
            window.guardarPoliticaHorario(e);
        });
    }

    // Configurar eventos de checkboxes
    HorarioForm.configurarEventos();
}

// =============================================
// FUNCIONES PRINCIPALES
// =============================================
async function cargarHorarios() {
    const tbody = document.querySelector(HORARIOS_CONFIG.selectores.tbody);
    if (!tbody) return;

    HorarioTable.renderLoading();

    try {
        const result = await HorarioApi.obtenerTodos();
        if (result.success && Array.isArray(result.data)) {
            HorarioTable.renderHorarios(result.data);
        } else {
            HorarioTable.renderHorarios([]);
        }
    } catch (error) {
        HorarioTable.renderHorarios([]);
    }
}

async function cargarDatosHorario(id) {
    HorarioUtils.mostrarLoading(true);

    try {
        const result = await HorarioApi.obtenerPorId(id);

        if (result.success && result.data) {
            HorarioForm.setData(result.data);
        } else {
            HorarioUtils.mostrarAlerta('error', 'Error', result.message || HORARIOS_CONFIG.mensajes.errorCarga);
        }
    } catch (error) {
        HorarioUtils.mostrarAlerta('error', 'Error', HORARIOS_CONFIG.mensajes.errorConexion);
    } finally {
        HorarioUtils.mostrarLoading(false);
    }
}

// Tu función original corregida
window.guardarPoliticaHorario = async function (e) {
    e?.preventDefault();

    if (!HorarioForm.validar()) return false;

    HorarioUtils.mostrarLoading(true);
    const data = HorarioForm.getData();
    const esNuevo = data.idPoliticaHorario === 0;

    try {
        const url = '/api/horarios';
        const method = esNuevo ? 'POST' : 'PATCH';

        const response = await fetch(url, {
            method: method,
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content
            },
            body: JSON.stringify(data)
        });

        const result = await response.json();

        console.log('Respuesta del servidor:', result);

        if (result.success) {
            HorarioUtils.mostrarLoading(false);
            await Swal.fire({
                icon: 'success',
                title: 'Éxito',
                text: esNuevo ? 'Horario guardado correctamente' : 'Horario actualizado correctamente',
                timer: 1500,
                showConfirmButton: false
            });
            setTimeout(() => {
                window.cancelarEdicionHorario();
            }, 1500);
        } else {
            HorarioUtils.mostrarLoading(false);

            // 🔥 CORREGIR - NO concatenar el mensaje con details
            let mensajeError = result.message || 'Error al guardar';

            // Decodificar el mensaje UNA SOLA VEZ
            mensajeError = decodificarTexto(mensajeError);

            // Si hay detalles, mostrar SOLO los detalles (no concatenar)
            if (result.details && result.details.length > 0) {
                // Tomar solo el primer detalle o unirlos sin duplicar el mensaje principal
                mensajeError = result.details.map(d => decodificarTexto(d)).join('\n');
            }

            console.log('Mensaje final:', mensajeError);

            await Swal.fire({
                icon: 'error',
                title: 'Error',
                text: mensajeError,
                confirmButtonText: 'Entendido'
            });
        }
    } catch (error) {
        console.error('Error:', error);
        HorarioUtils.mostrarLoading(false);

        let errorMessage = error.message || 'No se pudo conectar con el servidor';
        errorMessage = decodificarTexto(errorMessage);

        await Swal.fire({
            icon: 'error',
            title: 'Error de conexión',
            text: errorMessage,
            confirmButtonText: 'Entendido'
        });
    }
    return false;
};

// Función para decodificar caracteres mal codificados
function decodificarUTF8(texto) {
    if (!texto) return '';

    // Convertir a string
    texto = String(texto);

    // Reemplazar secuencias comunes de caracteres mal codificados
    const replacements = {
        'Ã¡': 'á',
        'Ã©': 'é',
        'Ã­': 'í',
        'Ã³': 'ó',
        'Ãº': 'ú',
        'Ã±': 'ñ',
        'Ã‘': 'Ñ',
        'Ã‰': 'É',
        'Ã': 'Á',
        'Ã': 'Í',
        'Ã“': 'Ó',
        'Ãš': 'Ú',
        'Ã¼': 'ü',
        'Ã€': 'À',
        'Ã‚': 'Â',
        'Ã”': 'Ô',
        'Ã•': 'Õ',
        'Ã–': 'Ö',
        'Ã—': '×',
        'Ã˜': 'Ø',
        'Ã™': 'Ù',
        'Ã›': 'Û',
        'Ãœ': 'Ü',
        'Ã½': 'ý',
        'Ã¾': 'þ',
        'Ã¿': 'ÿ',
        'Â¡': '¡',
        'Â¿': '¿',
        'Â¢': '¢',
        'Â£': '£',
        'Â¤': '¤',
        'Â¥': '¥',
        'Â¦': '¦',
        'Â§': '§',
        'Â¨': '¨',
        'Â©': '©',
        'Âª': 'ª',
        'Â«': '«',
        'Â¬': '¬',
        'Â®': '®',
        'Â¯': '¯',
        'Â°': '°',
        'Â±': '±',
        'Â²': '²',
        'Â³': '³',
        'Â´': '´',
        'Âµ': 'µ',
        'Â¶': '¶',
        'Â·': '·',
        'Â¸': '¸',
        'Â¹': '¹',
        'Âº': 'º',
        'Â»': '»'
    };

    let resultado = texto;
    for (const [mal, bien] of Object.entries(replacements)) {
        resultado = resultado.split(mal).join(bien);
    }

    return resultado;
}

// También puedes usar decodeURIComponent (más robusto)
function decodificarTexto(texto) {
    if (!texto) return '';
    try {
        // Intentar decodificar como UTF-8
        return decodeURIComponent(escape(texto));
    } catch (e) {
        // Si falla, usar los reemplazos manuales
        return decodificarUTF8(texto);
    }
}
// =============================================
// ELIMINACIÓN
// =============================================
window.confirmarEliminarHorario = function (id, nombre) {
    const modal = document.querySelector(HORARIOS_CONFIG.selectores.modalDelete);
    const span = document.getElementById('horarioEliminar');

    if (modal && span) {
        span.textContent = nombre;
        modal.dataset.id = id;
        modal.classList.add('show');
    }
};

function cerrarModalDeleteHorario() {
    const modal = document.querySelector(HORARIOS_CONFIG.selectores.modalDelete);
    if (modal) {
        modal.classList.remove('show');
        delete modal.dataset.id;
    }
}

function extraerMensajeError(mensaje) {
    // Si es un string que parece JSON
    if (typeof mensaje === 'string' && mensaje.trim().startsWith('{')) {
        try {
            const parsed = JSON.parse(mensaje);
            return parsed.mensaje || mensaje;
        } catch (e) {
            // Si falla el parseo, devolver el original
            return mensaje;
        }
    }
    // Si ya es un objeto
    if (typeof mensaje === 'object' && mensaje.mensaje) {
        return mensaje.mensaje;
    }
    return mensaje;
}

async function eliminarHorario() {
    const modal = document.querySelector(HORARIOS_CONFIG.selectores.modalDelete);
    const id = modal?.dataset.id;
    if (!id) return;

    HorarioUtils.mostrarLoading(true);

    try {
        const result = await HorarioApi.eliminar(id);

        if (result.success) {
            cerrarModalDeleteHorario();
            const tbody = document.querySelector(HORARIOS_CONFIG.selectores.tbody);
            if (tbody) tbody.innerHTML = '';
            HorarioUtils.mostrarAlertaEliminar('success', 'Eliminado', 'Horario dado de baja correctamente');
            await cargarHorarios();
        } else {
            // Extraer el mensaje limpio
            const mensajeLimpio = extraerMensajeError(result.message);
            HorarioUtils.mostrarAlertaEliminar('error', 'Error', mensajeLimpio);
        }
    } catch (error) {
        console.error("Error en eliminación:", error);
        HorarioUtils.mostrarAlertaEliminar('error', 'Error', 'Error de conexión');
    } finally {
        HorarioUtils.mostrarLoading(false);
    }
}
// =============================================
// FUNCIONES EXPUESTAS GLOBALMENTE
// =============================================
window.editarHorario = abrirFormularioHorario;

// =============================================
// INICIALIZACIÓN
// =============================================
window.initHorarios = function () {
    cargarHorarios();
    configurarEventosHorarios();
};

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', function () {
    if (document.getElementById('tablaHorarios')) {
        initHorarios();
    }
});