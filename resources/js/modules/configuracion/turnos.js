// =============================================
// CONFIGURACIÓN Y CONSTANTES
// =============================================
const CONFIG = {
    selectores: {
        tabla: '#tablaTurnos',
        tbody: '#turnos-data',
        modalDelete: '#modalConfirmDeleteTurno',
        loading: '#turnoLoading',
        configGrid: '#asistencia-cards',
        configContent: '#asistenciaContent',
        configDetail: '#asistenciaDetailContent',
        template: '#nuevoTurnoTemplate',
        turnosTemplate: '#turnosTemplate'
    },
    endpoints: {
        turnos: '/api/turnos',
        turnosGuardar: '/api/turnos/guardar',
        turnosActualizar: '/api/turnos/actualizar',
        turnosBaja: '/api/turnos/baja',
        horarios: '/api/horarios'
    },
    diasSemana: ['Dom', 'Lun', 'Mar', 'Mie', 'Jue', 'Vie', 'Sab'],
    mensajes: {
        campoRequerido: 'El nombre del turno es obligatorio',
        guardadoExito: 'Turno guardado correctamente',
        actualizadoExito: 'Turno actualizado correctamente',
        eliminadoExito: 'Turno eliminado correctamente',
        errorCarga: 'Error al cargar los datos del turno',
        noEncontrado: 'No se encontró el turno a editar'
    }
};

// =============================================
// UTILERÍAS
// =============================================
const Utils = {
    getToken: () => document.querySelector('meta[name="csrf-token"]')?.content,

    mostrarLoading: (mostrar = true) => {
        const loading = document.querySelector(CONFIG.selectores.loading);
        if (loading) loading.style.display = mostrar ? 'flex' : 'none';
    },

    mostrarAlerta: (icono, titulo, texto, timer = 1500) => {
        Swal.fire({ icon: icono, title: titulo, text: texto, timer, showConfirmButton: false });
    },

    mostrarError: (mensaje) => {
        Swal.fire({ icon: 'error', title: 'Error', text: mensaje });
    },

    obtenerValorInput: (id) => document.getElementById(id)?.value?.trim() || '',
    obtenerId: (id) => document.getElementById(id)?.value || '0',

    escapeHtml: (text) => {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    },

    formatearHora: (hora) => hora && hora.length > 5 ? hora.substring(0, 5) : hora || '',

    obtenerArrayDatos: (data) => {
        if (Array.isArray(data)) return data;
        if (data?.data && Array.isArray(data.data)) return data.data;
        return [];
    },

    destruirDataTable: (selector) => {
        if ($.fn?.DataTable && $.fn.DataTable.isDataTable(selector)) {
            $(selector).DataTable().destroy();
            $(selector).empty();
        }
    }
};

// =============================================
// API SERVICE
// =============================================
const ApiService = {
    async request(url, method = 'GET', data = null) {
        const options = {
            method,
            headers: {
                'X-CSRF-TOKEN': Utils.getToken(),
                'Accept': 'application/json',
                ...(data && { 'Content-Type': 'application/json' })
            },
            ...(data && { body: JSON.stringify(data) })
        };
        const response = await fetch(url, options);
        return response.json();
    },
    get: (url) => ApiService.request(url),
    post: (url, data) => ApiService.request(url, 'POST', data),
    patch: (url, data) => ApiService.request(url, 'PATCH', data)
};

// =============================================
// TURNO SERVICE
// =============================================
const TurnoService = {
    obtenerTodos: () => ApiService.get(CONFIG.endpoints.turnos),
    obtenerPorId: (id) => ApiService.get(`${CONFIG.endpoints.turnos}/${id}`),
    guardar: (data, esNuevo) => esNuevo
        ? ApiService.post(CONFIG.endpoints.turnosGuardar, data)
        : ApiService.patch(CONFIG.endpoints.turnosActualizar, data),
    eliminar: (id) => ApiService.patch(CONFIG.endpoints.turnosBaja, { idTurno: id }),
    getHorarios: () => ApiService.get(CONFIG.endpoints.horarios)
};

// =============================================
// MODAL MANAGER
// =============================================
const ModalManager = {
    abrir: (selector) => {
        const modal = document.querySelector(selector);
        if (modal) {
            modal.style.display = 'flex';
            document.body.style.overflow = 'hidden';
        }
    },
    cerrar: (selector) => {
        const modal = document.querySelector(selector);
        if (modal) {
            modal.style.display = 'none';
            document.body.style.overflow = '';
        }
    }
};

// =============================================
// VARIABLES GLOBALES
// =============================================
let politicasHorario = [];

// =============================================
// POLÍTICAS DE HORARIO
// =============================================
async function cargarPoliticasHorario() {
    try {
        const result = await TurnoService.getHorarios();
        politicasHorario = Utils.obtenerArrayDatos(result);
        cargarCombosPoliticasHorario();
        return politicasHorario;
    } catch (error) {
        console.error('Error cargando políticas:', error);
        politicasHorario = [];
        cargarCombosPoliticasHorario();
        return [];
    }
}

function cargarCombosPoliticasHorario() {
    const options = generarOpcionesPoliticas();
    CONFIG.diasSemana.forEach(dia => {
        const select = document.getElementById(`idHorario${dia}`);
        if (select) {
            select.innerHTML = options;
        }
    });
}

function generarOpcionesPoliticas() {
    let options = '<option value="">SIN POLÍTICA (DESCANSO)</option>';
    if (politicasHorario?.length) {
        politicasHorario.forEach(politica => {
            const id = politica.idPoliticaHorario || politica.id;
            const nombre = politica.nombre || '';
            const entrada = Utils.formatearHora(politica.horaEntrada || politica.entrada);
            const salida = Utils.formatearHora(politica.horaSalida || politica.salida);
            options += `<option value="${id}">${nombre} (${entrada} - ${salida})</option>`;
        });
    }
    return options;
}

// =============================================
// DATA TABLE MANAGER
// =============================================
const DataTableManager = {
    instance: null,

    destruir: (selector) => {
        if ($.fn?.DataTable && $.fn.DataTable.isDataTable(selector)) {
            $(selector).DataTable().destroy();
            $(selector).empty();
        }
    },

    inicializar: (selector) => {
        const tabla = document.querySelector(selector);
        if (!$.fn?.DataTable || !tabla) return;

        if (DataTableManager.instance) {
            DataTableManager.instance.destroy();
        }

        DataTableManager.instance = $(selector).DataTable({
            language: {
                url: '/js/datatables/es-ES.json',
                search: "Buscar:",
                searchPlaceholder: "Buscar por nombre...",
                lengthMenu: "Mostrar _MENU_ registros por página",
                info: "Mostrando _START_ a _END_ de _TOTAL_ registros",
                infoEmpty: "Mostrando 0 a 0 de 0 registros",
                infoFiltered: "(filtrado de _MAX_ registros totales)",
                zeroRecords: "No se encontraron turnos coincidentes"
            },
            serverSide: false,  // ✅ CLIENT SIDE
            processing: true,
            data: [],  // Se llenará después
            columns: [
                {
                    data: 'idTurno',
                    title: 'ID',
                    createdCell: function (td, cellData, rowData, row, col) {
                        $(td).css('text-align', 'left');
                        $(td).removeClass('dt-type-numeric');  // ← Remover clase numérica
                    }
                },
                {
                    data: 'nombre',
                    title: 'NOMBRE DEL TURNO',
                    createdCell: function (td, cellData, rowData, row, col) {
                        $(td).css('text-align', 'left');
                    }
                },
                {
                    data: 'idTurno',
                    title: 'ACCIONES',
                    orderable: false,
                    createdCell: function (td, cellData, rowData, row, col) {
                        $(td).css('text-align', 'center');
                    },
                    render: (data, type, row) => {
                        if (type === 'display') {
                            return `
                    <div class="d-flex gap-2 justify-content-center">
                        <button class="btn-accion editar" onclick="editarTurno(${data})" title="Editar turno">
                            <i class="fas fa-pencil-alt"></i>
                        </button>
                    </div>`;
                        }
                        return data;
                    }
                }
            ],
            columnDefs: [
                { targets: 0, className: 'text-left' },
                { targets: 1, className: 'text-left' },
                { targets: 2, className: 'text-center' }
            ],
            pageLength: 10,
            lengthMenu: [[5, 10, 25, 50, -1], [5, 10, 25, 50, "Todos"]],
            responsive: true,
            order: [[0, 'asc']],
            drawCallback: function (settings) {
                const api = this.api();
                if (api.data().length === 0) {
                    $(this).closest('.dataTables_wrapper').find('.dataTables_empty').html(
                        '<div class="text-center py-5"><i class="fas fa-calendar-alt fa-3x text-muted mb-3"></i><p class="text-muted">No hay turnos registrados</p></div>'
                    );
                }
            },
            initComplete: function () {
                const searchInput = $('.dataTables_filter input');
                searchInput.attr('placeholder', 'Buscar por nombre...');
                searchInput.addClass('form-control form-control-sm');
                searchInput.css('width', '250px');

                const filterDiv = $('.dataTables_filter');
                filterDiv.addClass('position-relative');
                if (filterDiv.find('.search-icon').length === 0) {
                    filterDiv.prepend('<i class="fas fa-search search-icon" style="position: absolute; left: 10px; top: 8px; color: #6c757d; z-index: 1;"></i>');
                    searchInput.css('padding-left', '30px');
                }
            }
        });
    },

    recargar: () => {
        if (DataTableManager.instance) {
            DataTableManager.instance.ajax.reload();
        }
    }
};

function cargarTurnos() {
    const tableEl = document.querySelector(CONFIG.selectores.tabla);
    if (!tableEl) return;

    Utils.mostrarLoading(true);

    fetch(CONFIG.endpoints.turnos, {
        headers: {
            'Accept': 'application/json',
            'X-CSRF-TOKEN': Utils.getToken()
        }
    })
        .then(res => res.json())
        .then(result => {
            Utils.mostrarLoading(false);

            let turnos = [];
            if (result.success && Array.isArray(result.data)) {
                turnos = result.data;
            } else if (Array.isArray(result)) {
                turnos = result;
            }

            if (typeof $ === 'undefined' || !$.fn.DataTable) {
                setTimeout(() => cargarTurnos(), 100);
                return;
            }

            DataTableManager.inicializar(CONFIG.selectores.tabla);

            // Cargar datos en la DataTable
            DataTableManager.instance.clear();
            DataTableManager.instance.rows.add(turnos);
            DataTableManager.instance.draw();
        })
        .catch(error => {
            console.error('Error cargando turnos:', error);
            Utils.mostrarLoading(false);
        });
}

function configurarEventosTabla() {
    const btnNuevo = document.getElementById('btnNuevoTurno');
    if (btnNuevo) {
        const newBtn = btnNuevo.cloneNode(true);
        btnNuevo.parentNode.replaceChild(newBtn, btnNuevo);
        newBtn.addEventListener('click', (e) => {
            e.preventDefault();
            abrirFormularioTurno();
        });
    }

    const closeModalDelete = document.getElementById('closeModalDeleteTurno');
    if (closeModalDelete) {
        const newBtn = closeModalDelete.cloneNode(true);
        closeModalDelete.parentNode.replaceChild(newBtn, closeModalDelete);
        newBtn.addEventListener('click', () => ModalManager.cerrar(CONFIG.selectores.modalDelete));
    }

    const cancelarDelete = document.getElementById('cancelarEliminarTurno');
    if (cancelarDelete) {
        const newBtn = cancelarDelete.cloneNode(true);
        cancelarDelete.parentNode.replaceChild(newBtn, cancelarDelete);
        newBtn.addEventListener('click', () => ModalManager.cerrar(CONFIG.selectores.modalDelete));
    }

    const confirmDelete = document.getElementById('confirmarEliminarTurno');
    if (confirmDelete) {
        const newBtn = confirmDelete.cloneNode(true);
        confirmDelete.parentNode.replaceChild(newBtn, confirmDelete);
        newBtn.addEventListener('click', eliminarTurno);
    }

    window.addEventListener('click', (e) => {
        if (e.target === document.querySelector(CONFIG.selectores.modalDelete)) {
            ModalManager.cerrar(CONFIG.selectores.modalDelete);
        }
    });
}

// =============================================
// FORMULARIO TURNO
// =============================================
function abrirFormularioTurno(id = null) {
    const elements = {
        grid: document.querySelector(CONFIG.selectores.configGrid),
        content: document.querySelector(CONFIG.selectores.configContent),
        detail: document.querySelector(CONFIG.selectores.configDetail),
        template: document.querySelector(CONFIG.selectores.template)
    };

    if (!elements.grid || !elements.content || !elements.detail || !elements.template) return;

    elements.grid.style.display = 'none';
    elements.content.style.display = 'block';
    elements.detail.innerHTML = elements.template.innerHTML;

    setTimeout(() => {
        configurarEventosFormulario();

        const titulo = document.getElementById('tituloPagina');
        const subtitulo = document.getElementById('subtituloPagina');

        if (id) {
            if (titulo) titulo.textContent = 'Editar Turno';
            if (subtitulo) subtitulo.innerHTML = 'Modificar datos del turno';
            document.getElementById('idTurno').value = id;
            cargarPoliticasHorario().then(() => {
                cargarDatosTurno(id);
            });
        } else {
            if (titulo) titulo.textContent = 'Nuevo Turno';
            if (subtitulo) subtitulo.innerHTML = 'Complete los datos del turno';
            document.getElementById('idTurno').value = '0';
            limpiarFormulario();
            cargarPoliticasHorario();
        }
    }, 100);
}

function limpiarFormulario() {
    document.getElementById('nombreTurno').value = '';
    CONFIG.diasSemana.forEach(dia => {
        const el = document.getElementById(`idHorario${dia}`);
        if (el) el.value = '';
    });
}

async function cargarDatosTurno(id) {
    Utils.mostrarLoading(true);
    try {
        const result = await TurnoService.obtenerPorId(id);
        if (result.success && result.data) {
            llenarFormularioConDatos(result.data);
        } else {
            Utils.mostrarError(result.message || CONFIG.mensajes.errorCarga);
            setTimeout(() => window.cancelarEdicionTurno(), 2000);
        }
    } catch (error) {
        console.error('Error cargando turno:', error);
        Utils.mostrarError('Error de conexión');
        setTimeout(() => window.cancelarEdicionTurno(), 2000);
    } finally {
        Utils.mostrarLoading(false);
    }
}

function llenarFormularioConDatos(turno) {
    document.getElementById('idTurno').value = turno.idTurno || 0;
    document.getElementById('nombreTurno').value = turno.nombre || '';

    const normal = turno.turnoNormal || {};
    const diasMap = [
        { prop: 'domingo', id: 'idHorarioDom' },
        { prop: 'lunes', id: 'idHorarioLun' },
        { prop: 'martes', id: 'idHorarioMar' },
        { prop: 'miercoles', id: 'idHorarioMie' },
        { prop: 'jueves', id: 'idHorarioJue' },
        { prop: 'viernes', id: 'idHorarioVie' },
        { prop: 'sabado', id: 'idHorarioSab' }
    ];

    setTimeout(() => {
        diasMap.forEach(dia => {
            const select = document.getElementById(dia.id);
            if (select && normal[dia.prop]) {
                select.value = normal[dia.prop].idPoliticaHorario ||
                    normal[dia.prop].idPeticionHorario ||
                    normal[dia.prop] || '';
            }
        });
    }, 200);
}

function configurarEventosFormulario() {
    const backBtn = document.getElementById('backToTurnosFromTemplate');
    if (backBtn) {
        const newBtn = backBtn.cloneNode(true);
        backBtn.parentNode.replaceChild(newBtn, backBtn);
        newBtn.addEventListener('click', (e) => {
            e.preventDefault();
            window.cancelarEdicionTurno();
        });
    }

    const limpiarBtn = document.getElementById('limpiarFormularioTurno');
    if (limpiarBtn) {
        const newBtn = limpiarBtn.cloneNode(true);
        limpiarBtn.parentNode.replaceChild(newBtn, limpiarBtn);
        newBtn.addEventListener('click', (e) => {
            e.preventDefault();
            limpiarFormulario();
        });
    }

    const guardarBtn = document.getElementById('btnGuardarTurno');
    if (guardarBtn) {
        const newBtn = guardarBtn.cloneNode(true);
        guardarBtn.parentNode.replaceChild(newBtn, guardarBtn);
        newBtn.addEventListener('click', (e) => {
            e.preventDefault();
            window.guardarTurno(e);
        });
    }
}

// =============================================
// GUARDAR TURNO
// =============================================
window.guardarTurno = async function (event) {
    event?.preventDefault();

    const nombre = document.getElementById('nombreTurno')?.value?.trim();
    if (!nombre) {
        Utils.mostrarAlerta('error', 'Campo requerido', CONFIG.mensajes.campoRequerido);
        return false;
    }

    Utils.mostrarLoading(true);
    const id = document.getElementById('idTurno')?.value || '0';
    const esNuevo = id === '0';

    const data = {
        nombreTurno: nombre,
        idHorarioDom: document.getElementById('idHorarioDom')?.value || null,
        idHorarioLun: document.getElementById('idHorarioLun')?.value || null,
        idHorarioMar: document.getElementById('idHorarioMar')?.value || null,
        idHorarioMie: document.getElementById('idHorarioMie')?.value || null,
        idHorarioJue: document.getElementById('idHorarioJue')?.value || null,
        idHorarioVie: document.getElementById('idHorarioVie')?.value || null,
        idHorarioSab: document.getElementById('idHorarioSab')?.value || null
    };

    if (!esNuevo) data.idTurno = parseInt(id);

    try {
        const result = await TurnoService.guardar(data, esNuevo);

        if (result.success) {
            Utils.mostrarLoading(false);
            await Swal.fire({
                icon: 'success',
                title: 'Éxito',
                text: esNuevo ? CONFIG.mensajes.guardadoExito : CONFIG.mensajes.actualizadoExito,
                timer: 1500,
                showConfirmButton: false
            });
            window.cancelarEdicionTurno();
        } else {
            Utils.mostrarLoading(false);

            // ✅ Extraer mensaje real del error
            const mensajeError = extraerMensajeError(result);

            await Swal.fire({
                icon: 'warning',
                title: 'No se pudo guardar',
                text: mensajeError,
                confirmButtonText: 'Entendido'
            });
        }
    } catch (error) {
        console.error('Error guardando turno:', error);
        Utils.mostrarLoading(false);
        Utils.mostrarError('Error de conexión');
    }
    return false;
};

function extraerMensajeError(result) {
    // Si el mensaje es un string que contiene JSON
    if (typeof result.message === 'string') {
        // Buscar el mensaje dentro del JSON
        const match = result.message.match(/"mensaje":"([^"]+)"/);
        if (match && match[1]) {
            return match[1].replace(/\\u00e1/g, 'á').replace(/\\u00e9/g, 'é')
                .replace(/\\u00ed/g, 'í').replace(/\\u00f3/g, 'ó').replace(/\\u00fa/g, 'ú');
        }

        // Buscar errores
        const matchError = result.message.match(/"errores":\["([^"]+)"\]/);
        if (matchError && matchError[1]) {
            return matchError[1];
        }
    }

    // Si ya viene limpio
    if (result.message && !result.message.includes('{')) {
        return result.message;
    }

    // Si hay details
    if (result.details && result.details.length) {
        return result.details.join(' • ');
    }

    return 'Error al guardar';
}

// =============================================
// ELIMINAR TURNO
// =============================================
window.confirmarEliminarTurno = function (id, nombre) {
    const modal = document.querySelector(CONFIG.selectores.modalDelete);
    const span = document.getElementById('turnoEliminar');
    if (modal && span) {
        span.textContent = nombre;
        modal.dataset.id = id;
        ModalManager.abrir(CONFIG.selectores.modalDelete);
    }
};

async function eliminarTurno() {
    const modal = document.querySelector(CONFIG.selectores.modalDelete);
    const id = modal?.dataset.id;
    const nombre = document.getElementById('turnoEliminar')?.textContent || '';
    if (!id) return;

    Utils.mostrarLoading(true);
    ModalManager.cerrar(CONFIG.selectores.modalDelete);

    try {
        const result = await TurnoService.eliminar(parseInt(id));

        if (result.success) {
            await Swal.fire({
                icon: 'success',
                title: '¡Eliminado!',
                text: `El turno "${nombre}" ha sido eliminado correctamente.`,
                timer: 1500,
                showConfirmButton: false
            });
            DataTableManager.recargar();
        } else {
            const mensajeError = result.details?.mensaje || result.message || 'No se pudo eliminar';
            await Swal.fire({
                icon: 'warning',
                title: 'No se puede eliminar',
                text: mensajeError,
                confirmButtonText: 'Entendido'
            });
        }
    } catch (error) {
        console.error('Error eliminando turno:', error);
        await Swal.fire({
            icon: 'error',
            title: 'Error de conexión',
            text: 'No se pudo conectar con el servidor.',
            confirmButtonText: 'Aceptar'
        });
    } finally {
        Utils.mostrarLoading(false);
    }
}

// =============================================
// NAVEGACIÓN
// =============================================
window.cancelarEdicionTurno = function () {
    const template = document.querySelector(CONFIG.selectores.turnosTemplate);
    const content = document.querySelector(CONFIG.selectores.configContent);
    const detail = document.querySelector(CONFIG.selectores.configDetail);

    if (template && content && detail) {
        detail.innerHTML = template.innerHTML;
        content.style.display = 'block';
        setTimeout(() => {
            cargarTurnos();
            configurarEventosTabla();
        }, 100);
    }
};

window.editarTurno = (id) => abrirFormularioTurno(id);

// =============================================
// INICIALIZACIÓN
// =============================================
window.initTurnos = function () {
    setTimeout(() => {
        cargarTurnos();
        configurarEventosTabla();
    }, 100);
};

window.initNuevoTurno = function () {
    abrirFormularioTurno();
};

// Exponer servicios globalmente
window.TurnoService = TurnoService;
window.cargarTurnos = cargarTurnos;
window.DataTableManager = DataTableManager;