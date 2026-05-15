// =============================================
// CONFIGURACIÓN Y CONSTANTES
// =============================================
const CONFIG_FACIAL = {
    selectores: {
        loading: '#listaFacialLoading',
        tablaUsuarios: '#tablaUsuariosFacial',
        tablaUsuariosBody: '#usuariosFacialData',
        modalDetalle: '#modalDetalleRostro',
        modalConfirmDelete: '#modalConfirmDeleteRostro',
        modalSeleccionUsuario: '#modalSeleccionUsuarioFacial'
    },
    endpoints: {
        buscar: '/api/geolocalizacion/reconocimiento-facial/buscar',
        usuarioFacial: '/configuracion/reconocimiento-facial/usuario',
        eliminar: '/configuracion/reconocimiento-facial/eliminar'
    },
    mensajes: {
        errorConexion: 'Error de conexión con el servidor',
        errorCarga: 'Error al cargar los datos',
        eliminadoExito: 'Registro facial eliminado correctamente',
        errorEliminar: 'Error al eliminar el registro facial',
        sinDatos: 'No se encontraron usuarios'
    }
};

// =============================================
// UTILERÍAS
// =============================================
const UtilsFacial = {
    getToken: () => document.querySelector('meta[name="csrf-token"]')?.content,

    mostrarLoading: (mostrar = true) => {
        const loading = document.querySelector(CONFIG_FACIAL.selectores.loading);
        if (loading) loading.style.display = mostrar ? 'flex' : 'none';
    },

    mostrarAlerta: (icono, titulo, texto, timer = 1500) => {
        const isHtml = /<[a-z][\s\S]*>/i.test(texto);
        Swal.fire({
            icon: icono,
            title: titulo,
            [isHtml ? 'html' : 'text']: texto,
            timer,
            showConfirmButton: false
        });
    },

    mostrarError: (mensaje) => {
        Swal.fire({
            icon: 'error',
            title: 'Error',
            text: mensaje,
            confirmButtonText: 'Aceptar'
        });
    },

    mostrarConfirmacion: (titulo, texto, callback, textoConfirmar = 'Sí, eliminar', textoCancelar = 'Cancelar') => {
        const isHtml = /<[a-z][\s\S]*>/i.test(texto);
        Swal.fire({
            title: titulo,
            [isHtml ? 'html' : 'text']: texto,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: textoConfirmar,
            cancelButtonText: textoCancelar,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6'
        }).then((result) => {
            if (result.isConfirmed && callback) callback();
        });
    },

    escapeHtml: (text) => {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    },

    formatearFecha: (fecha) => {
        if (!fecha) return 'No registrada';
        try {
            const date = new Date(fecha);
            return date.toLocaleDateString('es-MX', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        } catch (e) {
            return fecha;
        }
    },

    obtenerBadgeEstado: (registrado, reconocimientoObligatorio) => {
        if (registrado) {
            return '<span class="badge bg-success"><i class="fas fa-check-circle"></i> Registrado</span>';
        } else if (reconocimientoObligatorio) {
            return '<span class="badge bg-warning"><i class="fas fa-exclamation-triangle"></i> Pendiente</span>';
        } else {
            return '<span class="badge bg-secondary"><i class="fas fa-times-circle"></i> No requerido</span>';
        }
    },

    obtenerBadgeObligatorio: (obligatorio) => {
        return obligatorio
            ? '<span class="badge bg-danger"><i class="fas fa-lock"></i> Obligatorio</span>'
            : '<span class="badge bg-info"><i class="fas fa-unlock"></i> Voluntario</span>';
    }
};

// =============================================
// API SERVICE
// =============================================
const ApiServiceFacial = {
    async request(url, method = 'GET', data = null) {
        const options = {
            method,
            headers: {
                'X-CSRF-TOKEN': UtilsFacial.getToken(),
                'Accept': 'application/json',
                'Content-Type': 'application/json'
            }
        };

        if (data && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
            options.body = JSON.stringify(data);
        }

        try {
            const response = await fetch(url, options);
            const result = await response.json();
            return { success: response.ok, data: result, status: response.status };
        } catch (error) {
            console.error('Error en petición:', error);
            return { success: false, data: null, error: error.message };
        }
    },

    get: (url) => ApiServiceFacial.request(url, 'GET'),
    post: (url, data) => ApiServiceFacial.request(url, 'POST', data),
    delete: (url) => ApiServiceFacial.request(url, 'DELETE')
};

// =============================================
// FACIAL SERVICE
// =============================================
const FacialService = {
    buscarUsuarios: async (page, tipo, filtro = '') => {
        const params = new URLSearchParams();
        params.append('page', page);
        params.append('tipo', tipo);

        const url = `${CONFIG_FACIAL.endpoints.buscar}?${params.toString()}`;
        const response = await ApiServiceFacial.get(url);

        if (response.success && response.data) {
            // Aplicar filtro local si es necesario
            let datos = response.data.datos || [];
            if (filtro) {
                const filtroLower = filtro.toLowerCase();
                datos = datos.filter(user =>
                    user.nombre?.toLowerCase().includes(filtroLower) ||
                    user.numeroEmpleado?.toLowerCase().includes(filtroLower)
                );
            }

            return {
                success: true,
                datos: datos,
                paginaActual: response.data.paginaActual || 0,
                totalRegistros: response.data.totalRegistros || datos.length,
                totalPaginas: response.data.totalPaginas || 1,
                esUltima: response.data.esUltima || true
            };
        }

        return {
            success: false,
            datos: [],
            paginaActual: 0,
            totalRegistros: 0,
            totalPaginas: 1,
            esUltima: true,
            message: response.data?.message || CONFIG_FACIAL.mensajes.errorCarga
        };
    },

    obtenerUsuarioFacial: async (id) => {
        const url = `${CONFIG_FACIAL.endpoints.usuarioFacial}/${id}`;
        return await ApiServiceFacial.get(url);
    },

    eliminarRostro: async (id) => {
        const url = `${CONFIG_FACIAL.endpoints.eliminar}/${id}`;
        return await ApiServiceFacial.delete(url);
    }
};

// =============================================
// DATA TABLE MANAGER
// =============================================
let dataTableFacial = null;
let usuariosFacialesActuales = [];

/**
 * Inicializa DataTable en modo cliente (sin serverSide)
 */
function inicializarDataTableFacial() {
    if (dataTableFacial) {
        dataTableFacial.destroy();
        dataTableFacial = null;
    }

    const tabla = document.querySelector(CONFIG_FACIAL.selectores.tablaUsuarios);
    if (!tabla) return;

    dataTableFacial = $(CONFIG_FACIAL.selectores.tablaUsuarios).DataTable({
        language: {
            url: '/js/datatables/es-ES.json',
            search: "Buscar:",
            searchPlaceholder: "Buscar por nombre o número...",
            zeroRecords: "No se encontraron usuarios"
        },
        serverSide: false,
        processing: true,
        pageLength: 20,
        paging: true,
        info: true,
        responsive: true,
        order: [[1, 'asc']],
        data: usuariosFacialesActuales,
        columns: [
            { data: 'nombre', title: 'NOMBRE' },
            { data: 'numeroEmpleado', title: 'NÚM. EMPLEADO' },
            { data: 'puesto', title: 'PUESTO' },
            {
                data: null,
                title: 'OBLIGATORIO',
                render: function (data) {
                    return UtilsFacial.obtenerBadgeObligatorio(data.reconocimientoObligatorio);
                }
            },
            {
                data: null,
                title: 'ESTADO',
                render: function (data) {
                    return UtilsFacial.obtenerBadgeEstado(data.registrado, data.reconocimientoObligatorio);
                }
            },
            {
                data: null,
                title: 'ACCIONES',
                orderable: false,
                render: function (data) {
                    if (data.registrado) {
                        return `
                            <div style="display: flex; gap: 5px; justify-content: center;">
                                <button class="btn-accion autorizar" data-id="${data.idPersona}" title="Ver detalles">
                                    <i class="fas fa-eye"></i>
                                </button>
                                <button class="btn-accion eliminar" data-id="${data.idPersona}" data-nombre="${UtilsFacial.escapeHtml(data.nombre)}" title="Eliminar registro">
                                    <i class="fas fa-trash"></i>
                                </button>
                            </div>
                        `;
                    } else {
                        return `
                            <div style="display: flex; gap: 5px; justify-content: center;">
                                <button class="btn-accion disabled" disabled title="Sin registro facial">
                                    <i class="fas fa-ban"></i>
                                </button>
                            </div>
                        `;
                    }
                }
            }
        ],
        drawCallback: function () {
            // Asignar eventos después de cada redibujado
            document.querySelectorAll('.autorizar').forEach(btn => {
                btn.removeEventListener('click', handleVerDetalle);
                btn.addEventListener('click', handleVerDetalle);
            });

            document.querySelectorAll('.eliminar').forEach(btn => {
                btn.removeEventListener('click', handleEliminar);
                btn.addEventListener('click', handleEliminar);
            });
        }
    });
}

function handleVerDetalle(e) {
    const id = e.currentTarget.getAttribute('data-id');
    verDetalleRostro(parseInt(id));
}

function handleEliminar(e) {
    const id = e.currentTarget.getAttribute('data-id');
    const nombre = e.currentTarget.getAttribute('data-nombre');
    confirmarEliminarRostro(parseInt(id), nombre);
}

// =============================================
// FUNCIONES PRINCIPALES - PAGINACIÓN MANUAL
// =============================================

let estadoFacial = {
    paginaActual: 0,
    tipoActual: 'REGISTRADOS',
    totalPaginas: 1,
    filtroTexto: '',
    usuarioSeleccionado: null
};

/**
 * Carga los usuarios según el tipo de búsqueda seleccionado
 */
async function cargarUsuariosFacial() {
    UtilsFacial.mostrarLoading(true);

    try {
        const result = await FacialService.buscarUsuarios(
            estadoFacial.paginaActual,
            estadoFacial.tipoActual,
            estadoFacial.filtroTexto
        );

        if (result.success) {
            usuariosFacialesActuales = result.datos;
            estadoFacial.totalPaginas = result.totalPaginas;

            // Recrear DataTable con los nuevos datos
            inicializarDataTableFacial();
            actualizarPaginacionManualFacial();
        } else {
            usuariosFacialesActuales = [];
            inicializarDataTableFacial();
            actualizarPaginacionManualFacial();
            UtilsFacial.mostrarError(result.message || CONFIG_FACIAL.mensajes.errorCarga);
        }
    } catch (error) {
        console.error('Error:', error);
        usuariosFacialesActuales = [];
        inicializarDataTableFacial();
        actualizarPaginacionManualFacial();
        UtilsFacial.mostrarError(CONFIG_FACIAL.mensajes.errorConexion);
    } finally {
        UtilsFacial.mostrarLoading(false);
    }
}

/**
 * Actualiza la paginación manual (Anterior/Siguiente del backend)
 */
function actualizarPaginacionManualFacial() {
    const paginaActualMostrar = estadoFacial.paginaActual + 1;

    const paginacionInfo = document.getElementById('paginacionInfoFacialManual');
    if (paginacionInfo) {
        paginacionInfo.textContent = `Página ${paginaActualMostrar} de ${estadoFacial.totalPaginas}`;
    }

    const paginacionContainer = document.getElementById('paginacionFacialManual');
    if (paginacionContainer) {
        paginacionContainer.style.display = estadoFacial.totalPaginas > 1 ? 'flex' : 'none';
    }

    const btnAnterior = document.getElementById('btnAnteriorFacialManual');
    const btnSiguiente = document.getElementById('btnSiguienteFacialManual');

    if (btnAnterior) {
        btnAnterior.disabled = estadoFacial.paginaActual === 0;
    }
    if (btnSiguiente) {
        btnSiguiente.disabled = estadoFacial.paginaActual + 1 >= estadoFacial.totalPaginas;
    }
}

/**
 * Cambia a la página anterior
 */
async function paginaAnteriorFacial() {
    if (estadoFacial.paginaActual > 0) {
        estadoFacial.paginaActual--;
        await cargarUsuariosFacial();
    }
}

/**
 * Cambia a la página siguiente
 */
async function paginaSiguienteFacial() {
    if (estadoFacial.paginaActual + 1 < estadoFacial.totalPaginas) {
        estadoFacial.paginaActual++;
        await cargarUsuariosFacial();
    }
}

/**
 * Aplica el filtro de búsqueda (filtra localmente en DataTable)
 */
function filtrarListaFacial() {
    if (dataTableFacial) {
        // DataTable ya tiene su propio buscador, no necesitamos esto
        // Solo reseteamos la página por si acaso
        estadoFacial.paginaActual = 0;
        cargarUsuariosFacial();
    }
}

/**
 * Ver detalle del rostro de un usuario
 */
async function verDetalleRostro(id) {
    UtilsFacial.mostrarLoading(true);

    try {
        const result = await FacialService.obtenerUsuarioFacial(id);

        if (result.success && result.data) {
            const usuario = result.data;
            estadoFacial.usuarioSeleccionado = usuario;

            document.getElementById('detalleNombre').textContent = usuario.nombre || '—';
            document.getElementById('detalleNumero').textContent = usuario.numeroEmpleado || '—';
            document.getElementById('detallePuesto').textContent = usuario.puesto || '—';
            document.getElementById('detalleTurno').textContent = usuario.turno || '—';
            document.getElementById('detalleFecha').textContent = UtilsFacial.formatearFecha(usuario.fechaRegistro);
            document.getElementById('detalleObligatorio').innerHTML = UtilsFacial.obtenerBadgeObligatorio(usuario.reconocimientoObligatorio);

            const fotoElement = document.getElementById('detalleFotoRostro');
            if (usuario.fotoBase64) {
                fotoElement.src = `data:image/jpeg;base64,${usuario.fotoBase64}`;
                fotoElement.style.display = 'block';
            } else {
                fotoElement.src = '/images/default-avatar.png';
            }

            const modal = document.querySelector(CONFIG_FACIAL.selectores.modalDetalle);
            if (modal) modal.style.display = 'flex';
        } else {
            UtilsFacial.mostrarError('No se pudieron cargar los detalles del usuario');
        }
    } catch (error) {
        console.error('Error:', error);
        UtilsFacial.mostrarError(CONFIG_FACIAL.mensajes.errorConexion);
    } finally {
        UtilsFacial.mostrarLoading(false);
    }
}

/**
 * Confirma la eliminación del registro facial
 */
function confirmarEliminarRostro(id, nombre) {
    UtilsFacial.mostrarConfirmacion(
        'Eliminar registro facial',
        `¿Está seguro que desea eliminar el registro facial de <strong>${UtilsFacial.escapeHtml(nombre)}</strong>?<br><br>
        <span class="text-muted">El usuario ya no podrá usar reconocimiento facial para sus checadas.</span>`,
        () => eliminarRostro(id, nombre)
    );
}

/**
 * Elimina el registro facial
 */
async function eliminarRostro(id, nombre) {
    UtilsFacial.mostrarLoading(true);

    try {
        const result = await FacialService.eliminarRostro(id);

        if (result.success) {
            UtilsFacial.mostrarAlerta('success', 'Eliminado', CONFIG_FACIAL.mensajes.eliminadoExito, 2000);
            estadoFacial.paginaActual = 0;
            await cargarUsuariosFacial();
        } else {
            UtilsFacial.mostrarError(result.data?.message || CONFIG_FACIAL.mensajes.errorEliminar);
        }
    } catch (error) {
        console.error('Error:', error);
        UtilsFacial.mostrarError(CONFIG_FACIAL.mensajes.errorConexion);
    } finally {
        UtilsFacial.mostrarLoading(false);
    }
}

// =============================================
// FUNCIONES DEL MODAL DE USUARIOS
// =============================================

let usuariosDisponibles = [];
let paginaUsuariosModal = 0;
let totalPaginasUsuariosModal = 1;
let busquedaUsuariosModal = '';

async function abrirModalSeleccionUsuario() {
    const modal = document.querySelector(CONFIG_FACIAL.selectores.modalSeleccionUsuario);
    if (modal) {
        modal.style.display = 'flex';
        paginaUsuariosModal = 0;
        busquedaUsuariosModal = '';
        const buscador = document.getElementById('buscadorModalUsuariosFacial');
        if (buscador) buscador.value = '';
        await cargarUsuariosModalFacial();
    }
}

function cerrarModalSeleccionUsuario() {
    const modal = document.querySelector(CONFIG_FACIAL.selectores.modalSeleccionUsuario);
    if (modal) modal.style.display = 'none';
}

async function cargarUsuariosModalFacial() {
    const container = document.getElementById('listaModalUsuariosFacial');
    const paginacionContainer = document.getElementById('paginacionModalFacial');

    if (!container) return;

    container.innerHTML = '<tr><td colspan="4" class="text-center py-4"><div class="spinner-custom"></div>Cargando...</td</tr>';

    try {
        const result = await FacialService.buscarUsuarios(paginaUsuariosModal, 'TODOS', busquedaUsuariosModal);

        if (result.success && result.datos.length) {
            usuariosDisponibles = result.datos;
            totalPaginasUsuariosModal = result.totalPaginas;
            renderizarModalUsuarios(usuariosDisponibles);
            actualizarPaginacionModal();
        } else {
            container.innerHTML = '<tr><td colspan="4" class="text-center py-4">No se encontraron usuarios</td</tr>';
            if (paginacionContainer) paginacionContainer.innerHTML = '';
        }
    } catch (error) {
        console.error('Error:', error);
        container.innerHTML = '<tr><td colspan="4" class="text-center py-4 text-danger">Error de conexión</td</tr>';
    }
}

function renderizarModalUsuarios(usuarios) {
    const container = document.getElementById('listaModalUsuariosFacial');
    if (!container) return;

    if (!usuarios.length) {
        container.innerHTML = '<tr><td colspan="4" class="text-center py-4">No se encontraron usuarios</td</tr>';
        return;
    }

    let html = '';
    usuarios.forEach(usuario => {
        html += `
            <tr>
                <td style="padding: 12px;">${UtilsFacial.escapeHtml(usuario.numeroEmpleado || '—')}</td>
                <td style="padding: 12px;"><strong>${UtilsFacial.escapeHtml(usuario.nombre || '—')}</strong></td>
                <td style="padding: 12px; text-align: center;">
                    <button class="btn-accion activar" data-id="${usuario.idPersona}" data-nombre="${UtilsFacial.escapeHtml(usuario.nombre)}">
                        <i class="fas fa-check"></i>
                    </button>
                </td>
            </tr>
        `;
    });

    container.innerHTML = html;

    document.querySelectorAll('.seleccionar-usuario').forEach(btn => {
        btn.addEventListener('click', () => {
            const id = btn.getAttribute('data-id');
            const nombre = btn.getAttribute('data-nombre');
            seleccionarUsuarioFacial(id, nombre);
        });
    });
}

function seleccionarUsuarioFacial(id, nombre) {
    cerrarModalSeleccionUsuario();
    estadoFacial.tipoActual = 'USUARIO';
    estadoFacial.paginaActual = 0;
    cargarUsuariosFacial();
    UtilsFacial.mostrarAlerta('info', 'Buscando', `Mostrando información de: ${nombre}`, 2000);
}

/**
 * Actualiza la paginación del modal de usuarios
 */
function actualizarPaginacionModal() {
    const paginacionContainer = document.getElementById('paginacionUsuariosFacial');
    if (!paginacionContainer) return;

    if (totalPaginasUsuariosModal <= 1) {
        paginacionContainer.innerHTML = '';
        paginacionContainer.style.display = 'none';
        return;
    }

    paginacionContainer.style.display = 'block';
    paginacionContainer.innerHTML = `
        <div class="pagination-controls-agrupacion">
            <button class="btn-paginar-agrupacion" id="btnPagAnteriorUsuarios" ${paginaUsuariosModal === 0 ? 'disabled' : ''}>
                <i class="fas fa-chevron-left"></i> Anterior
            </button>
            <span class="paginacion-info-agrupacion">Página ${paginaUsuariosModal + 1} de ${totalPaginasUsuariosModal}</span>
            <button class="btn-paginar-agrupacion" id="btnPagSiguienteUsuarios" ${paginaUsuariosModal + 1 >= totalPaginasUsuariosModal ? 'disabled' : ''}>
                Siguiente <i class="fas fa-chevron-right"></i>
            </button>
        </div>
    `;

    // Eventos de los botones
    const btnAnterior = document.getElementById('btnPagAnteriorUsuarios');
    const btnSiguiente = document.getElementById('btnPagSiguienteUsuarios');

    if (btnAnterior) {
        btnAnterior.onclick = () => {
            if (paginaUsuariosModal > 0) {
                paginaUsuariosModal--;
                cargarUsuariosModalFacial();
            }
        };
    }

    if (btnSiguiente) {
        btnSiguiente.onclick = () => {
            if (paginaUsuariosModal + 1 < totalPaginasUsuariosModal) {
                paginaUsuariosModal++;
                cargarUsuariosModalFacial();
            }
        };
    }
}

// =============================================
// EVENTOS Y FILTROS
// =============================================

function toggleFiltrosFacial() {
    const tipoSelect = document.getElementById('tipoBusquedaFacial');
    const filtrosUsuarios = document.getElementById('filtrosUsuariosFacial');

    if (!tipoSelect) return;

    const tipo = tipoSelect.value;

    if (filtrosUsuarios) filtrosUsuarios.style.display = 'none';

    if (tipo === 'USUARIO' && filtrosUsuarios) {
        filtrosUsuarios.style.display = 'block';
    }
}

async function buscarFacial() {
    const tipoSelect = document.getElementById('tipoBusquedaFacial');
    if (!tipoSelect) return;

    const tipo = tipoSelect.value;

    if (tipo === 'USUARIO') {
        const usuariosSeleccionados = document.querySelectorAll('#usuariosSeleccionadosFacial .selected-tag');
        if (usuariosSeleccionados.length === 0) {
            UtilsFacial.mostrarAlerta('warning', 'Sin selección', 'Seleccione al menos un usuario para buscar');
            return;
        }
    }

    estadoFacial.paginaActual = 0;
    estadoFacial.tipoActual = tipo;
    estadoFacial.filtroTexto = '';

    const filtroInput = document.getElementById('filtroListaFacial');
    if (filtroInput) filtroInput.value = '';

    await cargarUsuariosFacial();
}

function inicializarEventosFacial() {
    const btnBuscar = document.getElementById('btnConsultarFacial');
    if (btnBuscar) {
        btnBuscar.addEventListener('click', (e) => {
            e.preventDefault();
            buscarFacial();
        });
    }

    const tipoSelect = document.getElementById('tipoBusquedaFacial');
    if (tipoSelect) {
        tipoSelect.addEventListener('change', () => toggleFiltrosFacial());
    }

    const btnAbrirModal = document.getElementById('btnAbrirModalUsuariosFacial');
    if (btnAbrirModal) {
        btnAbrirModal.addEventListener('click', (e) => {
            e.preventDefault();
            abrirModalSeleccionUsuario();
        });
    }

    // Botones de paginación manual
    const btnAnterior = document.getElementById('btnAnteriorFacialManual');
    const btnSiguiente = document.getElementById('btnSiguienteFacialManual');

    if (btnAnterior) {
        btnAnterior.addEventListener('click', (e) => {
            e.preventDefault();
            paginaAnteriorFacial();
        });
    }

    if (btnSiguiente) {
        btnSiguiente.addEventListener('click', (e) => {
            e.preventDefault();
            paginaSiguienteFacial();
        });
    }

    // Cerrar modales
    const closeModalDetalle = document.getElementById('closeModalDetalleRostro');
    if (closeModalDetalle) {
        closeModalDetalle.addEventListener('click', () => {
            document.querySelector(CONFIG_FACIAL.selectores.modalDetalle).style.display = 'none';
        });
    }

    const closeModalDetalleFooter = document.getElementById('closeModalDetalleRostroFooter');
    if (closeModalDetalleFooter) {
        closeModalDetalleFooter.addEventListener('click', () => {
            document.querySelector(CONFIG_FACIAL.selectores.modalDetalle).style.display = 'none';
        });
    }

    const closeModalUsuario = document.getElementById('closeModalSeleccionUsuarioFacial');
    if (closeModalUsuario) closeModalUsuario.addEventListener('click', cerrarModalSeleccionUsuario);

    const cerrarModalUsuario = document.getElementById('cerrarModalSeleccionUsuarioFacial');
    if (cerrarModalUsuario) cerrarModalUsuario.addEventListener('click', cerrarModalSeleccionUsuario);

    const buscadorModal = document.getElementById('buscadorModalUsuariosFacial');
    if (buscadorModal) {
        let timeout;
        buscadorModal.addEventListener('input', () => {
            clearTimeout(timeout);
            timeout = setTimeout(() => {
                busquedaUsuariosModal = buscadorModal.value;
                paginaUsuariosModal = 0;
                cargarUsuariosModalFacial();
            }, 500);
        });
    }

    toggleFiltrosFacial();
}

// =============================================
// INICIALIZACIÓN
// =============================================
async function initListaUsuarios() {
    console.log('✅ Inicializando Administración de Reconocimiento Facial');

    inicializarEventosFacial();

    // Cargar datos iniciales
    estadoFacial.paginaActual = 0;
    estadoFacial.tipoActual = 'REGISTRADOS';
    await cargarUsuariosFacial();
}

// Exportar funciones globales
window.initListaUsuarios = initListaUsuarios;
window.paginaAnteriorFacial = paginaAnteriorFacial;
window.paginaSiguienteFacial = paginaSiguienteFacial;
window.filtrarListaFacial = filtrarListaFacial;
window.eliminarRostroUsuario = () => {
    if (estadoFacial.usuarioSeleccionado) {
        confirmarEliminarRostro(
            estadoFacial.usuarioSeleccionado.idPersona,
            estadoFacial.usuarioSeleccionado.nombre
        );
    }
};