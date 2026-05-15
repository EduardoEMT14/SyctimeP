// tiempoextra.js - Módulo de Tiempo Extra

// =============================================
// VARIABLES GLOBALES
// =============================================
let agrupacionesSeleccionadasGlobalTiempoExtra = [];
let agrupacionesModalCache = [];
let tablaTiempoExtra = null;
let formularioAbierto = false;
let eventosInicializados = false;

// =============================================
// INICIALIZACIÓN
// =============================================
window.initTiempoExtra = function () {
    console.log('Inicializando módulo de tiempo extra...');
    configurarEventosTiempoExtra();
    inicializarDataTableTiempoExtra();
    setFechasDefault();
    limpiarFiltroAgrupacionesTiempoExtra();
};

// =============================================
// INICIALIZAR DATATABLE CON SERVER-SIDE
// =============================================
function inicializarDataTableTiempoExtra() {
    const tabla = document.getElementById('tablaTiempoExtra');

    if (typeof $ === 'undefined' || !$.fn.DataTable || !tabla) {
        console.warn('DataTables no disponible o tabla no encontrada');
        return;
    }

    // Destruir la tabla existente de forma segura
    if (tablaTiempoExtra) {
        try {
            const existingTable = $('#tablaTiempoExtra').length;
            if (existingTable) {
                tablaTiempoExtra.destroy(true);
            }
            tablaTiempoExtra = null;
        } catch (e) {
            console.warn('Error destruyendo DataTable de tiempo extra:', e);
            tablaTiempoExtra = null;
        }
    }

    // Limpiar el contenido de la tabla de forma segura
    try {
        const $tabla = $(tabla);
        $tabla.empty();

        // Recrear la estructura básica de la tabla
        $tabla.html(`
            <thead>
                <tr>
                    <th>USUARIO</th>
                    <th>NOMBRE</th>
                    <th>AGRUPACIÓN</th>
                    <th>FECHA</th>
                    <th>T. EXTRA REAL</th>
                    <th>HORA(S) EXTRA</th>
                    <th>T. EXTRA DOBLE</th>
                    <th>T. EXTRA TRIPLE</th>
                    <th>STATUS</th>
                    <th>ACCIONES</th>
                </tr>
            </thead>
            <tbody></tbody>
        `);
    } catch (e) {
        console.warn('Error limpiando tabla de tiempo extra:', e);
    }

    // Pequeño delay para asegurar que el DOM se actualizó
    setTimeout(() => {
        // Verificar nuevamente que la tabla existe antes de inicializar
        if (!$('#tablaTiempoExtra').length) {
            console.warn('La tabla de tiempo extra ya no existe en el DOM');
            return;
        }

        try {
            tablaTiempoExtra = $(tabla).DataTable({
                language: {
                    url: '/js/datatables/es-ES.json',
                    processing: '',
                    search: 'Buscar:',
                    lengthMenu: 'Mostrar _MENU_ registros',
                    info: 'Mostrando _START_ a _END_ de _TOTAL_ registros',
                    infoEmpty: 'Mostrando 0 a 0 de 0 registros',
                    infoFiltered: '(filtrado de _MAX_ registros totales)',
                    zeroRecords: 'No se encontraron registros',
                    paginate: {
                        first: 'Primero',
                        last: 'Último',
                        next: 'Siguiente',
                        previous: 'Anterior'
                    }
                },
                processing: false,
                serverSide: true,
                stateSave: false, // Desactivar guardado de estado
                destroy: true, // Auto-destruir si existe
                retrieve: true, // Ayuda a evitar reinicialización
                ajax: (dataDraw, callback) => {
                    const date1 = document.getElementById('date1')?.value;
                    const date2 = document.getElementById('date2')?.value;
                    const estatusABuscar = 'TODOS';

                    if (!date1) {
                        callback({ data: [] });
                        return;
                    }

                    mostrarLoadingTiempoExtra(true);

                    const params = new URLSearchParams();
                    params.append('page', Math.floor(dataDraw.start / dataDraw.length));
                    params.append('size', dataDraw.length);
                    params.append('inicio', date1);
                    params.append('estatusABuscar', estatusABuscar);

                    if (date2) {
                        params.append('fin', date2);
                    }

                    const tieneAgrupaciones = agrupacionesSeleccionadasGlobalTiempoExtra?.length > 0;

                    if (tieneAgrupaciones) {
                        agrupacionesSeleccionadasGlobalTiempoExtra.forEach(a => {
                            params.append('idsAgrupaciones[]', a.idAgrupNombre);
                        });
                    }

                    const endpoint = tieneAgrupaciones ? '/agrupaciones' : '/usuario';
                    const url = `/api/prenomina/tiempoextra${endpoint}?${params.toString()}`;
                    const searchTerm = dataDraw.search?.value?.toLowerCase() || '';

                    fetch(url, {
                        headers: {
                            'Accept': 'application/json',
                            'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content
                        }
                    })
                        .then(response => response.json())
                        .then(result => {
                            if (result.success !== false) {
                                let datos = result.data || [];
                                const totalOriginal = result.totalRegistros || 0;

                                if (searchTerm) {
                                    datos = datos.filter(item => {
                                        return (item.usuario?.toLowerCase().includes(searchTerm)) ||
                                            (item.nombre?.toLowerCase().includes(searchTerm));
                                    });
                                }

                                callback({
                                    draw: dataDraw.draw,
                                    recordsTotal: totalOriginal,
                                    recordsFiltered: searchTerm ? datos.length : totalOriginal,
                                    data: datos.map(item => {
                                        const estado = item.estado || 1;
                                        const textoEstado = item.textoEstado || getEstadoTexto(estado);
                                        const estadoClass = getEstadoClass(estado);

                                        const puedeModificar = estado === 1;

                                        let accionesHtml = '';
                                        if (puedeModificar) {
                                            accionesHtml = `
                                                <div class="d-flex gap-2 justify-content-center">
                                                    <button class="btn-accion autorizar" onclick="autorizarTiempoExtra(${item.idTiempoExt})" title="Autorizar">
                                                        <i class="fas fa-check-circle"></i>
                                                    </button>
                                                    <button class="btn-accion rechazar" onclick="rechazarTiempoExtra(${item.idTiempoExt})" title="Rechazar">
                                                        <i class="fas fa-times-circle"></i>
                                                    </button>
                                                    <button class="btn-accion editar" onclick="editarTiempoExtra(${item.idTiempoExt})" title="Editar">
                                                        <i class="fas fa-edit"></i>
                                                    </button>
                                                </div>
                                            `;
                                        } else {
                                            accionesHtml = `
                                                <div class="d-flex gap-2 justify-content-center">
                                                    <span class="text-muted" style="font-size: 11px;">Sin acciones</span>
                                                </div>
                                            `;
                                        }

                                        return {
                                            idTiempoExt: item.idTiempoExt,
                                            idPersona: item.idPersona,
                                            usuario: item.usuario || 'Sin usuario',
                                            nombre: item.nombre || 'Sin nombre',
                                            agrupacion: item.agrupaciones?.map(a => a.nombre).join(', ') || 'Sin agrupación',
                                            fecha: convertirFechaParaMostrar(item.fecha),
                                            tiempoExtraReal: item.tiempoExtra || '00:00:00',
                                            horasExt: item.horasExt || 0,
                                            doble: item.doble || '00:00:00',
                                            triple: item.triples || '00:00:00',
                                            estado: `<span class="${estadoClass}">${textoEstado}</span>`,
                                            acciones: accionesHtml
                                        };
                                    })
                                });

                                const strDiv = document.getElementById('str');
                                if (strDiv && tieneAgrupaciones && agrupacionesSeleccionadasGlobalTiempoExtra.length) {
                                    const nombres = agrupacionesSeleccionadasGlobalTiempoExtra.map(a => a.nombre).join(', ');
                                    strDiv.style.display = 'block';
                                    strDiv.className = 'alert alert-info mt-3';
                                    strDiv.innerHTML = `<i class="fas fa-filter"></i><strong>Filtrando por agrupaciones:</strong> ${escapeHtmlStringTiempoExtra(nombres)}<button type="button" class="close" onclick="limpiarFiltroAgrupacionesTiempoExtra()" style="float:right; background:none; border:none; font-size:1.25rem; cursor:pointer; color:#0c5460;"><i class="fas fa-times"></i></button>`;
                                } else if (strDiv) {
                                    strDiv.style.display = 'none';
                                    strDiv.innerHTML = '';
                                }
                            } else {
                                callback({ data: [] });
                            }
                        })
                        .catch(error => {
                            console.error('Error en tiempo extra:', error);
                            callback({ data: [] });
                            mostrarErrorTiempoExtra('Error de conexión', 'No se pudieron cargar los registros de tiempo extra');
                        })
                        .finally(() => mostrarLoadingTiempoExtra(false));
                },
                columns: [
                    { data: 'usuario', title: 'USUARIO' },
                    { data: 'nombre', title: 'NOMBRE' },
                    { data: 'agrupacion', title: 'AGRUPACIÓN' },
                    { data: 'fecha', title: 'FECHA' },
                    { data: 'tiempoExtraReal', title: 'T. EXTRA REAL' },
                    { data: 'horasExt', title: 'HORA(S) EXTRA' },
                    { data: 'doble', title: 'T. EXTRA DOBLE' },
                    { data: 'triple', title: 'T. EXTRA TRIPLE' },
                    { data: 'estado', title: 'STATUS' },
                    { data: 'acciones', title: 'ACCIONES', orderable: false, searchable: false, className: 'text-center' }
                ],
                columnDefs: [
                    { targets: 0, className: 'text-left' },
                    { targets: 1, className: 'text-left' },
                    { targets: 2, className: 'text-left' },
                    { targets: 3, className: 'text-center' },
                    { targets: 4, className: 'text-center' },
                    { targets: 5, className: 'text-center' },
                    { targets: 6, className: 'text-center' },
                    { targets: 7, className: 'text-center' },
                    { targets: 8, className: 'text-center' },
                    { targets: 9, className: 'text-center' }
                ],
                pageLength: 10,
                lengthMenu: [[5, 10, 25, 50, 100], [5, 10, 25, 50, 100]],
                order: [[3, 'desc']],
                responsive: false, // Desactivar responsive temporalmente
                scrollX: true,
                autoWidth: false,
                bAutoWidth: false,
                dom: '<"d-flex justify-content-between align-items-center mb-3"<"table-controls-left"l><"table-controls-right"f>>rt<"d-flex justify-content-between align-items-center mt-3"<"table-info"i><"table-pagination"p>>'
            });
            console.log('DataTable de tiempo extra inicializada correctamente');
        } catch (error) {
            console.error('Error inicializando DataTable de tiempo extra:', error);
        }
    }, 50);
}

// =============================================
// FUNCIONES DE ESTADO
// =============================================
function getEstadoTexto(estado) {
    const estados = {
        1: 'PENDIENTE',
        2: 'APROBADA',
        3: 'AUTORIZADA',
        4: 'CANCELADA',
        5: 'VENCIDO',
        6: 'NO AUTORIZADA'
    };
    return estados[estado] || 'DESCONOCIDO';
}

function getEstadoClass(estado) {
    const classes = {
        1: 'estatus-pendiente',
        2: 'estatus-aprobada',
        3: 'estatus-autorizado',
        4: 'estatus-cancelado',
        5: 'estatus-vencido',
        6: 'estatus-no-autorizada'
    };
    return classes[estado] || 'estatus-desconocido';
}

// =============================================
// FORMATEAR FECHA
// =============================================
function formatearFecha(fecha) {
    if (!fecha) return '';
    const partes = fecha.split('-');
    return partes.length === 3 ? `${partes[2]}/${partes[1]}/${partes[0]}` : fecha;
}

// =============================================
// CONFIGURACIÓN DE EVENTOS
// =============================================
function configurarEventosTiempoExtra() {
    const btnSearch = document.getElementById('btn_search');
    if (btnSearch) btnSearch.onclick = (e) => { e.preventDefault(); recargarTablaTiempoExtra(); };

    const btnAgrupacion = document.getElementById('btnAgrupacion');
    if (btnAgrupacion) btnAgrupacion.onclick = (e) => { e.preventDefault(); abrirModalSeleccionAgrupacionesTiempoExtra(); };

    const estatusFilter = document.getElementById('estatusABuscar');
    if (estatusFilter) estatusFilter.onchange = () => recargarTablaTiempoExtra();

    const btnNuevo = document.getElementById('btnNuevoTiempoExtra');
    if (btnNuevo) btnNuevo.onclick = (e) => { e.preventDefault(); abrirFormularioNuevoTiempoExtra(); };
}

function recargarTablaTiempoExtra() {
    const date1 = document.getElementById('date1')?.value;
    if (!date1) {
        Swal.fire({ icon: 'warning', title: 'Fecha requerida', text: 'Seleccione una fecha de inicio' });
        return;
    }
    if (tablaTiempoExtra) tablaTiempoExtra.ajax.reload();
}

// =============================================
// LIMPIAR FILTRO DE AGRUPACIONES
// =============================================
window.limpiarFiltroAgrupacionesTiempoExtra = function () {
    agrupacionesSeleccionadasGlobalTiempoExtra = [];
    document.querySelectorAll('#modalAgrupacionesList input.modal-agrupaciones-checkbox').forEach(cb => cb.checked = false);
    const selectAll = document.getElementById('modalAgrupacionesSelectAllCheckbox');
    if (selectAll) selectAll.checked = false;
    const strDiv = document.getElementById('str');
    if (strDiv) { strDiv.style.display = 'none'; strDiv.innerHTML = ''; }
    if (tablaTiempoExtra) tablaTiempoExtra.ajax.reload();
};

// =============================================
// MODAL DE AGRUPACIONES
// =============================================
async function abrirModalSeleccionAgrupacionesTiempoExtra() {
    let modal = document.getElementById('modalAgrupacionesOverlay');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'modalAgrupacionesOverlay';
        modal.className = 'modal-agrupaciones-overlay';
        modal.style.display = 'none';
        modal.innerHTML = `
            <div class="modal-agrupaciones-container">
                <div class="modal-agrupaciones-header">
                    <h3><i class="fas fa-layer-group"></i> Seleccionar Agrupaciones</h3>
                    <button class="modal-agrupaciones-close">&times;</button>
                </div>
                <div class="modal-agrupaciones-body">
                    <div class="modal-agrupaciones-search-wrapper">
                        <i class="fas fa-search"></i>
                        <input type="text" id="modalAgrupacionesSearchInput" placeholder="Buscar agrupación...">
                    </div>
                    <div class="modal-agrupaciones-select-all">
                        <input type="checkbox" id="modalAgrupacionesSelectAllCheckbox">
                        <span>Seleccionar todas las agrupaciones</span>
                    </div>
                    <div class="modal-agrupaciones-table-wrapper">
                        <table class="modal-agrupaciones-table">
                            <thead><tr><th style="width:50px"></th><th>AGRUPACIÓN</th></tr></thead>
                            <tbody id="modalAgrupacionesList"></tbody>
                        </table>
                    </div>
                </div>
                <div class="modal-agrupaciones-footer">
                    <button class="modal-agrupaciones-btn-secondary" id="modalAgrupacionesCancelBtn">Cancelar</button>
                    <button class="modal-agrupaciones-btn-primary" id="modalAgrupacionesAcceptBtn">Aceptar</button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
    }

    const container = document.getElementById('modalAgrupacionesList');
    if (container) {
        container.innerHTML = '<tr><td colspan="2" class="text-center py-4">Cargando...</td</tr>';
        modal.style.display = 'flex';
        try {
            const response = await fetch('/api/agrupaciones/para_filtros', {
                headers: { 'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content, 'Accept': 'application/json' }
            });
            const result = await response.json();
            let agrupacionesSimples = [];
            const data = Array.isArray(result) ? result : (result.success && Array.isArray(result.data) ? result.data : []);
            data.forEach(catalogo => {
                if (catalogo.lista?.length) {
                    catalogo.lista.forEach(agrup => {
                        agrupacionesSimples.push({ idAgrupNombre: agrup.idAgrup, nombre: agrup.nombre, catalogoNombre: catalogo.nombre });
                    });
                }
            });
            agrupacionesModalCache = agrupacionesSimples;
            renderizarListaAgrupacionesModal(agrupacionesSimples);
        } catch (error) {
            container.innerHTML = '<td><td colspan="2" class="text-center py-4">Error de conexión</td></tr>';
        }
    }

    const closeBtn = modal.querySelector('.modal-agrupaciones-close');
    const cancelBtn = document.getElementById('modalAgrupacionesCancelBtn');
    const acceptBtn = document.getElementById('modalAgrupacionesAcceptBtn');
    const searchInput = document.getElementById('modalAgrupacionesSearchInput');
    const selectAll = document.getElementById('modalAgrupacionesSelectAllCheckbox');
    const cerrar = () => { modal.style.display = 'none'; if (searchInput) searchInput.value = ''; };
    if (closeBtn) closeBtn.onclick = cerrar;
    if (cancelBtn) cancelBtn.onclick = cerrar;
    if (acceptBtn) acceptBtn.onclick = () => { aceptarSeleccionAgrupacionesModal(); cerrar(); };
    if (searchInput) {
        let timeout;
        searchInput.onkeyup = () => { clearTimeout(timeout); timeout = setTimeout(() => filtrarAgrupacionesModal(searchInput.value), 300); };
    }
    if (selectAll) selectAll.onchange = () => seleccionarTodasAgrupacionesModal(selectAll.checked);
}

function renderizarListaAgrupacionesModal(agrupaciones) {
    const container = document.getElementById('modalAgrupacionesList');
    if (!container) return;
    if (!agrupaciones?.length) { container.innerHTML = '<td><td colspan="2" class="text-center py-4">No hay agrupaciones disponibles</td></tr>'; return; }
    let html = '';
    agrupaciones.forEach(agrup => {
        const seleccionada = agrupacionesSeleccionadasGlobalTiempoExtra.some(a => a.idAgrupNombre === agrup.idAgrupNombre);
        const displayNombre = agrup.catalogoNombre ? `${agrup.catalogoNombre} - ${agrup.nombre}` : agrup.nombre;
        html += `<tr><td style="text-align:center"><input type="checkbox" value="${agrup.idAgrupNombre}" data-nombre="${escapeHtmlStringTiempoExtra(agrup.nombre)}" ${seleccionada ? 'checked' : ''} class="modal-agrupaciones-checkbox" onchange="actualizarSeleccionAgrupacionTiempoExtra(this)"></td><td>${escapeHtmlStringTiempoExtra(displayNombre)}</td></tr>`;
    });
    container.innerHTML = html;
    actualizarSelectAllCheckbox();
}

window.actualizarSeleccionAgrupacionTiempoExtra = function (checkbox) {
    const id = parseInt(checkbox.value);
    const nombre = checkbox.getAttribute('data-nombre');
    if (checkbox.checked) {
        if (!agrupacionesSeleccionadasGlobalTiempoExtra.some(a => a.idAgrupNombre === id)) {
            agrupacionesSeleccionadasGlobalTiempoExtra.push({ idAgrupNombre: id, nombre });
        }
    } else {
        agrupacionesSeleccionadasGlobalTiempoExtra = agrupacionesSeleccionadasGlobalTiempoExtra.filter(a => a.idAgrupNombre !== id);
    }
};

function filtrarAgrupacionesModal(filtro) {
    if (!agrupacionesModalCache) return;
    if (!filtro?.trim()) { renderizarListaAgrupacionesModal(agrupacionesModalCache); return; }
    const filtradas = agrupacionesModalCache.filter(a => a.nombre?.toLowerCase().includes(filtro.toLowerCase()) || a.catalogoNombre?.toLowerCase().includes(filtro.toLowerCase()));
    renderizarListaAgrupacionesModal(filtradas);
}

function seleccionarTodasAgrupacionesModal(seleccionar) {
    document.querySelectorAll('#modalAgrupacionesList input.modal-agrupaciones-checkbox').forEach(cb => cb.checked = seleccionar);
}

function actualizarSelectAllCheckbox() {
    const selectAll = document.getElementById('modalAgrupacionesSelectAllCheckbox');
    if (!selectAll) return;
    const checkboxes = document.querySelectorAll('#modalAgrupacionesList input.modal-agrupaciones-checkbox');
    if (!checkboxes.length) { selectAll.checked = false; selectAll.disabled = true; return; }
    selectAll.disabled = false;
    selectAll.checked = Array.from(checkboxes).every(cb => cb.checked);
}

function aceptarSeleccionAgrupacionesModal() {
    const strDiv = document.getElementById('str');
    if (strDiv && agrupacionesSeleccionadasGlobalTiempoExtra.length) {
        const nombres = agrupacionesSeleccionadasGlobalTiempoExtra.map(a => a.nombre).join(', ');
        strDiv.style.display = 'block';
        strDiv.className = 'alert alert-info mt-3';
        strDiv.innerHTML = `<i class="fas fa-filter"></i><strong>Filtrando por agrupaciones:</strong> ${escapeHtmlStringTiempoExtra(nombres)}<button type="button" class="close" onclick="limpiarFiltroAgrupacionesTiempoExtra()" style="float:right; background:none; border:none; font-size:1.25rem; cursor:pointer; color:#0c5460;"><i class="fas fa-times"></i></button>`;
    } else if (strDiv) { strDiv.style.display = 'none'; strDiv.innerHTML = ''; }
    if (tablaTiempoExtra) tablaTiempoExtra.ajax.reload();
    const modal = document.getElementById('modalAgrupacionesOverlay');
    if (modal) modal.style.display = 'none';
}

// =============================================
// FORMULARIO NUEVO TIEMPO EXTRA
// =============================================
function abrirFormularioNuevoTiempoExtra() {
    const template = document.getElementById('nuevoTiempoExtraTemplate');
    const detailContent = document.getElementById('asistenciaDetailContent');
    if (!template || !detailContent) return;
    formularioAbierto = true;
    detailContent.innerHTML = template.innerHTML;
    document.getElementById('prenomina-cards').style.display = 'none';
    document.getElementById('prenominaContent').style.display = 'block';
    setTimeout(() => {
        configurarEventosFormularioTiempoExtra();
        cargarUsuariosSelectTiempoExtra();
    }, 100);
}
function configurarEventosFormularioTiempoExtra() {
    const backBtn = document.getElementById('backToTiempoExtraFromTemplate');
    if (backBtn) {
        backBtn.onclick = (e) => {
            e.preventDefault();
            volverATablaTiempoExtra();
        };
    }

    const cancelarBtn = document.getElementById('cancelarNuevoTiempoExtra');
    if (cancelarBtn) {
        cancelarBtn.onclick = (e) => {
            e.preventDefault();
            volverATablaTiempoExtra();
        };
    }

    const limpiarBtn = document.getElementById('limpiarFormularioTiempoExtra');
    if (limpiarBtn) {
        limpiarBtn.onclick = () => limpiarFormularioTiempoExtra();
    }

    const guardarBtn = document.getElementById('btnGuardarTiempoExtra');
    if (guardarBtn) {
        guardarBtn.onclick = () => guardarTiempoExtra();
    }

    const btnBuscar = document.getElementById('btnBuscarUsuarioTiempoExtra');
    if (btnBuscar) {
        btnBuscar.onclick = () => abrirModalBusquedaUsuarios();
    }
}

function limpiarFormularioTiempoExtra() {
    document.getElementById('fechaTiempoExtra').value = '';
    document.getElementById('tiempoExtraHora').value = '00';
    document.getElementById('tiempoExtraMinuto').value = '00';
    document.getElementById('usuarioTiempoExtra').value = '';
    document.getElementById('idPersonaTiempoExtra').value = '';
    document.getElementById('nombreEmpleadoTiempoExtra').innerHTML = '<i class="fas fa-user-circle"></i> Seleccione un usuario';
}

async function cargarUsuariosSelectTiempoExtra() {
    const select = document.getElementById('usuarioTiempoExtra');
    if (!select) return;
    select.innerHTML = '<option value="">Cargando usuarios...</option>';
    try {
        const response = await fetch('/api/personas/buscar/usuarios?page=0&size=20&estado=1', {
            headers: { 'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content, 'Accept': 'application/json' }
        });
        const result = await response.json();
        select.innerHTML = '<option value="">Seleccione un usuario...</option>';
        const usuarios = result.success && result.data ? result.data : (result.data && Array.isArray(result.data) ? result.data : []);
        usuarios.forEach(u => {
            if (u.idPersona && u.usuario) select.innerHTML += `<option value="${u.idPersona}" data-nombre="${u.nombre || ''}">${u.usuario} - ${u.nombre || ''}</option>`;
        });
        select.onchange = () => {
            const opt = select.options[select.selectedIndex];
            if (opt?.value) {
                document.getElementById('idPersonaTiempoExtra').value = opt.value;
                document.getElementById('nombreEmpleadoTiempoExtra').innerHTML = `<i class="fas fa-user-circle"></i> ${opt.getAttribute('data-nombre') || ''}`;
            }
        };
    } catch (error) { select.innerHTML = '<option value="">Error al cargar usuarios</option>'; }
}

// =============================================
// MODAL DE BÚSQUEDA DE USUARIOS
// =============================================
function abrirModalBusquedaUsuarios() {
    let modal = document.getElementById('modalBusquedaUsuariosTiempoExtra');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'modalBusquedaUsuariosTiempoExtra';
        modal.className = 'modal-custom';
        modal.style.display = 'none';
        modal.innerHTML = `
            <div class="modal-content-custom" style="max-width: 700px;">
                <div class="modal-header-custom">
                    <h3><i class="fas fa-users"></i> Buscar Usuario</h3>
                    <button class="modal-close-custom" id="closeModalBusquedaUsuariosTiempoExtraBtn">&times;</button>
                </div>
                <div class="modal-body-custom">
                    <div class="form-group mb-3">
                        <div class="input-with-icon">
                            <i class="fas fa-search"></i>
                            <input type="text" id="buscadorUsuariosTiempoExtraInput" class="form-control" placeholder="Buscar por usuario o nombre...">
                        </div>
                    </div>
                    <div class="table-responsive" style="max-height: 400px; overflow-y: auto;">
                        <table class="config-table">
                            <thead><tr><th>USUARIO</th><th>NOMBRE</th><th style="width:80px">SELECCIONAR</th></tr></thead>
                            <tbody id="usuariosBusquedaListTiempoExtraBody"><tr><td colspan="3" class="text-center py-4">Cargando...<\/td><\/tr><\/tbody>
                        </table>
                    </div>
                </div>
                <div class="modal-footer-custom">
                    <button class="btn btn-secondary" id="cancelarBusquedaUsuariosTiempoExtraBtn">Cerrar</button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
    }
    modal.style.display = 'flex';
    cargarPaginaUsuarios(0);
    const closeBtn = document.getElementById('closeModalBusquedaUsuariosTiempoExtraBtn');
    const cancelBtn = document.getElementById('cancelarBusquedaUsuariosTiempoExtraBtn');
    const buscador = document.getElementById('buscadorUsuariosTiempoExtraInput');
    const cerrar = () => modal.style.display = 'none';
    if (closeBtn) closeBtn.onclick = cerrar;
    if (cancelBtn) cancelBtn.onclick = cerrar;
    if (buscador) {
        let timeout;
        buscador.onkeyup = () => { clearTimeout(timeout); timeout = setTimeout(() => cargarPaginaUsuarios(0, buscador.value), 500); };
    }
}

async function cargarPaginaUsuarios(page, busqueda = '') {
    const container = document.getElementById('usuariosBusquedaListTiempoExtraBody');
    if (!container) return;
    container.innerHTML = '<tr><td colspan="3" class="text-center py-4"><div class="spinner-border text-primary"></div><p>Cargando...</p></td></tr>';
    try {
        const url = busqueda?.trim() ? `/api/personas/buscar/usuarios/por-nombre?page=${page}&size=10&nombre=${encodeURIComponent(busqueda)}` : `/api/personas/buscar/usuarios?page=${page}&size=10&estado=1`;
        const response = await fetch(url, { headers: { 'Accept': 'application/json', 'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content } });
        const result = await response.json();
        let usuarios = [], totalPaginas = 1, paginaActual = page;
        if (result.success) { usuarios = result.data || []; totalPaginas = result.totalPaginas || 1; paginaActual = result.paginaActual || page; }
        else if (result.data) { usuarios = result.data; totalPaginas = result.totalPaginas || 1; paginaActual = result.paginaActual || page; }
        if (!usuarios.length) { container.innerHTML = '<tr><td colspan="3" class="text-center py-4 text-muted">No se encontraron usuarios</td></tr>'; return; }
        let html = '';
        usuarios.forEach(u => {
            html += `<tr><td style="padding:10px">${escapeHtmlStringTiempoExtra(u.usuario || '-')}</td><td style="padding:10px">${escapeHtmlStringTiempoExtra(u.nombre || u.usuario || 'Sin nombre')}</td><td style="padding:10px;text-align:center"><button class="btn-accion seleccionar" onclick="seleccionarUsuarioTiempoExtra(${u.idPersona}, '${escapeHtmlStringTiempoExtra(u.usuario || '')}', '${escapeHtmlStringTiempoExtra(u.nombre || u.usuario || '')}')"><i class="fas fa-check"></i></button></td></tr>`;
        });
        html += `<tr><td colspan="3" class="text-center py-3"><div class="d-flex justify-content-center gap-3"><button class="btn-paginacion" id="btnAnteriorTiempoExtra" ${paginaActual === 0 ? 'disabled' : ''}><i class="fas fa-chevron-left"></i> Anterior</button><span>Página ${paginaActual + 1} de ${totalPaginas}</span><button class="btn-paginacion" id="btnSiguienteTiempoExtra" ${paginaActual + 1 >= totalPaginas ? 'disabled' : ''}>Siguiente <i class="fas fa-chevron-right"></i></button></div></td></tr>`;
        container.innerHTML = html;
        const btnAnt = document.getElementById('btnAnteriorTiempoExtra');
        const btnSig = document.getElementById('btnSiguienteTiempoExtra');
        if (btnAnt) btnAnt.onclick = () => cargarPaginaUsuarios(paginaActual - 1, busqueda);
        if (btnSig) btnSig.onclick = () => cargarPaginaUsuarios(paginaActual + 1, busqueda);
    } catch (error) { container.innerHTML = `<tr><td colspan="3" class="text-center py-4 text-danger">Error de conexión: ${error.message || 'Intente nuevamente'}</td></table>`; }
}

window.seleccionarUsuarioTiempoExtra = function (id, usuario, nombre) {
    const select = document.getElementById('usuarioTiempoExtra');
    if (select) {
        let existe = false;
        for (let i = 0; i < select.options.length; i++) {
            if (select.options[i].value == id) { select.selectedIndex = i; existe = true; break; }
        }
        if (!existe) {
            const opt = document.createElement('option');
            opt.value = id;
            opt.textContent = `${usuario} - ${nombre}`;
            opt.setAttribute('data-nombre', nombre);
            select.appendChild(opt);
            select.value = id;
        } else { select.value = id; }
    }
    document.getElementById('idPersonaTiempoExtra').value = id;
    document.getElementById('nombreEmpleadoTiempoExtra').innerHTML = `<i class="fas fa-user-circle"></i> ${nombre} (${usuario})`;
    const modal = document.getElementById('modalBusquedaUsuariosTiempoExtra');
    if (modal) modal.style.display = 'none';
};

// =============================================
// GUARDAR TIEMPO EXTRA
// =============================================
async function guardarTiempoExtra() {
    const idTiempoExtra = document.getElementById('idTiempoExtra')?.value;
    const idPersona = document.getElementById('idPersonaTiempoExtra')?.value;
    const fecha = document.getElementById('fechaTiempoExtra')?.value;
    const hora = document.getElementById('tiempoExtraHora')?.value || '00';
    const minuto = document.getElementById('tiempoExtraMinuto')?.value || '00';
    if (!idPersona) { mostrarErrorTiempoExtra('Error', 'Seleccione un usuario'); return; }
    if (!fecha) { mostrarErrorTiempoExtra('Error', 'Seleccione la fecha'); return; }
    const tiempo = `${hora.padStart(2, '0')}:${minuto.padStart(2, '0')}:00`;
    mostrarLoadingTiempoExtra(true);
    try {
        const isEdit = idTiempoExtra && idTiempoExtra !== '0';
        const response = await fetch('/api/prenomina/tiempoextra', {
            method: isEdit ? 'PATCH' : 'POST',
            headers: { 'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content, 'Accept': 'application/json', 'Content-Type': 'application/json' },
            body: JSON.stringify(isEdit ? { idTiempoExt: parseInt(idTiempoExtra), idPersona: parseInt(idPersona), fecha, tiempo } : { idPersona: parseInt(idPersona), fecha, tiempo })
        });
        const result = await response.json();
        if (result.success) {
            await Swal.fire({ icon: 'success', title: 'Éxito', text: isEdit ? 'Tiempo extra actualizado correctamente' : 'Tiempo extra guardado correctamente', timer: 1500, showConfirmButton: false });
            volverATablaTiempoExtra();
        } else { mostrarErrorTiempoExtra('Error', result.message || 'Error al guardar'); }
    } catch (error) { mostrarErrorTiempoExtra('Error', 'Error de conexión al servidor'); }
    finally { mostrarLoadingTiempoExtra(false); }
}

// =============================================
// EDITAR TIEMPO EXTRA
window.editarTiempoExtra = async function (id) {
    if (formularioAbierto) return;

    // Obtener los datos de la fila directamente de la tabla
    let registroData = null;
    if (tablaTiempoExtra) {
        const data = tablaTiempoExtra.rows().data().toArray();
        registroData = data.find(row => row.idTiempoExt == id);
    }

    if (!registroData) {
        mostrarErrorTiempoExtra('Error', 'No se encontraron los datos del registro');
        return;
    }

    // ✅ VERIFICAR: Solo permitir editar si está pendiente
    // Primero necesitamos obtener el estado real desde la tabla
    // El estado viene como HTML, extraemos el texto
    const estadoTexto = registroData.estado || '';
    const estaPendiente = estadoTexto.includes('PENDIENTE');

    if (!estaPendiente) {
        mostrarErrorTiempoExtra('No se puede editar', 'Solo se pueden editar registros en estado PENDIENTE');
        return;
    }

    const template = document.getElementById('nuevoTiempoExtraTemplate');
    const detailContent = document.getElementById('asistenciaDetailContent');
    if (!template || !detailContent) return;

    formularioAbierto = true;
    detailContent.innerHTML = template.innerHTML;
    document.getElementById('prenomina-cards').style.display = 'none';
    document.getElementById('prenominaContent').style.display = 'block';

    setTimeout(() => {
        configurarEventosFormularioTiempoExtra();

        // Crear campo oculto si no existe
        let idInput = document.getElementById('idTiempoExtra');
        if (!idInput) {
            idInput = document.createElement('input');
            idInput.type = 'hidden';
            idInput.id = 'idTiempoExtra';
            const form = document.getElementById('formNuevoTiempoExtra');
            if (form) form.appendChild(idInput);
        }
        idInput.value = registroData.idTiempoExt;
        console.log('ID Tiempo Extra:', registroData.idTiempoExt);
        console.log('Fecha original:', registroData.fecha);

        // Cargar usuario específico
        cargarUsuarioEspecificoTiempoExtra(registroData.idPersona, registroData.usuario, registroData.nombre);

        // ✅ CORREGIDO: Llenar fecha - convertir de DD/MM/YYYY a YYYY-MM-DD
        const fechaInput = document.getElementById('fechaTiempoExtra');
        if (fechaInput && registroData.fecha) {
            // registroData.fecha ya viene formateada como DD/MM/YYYY del DataTable
            const fechaConvertida = convertirFechaParaInput(registroData.fecha);
            fechaInput.value = fechaConvertida;
            console.log('Fecha convertida para input:', fechaConvertida);
        }

        // Llenar tiempo extra
        if (registroData.tiempoExtraReal && registroData.tiempoExtraReal !== '00:00:00') {
            const [hora, minuto] = registroData.tiempoExtraReal.split(':');
            document.getElementById('tiempoExtraHora').value = hora || '00';
            document.getElementById('tiempoExtraMinuto').value = minuto || '00';
        }

        // Cambiar título
        const titulo = document.getElementById('tituloPagina');
        if (titulo) titulo.textContent = 'Editar Tiempo Extra';

        const subtitulo = document.getElementById('subtituloPagina');
        if (subtitulo) subtitulo.innerHTML = 'Modificar registro de tiempo extra';

    }, 100);
};

function cargarUsuarioEspecificoTiempoExtra(idPersona, usuario, nombre) {
    const select = document.getElementById('usuarioTiempoExtra');
    if (!select) return;

    // Limpiar select y agregar solo este usuario
    select.innerHTML = `<option value="${idPersona}" data-nombre="${nombre}" selected>${usuario} - ${nombre}</option>`;
    select.disabled = true;

    document.getElementById('idPersonaTiempoExtra').value = idPersona;
    document.getElementById('nombreEmpleadoTiempoExtra').innerHTML = `<i class="fas fa-user-circle"></i> ${nombre} (${usuario})`;
}

// =============================================
// AUTORIZAR/RECHAZAR TIEMPO EXTRA
// =============================================
window.autorizarTiempoExtra = async function (id) {
    const confirm = await Swal.fire({
        title: '¿Autorizar tiempo extra?',
        text: '¿Está seguro de autorizar este tiempo extra?',
        icon: 'question',
        showCancelButton: true,
        confirmButtonColor: '#28a745',
        confirmButtonText: 'Sí, autorizar',
        cancelButtonText: 'Cancelar'
    });

    if (!confirm.isConfirmed) return;

    mostrarLoadingTiempoExtra(true);

    try {
        const response = await fetch('/api/prenomina/tiempoextra/autorizacion', {
            method: 'PATCH',
            headers: {
                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content,
                'Accept': 'application/json',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                idTiempoExt: id,
                estado: 3  // 3 = AUTORIZADA
            })
        });

        const result = await response.json();

        if (result.success) {
            await Swal.fire({
                icon: 'success',
                title: 'Autorizado',
                text: 'Tiempo extra autorizado correctamente',
                timer: 1500,
                showConfirmButton: false
            });
            recargarTablaTiempoExtra();
        } else {
            mostrarErrorTiempoExtra('Error', result.message || 'Error al autorizar');
        }
    } catch (error) {
        console.error('Error:', error);
        mostrarErrorTiempoExtra('Error', 'Error de conexión');
    } finally {
        mostrarLoadingTiempoExtra(false);
    }
};

window.rechazarTiempoExtra = async function (id) {
    const confirm = await Swal.fire({
        title: '¿Rechazar tiempo extra?',
        text: '¿Está seguro de rechazar este tiempo extra?',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#dc3545',
        confirmButtonText: 'Sí, rechazar',
        cancelButtonText: 'Cancelar'
    });

    if (!confirm.isConfirmed) return;

    mostrarLoadingTiempoExtra(true);

    try {
        const response = await fetch('/api/prenomina/tiempoextra/autorizacion', {
            method: 'PATCH',
            headers: {
                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content,
                'Accept': 'application/json',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                idTiempoExt: id,
                estado: 4
            })
        });

        const result = await response.json();

        if (result.success) {
            await Swal.fire({
                icon: 'success',
                title: 'Rechazado',
                text: 'Tiempo extra rechazado correctamente',
                timer: 1500,
                showConfirmButton: false
            });
            recargarTablaTiempoExtra();
        } else {
            mostrarErrorTiempoExtra('Error', result.message || 'Error al rechazar');
        }
    } catch (error) {
        console.error('Error:', error);
        mostrarErrorTiempoExtra('Error', 'Error de conexión');
    } finally {
        mostrarLoadingTiempoExtra(false);
    }
};

// =============================================
// ELIMINAR TIEMPO EXTRA
// =============================================
window.eliminarTiempoExtra = async function (id) {
    const confirm = await Swal.fire({ title: '¿Eliminar tiempo extra?', text: '¿Está seguro de eliminar este registro?', icon: 'warning', showCancelButton: true, confirmButtonColor: '#dc3545', confirmButtonText: 'Sí, eliminar' });
    if (!confirm.isConfirmed) return;
    mostrarLoadingTiempoExtra(true);
    try {
        const response = await fetch(`/api/prenomina/tiempoextra/${id}`, {
            method: 'DELETE',
            headers: { 'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content, 'Accept': 'application/json' }
        });
        const result = await response.json();
        if (result.success) {
            await Swal.fire({ icon: 'success', title: 'Eliminado', text: 'Tiempo extra eliminado correctamente', timer: 1500, showConfirmButton: false });
            if (tablaTiempoExtra) tablaTiempoExtra.ajax.reload();
        } else { mostrarErrorTiempoExtra('Error', result.message || 'Error al eliminar'); }
    } catch (error) { mostrarErrorTiempoExtra('Error', 'Error de conexión'); }
    finally { mostrarLoadingTiempoExtra(false); }
};

window.volverATablaTiempoExtra = async function () {
    const tiempoExtraTemplate = document.querySelector('#tiempoExtraTemplate');
    const prenominaContent = document.querySelector('#asistenciaContent');
    const prenominaDetailContent = document.querySelector('#asistenciaDetailContent');

    if (tiempoExtraTemplate && prenominaContent && prenominaDetailContent) {
        prenominaDetailContent.innerHTML = tiempoExtraTemplate.innerHTML;
        prenominaContent.style.display = 'block';

        // Reinicializar todo
        formularioAbierto = false;

        // Recargar la tabla
        if (tablaTiempoExtra) {
            tablaTiempoExtra.destroy();
            tablaTiempoExtra = null;
        }

        // Reinicializar el módulo
        initTiempoExtra();
    }
};

// Función para cerrar formulario (alias)
function cerrarFormularioTiempoExtra() {
    volverATablaTiempoExtra();
}

// =============================================
// EXPORTACIONES
// =============================================
async function obtenerTodosLosDatosTiempoExtra() {
    const date1 = document.getElementById('date1')?.value;
    const date2 = document.getElementById('date2')?.value;
    const estatusABuscar = document.getElementById('estatusABuscar')?.value || 'TODOS';
    if (!date1) { Swal.fire({ icon: 'warning', title: 'Fecha requerida', text: 'Seleccione una fecha de inicio' }); return null; }
    mostrarLoadingTiempoExtra(true);
    try {
        const tieneAgrupaciones = agrupacionesSeleccionadasGlobalTiempoExtra?.length > 0;
        const params = new URLSearchParams();
        params.append('inicio', date1); params.append('page', 0); params.append('size', 100000); params.append('estatusABuscar', estatusABuscar);
        if (date2) params.append('fin', date2);
        if (tieneAgrupaciones) agrupacionesSeleccionadasGlobalTiempoExtra.forEach(a => params.append('idsAgrupaciones[]', a.idAgrupNombre));
        const endpoint = tieneAgrupaciones ? '/agrupaciones' : '/usuario';
        const response = await fetch(`/api/prenomina/tiempoextra${endpoint}?${params.toString()}`, {
            headers: { 'Accept': 'application/json', 'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content }
        });
        const result = await response.json();
        return result.data || [];
    } catch (error) { Swal.fire({ icon: 'error', title: 'Error', text: 'No se pudieron obtener los datos' }); return null; }
    finally { mostrarLoadingTiempoExtra(false); }
}

window.exportarTiempoExtraExcel = async function () {
    const datos = await obtenerTodosLosDatosTiempoExtra();
    if (!datos?.length) { Swal.fire({ icon: 'warning', title: 'Sin datos', text: 'No hay datos para exportar' }); return; }
    Swal.fire({ title: 'Generando Excel...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });
    try {
        const excelData = [['USUARIO', 'NOMBRE', 'AGRUPACIÓN', 'FECHA', 'TIEMPO EXTRA', 'HORAS EXTRA', 'ESTADO']];
        datos.forEach(item => {
            excelData.push([
                item.usuario || 'Sin usuario', item.nombre || 'Sin nombre',
                item.agrupaciones?.map(a => a.nombre).join(', ') || 'Sin agrupación',
                formatearFecha(item.fecha), item.tiempoExtra || '00:00:00', item.horasExt || 0,
                item.textoEstado || getEstadoTexto(item.estado || 1)
            ]);
        });
        const ws = XLSX.utils.aoa_to_sheet(excelData);
        ws['!cols'] = [{ wch: 15 }, { wch: 35 }, { wch: 35 }, { wch: 12 }, { wch: 12 }, { wch: 10 }, { wch: 15 }];
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'TiempoExtra');
        XLSX.writeFile(wb, `tiempoextra_${new Date().toISOString().slice(0, 10)}.xlsx`);
        Swal.fire({ icon: 'success', title: 'Excel generado', text: `Se exportaron ${datos.length} registros`, timer: 2000, showConfirmButton: false });
    } catch (error) { Swal.fire({ icon: 'error', title: 'Error', text: 'No se pudo generar el Excel' }); }
};

window.exportarTiempoExtraPDF = async function () {
    const datos = await obtenerTodosLosDatosTiempoExtra();
    if (!datos?.length) { Swal.fire({ icon: 'warning', title: 'Sin datos', text: 'No hay datos para exportar' }); return; }
    Swal.fire({ title: 'Generando PDF...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });
    try {
        const pdfMake = window.pdfMake;
        const fechaActual = new Date().toLocaleDateString('es-MX');
        const tableBody = [[{ text: 'USUARIO', style: 'tableHeader' }, { text: 'NOMBRE', style: 'tableHeader' }, { text: 'AGRUPACIÓN', style: 'tableHeader' }, { text: 'FECHA', style: 'tableHeader' }, { text: 'TIEMPO EXTRA', style: 'tableHeader' }, { text: 'HORAS', style: 'tableHeader' }, { text: 'ESTADO', style: 'tableHeader' }]];
        datos.forEach(item => {
            tableBody.push([
                item.usuario || 'Sin usuario', item.nombre || 'Sin nombre',
                item.agrupaciones?.map(a => a.nombre).join(', ') || 'Sin agrupación',
                formatearFecha(item.fecha), item.tiempoExtra || '00:00:00', (item.horasExt || 0).toString(),
                item.textoEstado || getEstadoTexto(item.estado || 1)
            ]);
        });
        pdfMake.createPdf({
            pageOrientation: 'landscape', pageMargins: [40, 60, 40, 40],
            header: { text: 'REGISTRO DE TIEMPO EXTRA', style: 'header', alignment: 'center', margin: [0, 20, 0, 0] },
            footer: (cp, pc) => ({ columns: [{ text: 'TeemRH - Sistema de Gestión', alignment: 'left', fontSize: 8, color: '#666' }, { text: `Página ${cp} de ${pc} | ${fechaActual}`, alignment: 'right', fontSize: 8, color: '#666' }], margin: [40, 0, 40, 10] }),
            content: [{ text: `Total de registros: ${datos.length}`, style: 'subheader', alignment: 'right', margin: [0, 0, 0, 15] }, {
                table: { headerRows: 1, widths: ['auto', 'auto', 'auto', 'auto', 'auto', 'auto', 'auto'], body: tableBody },
                layout: { fillColor: (row) => row === 0 ? '#ff613c' : (row % 2 === 0 ? '#f9f9f9' : null), hLineWidth: (i, node) => (i === 0 || i === node.table.body.length) ? 1 : 0.5, vLineWidth: () => 0.5, hLineColor: () => '#ccc', vLineColor: () => '#ccc', paddingLeft: () => 5, paddingRight: () => 5, paddingTop: () => 3, paddingBottom: () => 3 }
            }],
            styles: { header: { fontSize: 18, bold: true, color: '#3832ec' }, subheader: { fontSize: 10, color: '#666' }, tableHeader: { fontSize: 10, bold: true, color: 'white', alignment: 'center' } },
            defaultStyle: { fontSize: 9 }
        }).download(`tiempoextra_${new Date().toISOString().slice(0, 10)}.pdf`);
        Swal.close();
    } catch (error) { Swal.fire({ icon: 'error', title: 'Error', text: 'No se pudo generar el PDF' }); }
};

// =============================================
// UTILERÍAS
// =============================================
function setFechasDefault() {
    const hoy = new Date();
    const hace7Dias = new Date();
    hace7Dias.setDate(hoy.getDate() - 7);
    const date1 = document.getElementById('date1');
    const date2 = document.getElementById('date2');
    if (date1 && !date1.value) date1.value = hace7Dias.toISOString().split('T')[0];
    if (date2 && !date2.value) date2.value = hoy.toISOString().split('T')[0];
}

function mostrarLoadingTiempoExtra(mostrar) {
    const loading = document.getElementById('tiempoExtraLoading');
    if (loading) loading.style.display = mostrar ? 'flex' : 'none';
}

function mostrarErrorTiempoExtra(titulo, mensaje) {
    Swal.fire({ icon: 'error', title: titulo, text: mensaje });
}

function escapeHtmlStringTiempoExtra(str) {
    if (!str) return '';
    return String(str).replace(/[&<>]/g, m => m === '&' ? '&amp;' : (m === '<' ? '&lt;' : '&gt;'));
}