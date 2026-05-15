// retardos.js - Módulo de Retardos con paginación server-side

// =============================================
// VARIABLES GLOBALES
// =============================================
let agrupacionesSeleccionadasGlobalRetardos = [];
let agrupacionesModalCache = [];
let tablaRetardos = null;

// =============================================
// INICIALIZACIÓN
// =============================================
window.initRetardos = function () {
    configurarEventosRetardos();
    inicializarDataTableRetardos();
    setFechasDefault();
    limpiarFiltroAgrupacionesRetardos();
};

function inicializarDataTableRetardos() {
    const tabla = document.getElementById('tablaRetardos');

    if (typeof $ !== 'undefined' && $.fn.DataTable && tabla) {
        // Limpiar completamente la tabla antes de destruir
        if (tablaRetardos) {
            try {
                // Destruir completamente la tabla
                tablaRetardos.destroy(true);
                tablaRetardos = null;

                // Limpiar el HTML de la tabla
                $(tabla).empty();

                // Recrear la estructura básica de la tabla
                $(tabla).html(`
                    <thead>
                        <tr>
                            <th>USUARIO</th>
                            <th>NOMBRE</th>
                            <th>AGRUPACIÓN</th>
                            <th>FECHA</th>
                            <th>ENTRADA</th>
                            <th>TIEMPO RETARDO</th>
                            <th>JUSTIFICACIÓN</th>
                            <th>ACCIONES</th>
                        </tr>
                    </thead>
                    <tbody></tbody>
                `);
            } catch (e) {
                console.warn('Error destruyendo DataTable de retardos:', e);
                tablaRetardos = null;
            }
        }

        // Pequeño delay para asegurar que el DOM se actualizó
        setTimeout(() => {
            try {
                tablaRetardos = $(tabla).DataTable({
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
                    ajax: (dataDraw, callback) => {
                        const date1 = document.getElementById('date1')?.value;
                        const date2 = document.getElementById('date2')?.value;
                        const estatusABuscar = document.getElementById('estatusABuscar')?.value || 'TODOS';

                        if (!date1) {
                            callback({ data: [] });
                            return;
                        }

                        mostrarLoadingRetardos(true);

                        const params = new URLSearchParams();
                        params.append('page', Math.floor(dataDraw.start / dataDraw.length));
                        params.append('size', dataDraw.length);
                        params.append('inicio', date1);
                        params.append('estatusABuscar', estatusABuscar);

                        if (date2) params.append('fin', date2);

                        const tieneAgrupaciones = agrupacionesSeleccionadasGlobalRetardos?.length > 0;

                        if (tieneAgrupaciones) {
                            agrupacionesSeleccionadasGlobalRetardos.forEach(a => {
                                params.append('idsAgrupaciones[]', a.idAgrupNombre);
                            });
                        }

                        const endpoint = tieneAgrupaciones ? '/agrupaciones' : '/usuario';
                        const url = `/api/prenomina/retardos${endpoint}?${params.toString()}`;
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
                                            return (
                                                (item.usuario?.toLowerCase().includes(searchTerm)) ||
                                                (item.nombre?.toLowerCase().includes(searchTerm)) ||
                                                (item.numeroEmpleado?.toLowerCase().includes(searchTerm)) ||
                                                (item.agrupaciones?.some(a => a.nombre?.toLowerCase().includes(searchTerm))) ||
                                                (item.fecha?.includes(searchTerm))
                                            );
                                        });
                                    }

                                    callback({
                                        draw: dataDraw.draw,
                                        recordsTotal: totalOriginal,
                                        recordsFiltered: searchTerm ? datos.length : totalOriginal,
                                        data: datos.map(item => {
                                            const justificado = !!item.justificacion;

                                            let justificacionHtml = '';
                                            if (justificado) {
                                                const justificacionCompleta = escapeHtmlStringRetardos(item.justificacion);
                                                const justificadoPor = escapeHtmlStringRetardos(item.justificadoPor || 'N/A');
                                                const fechaJustificacion = item.fechaJustificacion || 'N/A';
                                                const nombreEmpleado = escapeHtmlStringRetardos(item.nombre);
                                                const fechaFalta = item.fecha;

                                                justificacionHtml = `
                                                    <div class="justificacion-info">
                                                        <button class="btn-ver-justificacion" 
                                                                onclick='verJustificacionCompletaRetardo(${JSON.stringify({
                                                    justificacion: justificacionCompleta,
                                                    justificadoPor: justificadoPor,
                                                    fechaJustificacion: fechaJustificacion,
                                                    nombre: nombreEmpleado,
                                                    fechaFalta: fechaFalta
                                                })})'>
                                                            <i class="fas fa-eye"></i> Ver detalles
                                                        </button>
                                                    </div>
                                                `;
                                            } else {
                                                justificacionHtml = `<span class="no-justificacion"><i class="fas fa-clock"></i> Sin justificar</span>`;
                                            }

                                            const accionesHtml = !justificado ? `
                                                <button class="btn-justificar-table" onclick="justificarRetardoIncidencias(${item.idRetardo}, '${escapeHtmlStringRetardos(item.nombre)}', '${item.fecha}')">
                                                    <i class="fas fa-check-circle"></i> Justificar
                                                </button>
                                            ` : `<span class="ya-justificado"><i class="fas fa-check-double"></i> Justificado</span>`;

                                            return {
                                                idRetardo: item.idRetardo,
                                                usuario: item.usuario || 'Sin usuario',
                                                nombre: item.nombre || 'Sin nombre',
                                                agrupacion: item.agrupaciones?.map(a => a.nombre).join(', ') || 'Sin agrupación',
                                                fecha: convertirFechaParaMostrar(item.fecha),
                                                entrada: item.entrada || '--:--:--',
                                                tiempoRetardo: item.tiempoRetardo || '00:00:00',
                                                justificacion: justificacionHtml,
                                                acciones: accionesHtml
                                            };
                                        })
                                    });

                                    const strDiv = document.getElementById('str');
                                    if (strDiv) {
                                        if (tieneAgrupaciones) {
                                            const nombres = agrupacionesSeleccionadasGlobalRetardos.map(a => a.nombre).join(', ');
                                            strDiv.style.display = 'block';
                                            strDiv.className = 'alert alert-info mt-3';
                                            strDiv.innerHTML = `
                                                <i class="fas fa-filter"></i>
                                                <strong>Filtrando por agrupaciones:</strong> ${escapeHtmlStringRetardos(nombres)}
                                                <button type="button" class="close" onclick="limpiarFiltroAgrupacionesRetardos()" style="float: right; background: none; border: none; font-size: 1.25rem; cursor: pointer;">
                                                    <i class="fas fa-times"></i>
                                                </button>
                                            `;
                                        } else {
                                            strDiv.style.display = 'none';
                                            strDiv.innerHTML = '';
                                        }
                                    }
                                } else {
                                    callback({ data: [] });
                                }
                            })
                            .catch(error => {
                                console.error('Error en retardos:', error);
                                callback({ data: [] });
                                mostrarErrorRetardos('Error de conexión', 'No se pudieron cargar los retardos');
                            })
                            .finally(() => mostrarLoadingRetardos(false));
                    },
                    columns: [
                        { data: 'usuario', title: 'USUARIO' },
                        { data: 'nombre', title: 'NOMBRE' },
                        { data: 'agrupacion', title: 'AGRUPACIÓN' },
                        { data: 'fecha', title: 'FECHA' },
                        { data: 'entrada', title: 'ENTRADA' },
                        { data: 'tiempoRetardo', title: 'TIEMPO RETARDO' },
                        { data: 'justificacion', title: 'JUSTIFICACIÓN', orderable: false },
                        { data: 'acciones', title: 'ACCIONES', orderable: false, searchable: false, className: 'text-center' }
                    ],
                    columnDefs: [
                        { targets: 0, className: 'text-left' },
                        { targets: 1, className: 'text-left' },
                        { targets: 2, className: 'text-left' },
                        { targets: 3, className: 'text-center' },
                        { targets: 4, className: 'text-center' },
                        { targets: 5, className: 'text-center' },
                        { targets: 6, className: 'text-left' },
                        { targets: 7, className: 'text-center' }
                    ],
                    pageLength: 10,
                    lengthMenu: [[5, 10, 25, 50, 100], [5, 10, 25, 50, 100]],
                    order: [[3, 'desc']],
                    responsive: false, // Desactivar responsive temporalmente
                    scrollX: true,
                    autoWidth: false, // Evitar cálculos automáticos de ancho
                    bAutoWidth: false,
                    dom: '<"d-flex justify-content-between align-items-center mb-3"<"table-controls-left"l><"table-controls-right"f>>rt<"d-flex justify-content-between align-items-center mt-3"<"table-info"i><"table-pagination"p>>'
                });
                console.log('DataTable de retardos inicializada correctamente');
            } catch (error) {
                console.error('Error inicializando DataTable de retardos:', error);
            }
        }, 50);
    }
}

// =============================================
// MODAL PARA VER JUSTIFICACIÓN COMPLETA - RETARDOS
// =============================================
window.verJustificacionCompletaRetardo = function (datos) {
    console.log(datos.fechaFalta)

    Swal.fire({
        title: '<i class="fas fa-file-alt"></i> Detalles de Justificación',
        html: `
            <div class="justificacion-modal">
                <div class="info-usuario">
                    <div class="info-row">
                        <div class="info-label">
                            <i class="fas fa-user"></i> Usuario:
                        </div>
                        <div class="info-value">
                            <strong>${datos.nombre}</strong>
                        </div>
                    </div>
                    <div class="info-row">
                        <div class="info-label">
                            <i class="fas fa-calendar-alt"></i> Fecha del retardo:
                        </div>
                        <div class="info-value">
                             <i class="fas fa-calendar-check"></i> ${datos.fechaFalta}
                        </div>
                    </div>
                    <div class="info-row">
                        <div class="info-label">
                            <i class="fas fa-user-check"></i> Justificado por:
                        </div>
                        <div class="info-value">
                            <i class="fas fa-user-tie"></i> ${datos.justificadoPor}
                        </div>
                    </div>
                    <div class="info-row">
                        <div class="info-label">
                            <i class="fas fa-clock"></i> Fecha de justificación:
                        </div>
                        <div class="info-value">
                            <i class="fas fa-calendar-check"></i> ${datos.fechaJustificacion}
                        </div>
                    </div>
                </div>
                <div class="form-group-justificacion">
                    <label for="justificacion-text"><i class="fas fa-comment-dots"></i> Motivo de justificación:</label>
                    <textarea id="justificacion-text" class="justificacion-textarea" rows="5" readonly>${datos.justificacion ? datos.justificacion : ''}</textarea>
                </div>
            </div>
        `,
        showCancelButton: false,
        confirmButtonText: '<i class="fas fa-check"></i> Cerrar',
        confirmButtonColor: '#6c757d',
        backdrop: true,
        allowOutsideClick: true,
        allowEscapeKey: true,
        width: '600px',
        customClass: {
            popup: 'swal-justificacion-popup',
            confirmButton: 'btn-justificar-cancel'
        }
    });
};

// =============================================
// CONFIGURACIÓN DE EVENTOS
// =============================================
function configurarEventosRetardos() {
    const btnSearch = document.getElementById('btn_search');
    if (btnSearch) btnSearch.onclick = (e) => { e.preventDefault(); recargarTablaRetardos(); };

    const btnAgrupacion = document.getElementById('btnAgrupacion');
    if (btnAgrupacion) btnAgrupacion.onclick = (e) => { e.preventDefault(); abrirModalSeleccionAgrupacionesRetardos(); };

    const estatusFilter = document.getElementById('estatusABuscar');
    if (estatusFilter) estatusFilter.onchange = () => recargarTablaRetardos();
}

function recargarTablaRetardos() {
    const date1 = document.getElementById('date1')?.value;

    if (!date1) {
        Swal.fire({
            icon: 'warning',
            title: 'Fecha requerida',
            text: 'Seleccione una fecha de inicio',
            confirmButtonColor: '#3085d6'
        });
        return;
    }

    if (tablaRetardos) {
        try {
            tablaRetardos.ajax.reload(null, false);
        } catch (e) {
            console.warn('Error recargando tabla de retardos, reinicializando...', e);
            inicializarDataTableRetardos();
        }
    } else {
        inicializarDataTableRetardos();
    }
}

// =============================================
// MODAL DE AGRUPACIONES
// =============================================
async function abrirModalSeleccionAgrupacionesRetardos() {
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
        container.innerHTML = '<tr><td colspan="2" class="text-center py-4">Cargando...</td></tr>';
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
                        agrupacionesSimples.push({
                            idAgrupNombre: agrup.idAgrup,
                            nombre: agrup.nombre,
                            catalogoNombre: catalogo.nombre
                        });
                    });
                }
            });
            agrupacionesModalCache = agrupacionesSimples;
            renderizarListaAgrupacionesModal(agrupacionesSimples);
        } catch (error) {
            container.innerHTML = '<tr><td colspan="2" class="text-center py-4">Error de conexión</td></tr>';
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

function convertirFechaParaMostrarRetardos(fecha) {
    if (!fecha || fecha === 'N/A') return '';

    // Tomar solo la parte de la fecha (antes del espacio)
    const soloFecha = fecha.split(' ')[0];

    // Separar año, mes, día
    const partes = soloFecha.split('-');

    if (partes.length === 3) {
        // Devolver día/mes/año con barras
        return `${partes[2]}/${partes[1]}/${partes[0]}`;
    }

    return fecha;
}

function renderizarListaAgrupacionesModal(agrupaciones) {
    const container = document.getElementById('modalAgrupacionesList');
    if (!container) return;
    if (!agrupaciones?.length) { container.innerHTML = '<tr><td colspan="2" class="text-center py-4">No hay agrupaciones disponibles</td></tr>'; return; }

    let html = '';
    agrupaciones.forEach(agrup => {
        const seleccionada = agrupacionesSeleccionadasGlobalRetardos.some(a => a.idAgrupNombre === agrup.idAgrupNombre);
        const displayNombre = agrup.catalogoNombre ? `${agrup.catalogoNombre} - ${agrup.nombre}` : agrup.nombre;
        html += `<tr><td style="text-align:center"><input type="checkbox" value="${agrup.idAgrupNombre}" data-nombre="${escapeHtmlStringRetardos(agrup.nombre)}" ${seleccionada ? 'checked' : ''} class="modal-agrupaciones-checkbox" onchange="actualizarSeleccionAgrupacionRetardos(this)"></td><td>${escapeHtmlStringRetardos(displayNombre)}</td></tr>`;
    });
    container.innerHTML = html;
    actualizarSelectAllCheckbox();
}

window.actualizarSeleccionAgrupacionRetardos = function (checkbox) {
    const id = parseInt(checkbox.value);
    const nombre = checkbox.getAttribute('data-nombre');
    if (checkbox.checked) {
        if (!agrupacionesSeleccionadasGlobalRetardos.some(a => a.idAgrupNombre === id)) {
            agrupacionesSeleccionadasGlobalRetardos.push({ idAgrupNombre: id, nombre });
        }
    } else {
        agrupacionesSeleccionadasGlobalRetardos = agrupacionesSeleccionadasGlobalRetardos.filter(a => a.idAgrupNombre !== id);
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
    if (strDiv && agrupacionesSeleccionadasGlobalRetardos.length) {
        const nombres = agrupacionesSeleccionadasGlobalRetardos.map(a => a.nombre).join(', ');
        strDiv.style.display = 'block';
        strDiv.className = 'alert alert-info mt-3';
        strDiv.innerHTML = `<i class="fas fa-filter"></i><strong>Filtrando por agrupaciones:</strong> ${escapeHtmlStringRetardos(nombres)}<button type="button" class="close" onclick="limpiarFiltroAgrupacionesRetardos()" style="float:right; background:none; border:none; font-size:1.25rem; cursor:pointer; color:#0c5460;"><i class="fas fa-times"></i></button>`;
    } else if (strDiv) {
        strDiv.style.display = 'none';
        strDiv.innerHTML = '';
    }
    if (tablaRetardos) tablaRetardos.ajax.reload();
}

window.limpiarFiltroAgrupacionesRetardos = function () {
    agrupacionesSeleccionadasGlobalRetardos = [];
    document.querySelectorAll('#modalAgrupacionesList input.modal-agrupaciones-checkbox').forEach(cb => cb.checked = false);
    const selectAll = document.getElementById('modalAgrupacionesSelectAllCheckbox');
    if (selectAll) selectAll.checked = false;
    const strDiv = document.getElementById('str');
    if (strDiv) { strDiv.style.display = 'none'; strDiv.innerHTML = ''; }
    if (tablaRetardos) tablaRetardos.ajax.reload();
};

// =============================================
// JUSTIFICAR RETARDO
// =============================================
// retardos.js - Versión que SIEMPRE recarga la página
window.justificarRetardoIncidencias = async function (idRetardo, nombre, fecha) {
    const result = await Swal.fire({
        title: '<i class="fas fa-file-signature"></i> Justificar Retardo',
        html: `
            <div class="justificacion-modal">
                <div class="info-usuario">
                    <div class="info-row">
                        <div class="info-label">
                            <i class="fas fa-user"></i> Usuario:
                        </div>
                        <div class="info-value">
                            <strong>${escapeHtmlStringRetardos(nombre)}</strong>
                        </div>
                    </div>
                    <div class="info-row">
                        <div class="info-label">
                            <i class="fas fa-calendar-alt"></i> Fecha:
                        </div>
                        <div class="info-value">
                            <span class="fecha-badge">${convertirFechaParaMostrar(fecha)}</span>
                        </div>
                    </div>
                </div>
                <div class="form-group-justificacion">
                    <label for="justificacion-text">
                        <i class="fas fa-comment-dots"></i> Motivo de justificación:
                    </label>
                    <textarea id="justificacion-text" class="justificacion-textarea" rows="5" 
                              placeholder="Describa detalladamente el motivo de la justificación..."></textarea>
                </div>
            </div>
        `,
        showCancelButton: true,
        confirmButtonText: '<i class="fas fa-check-circle"></i> Justificar Retardo',
        cancelButtonText: '<i class="fas fa-times"></i> Cancelar',
        confirmButtonColor: '#28a745',
        preConfirm: () => {
            const justificacion = document.getElementById('justificacion-text')?.value.trim();
            if (!justificacion) {
                Swal.showValidationMessage('La justificación es requerida');
                return false;
            }
            return justificacion;
        }
    });

    if (result.isConfirmed && result.value) {
        mostrarLoadingRetardos(true);
        try {
            const response = await fetch('/api/prenomina/retardos/justificacion', {
                method: 'POST',
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content,
                    'Accept': 'application/json',
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    id_A_Justificar: idRetardo,
                    justificacion: result.value
                })
            });

            const data = await response.json();

            if (data.success) {
                await Swal.fire({
                    icon: 'success',
                    title: '¡Justificado!',
                    text: 'El retardo ha sido justificado correctamente',
                    timer: 1500,
                    showConfirmButton: false
                });
                recargarTablaRetardos();

            } else {
                throw new Error(data.message || 'Error al justificar');
            }
        } catch (error) {
            console.error('Error:', error);
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: error.message || 'No se pudo justificar el retardo'
            });
            mostrarLoadingRetardos(false);
        }
    }
};
// =============================================
// EXPORTACIONES
// =============================================
async function obtenerTodosLosDatosRetardos() {
    const date1 = document.getElementById('date1')?.value;
    const date2 = document.getElementById('date2')?.value;
    const estatusABuscar = document.getElementById('estatusABuscar')?.value || 'TODOS';
    if (!date1) { Swal.fire({ icon: 'warning', title: 'Fecha requerida', text: 'Seleccione una fecha de inicio' }); return null; }
    mostrarLoadingRetardos(true);
    try {
        const tieneAgrupaciones = agrupacionesSeleccionadasGlobalRetardos?.length > 0;
        const params = new URLSearchParams();
        params.append('inicio', date1);
        params.append('page', 0);
        params.append('size', 100000);
        params.append('estatusABuscar', estatusABuscar);
        if (date2) params.append('fin', date2);
        if (tieneAgrupaciones) agrupacionesSeleccionadasGlobalRetardos.forEach(a => params.append('idsAgrupaciones[]', a.idAgrupNombre));
        const endpoint = tieneAgrupaciones ? '/agrupaciones' : '/usuario';
        const response = await fetch(`/api/prenomina/retardos${endpoint}?${params.toString()}`, {
            headers: { 'Accept': 'application/json', 'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content }
        });
        const result = await response.json();
        return result.data || [];
    } catch (error) {
        Swal.fire({ icon: 'error', title: 'Error', text: 'No se pudieron obtener los datos' });
        return null;
    } finally {
        mostrarLoadingRetardos(false);
    }
}

window.exportarRetardosExcel = async function () {
    const datos = await obtenerTodosLosDatosRetardos();
    if (!datos?.length) { Swal.fire({ icon: 'warning', title: 'Sin datos', text: 'No hay datos para exportar' }); return; }
    Swal.fire({ title: 'Generando Excel...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });
    try {
        const excelData = [['USUARIO', 'NOMBRE', 'AGRUPACIÓN', 'FECHA', 'ENTRADA', 'TIEMPO RETARDO', 'JUSTIFICACIÓN', 'ESTATUS']];
        datos.forEach(item => {
            excelData.push([
                item.usuario || 'Sin usuario', item.nombre || 'Sin nombre',
                item.agrupaciones?.map(a => a.nombre).join(', ') || 'Sin agrupación',
                item.fecha, item.entrada || '--:--:--', item.tiempoRetardo || '00:00:00',
                item.justificacion || 'Sin justificar', item.justificacion ? 'JUSTIFICADO' : 'PENDIENTE'
            ]);
        });
        const ws = XLSX.utils.aoa_to_sheet(excelData);
        ws['!cols'] = [{ wch: 15 }, { wch: 30 }, { wch: 35 }, { wch: 12 }, { wch: 12 }, { wch: 12 }, { wch: 50 }, { wch: 15 }];
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Retardos');
        XLSX.writeFile(wb, `retardos_${new Date().toISOString().slice(0, 10)}.xlsx`);
        Swal.fire({ icon: 'success', title: 'Excel generado', text: `Se exportaron ${datos.length} registros`, timer: 2000, showConfirmButton: false });
    } catch (error) {
        Swal.fire({ icon: 'error', title: 'Error', text: 'No se pudo generar el Excel' });
    }
};

window.exportarRetardosPDF = async function () {
    const datos = await obtenerTodosLosDatosRetardos();
    if (!datos?.length) { Swal.fire({ icon: 'warning', title: 'Sin datos', text: 'No hay datos para exportar' }); return; }
    Swal.fire({ title: 'Generando PDF...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });
    try {
        const pdfMake = window.pdfMake;
        const fechaActual = new Date().toLocaleDateString('es-MX');
        const tableBody = [[{ text: 'USUARIO', style: 'tableHeader' }, { text: 'NOMBRE', style: 'tableHeader' }, { text: 'AGRUPACIÓN', style: 'tableHeader' }, { text: 'FECHA', style: 'tableHeader' }, { text: 'ENTRADA', style: 'tableHeader' }, { text: 'TIEMPO', style: 'tableHeader' }, { text: 'JUSTIFICACIÓN', style: 'tableHeader' }, { text: 'ESTATUS', style: 'tableHeader' }]];
        datos.forEach(item => {
            tableBody.push([
                item.usuario || 'Sin usuario', item.nombre || 'Sin nombre',
                item.agrupaciones?.map(a => a.nombre).join(', ') || 'Sin agrupación',
                item.fecha, item.entrada || '--:--:--', item.tiempoRetardo || '00:00:00',
                (item.justificacion?.length > 80 ? item.justificacion.substring(0, 80) + '...' : item.justificacion) || 'Sin justificar',
                item.justificacion ? 'JUSTIFICADO' : 'PENDIENTE'
            ]);
        });
        pdfMake.createPdf({
            pageOrientation: 'landscape', pageMargins: [40, 60, 40, 40],
            header: { text: 'REGISTRO DE RETARDOS', style: 'header', alignment: 'center', margin: [0, 20, 0, 0] },
            footer: (cp, pc) => ({ columns: [{ text: 'TeemRH - Sistema de Gestión', alignment: 'left', fontSize: 8, color: '#666' }, { text: `Página ${cp} de ${pc} | ${fechaActual}`, alignment: 'right', fontSize: 8, color: '#666' }], margin: [40, 0, 40, 10] }),
            content: [{ text: `Total de registros: ${datos.length}`, style: 'subheader', alignment: 'right', margin: [0, 0, 0, 15] }, {
                table: { headerRows: 1, widths: ['auto', 'auto', 'auto', 'auto', 'auto', 'auto', 'auto', 'auto'], body: tableBody },
                layout: { fillColor: (row) => row === 0 ? '#ff613c' : (row % 2 === 0 ? '#f9f9f9' : null), hLineWidth: (i, node) => (i === 0 || i === node.table.body.length) ? 1 : 0.5, vLineWidth: () => 0.5, hLineColor: () => '#ccc', vLineColor: () => '#ccc', paddingLeft: () => 5, paddingRight: () => 5, paddingTop: () => 3, paddingBottom: () => 3 }
            }],
            styles: { header: { fontSize: 18, bold: true, color: '#3832ec' }, subheader: { fontSize: 10, color: '#666' }, tableHeader: { fontSize: 10, bold: true, color: 'white', alignment: 'center' } },
            defaultStyle: { fontSize: 9 }
        }).download(`retardos_${new Date().toISOString().slice(0, 10)}.pdf`);
        Swal.close();
    } catch (error) {
        Swal.fire({ icon: 'error', title: 'Error', text: 'No se pudo generar el PDF' });
    }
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

function mostrarLoadingRetardos(mostrar) {
    const loading = document.getElementById('retardosLoading');
    if (loading) loading.style.display = mostrar ? 'flex' : 'none';
}

function escapeHtmlStringRetardos(str) {
    if (!str) return '';
    return String(str).replace(/[&<>]/g, m => m === '&' ? '&amp;' : (m === '<' ? '&lt;' : '&gt;'));
}