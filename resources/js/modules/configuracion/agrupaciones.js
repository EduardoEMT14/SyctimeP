// =============================================
// CONFIGURACIÓN Y CONSTANTES
// =============================================
const CONFIG = {
    selectores: {
        tabla: '#tablaAgrupaciones',
        tbody: '#agrupaciones-data',
        modalDelete: '#modalConfirmDeleteAgrupacion',
        modalDeleteElemento: '#modalConfirmDeleteElementoAgrupacion',
        modalEditarElemento: '#modalEditarElementoAgrupacion',
        loading: '#agrupacionLoading',
        configGrid: '#organizacion-cards',
        configContent: '#organizacionContent',
        configDetail: '#organizacionDetailContent',
        template: '#nuevaAgrupacionTemplate',
        agrupacionesTemplate: '#busquedaAgrupacionTemplate',
    },
    endpoints: {
        agrupaciones: '/api/agrupaciones',
        agrupacionNombre: '/api/agrupaciones/nombre',
        agrupacionElemento: '/api/agrupaciones/agrupacion',
        agrupacionNombreBaja: '/api/agrupaciones/agupacionnombre/baja',
        agrupacionElementoBaja: '/api/agrupaciones/agupacion/baja'
    },
    mensajes: {
        campoRequerido: 'El nombre del catálogo es obligatorio',
        sinElementos: 'Debe agregar al menos una agrupación',
        claveDuplicada: 'Esta clave ya está registrada',
        camposRequeridos: 'Debe ingresar clave y nombre',
        guardadoExito: 'Agrupación guardada correctamente',
        actualizadoExito: 'Agrupación actualizada correctamente',
        eliminadoExito: 'Agrupación eliminada correctamente',
        errorCarga: 'Error al cargar los datos',
        errorConexion: 'Error de conexión con el servidor'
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

    escapeHtml: (text) => {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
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
// AGRUPACION SERVICE
// =============================================
const AgrupacionService = {
    obtenerTodas: () => ApiService.get(CONFIG.endpoints.agrupaciones),
    obtenerPorId: (id) => ApiService.get(`${CONFIG.endpoints.agrupaciones}/${id}`),
    guardarNombre: (idAgrupNombre, nombre) => ApiService.patch(CONFIG.endpoints.agrupacionNombre, {
        idAgrupNombre: parseInt(idAgrupNombre),
        nombre: nombre
    }),
    guardarElementos: (idAgrupNombre, lista) => ApiService.post(CONFIG.endpoints.agrupacionElemento, {
        idAgrupNombre: parseInt(idAgrupNombre),
        lista: lista
    }),
    actualizarElemento: (idAgrup, clave, nombre) => ApiService.patch(CONFIG.endpoints.agrupacionElemento, {
        idAgrup: parseInt(idAgrup),
        clave: clave,
        nombre: nombre
    }),
    eliminarNombre: (id) => ApiService.patch(`${CONFIG.endpoints.agrupacionNombreBaja}/${id}`, {
        idAgrupNombre: parseInt(id)
    }),
    eliminarElemento: (idAgrup, idAgrupNombre) =>
        ApiService.patch(`${CONFIG.endpoints.agrupacionElementoBaja}/${idAgrupNombre}`, {
            idAgrup: parseInt(idAgrup)
        })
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
                zeroRecords: "No se encontraron agrupaciones"
            },
            serverSide: false,
            processing: true,
            pageLength: 10,
            lengthMenu: [[5, 10, 25, 50, -1], [5, 10, 25, 50, "Todos"]],
            responsive: true,
            order: [[0, 'asc']],
            columnDefs: [
                { targets: 0, className: 'text-left' },
                { targets: 1, className: 'text-center' },
                { targets: 2, className: 'text-center' }
            ]
        });
    },

    recargar: () => {
        if (DataTableManager.instance) {
            DataTableManager.instance.ajax.reload();
        }
    }
};

// =============================================
// VARIABLES GLOBALES
// =============================================
let agrupacionesTemp = [];
let contadorFilas = 0;
let elementoActualFilaId = null;
let elementoActualIdAgrup = null;
let elementoEditandoFilaId = null;

// =============================================
// FUNCIONES DE TABLA
// =============================================
function cargarAgrupaciones() {
    const tbody = document.querySelector(CONFIG.selectores.tbody);
    if (!tbody) return;

    Utils.mostrarLoading(true);
    Utils.destruirDataTable('#tablaAgrupaciones');

    tbody.innerHTML = `<tr><td colspan="3" class="text-center py-5"><div class="spinner-border text-primary"></div><p>Cargando...</p></td></tr>`;

    AgrupacionService.obtenerTodas()
        .then(result => {
            Utils.mostrarLoading(false);
            if (result.success && Array.isArray(result.data)) {
                renderizarTabla(result.data);
            } else {
                throw new Error('Datos inválidos');
            }
        })
        .catch(error => {
            console.error('Error:', error);
            Utils.mostrarLoading(false);
            tbody.innerHTML = `<tr><td colspan="3" class="text-center py-5 text-danger">Error al cargar agrupaciones</td></tr>`;
        });
}

function renderizarTabla(agrupaciones) {
    const tbody = document.querySelector(CONFIG.selectores.tbody);
    if (!tbody) return;

    if (!agrupaciones.length) {
        tbody.innerHTML = `<tr><td colspan="3" class="text-center py-5 text-muted">No hay agrupaciones registradas</td></tr>`;
        return;
    }

    let html = '';
    agrupaciones.forEach(item => {
        const nombre = item?.nombre || 'Sin nombre';
        const id = item?.idAgrupNombre || 0;
        const elementosCount = item?.lista?.length || 0;

        html += `
            <tr>
                <td style="padding: 12px;">${Utils.escapeHtml(nombre)}</td>
                <td style="padding: 12px; text-align: center;"><span class="badge">${elementosCount} elemento(s)</span></td>
                <td style="padding: 12px; text-align: center;">
                    <button class="btn-accion editar" onclick="editarAgrupacion(${id})" title="Editar">
                        <i class="fas fa-pencil-alt"></i>
                    </button>
                    <button class="btn-accion eliminar" onclick="confirmarEliminarAgrupacion(${id}, '${Utils.escapeHtml(nombre)}')" title="Eliminar">
                        <i class="fas fa-trash"></i>
                    </button>
                </td>
            </tr>
        `;
    });
    tbody.innerHTML = html;
    setTimeout(() => DataTableManager.inicializar('#tablaAgrupaciones'), 100);
}

// =============================================
// FORMULARIO - AGRUPACIONES
// =============================================
function abrirFormularioAgrupacion(id = null) {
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
            if (titulo) titulo.textContent = 'Editar Catálogo de Agrupación';
            if (subtitulo) subtitulo.innerHTML = 'Modificar catálogo de agrupación';
            document.getElementById('idAgrupacion').value = id;
            cargarDatosAgrupacion(id);
        } else {
            if (titulo) titulo.textContent = 'Nuevo Catálogo de Agrupación';
            if (subtitulo) subtitulo.innerHTML = 'Crear nuevo catálogo de agrupación';
            limpiarFormulario();
        }
    }, 100);
}

function limpiarFormulario() {
    document.getElementById('nombreCatalogo').value = '';
    document.getElementById('idAgrupacion').value = '';

    agrupacionesTemp = [];
    contadorFilas = 0;

    const tbody = document.getElementById('tablaAgrupacionesBody');
    if (tbody) {
        tbody.innerHTML = `<tr id="empty-row">
            <td colspan="3" style="padding: 30px; text-align: center; color: var(--text-muted);">
                <i class="fas fa-list" style="font-size: 24px; margin-bottom: 10px; display: block; opacity: 0.5;"></i>
                No hay agrupaciones agregadas
            </td>
        </tr>`;
    }
}

function agregarElemento() {
    const clave = document.getElementById('claveAgrupacion')?.value.trim();
    const nombre = document.getElementById('nombreAgrupacion')?.value.trim();

    if (!clave || !nombre) {
        Utils.mostrarAlerta('warning', 'Campos requeridos', CONFIG.mensajes.camposRequeridos);
        return;
    }

    if (agrupacionesTemp.some(item => item.clave === clave)) {
        Utils.mostrarAlerta('warning', 'Clave duplicada', CONFIG.mensajes.claveDuplicada);
        return;
    }

    contadorFilas++;
    const filaId = contadorFilas;

    agrupacionesTemp.push({
        idAgrup: 0,
        clave: clave,
        nombre: nombre,
        filaId: filaId
    });

    agregarFilaTabla(filaId, clave, nombre, 0);

    document.getElementById('claveAgrupacion').value = '';
    document.getElementById('nombreAgrupacion').value = '';
    document.getElementById('claveAgrupacion').focus();
}

function agregarFilaTabla(filaId, clave, nombre, idAgrup = 0) {
    const tbody = document.getElementById('tablaAgrupacionesBody');
    if (!tbody) return;

    const emptyRow = document.getElementById('empty-row');
    if (emptyRow) emptyRow.remove();

    const fila = document.createElement('tr');
    fila.id = `fila_${filaId}`;
    fila.dataset.clave = clave;
    fila.dataset.nombre = nombre;
    fila.dataset.idAgrup = idAgrup;
    fila.style.cssText = 'border-bottom: 1px solid var(--border-color); background-color: var(--card-bg);';

    fila.innerHTML = `
        <td style="padding: 12px; text-align: center; color: var(--text-primary);">${Utils.escapeHtml(clave)}</td>
        <td style="padding: 12px; text-align: center; color: var(--text-primary);">${Utils.escapeHtml(nombre)}</td>
        <td style="padding: 12px; text-align: center;">
            <div style="display: flex; gap: 5px; justify-content: center;">
                <button type="button" class="btn-accion editar" onclick="abrirModalEditarElemento(${filaId})" title="Editar">
                    <i class="fas fa-pencil-alt"></i>
                </button>
                <button type="button" class="btn-accion eliminar" onclick="confirmarEliminarElementoAgrupacion(${filaId}, ${idAgrup}, '${Utils.escapeHtml(clave)}', '${Utils.escapeHtml(nombre)}')" title="Eliminar">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
        </td>
    `;
    tbody.appendChild(fila);
}

function eliminarElementoLocal(filaId) {
    const fila = document.getElementById(`fila_${filaId}`);
    if (fila) fila.remove();

    agrupacionesTemp = agrupacionesTemp.filter(item => item.filaId !== filaId);

    const tbody = document.getElementById('tablaAgrupacionesBody');
    if (tbody && tbody.children.length === 0) {
        tbody.innerHTML = `<tr id="empty-row">
            <td colspan="3" style="padding: 30px; text-align: center; color: var(--text-muted);">
                <i class="fas fa-list" style="font-size: 24px; margin-bottom: 10px; display: block; opacity: 0.5;"></i>
                No hay agrupaciones agregadas
            </td>
        </tr>`;
    }
}

function actualizarElementoLocal(filaId, clave, nombre) {
    const fila = document.getElementById(`fila_${filaId}`);
    if (!fila) return;

    const index = agrupacionesTemp.findIndex(item => item.filaId === filaId);
    if (index !== -1) {
        agrupacionesTemp[index].clave = clave;
        agrupacionesTemp[index].nombre = nombre;
    }

    fila.dataset.clave = clave;
    fila.dataset.nombre = nombre;
    fila.cells[0].textContent = clave;
    fila.cells[1].textContent = nombre;
}

function borrarTodosElementos() {
    Swal.fire({
        title: '¿Borrar todos?',
        text: 'Esta acción eliminará todos los elementos de la lista',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Sí, borrar',
        cancelButtonText: 'Cancelar'
    }).then((result) => {
        if (result.isConfirmed) {
            agrupacionesTemp = [];
            contadorFilas = 0;
            const tbody = document.getElementById('tablaAgrupacionesBody');
            if (tbody) {
                tbody.innerHTML = `<tr id="empty-row">
                    <td colspan="3" style="padding: 30px; text-align: center; color: var(--text-muted);">
                        <i class="fas fa-list" style="font-size: 24px; margin-bottom: 10px; display: block; opacity: 0.5;"></i>
                        No hay agrupaciones agregadas
                    </td>
                </tr>`;
            }
        }
    });
}

// =============================================
// MODALES DE ELEMENTOS (EDITAR Y ELIMINAR)
// =============================================

// Eliminar elemento
window.confirmarEliminarElementoAgrupacion = function (filaId, idAgrup, clave, nombre) {
    elementoActualFilaId = filaId;
    elementoActualIdAgrup = idAgrup;

    const modal = document.querySelector(CONFIG.selectores.modalDeleteElemento);
    const span = document.getElementById('elementoEliminar');

    if (modal && span) {
        span.textContent = `${clave} - ${nombre}`;
        modal.dataset.filaId = filaId;
        modal.dataset.idAgrup = idAgrup;
        ModalManager.abrir(CONFIG.selectores.modalDeleteElemento);
    }
};

async function eliminarElementoConfirmado() {
    const modal = document.querySelector(CONFIG.selectores.modalDeleteElemento);
    const filaId = modal?.dataset.filaId;
    const idAgrup = modal?.dataset.idAgrup;

    if (!filaId) return;

    const idAgrupNombre = document.getElementById('idAgrupacion')?.value;
    const esNuevo = !idAgrupNombre || idAgrupNombre === '0' || idAgrupNombre === '';

    Utils.mostrarLoading(true);
    ModalManager.cerrar(CONFIG.selectores.modalDeleteElemento);

    try {
        if (idAgrup && parseInt(idAgrup) > 0 && !esNuevo) {
            // ✅ Eliminar en servidor (solo si existe y no es nuevo)
            const result = await AgrupacionService.eliminarElemento(parseInt(idAgrup), idAgrupNombre);

            if (result.success) {
                eliminarElementoLocal(parseInt(filaId));
                Utils.mostrarAlerta('success', 'Eliminado', 'Elemento eliminado correctamente');
            } else {
                Utils.mostrarError(result.message || 'Error al eliminar');
            }
        } else {
            // ✅ Eliminar solo localmente (elemento nuevo, no guardado)
            eliminarElementoLocal(parseInt(filaId));
            Utils.mostrarAlerta('success', 'Eliminado', 'Elemento eliminado de la lista');
        }
    } catch (error) {
        Utils.mostrarError(CONFIG.mensajes.errorConexion);
    } finally {
        Utils.mostrarLoading(false);
    }
}
// Editar elemento
window.abrirModalEditarElemento = function (filaId) {
    const fila = document.getElementById(`fila_${filaId}`);
    if (!fila) return;

    // ✅ Leer los valores actuales directamente de la fila
    const clave = fila.cells[0].textContent;
    const nombre = fila.cells[1].textContent;
    const idAgrup = parseInt(fila.dataset.idAgrup) || 0;

    elementoEditandoFilaId = filaId;
    elementoActualIdAgrup = idAgrup;

    document.getElementById('editClaveElemento').value = clave;
    document.getElementById('editNombreElemento').value = nombre;

    ModalManager.abrir(CONFIG.selectores.modalEditarElemento);
};

function guardarEdicionElemento() {
    const nuevaClave = document.getElementById('editClaveElemento').value.trim();
    const nuevoNombre = document.getElementById('editNombreElemento').value.trim();

    if (!nuevaClave || !nuevoNombre) {
        Utils.mostrarAlerta('error', 'Campos requeridos', 'Clave y nombre son obligatorios');
        return;
    }

    Utils.mostrarLoading(true);

    if (elementoActualIdAgrup && parseInt(elementoActualIdAgrup) > 0) {
        AgrupacionService.actualizarElemento(parseInt(elementoActualIdAgrup), nuevaClave, nuevoNombre)
            .then(result => {
                Utils.mostrarLoading(false);
                if (result.success) {
                    actualizarElementoLocal(elementoEditandoFilaId, nuevaClave, nuevoNombre);
                    ModalManager.cerrar(CONFIG.selectores.modalEditarElemento);
                    Utils.mostrarAlerta('success', 'Actualizado', 'Elemento actualizado correctamente');
                } else {
                    Utils.mostrarError(result.message || 'Error al actualizar');
                }
            })
            .catch(() => {
                Utils.mostrarLoading(false);
                Utils.mostrarError(CONFIG.mensajes.errorConexion);
            });
    } else {
        actualizarElementoLocal(elementoEditandoFilaId, nuevaClave, nuevoNombre);
        ModalManager.cerrar(CONFIG.selectores.modalEditarElemento);
        Utils.mostrarAlerta('success', 'Actualizado', 'Elemento actualizado');
        Utils.mostrarLoading(false);
    }
}

// =============================================
// GUARDAR AGRUPACIÓN
// =============================================
async function guardarAgrupacion() {
    const nombreCatalogo = document.getElementById('nombreCatalogo')?.value.trim();
    const idAgrupacion = document.getElementById('idAgrupacion')?.value;

    if (!nombreCatalogo) {
        Utils.mostrarAlerta('error', 'Campo requerido', CONFIG.mensajes.campoRequerido);
        return;
    }

    if (agrupacionesTemp.length === 0) {
        Utils.mostrarAlerta('warning', 'Sin elementos', CONFIG.mensajes.sinElementos);
        return;
    }

    Utils.mostrarLoading(true);

    try {
        if (!idAgrupacion || idAgrupacion === '0' || idAgrupacion === '') {
            const result = await ApiService.post(CONFIG.endpoints.agrupaciones, {
                nombre: nombreCatalogo,
                lista: agrupacionesTemp.map(({ clave, nombre }) => ({ clave, nombre }))
            });

            Utils.mostrarLoading(false);
            if (result.idAgrupNombre) {
                Utils.mostrarAlerta('success', 'Guardado', CONFIG.mensajes.guardadoExito);
                window.volverATablaAgrupaciones();
            } else {
                Utils.mostrarError(result.message || 'Error al guardar');
            }
        } else {
            const elementosNuevos = agrupacionesTemp.filter(item => item.idAgrup === 0);

            const nombreOriginal = document.getElementById('nombreOriginal')?.value;
            if (nombreCatalogo !== nombreOriginal) {
                await AgrupacionService.guardarNombre(idAgrupacion, nombreCatalogo);
            }

            if (elementosNuevos.length > 0) {
                await AgrupacionService.guardarElementos(idAgrupacion,
                    elementosNuevos.map(({ clave, nombre }) => ({ clave, nombre }))
                );
            }

            Utils.mostrarLoading(false);
            Utils.mostrarAlerta('success', 'Actualizado', CONFIG.mensajes.actualizadoExito);
            window.volverATablaAgrupaciones();
        }
    } catch (error) {
        Utils.mostrarLoading(false);
        Utils.mostrarError(error.message || CONFIG.mensajes.errorConexion);
    }
}

// =============================================
// ELIMINAR AGRUPACIÓN COMPLETA
// =============================================
window.confirmarEliminarAgrupacion = function (id, nombre) {
    const modal = document.querySelector(CONFIG.selectores.modalDelete);
    const span = document.getElementById('agrupacionEliminar');
    if (modal && span) {
        span.textContent = nombre;
        modal.dataset.id = id;
        ModalManager.abrir(CONFIG.selectores.modalDelete);
    }
};

async function eliminarAgrupacion() {
    const modal = document.querySelector(CONFIG.selectores.modalDelete);
    const id = modal?.dataset.id;
    if (!id) return;

    Utils.mostrarLoading(true);
    ModalManager.cerrar(CONFIG.selectores.modalDelete);

    try {
        const result = await AgrupacionService.eliminarNombre(id);
        Utils.mostrarLoading(false);

        if (result.success) {
            Utils.mostrarAlerta('success', 'Eliminada', CONFIG.mensajes.eliminadoExito);

            window.volverATablaAgrupaciones();
        } else {
            Utils.mostrarError(result.message || 'No se pudo eliminar');
        }
    } catch (error) {
        console.error('Error en eliminarAgrupacion:', error);
        Utils.mostrarLoading(false);
        Utils.mostrarError(CONFIG.mensajes.errorConexion);
    }
}

// =============================================
// EDITAR AGRUPACIÓN (cargar datos)
// =============================================
async function cargarDatosAgrupacion(id) {
    Utils.mostrarLoading(true);
    try {
        const result = await AgrupacionService.obtenerPorId(id);
        Utils.mostrarLoading(false);

        if (result.success && result.data) {
            const data = result.data;
            document.getElementById('nombreCatalogo').value = data.nombre || '';

            let nombreOriginalInput = document.getElementById('nombreOriginal');
            if (!nombreOriginalInput) {
                nombreOriginalInput = document.createElement('input');
                nombreOriginalInput.type = 'hidden';
                nombreOriginalInput.id = 'nombreOriginal';
                document.getElementById('formNuevaAgrupacion').appendChild(nombreOriginalInput);
            }
            nombreOriginalInput.value = data.nombre || '';

            agrupacionesTemp = [];
            contadorFilas = 0;

            const tbody = document.getElementById('tablaAgrupacionesBody');
            if (tbody) {
                tbody.innerHTML = '';
            }

            if (data.lista?.length) {
                data.lista.forEach((item, index) => {
                    const filaId = index + 1;
                    agrupacionesTemp.push({
                        idAgrup: item.idAgrup,
                        clave: item.clave,
                        nombre: item.nombre,
                        filaId: filaId
                    });
                    agregarFilaTabla(filaId, item.clave, item.nombre, item.idAgrup);
                });
                contadorFilas = data.lista.length;
            } else {
                const tbodyEl = document.getElementById('tablaAgrupacionesBody');
                if (tbodyEl) {
                    tbodyEl.innerHTML = `<tr id="empty-row">
                        <td colspan="3" style="padding: 30px; text-align: center; color: var(--text-muted);">
                            <i class="fas fa-list" style="font-size: 24px; margin-bottom: 10px; display: block; opacity: 0.5;"></i>
                            No hay agrupaciones agregadas
                        </td>
                    </tr>`;
                }
            }
        } else {
            Utils.mostrarError(result.message || CONFIG.mensajes.errorCarga);
        }
    } catch (error) {
        Utils.mostrarLoading(false);
        Utils.mostrarError(CONFIG.mensajes.errorConexion);
    }
}

// =============================================
// CONFIGURAR EVENTOS
// =============================================
function configurarEventosFormulario() {
    // Botón Volver
    const backBtn = document.getElementById('volverTablaAgrupaciones');
    if (backBtn) {
        const newBtn = backBtn.cloneNode(true);
        backBtn.parentNode.replaceChild(newBtn, backBtn);
        newBtn.addEventListener('click', (e) => {
            e.preventDefault();
            window.volverATablaAgrupaciones();
        });
    }

    // Botón Agregar
    const btnAgregar = document.getElementById('btnAgregarAgrupacion');
    if (btnAgregar) {
        const newBtn = btnAgregar.cloneNode(true);
        btnAgregar.parentNode.replaceChild(newBtn, btnAgregar);
        newBtn.addEventListener('click', (e) => {
            e.preventDefault();
            agregarElemento();
        });
    }
    /*
    // Botón Borrar Todos
    const btnBorrarTodos = document.getElementById('btnBorrarTodos');
    if (btnBorrarTodos) {
        const newBtn = btnBorrarTodos.cloneNode(true);
        btnBorrarTodos.parentNode.replaceChild(newBtn, btnBorrarTodos);
        newBtn.addEventListener('click', (e) => {
            e.preventDefault();
            borrarTodosElementos();
        });
    }
    */
    // Botón Cancelar
    const cancelarBtn = document.querySelector('.btn-secondary');
    if (cancelarBtn) {
        const newBtn = cancelarBtn.cloneNode(true);
        cancelarBtn.parentNode.replaceChild(newBtn, cancelarBtn);
        newBtn.addEventListener('click', (e) => {
            e.preventDefault();
            window.volverATablaAgrupaciones();
        });
    }

    // Botón Limpiar
    const limpiarBtn = document.getElementById('limpiarFormulario');
    if (limpiarBtn) {
        const newBtn = limpiarBtn.cloneNode(true);
        limpiarBtn.parentNode.replaceChild(newBtn, limpiarBtn);
        newBtn.addEventListener('click', (e) => {
            e.preventDefault();
            limpiarFormulario();
        });
    }

    // Botón Guardar
    const guardarBtn = document.querySelector('.btn-primary');
    if (guardarBtn) {
        const newBtn = guardarBtn.cloneNode(true);
        guardarBtn.parentNode.replaceChild(newBtn, guardarBtn);
        newBtn.addEventListener('click', (e) => {
            e.preventDefault();
            guardarAgrupacion();
        });
    }

    // Modal de eliminar elemento
    const closeModalDeleteElemento = document.getElementById('closeModalDeleteElemento');
    if (closeModalDeleteElemento) {
        closeModalDeleteElemento.addEventListener('click', () => ModalManager.cerrar(CONFIG.selectores.modalDeleteElemento));
    }

    const cancelarEliminarElemento = document.getElementById('cancelarEliminarElemento');
    if (cancelarEliminarElemento) {
        cancelarEliminarElemento.addEventListener('click', () => ModalManager.cerrar(CONFIG.selectores.modalDeleteElemento));
    }

    const confirmarEliminarElemento = document.getElementById('confirmarEliminarElemento');
    if (confirmarEliminarElemento) {
        confirmarEliminarElemento.addEventListener('click', eliminarElementoConfirmado);
    }

    // Modal de editar elemento
    const closeModalEditarElemento = document.getElementById('closeModalEditarElemento');
    if (closeModalEditarElemento) {
        closeModalEditarElemento.addEventListener('click', () => ModalManager.cerrar(CONFIG.selectores.modalEditarElemento));
    }

    const cancelarEditarElemento = document.getElementById('cancelarEditarElemento');
    if (cancelarEditarElemento) {
        cancelarEditarElemento.addEventListener('click', () => ModalManager.cerrar(CONFIG.selectores.modalEditarElemento));
    }

    const confirmarEditarElemento = document.getElementById('confirmarEditarElemento');
    if (confirmarEditarElemento) {
        confirmarEditarElemento.addEventListener('click', guardarEdicionElemento);
    }
}

function configurarEventosTabla() {
    const btnNuevo = document.getElementById('btnNuevaAgrupacion');
    if (btnNuevo) {
        const newBtn = btnNuevo.cloneNode(true);
        btnNuevo.parentNode.replaceChild(newBtn, btnNuevo);
        newBtn.addEventListener('click', (e) => {
            e.preventDefault();
            abrirFormularioAgrupacion();
        });
    }

    const closeModalDelete = document.getElementById('closeModalDeleteAgrupacion');
    if (closeModalDelete) {
        closeModalDelete.addEventListener('click', () => ModalManager.cerrar(CONFIG.selectores.modalDelete));
    }

    const cancelarDelete = document.getElementById('cancelarEliminarAgrupacion');
    if (cancelarDelete) {
        cancelarDelete.addEventListener('click', () => ModalManager.cerrar(CONFIG.selectores.modalDelete));
    }

    const confirmDelete = document.getElementById('confirmarEliminarAgrupacion');
    if (confirmDelete) {
        confirmDelete.addEventListener('click', eliminarAgrupacion);
    }

    window.addEventListener('click', (e) => {
        if (e.target === document.querySelector(CONFIG.selectores.modalDelete)) {
            ModalManager.cerrar(CONFIG.selectores.modalDelete);
        }
        if (e.target === document.querySelector(CONFIG.selectores.modalDeleteElemento)) {
            ModalManager.cerrar(CONFIG.selectores.modalDeleteElemento);
        }
        if (e.target === document.querySelector(CONFIG.selectores.modalEditarElemento)) {
            ModalManager.cerrar(CONFIG.selectores.modalEditarElemento);
        }
    });
}

// =============================================
// NAVEGACIÓN
// =============================================
window.volverATablaAgrupaciones = async function () {
    const template = document.querySelector(CONFIG.selectores.agrupacionesTemplate);
    const content = document.querySelector(CONFIG.selectores.configContent);
    const detail = document.querySelector(CONFIG.selectores.configDetail);

    if (template && content && detail) {
        detail.innerHTML = template.innerHTML;
        content.style.display = 'block';
        await cargarAgrupaciones();
        configurarEventosTabla();
    }
};

window.editarAgrupacion = (id) => abrirFormularioAgrupacion(id);
window.nuevaAgrupacion = () => abrirFormularioAgrupacion();

// Funciones globales necesarias
window.agregarAgrupacion = agregarElemento;
window.borrarTodasFilas = borrarTodosElementos;
window.limpiarFormulario = limpiarFormulario;
window.guardarNuevaAgrupacion = guardarAgrupacion;

// =============================================
// INICIALIZACIÓN
// =============================================
window.initBusquedaAgrupacion = function () {
    setTimeout(() => {
        cargarAgrupaciones();
        configurarEventosTabla();
    }, 100);
};

window.initNuevaAgrupacion = function () {
    abrirFormularioAgrupacion();
};