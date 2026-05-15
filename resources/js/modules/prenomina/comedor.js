// comedor.js - Módulo de Comedor

// =============================================
// VARIABLES GLOBALES
// =============================================
let agrupacionesSeleccionadasGlobalComedor = [];
let agrupacionesModalCache = [];
let tablaComedor = null;
let formularioAbierto = false;
let eventosInicializados = false;

// =============================================
// INICIALIZACIÓN
// =============================================
window.initComedor = function () {
    console.log('Inicializando módulo de comedor...');
    configurarEventosComedor();
    inicializarDataTableComedor();
    setFechasDefault();
    limpiarFiltroAgrupacionesComedor();
};

function inicializarDataTableComedor() {
    const tabla = document.getElementById('tablaComedor');

    if (typeof $ === 'undefined' || !$.fn.DataTable || !tabla) {
        console.warn('DataTables no disponible o tabla no encontrada');
        return;
    }

    // Destruir la tabla existente de forma segura
    if (tablaComedor) {
        try {
            // Verificar si la tabla aún existe en el DOM
            const existingTable = $('#tablaComedor').length;
            if (existingTable) {
                tablaComedor.destroy(true);
            }
            tablaComedor = null;
        } catch (e) {
            console.warn('Error destruyendo DataTable de comedor:', e);
            tablaComedor = null;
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
                    <th>ENTRADA</th>
                    <th>SALIDA</th>
                    <th>TIEMPO COMIDA</th>
                    <th>TIEMPO POLÍTICA</th>
                    <th>DIFERENCIA</th>
                    <th>ESTATUS DIF.</th>
                    <th>ESTATUS</th>
                    <th>ACCIONES</th>
                </tr>
            </thead>
            <tbody></tbody>
        `);
    } catch (e) {
        console.warn('Error limpiando tabla de comedor:', e);
    }

    // Pequeño delay para asegurar que el DOM se actualizó
    setTimeout(() => {
        // Verificar nuevamente que la tabla existe antes de inicializar
        if (!$('#tablaComedor').length) {
            console.warn('La tabla de comedor ya no existe en el DOM');
            return;
        }

        try {
            tablaComedor = $(tabla).DataTable({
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
                searching: false,
                stateSave: false, // Desactivar guardado de estado
                destroy: true, // Auto-destruir si existe
                retrieve: true, // Ayuda a evitar reinicialización
                ajax: (dataDraw, callback) => {
                    const date1 = document.getElementById('date1')?.value;
                    const date2 = document.getElementById('date2')?.value;
                    const estatusABuscar = 'ACTIVO';

                    if (!date1) {
                        callback({ data: [] });
                        return;
                    }

                    mostrarLoadingComedor(true);

                    const params = new URLSearchParams();
                    params.append('page', Math.floor(dataDraw.start / dataDraw.length));
                    params.append('size', dataDraw.length);
                    params.append('inicio', date1);
                    params.append('estatusABuscar', estatusABuscar);

                    if (date2) {
                        params.append('fin', date2);
                    }

                    const tieneAgrupaciones = agrupacionesSeleccionadasGlobalComedor?.length > 0;

                    if (tieneAgrupaciones) {
                        agrupacionesSeleccionadasGlobalComedor.forEach(a => {
                            params.append('idsAgrupaciones[]', a.idAgrupNombre);
                        });
                    }

                    const endpoint = tieneAgrupaciones ? '/agrupaciones' : '/usuario';
                    const url = `/api/prenomina/comedor${endpoint}?${params.toString()}`;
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
                                            (item.nombre?.toLowerCase().includes(searchTerm)) ||
                                            (item.fecha?.includes(searchTerm));
                                    });
                                }

                                callback({
                                    draw: dataDraw.draw,
                                    recordsTotal: totalOriginal,
                                    recordsFiltered: searchTerm ? datos.length : totalOriginal,
                                    data: datos.map(item => ({
                                        idHorarioComida: item.idHorarioComida,
                                        idPersona: item.idPersona,
                                        usuario: item.usuario || 'Sin usuario',
                                        nombre: item.nombre || 'Sin nombre',
                                        agrupacion: item.agrupaciones?.map(a => a.nombre).join(', ') || 'Sin agrupación',
                                        fecha: convertirFechaParaMostrar(item.fecha),
                                        entrada: formatearHora(item.entrada),
                                        salida: formatearHora(item.salida),
                                        tiempoComida: formatearHora(item.tiempoComida),
                                        tiempoPolitica: formatearHora(item.tiempoPolitica),
                                        diferencia: formatearHora(item.diferencia),
                                        texto: item.texto || '',
                                        estatus: item.estatus ? 'ACTIVO' : 'INACTIVO',
                                        acciones: `
                                            <div class="d-flex gap-2 justify-content-center">
                                                <button class="btn-accion editar" onclick="editarComedor(${item.idHorarioComida})" title="Editar">
                                                    <i class="fas fa-edit"></i>
                                                </button>
                                                <button class="btn-accion eliminar" 
                                                        onclick="cambiarEstatusComedor(${item.idHorarioComida})" 
                                                        title="Cancelar">
                                                    <i class="fas fa-trash-alt"></i>
                                                </button>
                                            </div>
                                        `
                                    }))
                                });

                                const strDiv = document.getElementById('str');
                                if (strDiv && tieneAgrupaciones && agrupacionesSeleccionadasGlobalComedor.length) {
                                    const nombres = agrupacionesSeleccionadasGlobalComedor.map(a => a.nombre).join(', ');
                                    strDiv.style.display = 'block';
                                    strDiv.className = 'alert alert-info mt-3';
                                    strDiv.innerHTML = `<i class="fas fa-filter"></i><strong>Filtrando por agrupaciones:</strong> ${escapeHtmlStringComedor(nombres)}<button type="button" class="close" onclick="limpiarFiltroAgrupacionesComedor()" style="float:right; background:none; border:none; font-size:1.25rem; cursor:pointer; color:#0c5460;"><i class="fas fa-times"></i></button>`;
                                } else if (strDiv) {
                                    strDiv.style.display = 'none';
                                    strDiv.innerHTML = '';
                                }
                            } else {
                                callback({ data: [] });
                            }
                        })
                        .catch(error => {
                            console.error('Error en comedor:', error);
                            callback({ data: [] });
                            mostrarErrorComedor('Error de conexión', 'No se pudieron cargar los registros de comedor');
                        })
                        .finally(() => mostrarLoadingComedor(false));
                },
                columns: [
                    { data: 'usuario', title: 'USUARIO' },
                    { data: 'nombre', title: 'NOMBRE' },
                    { data: 'agrupacion', title: 'AGRUPACIÓN' },
                    { data: 'fecha', title: 'FECHA' },
                    { data: 'entrada', title: 'ENTRADA' },
                    { data: 'salida', title: 'SALIDA' },
                    { data: 'tiempoComida', title: 'TIEMPO COMIDA' },
                    { data: 'tiempoPolitica', title: 'TIEMPO POLÍTICA' },
                    { data: 'diferencia', title: 'DIFERENCIA' },
                    { data: 'texto', title: 'ESTATUS DIF.' },
                    { data: 'estatus', title: 'ESTATUS' },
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
                    { targets: 9, className: 'text-left' },
                    { targets: 10, className: 'text-center' },
                    { targets: 11, className: 'text-center' }
                ],
                pageLength: 10,
                lengthMenu: [[5, 10, 25, 50, 100], [5, 10, 25, 50, 100]],
                order: [[3, 'desc']],
                responsive: false, // Desactivar responsive temporalmente
                scrollX: true,
                autoWidth: false, // Evitar cálculos automáticos
                bAutoWidth: false,
                dom: '<"d-flex justify-content-between align-items-center mb-3"<"table-controls-left"l><"table-controls-right"f>>rt<"d-flex justify-content-between align-items-center mt-3"<"table-info"i><"table-pagination"p>>'
            });
        } catch (error) {
            console.error('Error inicializando DataTable de comedor:', error);
        }
    }, 50);
}

// =============================================
// FORMATEAR HORA (quitar milisegundos)
// =============================================
function formatearHora(hora) {
    if (!hora) return '--:--:--';
    if (typeof hora === 'string') {
        if (hora.includes('.')) {
            return hora.split('.')[0];
        }
        return hora;
    }
    return '--:--:--';
}

// =============================================
// CONFIGURACIÓN DE EVENTOS
// =============================================
function configurarEventosComedor() {
    const btnSearch = document.getElementById('btn_search');
    if (btnSearch) btnSearch.onclick = (e) => { e.preventDefault(); recargarTablaComedor(); };

    const btnAgrupacion = document.getElementById('btnAgrupacion');
    if (btnAgrupacion) btnAgrupacion.onclick = (e) => { e.preventDefault(); abrirModalSeleccionAgrupacionesComedor(); };

    const estatusFilter = document.getElementById('estatusABuscar');
    if (estatusFilter) estatusFilter.onchange = () => recargarTablaComedor();

    const btnNuevo = document.getElementById('btnNuevoComedor');
    if (btnNuevo) btnNuevo.onclick = (e) => { e.preventDefault(); abrirFormularioNuevoComedor(); };
}

function recargarTablaComedor() {
    const date1 = document.getElementById('date1')?.value;
    if (!date1) {
        Swal.fire({ icon: 'warning', title: 'Fecha requerida', text: 'Seleccione una fecha de inicio' });
        return;
    }
    if (tablaComedor) tablaComedor.ajax.reload();
}

// =============================================
// LIMPIAR FILTRO DE AGRUPACIONES
// =============================================
window.limpiarFiltroAgrupacionesComedor = function () {
    agrupacionesSeleccionadasGlobalComedor = [];
    document.querySelectorAll('#modalAgrupacionesList input.modal-agrupaciones-checkbox').forEach(cb => cb.checked = false);
    const selectAll = document.getElementById('modalAgrupacionesSelectAllCheckbox');
    if (selectAll) selectAll.checked = false;
    const strDiv = document.getElementById('str');
    if (strDiv) { strDiv.style.display = 'none'; strDiv.innerHTML = ''; }
    if (tablaComedor) tablaComedor.ajax.reload();
};

// =============================================
// MODAL DE AGRUPACIONES
// =============================================
async function abrirModalSeleccionAgrupacionesComedor() {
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
            container.innerHTML = '<tr><td colspan="2" class="text-center py-4">Error de conexión</td</tr>';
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
    if (!agrupaciones?.length) { container.innerHTML = '<td><td colspan="2" class="text-center py-4">No hay agrupaciones disponibles</td>' + '</tr>'; return; }
    let html = '';
    agrupaciones.forEach(agrup => {
        const seleccionada = agrupacionesSeleccionadasGlobalComedor.some(a => a.idAgrupNombre === agrup.idAgrupNombre);
        const displayNombre = agrup.catalogoNombre ? `${agrup.catalogoNombre} - ${agrup.nombre}` : agrup.nombre;
        html += `<tr><td style="text-align:center"><input type="checkbox" value="${agrup.idAgrupNombre}" data-nombre="${escapeHtmlStringComedor(agrup.nombre)}" ${seleccionada ? 'checked' : ''} class="modal-agrupaciones-checkbox" onchange="actualizarSeleccionAgrupacionComedor(this)"></td><td>${escapeHtmlStringComedor(displayNombre)}</td></tr>`;
    });
    container.innerHTML = html;
    actualizarSelectAllCheckbox();
}

window.actualizarSeleccionAgrupacionComedor = function (checkbox) {
    const id = parseInt(checkbox.value);
    const nombre = checkbox.getAttribute('data-nombre');
    if (checkbox.checked) {
        if (!agrupacionesSeleccionadasGlobalComedor.some(a => a.idAgrupNombre === id)) {
            agrupacionesSeleccionadasGlobalComedor.push({ idAgrupNombre: id, nombre });
        }
    } else {
        agrupacionesSeleccionadasGlobalComedor = agrupacionesSeleccionadasGlobalComedor.filter(a => a.idAgrupNombre !== id);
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
    if (strDiv && agrupacionesSeleccionadasGlobalComedor.length) {
        const nombres = agrupacionesSeleccionadasGlobalComedor.map(a => a.nombre).join(', ');
        strDiv.style.display = 'block';
        strDiv.className = 'alert alert-info mt-3';
        strDiv.innerHTML = `<i class="fas fa-filter"></i><strong>Filtrando por agrupaciones:</strong> ${escapeHtmlStringComedor(nombres)}<button type="button" class="close" onclick="limpiarFiltroAgrupacionesComedor()" style="float:right; background:none; border:none; font-size:1.25rem; cursor:pointer; color:#0c5460;"><i class="fas fa-times"></i></button>`;
    } else if (strDiv) { strDiv.style.display = 'none'; strDiv.innerHTML = ''; }
    if (tablaComedor) tablaComedor.ajax.reload();
    const modal = document.getElementById('modalAgrupacionesOverlay');
    if (modal) modal.style.display = 'none';
}

// =============================================
// FORMULARIO NUEVO COMEDOR
// =============================================
function abrirFormularioNuevoComedor() {
    const template = document.getElementById('nuevoComedorTemplate');
    const detailContent = document.getElementById('asistenciaDetailContent');
    if (!template || !detailContent) return;
    formularioAbierto = true;
    detailContent.innerHTML = template.innerHTML;
    document.getElementById('prenomina-cards').style.display = 'none';
    document.getElementById('prenominaContent').style.display = 'block';
    setTimeout(() => {
        configurarEventosFormularioComedor();
        cargarUsuariosSelectComedor();
    }, 100);
}

function configurarEventosFormularioComedor() {
    const backBtn = document.getElementById('backToComedorFromTemplate2');
    if (backBtn) backBtn.onclick = (e) => { e.preventDefault(); volverATablaComedor(); };
    const cancelBtn = document.getElementById('cancelarNuevoComedor');
    if (cancelBtn) cancelBtn.onclick = (e) => { e.preventDefault(); volverATablaComedor(); };
    const limpiarBtn = document.getElementById('limpiarFormularioComedor');
    if (limpiarBtn) limpiarBtn.onclick = () => limpiarFormularioComedor();
    const guardarBtn = document.getElementById('btnGuardarComedor');
    if (guardarBtn) guardarBtn.onclick = () => guardarComedor();
    const btnBuscar = document.getElementById('btnBuscarUsuarioComedor');
    if (btnBuscar) btnBuscar.onclick = () => abrirModalBusquedaUsuarios();
}

function limpiarFormularioComedor() {
    document.getElementById('fechaComedor').value = '';
    document.getElementById('entradaHoraComedor').value = '00';
    document.getElementById('entradaMinutoComedor').value = '00';
    document.getElementById('salidaHoraComedor').value = '00';
    document.getElementById('salidaMinutoComedor').value = '00';
    document.getElementById('usuarioComedor').value = '';
    document.getElementById('idPersonaComedor').value = '';
    document.getElementById('nombreEmpleadoComedor').innerHTML = '<i class="fas fa-user-circle"></i> Seleccione un usuario';
}

async function cargarUsuariosSelectComedor() {
    const select = document.getElementById('usuarioComedor');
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
                document.getElementById('idPersonaComedor').value = opt.value;
                document.getElementById('nombreEmpleadoComedor').innerHTML = `<i class="fas fa-user-circle"></i> ${opt.getAttribute('data-nombre') || ''}`;
            }
        };
    } catch (error) { select.innerHTML = '<option value="">Error al cargar usuarios</option>'; }
}

// =============================================
// MODAL DE BÚSQUEDA DE USUARIOS
// =============================================
function abrirModalBusquedaUsuarios() {

    // El modal ya existe en el HTML, solo obtenerlo
    const modal = document.getElementById('modalBusquedaUsuariosComedor');

    if (!modal) {
        console.error('No se encontró el modal con id "modalBusquedaUsuariosComedor" en el HTML');
        return;
    }

    // Limpiar el buscador
    const buscador = document.getElementById('buscadorUsuariosComedor');
    if (buscador) buscador.value = '';

    // Limpiar el cuerpo de la tabla
    const tbody = document.getElementById('usuariosBusquedaListComedor');
    if (tbody) {
        tbody.innerHTML = '<tr><td colspan="3" class="text-center py-4">Cargando...<\/td><\/tr>';
    }

    // Mostrar el modal
    modal.style.display = 'flex';

    // Cargar usuarios
    cargarPaginaUsuariosComedor(0, '');

    // Configurar eventos del modal
    const closeBtn = document.getElementById('closeModalBusquedaUsuariosComedor');
    const cancelBtn = document.getElementById('cancelarBusquedaUsuariosComedor');

    const cerrarModal = () => {
        modal.style.display = 'none';
    };

    if (closeBtn) {
        // Remover eventos anteriores para evitar duplicados
        closeBtn.removeEventListener('click', cerrarModal);
        closeBtn.addEventListener('click', cerrarModal);
    }

    if (cancelBtn) {
        cancelBtn.removeEventListener('click', cerrarModal);
        cancelBtn.addEventListener('click', cerrarModal);
    }

    // Buscador en tiempo real
    if (buscador) {
        let timeout;
        buscador.onkeyup = () => {
            clearTimeout(timeout);
            timeout = setTimeout(() => {
                cargarPaginaUsuariosComedor(0, buscador.value);
            }, 500);
        };
    }

    // Cerrar al hacer click fuera
    modal.onclick = (e) => {
        if (e.target === modal) cerrarModal();
    };
}

async function cargarPaginaUsuariosComedor(page, busqueda = '') {
    const container = document.getElementById('usuariosBusquedaListComedor');
    if (!container) {
        console.error('No se encontró el contenedor con id "usuariosBusquedaListComedor"');
        return;
    }

    container.innerHTML = '<tr><td colspan="3" class="text-center py-4"><div class="spinner-border text-primary"></div><p>Cargando...</p></td></tr>';

    try {
        const pagina = page || 0;
        const busquedaActual = busqueda || '';

        let url;
        if (busquedaActual.trim()) {
            url = `/api/personas/buscar/usuarios/por-nombre?page=${pagina}&size=10&nombre=${encodeURIComponent(busquedaActual)}`;
        } else {
            url = `/api/personas/buscar/usuarios?page=${pagina}&size=10&estado=1`;
        }
        const response = await fetch(url, {
            headers: {
                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content,
                'Accept': 'application/json'
            }
        });

        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status}`);
        }

        const result = await response.json();

        let usuarios = [];
        let totalPaginas = 1;
        let paginaActual = pagina;

        if (result.success && result.data && Array.isArray(result.data)) {
            usuarios = result.data;
            totalPaginas = result.totalPaginas || 1;
            paginaActual = result.paginaActual || page;
        } else if (result.data && Array.isArray(result.data)) {
            usuarios = result.data;
            totalPaginas = result.totalPaginas || 1;
            paginaActual = result.paginaActual || page;
        } else if (Array.isArray(result)) {
            usuarios = result;
        }

        if (usuarios.length === 0) {
            container.innerHTML = '<tr><td colspan="3" class="text-center py-4 text-muted">No se encontraron usuarios</td></tr>';
            return;
        }

        let html = '';
        usuarios.forEach(usuario => {
            const nombreUsuario = escapeHtmlStringComedor(usuario.usuario || '-');
            const nombreCompleto = escapeHtmlStringComedor(usuario.nombre || usuario.usuario || 'Sin nombre');
            const rol = escapeHtmlStringComedor(usuario.puesto || usuario.rol || 'EMPLEADO');

            html += `
                <tr>
                    <td style="padding: 10px;">${nombreUsuario}</td>
                    <td style="padding: 10px;">${nombreCompleto}</td>
                    <td style="padding: 10px; text-align: center;">
                        <button class="btn-accion seleccionar" onclick="window.seleccionarUsuarioComedor(${usuario.idPersona}, '${escapeHtmlStringComedor(usuario.usuario || '')}', '${escapeHtmlStringComedor(nombreCompleto)}')">
                            <i class="fas fa-check"></i>
                        </button>
                    </td>
                </tr>
            `;
        });

        // Agregar paginación
        html += `
            <tr>
                <td colspan="3" class="text-center py-3">
                    <div class="d-flex justify-content-center gap-3 align-items-center">
                        <button class="btn-paginacion" id="btnAnteriorComedor" ${paginaActual <= 0 ? 'disabled' : ''}>
                            <i class="fas fa-chevron-left"></i> Anterior
                        </button>
                        <span>Página ${paginaActual + 1} de ${totalPaginas}</span>
                        <button class="btn-paginacion" id="btnSiguienteComedor" ${paginaActual + 1 >= totalPaginas ? 'disabled' : ''}>
                            Siguiente <i class="fas fa-chevron-right"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;

        container.innerHTML = html;

        // Configurar eventos de paginación
        const btnAnterior = document.getElementById('btnAnteriorComedor');
        const btnSiguiente = document.getElementById('btnSiguienteComedor');

        if (btnAnterior) {
            btnAnterior.onclick = () => cargarPaginaUsuariosComedor(paginaActual - 1, busquedaActual);
        }
        if (btnSiguiente) {
            btnSiguiente.onclick = () => cargarPaginaUsuariosComedor(paginaActual + 1, busquedaActual);
        }

    } catch (error) {
        console.error('Error:', error);
        container.innerHTML = `<tr><td colspan="3" class="text-center py-4 text-danger">Error de conexión: ${error.message || 'Intente nuevamente'}</td></tr>`;
    }
}

window.seleccionarUsuarioComedor = function (id, usuario, nombre) {

    const select = document.getElementById('usuarioComedor');
    if (select) {
        let existe = false;
        for (let i = 0; i < select.options.length; i++) {
            if (select.options[i].value == id) {
                select.selectedIndex = i;
                existe = true;
                break;
            }
        }
        if (!existe) {
            const option = document.createElement('option');
            option.value = id;
            option.textContent = `${usuario} - ${nombre}`;
            option.setAttribute('data-nombre', nombre);
            select.appendChild(option);
            select.value = id;
        } else {
            select.value = id;
        }
    }

    document.getElementById('idPersonaComedor').value = id;
    document.getElementById('nombreEmpleadoComedor').innerHTML = `<i class="fas fa-user-circle"></i> ${nombre} (${usuario})`;

    const modal = document.getElementById('modalBusquedaUsuariosComedor');
    if (modal) modal.style.display = 'none';
};

// =============================================
// GUARDAR COMEDOR
// =============================================
async function guardarComedor() {
    const idPersona = document.getElementById('idPersonaComedor')?.value;
    const fecha = document.getElementById('fechaComedor')?.value;
    const entradaHora = document.getElementById('entradaHoraComedor')?.value || '00';
    const entradaMinuto = document.getElementById('entradaMinutoComedor')?.value || '00';
    const salidaHora = document.getElementById('salidaHoraComedor')?.value || '00';
    const salidaMinuto = document.getElementById('salidaMinutoComedor')?.value || '00';
    if (!idPersona) { mostrarErrorComedor('Error', 'Seleccione un usuario'); return; }
    if (!fecha) { mostrarErrorComedor('Error', 'Seleccione la fecha'); return; }
    const entrada = `${entradaHora.padStart(2, '0')}:${entradaMinuto.padStart(2, '0')}:00`;
    const salida = `${salidaHora.padStart(2, '0')}:${salidaMinuto.padStart(2, '0')}:00`;
    mostrarLoadingComedor(true);
    try {
        const response = await fetch('/api/prenomina/comedor', {
            method: 'POST',
            headers: { 'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content, 'Accept': 'application/json', 'Content-Type': 'application/json' },
            body: JSON.stringify({ idPersona: parseInt(idPersona), fecha, entrada, salida })
        });
        const result = await response.json();
        if (result.success) {
            await Swal.fire({ icon: 'success', title: 'Éxito', text: 'Registro guardado correctamente', timer: 1500, showConfirmButton: false });
            volverATablaComedor();
        } else { mostrarErrorComedor('Error', result.message || 'Error al guardar'); }
    } catch (error) { mostrarErrorComedor('Error', 'Error de conexión al servidor'); }
    finally { mostrarLoadingComedor(false); }
}

// =============================================
// EDITAR COMEDOR
// =============================================
window.editarComedor = async function (idHorarioComida) {
    if (formularioAbierto) return;

    let registroData = null;
    if (tablaComedor) {
        const data = tablaComedor.rows().data().toArray();
        registroData = data.find(row => row.idHorarioComida == idHorarioComida);
    }

    if (!registroData) {
        mostrarErrorComedor('Error', 'No se encontraron los datos del registro');
        return;
    }

    const template = document.getElementById('nuevoComedorTemplate');
    const detailContent = document.getElementById('asistenciaDetailContent');
    if (!template || !detailContent) return;

    formularioAbierto = true;
    detailContent.innerHTML = template.innerHTML;
    document.getElementById('prenomina-cards').style.display = 'none';
    document.getElementById('prenominaContent').style.display = 'block';

    setTimeout(() => {
        configurarEventosFormularioComedor();

        // Campo oculto para el ID
        let idInput = document.getElementById('idHorarioComida');
        if (!idInput) {
            idInput = document.createElement('input');
            idInput.type = 'hidden';
            idInput.id = 'idHorarioComida';
            document.getElementById('formNuevoComedor')?.appendChild(idInput);
        }
        idInput.value = registroData.idHorarioComida;

        // Cargar usuario
        cargarUsuarioEspecificoComedor(registroData.idPersona, {
            usuario: registroData.usuario,
            nombre: registroData.nombre
        });

        // CORRECCIÓN: Manejar diferentes formatos de fecha
        const fechaInput = document.getElementById('fechaComedor');
        // En editarComedor, simplifica a esto:
        if (fechaInput && registroData.fecha) {
            // Convertir de DD-MM-YYYY a YYYY-MM-DD
            const partes = registroData.fecha.split('-');
            if (partes.length === 3) {
                const fechaConvertida = `${partes[2]}-${partes[1]}-${partes[0]}`;
                fechaInput.value = fechaConvertida;
            } else {
                fechaInput.value = registroData.fecha;
            }
        }
        // Horas de entrada
        if (registroData.entrada && registroData.entrada !== '--:--:--') {
            const partes = registroData.entrada.split(':');
            document.getElementById('entradaHoraComedor').value = partes[0] || '00';
            document.getElementById('entradaMinutoComedor').value = partes[1] || '00';
        }

        // Horas de salida
        if (registroData.salida && registroData.salida !== '--:--:--') {
            const partes = registroData.salida.split(':');
            document.getElementById('salidaHoraComedor').value = partes[0] || '00';
            document.getElementById('salidaMinutoComedor').value = partes[1] || '00';
        }

        const guardarBtn = document.getElementById('btnGuardarComedor');
        if (guardarBtn) guardarBtn.onclick = () => actualizarComedor();
    }, 100);
};

// =============================================
// CAMBIAR ESTATUS DE REGISTRO DE COMEDOR
// =============================================
window.cambiarEstatusComedor = async function (idHorarioComida) {
    const nuevoEstatus = false;
    const accion = 'Cancelar';

    const confirm = await Swal.fire({
        title: `${accion} registro de comedor`,
        text: `¿Está seguro de que desea ${accion.toLowerCase()} este registro?`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: `Sí, ${accion.toLowerCase()}`,
        cancelButtonText: 'Cancelar',
        confirmButtonColor: nuevoEstatus === false ? '#d33' : '#28a745'
    });

    if (!confirm.isConfirmed) return;

    mostrarLoadingComedor(true);

    try {
        const response = await fetch('/api/prenomina/comedor/estatus', {
            method: 'PATCH',
            headers: {
                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content,
                'Accept': 'application/json',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                idHorarioComida: idHorarioComida,
                estatus: nuevoEstatus
            })
        });

        const result = await response.json();

        if (result.success) {
            await Swal.fire({
                icon: 'success',
                title: '¡Completado!',
                text: `El registro ha sido ${accion.toLowerCase()} correctamente`,
                timer: 1500,
                showConfirmButton: false
            });

            if (tablaComedor) {
                tablaComedor.ajax.reload();
            }
        } else {
            mostrarErrorComedor('Error', result.message || `No se pudo ${accion.toLowerCase()} el registro`);
        }
    } catch (error) {
        console.error('Error:', error);
        mostrarErrorComedor('Error', 'Error de conexión al servidor');
    } finally {
        mostrarLoadingComedor(false);
    }
};

/**
 * Convierte fecha de DD/MM/YYYY a YYYY-MM-DD para input date
 */
/**
 * Convierte fecha de DD/MM/YYYY a YYYY-MM-DD para input date
 */
/**
 * Convierte fecha de DD-MM-YYYY o DD/MM/YYYY a YYYY-MM-DD para input date
 */
function convertirFechaParaInput(fecha) {
    if (!fecha) return '';

    // Si ya está en formato YYYY-MM-DD, devolver igual
    if (fecha.match(/^\d{4}-\d{2}-\d{2}$/)) {
        return fecha;
    }

    // Convertir de DD-MM-YYYY a YYYY-MM-DD (formato con guiones)
    if (fecha.match(/^\d{2}-\d{2}-\d{4}$/)) {
        const partes = fecha.split('-');
        const fechaConvertida = `${partes[2]}-${partes[1]}-${partes[0]}`;
        return fechaConvertida;
    }

    // Convertir de DD/MM/YYYY a YYYY-MM-DD (formato con slashes)
    if (fecha.match(/^\d{2}\/\d{2}\/\d{4}$/)) {
        const partes = fecha.split('/');
        const fechaConvertida = `${partes[2]}-${partes[1]}-${partes[0]}`;
        return fechaConvertida;
    }

    // Si no reconoce el formato, devolver la fecha original
    console.warn('No se pudo convertir la fecha:', fecha);
    return fecha;
}

/**
 * Convierte fecha de YYYY-MM-DD a DD/MM/YYYY para mostrar
 */
function convertirFechaParaMostrar(fecha) {
    if (!fecha) return '';

    // Si ya está en DD/MM/YYYY, devolver igual
    if (fecha.match(/^\d{2}\/\d{2}\/\d{4}$/)) {
        return fecha;
    }

    // Convertir de YYYY-MM-DD a DD/MM/YYYY
    if (fecha.match(/^\d{4}-\d{2}-\d{2}$/)) {
        const partes = fecha.split('-');
        return `${partes[2]}/${partes[1]}/${partes[0]}`;
    }

    return fecha;
}

async function cargarUsuarioEspecificoComedor(idPersona, usuarioData = null) {
    const select = document.getElementById('usuarioComedor');
    if (!select) return;

    try {
        let usuario, nombre, username;

        if (usuarioData) {
            // Si ya tenemos los datos, usarlos directamente
            username = usuarioData.usuario || '';
            nombre = usuarioData.nombre || '';
            usuario = { idPersona, usuario: username, datosPersonales: { nombre } };
        } else {
            // Si no, consultar al API
            const response = await fetch(`/api/personas/usuarios/${idPersona}`, {
                headers: { 'Accept': 'application/json', 'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content }
            });
            const result = await response.json();
            if (result.success && result.data) {
                usuario = result.data;
                nombre = usuario.datosPersonales?.nombre || usuario.nombre || '';
                username = usuario.usuario || '';
            } else {
                throw new Error('Usuario no encontrado');
            }
        }

        // Limpiar select y agregar solo este usuario
        select.innerHTML = `<option value="${idPersona}" data-nombre="${nombre}" selected>${username} - ${nombre}</option>`;
        select.disabled = true;

        document.getElementById('idPersonaComedor').value = idPersona;
        document.getElementById('nombreEmpleadoComedor').innerHTML = `<i class="fas fa-user-circle"></i> ${nombre} (${username})`;

    } catch (error) {
        console.error('Error cargando usuario:', error);
        // Fallback: usar solo el ID
        select.innerHTML = `<option value="${idPersona}" selected>Usuario ID: ${idPersona}</option>`;
        select.disabled = true;
        document.getElementById('idPersonaComedor').value = idPersona;
        document.getElementById('nombreEmpleadoComedor').innerHTML = `<i class="fas fa-user-circle"></i> Cargando...`;
    }
}

async function actualizarComedor() {
    // 👇 Asegurar que obtenemos el ID correctamente
    const idHorarioComida = document.getElementById('idHorarioComida')?.value;
    const idPersona = document.getElementById('idPersonaComedor')?.value;
    const fecha = document.getElementById('fechaComedor')?.value;
    const entradaHora = document.getElementById('entradaHoraComedor')?.value || '00';
    const entradaMinuto = document.getElementById('entradaMinutoComedor')?.value || '00';
    const salidaHora = document.getElementById('salidaHoraComedor')?.value || '00';
    const salidaMinuto = document.getElementById('salidaMinutoComedor')?.value || '00';

    if (!idHorarioComida) {
        mostrarErrorComedor('Error', 'No se encontró el ID del registro a actualizar');
        return;
    }
    if (!idPersona) { mostrarErrorComedor('Error', 'Seleccione un usuario'); return; }
    if (!fecha) { mostrarErrorComedor('Error', 'Seleccione la fecha'); return; }

    const entrada = `${entradaHora.padStart(2, '0')}:${entradaMinuto.padStart(2, '0')}:00`;
    const salida = `${salidaHora.padStart(2, '0')}:${salidaMinuto.padStart(2, '0')}:00`;

    mostrarLoadingComedor(true);
    try {
        const response = await fetch('/api/prenomina/comedor', {
            method: 'PATCH',
            headers: {
                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content,
                'Accept': 'application/json',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                idHorarioComida: parseInt(idHorarioComida),
                idPersona: parseInt(idPersona),
                fecha,
                entrada,
                salida
            })
        });

        const result = await response.json();

        if (result.success) {
            await Swal.fire({ icon: 'success', title: 'Éxito', text: 'Registro actualizado correctamente', timer: 1500, showConfirmButton: false });
            volverATablaComedor();
        } else {
            mostrarErrorComedor('Error', result.message || 'Error al actualizar');
        }
    } catch (error) {
        console.error('Error:', error);
        mostrarErrorComedor('Error', 'Error de conexión al servidor');
    } finally {
        mostrarLoadingComedor(false);
    }
}

// =============================================
// ELIMINAR COMEDOR
// =============================================
window.eliminarComedor = async function (idHorarioComida) {
    const confirm = await Swal.fire({
        title: '¿Eliminar registro?', text: '¿Está seguro de eliminar este registro de comedor?',
        icon: 'warning', showCancelButton: true, confirmButtonText: 'Sí, eliminar', confirmButtonColor: '#d33'
    });
    if (!confirm.isConfirmed) return;
    mostrarLoadingComedor(true);
    try {
        const response = await fetch(`/api/prenomina/comedor/${idHorarioComida}`, {
            method: 'DELETE',
            headers: { 'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content, 'Accept': 'application/json' }
        });
        const result = await response.json();
        if (result.success) {
            await Swal.fire({ icon: 'success', title: 'Eliminado', text: 'Registro eliminado correctamente', timer: 1500, showConfirmButton: false });
            if (tablaComedor) tablaComedor.ajax.reload();
        } else { mostrarErrorComedor('Error', result.message || 'Error al eliminar'); }
    } catch (error) { mostrarErrorComedor('Error', 'Error de conexión'); }
    finally { mostrarLoadingComedor(false); }
};

// =============================================
// VOLVER A LA TABLA
// =============================================
window.volverATablaComedor = function () {
    formularioAbierto = false;
    if (tablaComedor) { try { tablaComedor.destroy(); } catch (e) { } tablaComedor = null; }
    const template = document.getElementById('comedorTemplate');
    const detailContent = document.getElementById('asistenciaDetailContent');
    if (template && detailContent) {
        detailContent.innerHTML = template.innerHTML;
        setTimeout(() => initComedor(), 50);
    }
};

// =============================================
// EXPORTACIONES PARA COMEDOR
// =============================================

/**
 * Obtiene todos los datos del servidor (sin paginación)
 */
async function obtenerTodosLosDatosComedor() {
    const date1 = document.getElementById('date1')?.value;
    const date2 = document.getElementById('date2')?.value;
    const estatusABuscar = 'ACTIVO';

    if (!date1) {
        Swal.fire({ icon: 'warning', title: 'Fecha requerida', text: 'Seleccione una fecha de inicio' });
        return null;
    }

    mostrarLoadingComedor(true);

    try {
        const tieneAgrupaciones = agrupacionesSeleccionadasGlobalComedor?.length > 0;

        const params = new URLSearchParams();
        params.append('inicio', date1);
        params.append('page', 0);
        params.append('size', 100000);
        params.append('estatusABuscar', estatusABuscar);

        if (date2) {
            params.append('fin', date2);
        }

        if (tieneAgrupaciones) {
            agrupacionesSeleccionadasGlobalComedor.forEach(a => {
                params.append('idsAgrupaciones[]', a.idAgrupNombre);
            });
        }

        const endpoint = tieneAgrupaciones ? '/agrupaciones' : '/usuario';
        const url = `/api/prenomina/comedor${endpoint}?${params.toString()}`;

        const response = await fetch(url, {
            headers: {
                'Accept': 'application/json',
                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content
            }
        });

        const result = await response.json();
        const datos = result.data || [];
        return datos;

    } catch (error) {
        console.error('Error:', error);
        Swal.fire({ icon: 'error', title: 'Error', text: 'No se pudieron obtener los datos' });
        return null;
    } finally {
        mostrarLoadingComedor(false);
    }
}

/**
 * Exportar comedor a Excel
 */
window.exportarComedorExcel = async function () {
    const datos = await obtenerTodosLosDatosComedor();
    if (!datos || datos.length === 0) {
        Swal.fire({ icon: 'warning', title: 'Sin datos', text: 'No hay datos para exportar' });
        return;
    }

    Swal.fire({ title: 'Generando Excel...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });

    try {
        const excelData = [['USUARIO', 'NOMBRE', 'AGRUPACIÓN', 'FECHA', 'ENTRADA', 'SALIDA', 'TIEMPO COMIDA', 'TIEMPO POLÍTICA', 'DIFERENCIA', 'ESTATUS']];

        datos.forEach(item => {
            excelData.push([
                item.usuario || 'Sin usuario',
                item.nombre || 'Sin nombre',
                item.agrupaciones?.map(a => a.nombre).join(', ') || 'Sin agrupación',
                formatearFecha(item.fecha),
                item.entrada || '--:--:--',
                item.salida || '--:--:--',
                item.tiempoComida || '00:00:00',
                item.tiempoPolitica || '00:00:00',
                item.diferencia || '00:00:00',
                item.estatus ? 'ACTIVO' : 'INACTIVO'
            ]);
        });

        const ws = XLSX.utils.aoa_to_sheet(excelData);
        const wb = XLSX.utils.book_new();

        ws['!cols'] = [{ wch: 15 }, { wch: 35 }, { wch: 35 }, { wch: 12 }, { wch: 10 }, { wch: 10 }, { wch: 12 }, { wch: 12 }, { wch: 12 }, { wch: 10 }];

        XLSX.utils.book_append_sheet(wb, ws, 'Comedor');

        const fecha = new Date().toISOString().slice(0, 10);
        XLSX.writeFile(wb, `comedor_${fecha}.xlsx`);

        Swal.fire({ icon: 'success', title: 'Excel generado', text: `Se exportaron ${datos.length} registros`, timer: 2000, showConfirmButton: false });

    } catch (error) {
        console.error('Error:', error);
        Swal.fire({ icon: 'error', title: 'Error', text: 'No se pudo generar el Excel' });
    }
};

/**
 * Exportar comedor a PDF
 */
window.exportarComedorPDF = async function () {
    const datos = await obtenerTodosLosDatosComedor();
    if (!datos || datos.length === 0) {
        Swal.fire({ icon: 'warning', title: 'Sin datos', text: 'No hay datos para exportar' });
        return;
    }

    Swal.fire({ title: 'Generando PDF...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });

    try {
        const pdfMake = window.pdfMake;
        const fechaActual = new Date().toLocaleDateString('es-MX');

        const tableBody = [
            [{ text: 'USUARIO', style: 'tableHeader' }, { text: 'NOMBRE', style: 'tableHeader' }, { text: 'AGRUPACIÓN', style: 'tableHeader' }, { text: 'FECHA', style: 'tableHeader' }, { text: 'ENTRADA', style: 'tableHeader' }, { text: 'SALIDA', style: 'tableHeader' }, { text: 'TIEMPO', style: 'tableHeader' }, { text: 'ESTATUS', style: 'tableHeader' }]
        ];

        datos.forEach(item => {
            tableBody.push([
                item.usuario || 'Sin usuario',
                item.nombre || 'Sin nombre',
                item.agrupaciones?.map(a => a.nombre).join(', ') || 'Sin agrupación',
                formatearFecha(item.fecha),
                item.entrada || '--:--:--',
                item.salida || '--:--:--',
                item.tiempoComida || '00:00:00',
                item.estatus ? 'ACTIVO' : 'INACTIVO'
            ]);
        });

        const docDefinition = {
            pageOrientation: 'landscape',
            pageMargins: [40, 60, 40, 40],
            header: {
                text: 'REGISTRO DE COMEDOR',
                style: 'header',
                alignment: 'center',
                margin: [0, 20, 0, 0]
            },
            footer: (cp, pc) => ({
                columns: [
                    { text: 'TeemRH - Sistema de Gestión', alignment: 'left', fontSize: 8, color: '#666' },
                    { text: `Página ${cp} de ${pc} | ${fechaActual}`, alignment: 'right', fontSize: 8, color: '#666' }
                ],
                margin: [40, 0, 40, 10]
            }),
            content: [
                { text: `Total de registros: ${datos.length}`, style: 'subheader', alignment: 'right', margin: [0, 0, 0, 15] },
                {
                    table: {
                        headerRows: 1,
                        widths: ['auto', 'auto', 'auto', 'auto', 'auto', 'auto', 'auto', 'auto'],
                        body: tableBody
                    },
                    layout: {
                        fillColor: (row) => row === 0 ? '#ff613c' : (row % 2 === 0 ? '#f9f9f9' : null),
                        hLineWidth: (i, node) => (i === 0 || i === node.table.body.length) ? 1 : 0.5,
                        vLineWidth: () => 0.5,
                        hLineColor: () => '#ccc',
                        vLineColor: () => '#ccc',
                        paddingLeft: () => 5,
                        paddingRight: () => 5,
                        paddingTop: () => 3,
                        paddingBottom: () => 3
                    }
                }
            ],
            styles: {
                header: { fontSize: 18, bold: true, color: '#3832ec' },
                subheader: { fontSize: 10, color: '#666' },
                tableHeader: { fontSize: 10, bold: true, color: 'white', alignment: 'center' }
            },
            defaultStyle: { fontSize: 9 }
        };

        pdfMake.createPdf(docDefinition).download(`comedor_${new Date().toISOString().slice(0, 10)}.pdf`);
        Swal.close();

    } catch (error) {
        console.error('Error:', error);
        Swal.fire({ icon: 'error', title: 'Error', text: 'No se pudo generar el PDF' });
    }
};

function limpiarVariablesAgrupaciones() {
    // Limpiar selecciones
    if (typeof agrupacionesSeleccionadasGlobalSolicitudes !== 'undefined') {
        agrupacionesSeleccionadasGlobalSolicitudes = [];
    }
    if (typeof agrupacionesSeleccionadasGlobalRetardos !== 'undefined') {
        agrupacionesSeleccionadasGlobalRetardos = [];
    }

    // Limpiar cache
    if (typeof agrupacionesModalCache !== 'undefined') {
        agrupacionesModalCache = [];
    }

    // Limpiar checkboxes del modal si existe
    const checkboxes = document.querySelectorAll('#modalAgrupacionesList input.modal-agrupaciones-checkbox');
    checkboxes.forEach(cb => cb.checked = false);

    // Limpiar mensaje de filtro
    const strDiv = document.getElementById('str');
    if (strDiv) {
        strDiv.style.display = 'none';
        strDiv.innerHTML = '';
    }
}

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

function mostrarLoadingComedor(mostrar) {
    const loading = document.getElementById('comedorLoading');
    if (loading) loading.style.display = mostrar ? 'flex' : 'none';
}

function mostrarErrorComedor(titulo, mensaje) {
    Swal.fire({ icon: 'error', title: titulo, text: mensaje });
}

function escapeHtmlStringComedor(str) {
    if (!str) return '';
    return String(str).replace(/[&<>]/g, m => m === '&' ? '&amp;' : (m === '<' ? '&lt;' : '&gt;'));
}

window.convertirFechaParaInput = convertirFechaParaInput;
window.convertirFechaParaMostrar = convertirFechaParaMostrar;