// =============================================
// VARIABLES GLOBALES
// =============================================
let agrupacionesSeleccionadasGlobalFaltas = [];
let agrupacionesModalCache = [];  //  Agrega esta l铆nea
let tablaFaltas = null;

// =============================================
// INICIALIZACIN
// =============================================
window.initFaltas = function () {
    console.log('Inicializando módulo de faltas...');
    configurarEventosFaltas();
    inicializarDataTableFaltas();
    setFechasDefault();
    limpiarFiltroAgrupacionesFaltas();
};

// =============================================
// INICIALIZAR DATATABLE CON SERVER-SIDE
// =============================================
function inicializarDataTableFaltas() {
    const tabla = document.getElementById('tablaFaltas');

    if (typeof $ !== 'undefined' && $.fn.DataTable && tabla) {
        // Limpiar completamente la tabla antes de destruir
        if (tablaFaltas) {
            try {
                // Remover eventos y limpiar
                tablaFaltas.destroy(true); // true remueve completamente
                tablaFaltas = null;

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
                            <th>JUSTIFICACIÓN</th>
                            <th>ACCIONES</th>
                        </tr>
                    </thead>
                    <tbody></tbody>
                `);
            } catch (e) {
                console.warn('Error destruyendo DataTable:', e);
                tablaFaltas = null;
            }
        }

        // Pequeño delay para asegurar que el DOM se actualizó
        setTimeout(() => {
            try {
                tablaFaltas = $(tabla).DataTable({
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
                    ajax: (dataDraw, callback, settings) => {
                        const date1 = document.getElementById('date1')?.value;
                        const date2 = document.getElementById('date2')?.value;
                        const estatusABuscar = document.getElementById('estatusABuscar')?.value || 'TODOS';

                        if (!date1) {
                            callback({ data: [] });
                            return;
                        }

                        mostrarLoadingFaltas(true);

                        const params = new URLSearchParams();
                        params.append('page', Math.floor(dataDraw.start / dataDraw.length));
                        params.append('size', dataDraw.length);
                        params.append('inicio', date1);
                        params.append('estatusABuscar', estatusABuscar);

                        if (date2) {
                            params.append('fin', date2);
                        }

                        const tieneAgrupaciones = agrupacionesSeleccionadasGlobalFaltas && agrupacionesSeleccionadasGlobalFaltas.length > 0;

                        if (tieneAgrupaciones) {
                            const idsAgrupaciones = agrupacionesSeleccionadasGlobalFaltas.map(a => a.idAgrupNombre);
                            idsAgrupaciones.forEach(id => {
                                params.append('idsAgrupaciones[]', id);
                            });
                        }

                        const endpoint = tieneAgrupaciones ? '/agrupaciones' : '/usuario';
                        const url = `/api/prenomina/faltas${endpoint}?${params.toString()}`;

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
                                                const justificacionCompleta = escapeHtmlStringFaltas(item.justificacion);
                                                const justificadoPor = escapeHtmlStringFaltas(item.justificadoPor || 'N/A');
                                                const fechaJustificacion = item.fechaJustificacion || 'N/A';
                                                const nombreEmpleado = escapeHtmlStringFaltas(item.nombre);
                                                const fechaFalta = item.fecha;

                                                justificacionHtml = `
                                                    <div class="justificacion-info">
                                                        <button class="btn-ver-justificacion" 
                                                                onclick='verJustificacionCompleta(${JSON.stringify({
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
                                                justificacionHtml = `
                                                    <span class="no-justificacion">
                                                        <i class="fas fa-clock"></i> Sin justificar
                                                    </span>
                                                `;
                                            }

                                            const accionesHtml = !justificado ? `
                                                <button class="btn-justificar-table" onclick="justificarFalta(${item.idFalta}, '${escapeHtmlStringFaltas(item.nombre)}', '${item.fecha}')">
                                                    <i class="fas fa-check-circle"></i> Justificar
                                                </button>
                                            ` : `
                                                <span class="ya-justificado">
                                                    <i class="fas fa-check-double"></i> Justificado
                                                </span>
                                            `;

                                            return {
                                                idFalta: item.idFalta,
                                                usuario: item.usuario || 'Sin usuario',
                                                nombre: item.nombre || 'Sin nombre',
                                                agrupacion: item.agrupaciones?.map(a => a.nombre).join(', ') || 'Sin agrupación',
                                                fecha: item.fecha,
                                                justificacion: justificacionHtml,
                                                acciones: accionesHtml
                                            };
                                        })
                                    });

                                    const strDiv = document.getElementById('str');
                                    if (strDiv) {
                                        if (tieneAgrupaciones) {
                                            const nombres = agrupacionesSeleccionadasGlobalFaltas.map(a => a.nombre).join(', ');
                                            strDiv.style.display = 'block';
                                            strDiv.className = 'alert alert-info mt-3';
                                            strDiv.innerHTML = `
                                                <i class="fas fa-filter"></i>
                                                <strong>Filtrando por agrupaciones:</strong> ${escapeHtmlStringFaltas(nombres)}
                                                <button type="button" class="close" onclick="limpiarFiltroAgrupacionesFaltas()" style="float: right; background: none; border: none; font-size: 1.25rem; cursor: pointer;">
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
                                console.error('Error fetching faltas:', error);
                                callback({ data: [] });
                                mostrarErrorFaltas('Error de conexión', 'No se pudieron cargar las faltas');
                            })
                            .finally(() => {
                                mostrarLoadingFaltas(false);
                            });
                    },
                    columns: [
                        { data: 'usuario', title: 'USUARIO' },
                        { data: 'nombre', title: 'NOMBRE' },
                        { data: 'agrupacion', title: 'AGRUPACIÓN' },
                        { data: 'fecha', title: 'FECHA' },
                        { data: 'justificacion', title: 'JUSTIFICACIÓN', orderable: false },
                        { data: 'acciones', title: 'ACCIONES', orderable: false, searchable: false, className: 'text-center' }
                    ],
                    columnDefs: [
                        { targets: 0, className: 'text-left' },
                        { targets: 1, className: 'text-left' },
                        { targets: 2, className: 'text-left' },
                        { targets: 3, className: 'text-center' },
                        { targets: 4, className: 'text-left' },
                        { targets: 5, className: 'text-center' }
                    ],
                    pageLength: 10,
                    lengthMenu: [[5, 10, 25, 50, 100], [5, 10, 25, 50, 100]],
                    order: [[3, 'desc']],
                    responsive: false, // Desactivar responsive temporalmente
                    scrollX: true,
                    dom: '<"d-flex justify-content-between align-items-center mb-3"<"table-controls-left"l><"table-controls-right"f>>rt<"d-flex justify-content-between align-items-center mt-3"<"table-info"i><"table-pagination"p>>',
                    // Configuración adicional para evitar errores de ResizeObserver
                    autoWidth: false,
                    bAutoWidth: false
                });
                console.log('DataTable de faltas inicializada correctamente');
            } catch (error) {
                console.error('Error inicializando DataTable:', error);
            }
        }, 50);
    }
}

// =============================================
// MODAL PARA VER JUSTIFICACIÓN COMPLETA

// =============================================
window.verJustificacionCompleta = function (datos) {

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
                            <i class="fas fa-calendar-alt"></i> Fecha de falta:
                        </div>
                        <div class="info-value">
                            <span class="fecha-badge">${datos.fechaFalta}</span>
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
// CONFIGURACIN DE EVENTOS
// =============================================
function configurarEventosFaltas() {
    const btnSearch = document.getElementById('btn_search');
    if (btnSearch) {
        btnSearch.onclick = function (e) {
            e.preventDefault();
            recargarTablaFaltas();
        };
    }

    const btnAgrupacion = document.getElementById('btnAgrupacion');
    if (btnAgrupacion) {
        btnAgrupacion.onclick = function (e) {
            e.preventDefault();
            abrirModalSeleccionAgrupacionesFaltas();
        };
    }

    // Filtro de estatus
    const estatusFilter = document.getElementById('estatusABuscar');
    if (estatusFilter) {
        estatusFilter.onchange = function () {
            recargarTablaFaltas();
        };
    }
}

function recargarTablaFaltas() {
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

    if (tablaFaltas) {
        try {
            tablaFaltas.ajax.reload(null, false);
        } catch (e) {
            console.warn('Error recargando tabla, reinicializando...', e);
            inicializarDataTableFaltas();
        }
    } else {
        inicializarDataTableFaltas();
    }
}

// =============================================
// MODAL DE AGRUPACIONES
// =============================================
async function abrirModalSeleccionAgrupacionesFaltas() {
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
                        <i class="fas fa-search modal-agrupaciones-search-icon"></i>
                        <input type="text" id="modalAgrupacionesSearchInput" class="modal-agrupaciones-search-input" placeholder="Buscar agrupación...">
                    </div>
                    <div class="modal-agrupaciones-select-all">
                        <input type="checkbox" id="modalAgrupacionesSelectAllCheckbox">
                        <span>Seleccionar todas las agrupaciones</span>
                    </div>
                    <div class="modal-agrupaciones-table-wrapper">
                        <table class="modal-agrupaciones-table">
                            <thead>
                                <tr>
                                    <th style="width:50px"></th>
                                    <th>AGRUPACIÓN</th>
                                </tr>
                            </thead>
                            <tbody id="modalAgrupacionesList"></tbody>
                        </table>
                    </div>
                </div>
                <div class="modal-agrupaciones-footer">
                    <button class="modal-agrupaciones-btn modal-agrupaciones-btn-secondary" id="modalAgrupacionesCancelBtn">Cancelar</button>
                    <button class="modal-agrupaciones-btn modal-agrupaciones-btn-primary" id="modalAgrupacionesAcceptBtn">Aceptar</button>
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
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content,
                    'Accept': 'application/json'
                }
            });
            const result = await response.json();

            console.log('Respuesta agrupaciones faltas:', result);

            let agrupacionesSimples = [];

            // 馃憞 CORREGIDO: Manejar la estructura correcta
            if (Array.isArray(result)) {
                // La API devuelve un array directamente
                result.forEach(catalogo => {
                    if (catalogo.lista && Array.isArray(catalogo.lista)) {
                        catalogo.lista.forEach(agrup => {
                            agrupacionesSimples.push({
                                idAgrupNombre: agrup.idAgrup,
                                nombre: agrup.nombre,
                                catalogoNombre: catalogo.nombre
                            });
                        });
                    }
                });
                window.agrupacionesModalCache = agrupacionesSimples;
                renderizarListaAgrupacionesModal(agrupacionesSimples);
            }
            else if (result.success && Array.isArray(result.data)) {
                // Si viene con {success, data}
                result.data.forEach(catalogo => {
                    if (catalogo.lista && Array.isArray(catalogo.lista)) {
                        catalogo.lista.forEach(agrup => {
                            agrupacionesSimples.push({
                                idAgrupNombre: agrup.idAgrup,
                                nombre: agrup.nombre,
                                catalogoNombre: catalogo.nombre
                            });
                        });
                    }
                });
                window.agrupacionesModalCache = agrupacionesSimples;
                renderizarListaAgrupacionesModal(agrupacionesSimples);
            }
            else {
                console.error('Estructura no reconocida:', result);
                container.innerHTML = '<tr><td colspan="2" class="text-center py-4">Error al cargar agrupaciones</td</tr>';
            }
        } catch (error) {
            console.error('Error cargando agrupaciones:', error);
            container.innerHTML = '<tr><td colspan="2" class="text-center py-4">Error de conexión</td</tr>';
        }
    }

    const closeBtn = modal.querySelector('.modal-agrupaciones-close');
    const cancelBtn = document.getElementById('modalAgrupacionesCancelBtn');
    const acceptBtn = document.getElementById('modalAgrupacionesAcceptBtn');
    const searchInput = document.getElementById('modalAgrupacionesSearchInput');
    const selectAllCheckbox = document.getElementById('modalAgrupacionesSelectAllCheckbox');

    const cerrarModal = () => {
        modal.style.display = 'none';
        if (searchInput) searchInput.value = '';
    };

    if (closeBtn) closeBtn.onclick = cerrarModal;
    if (cancelBtn) cancelBtn.onclick = cerrarModal;
    if (acceptBtn) acceptBtn.onclick = () => {
        aceptarSeleccionAgrupacionesModal();
        cerrarModal();
    };

    if (searchInput) {
        let timeout;
        searchInput.onkeyup = () => {
            clearTimeout(timeout);
            timeout = setTimeout(() => {
                filtrarAgrupacionesModal(searchInput.value);
            }, 300);
        };
    }

    if (selectAllCheckbox) {
        selectAllCheckbox.onchange = () => {
            seleccionarTodasAgrupacionesModal(selectAllCheckbox.checked);
        };
    }
}

function renderizarListaAgrupacionesModal(agrupaciones) {
    const container = document.getElementById('modalAgrupacionesList');
    if (!container) return;

    if (!agrupaciones || agrupaciones.length === 0) {
        container.innerHTML = '<tr><td colspan="2" class="text-center py-4">No hay agrupaciones disponibles</td</tr>';
        return;
    }

    let html = '';
    agrupaciones.forEach(agrup => {
        const id = agrup.idAgrupNombre;
        const nombre = agrup.nombre || 'Sin nombre';
        const seleccionada = agrupacionesSeleccionadasGlobalFaltas.some(a => a.idAgrupNombre === id);
        const displayNombre = agrup.catalogoNombre ? `${agrup.catalogoNombre} - ${nombre}` : nombre;

        html += `
            <tr>
                <td style="text-align:center">
                    <input type="checkbox" 
                           value="${id}" 
                           data-nombre="${escapeHtmlStringFaltas(nombre)}" 
                           ${seleccionada ? 'checked' : ''} 
                           class="modal-agrupaciones-checkbox"
                           onchange="actualizarSeleccionAgrupacionFaltas(this)">
                </td>
                <td>${escapeHtmlStringFaltas(displayNombre)}</td>
            </tr>
        `;
    });

    container.innerHTML = html;
    actualizarSelectAllCheckbox();
}

function filtrarAgrupacionesModal(filtro) {
    if (!window.agrupacionesModalCache) return;

    if (!filtro || filtro.trim() === '') {
        renderizarListaAgrupacionesModal(window.agrupacionesModalCache);
        return;
    }

    const filtradas = window.agrupacionesModalCache.filter(a =>
        a.nombre?.toLowerCase().includes(filtro.toLowerCase()) ||
        a.catalogoNombre?.toLowerCase().includes(filtro.toLowerCase())
    );
    renderizarListaAgrupacionesModal(filtradas);
}

function seleccionarTodasAgrupacionesModal(seleccionar) {
    const checkboxes = document.querySelectorAll('#modalAgrupacionesList input.modal-agrupaciones-checkbox');
    checkboxes.forEach(cb => {
        cb.checked = seleccionar;
    });
}

function actualizarSelectAllCheckbox() {
    const selectAllCheckbox = document.getElementById('modalAgrupacionesSelectAllCheckbox');
    if (!selectAllCheckbox) return;

    const checkboxes = document.querySelectorAll('#modalAgrupacionesList input.modal-agrupaciones-checkbox');
    if (checkboxes.length === 0) {
        selectAllCheckbox.checked = false;
        selectAllCheckbox.disabled = true;
        return;
    }

    selectAllCheckbox.disabled = false;
    const todosCheckeados = Array.from(checkboxes).every(cb => cb.checked);
    selectAllCheckbox.checked = todosCheckeados;
}

window.actualizarSeleccionAgrupacionFaltas = function (checkbox) {
    const id = parseInt(checkbox.value);
    const nombre = checkbox.getAttribute('data-nombre');

    if (checkbox.checked) {
        if (!agrupacionesSeleccionadasGlobalFaltas.some(a => a.idAgrupNombre === id)) {
            agrupacionesSeleccionadasGlobalFaltas.push({
                idAgrupNombre: id,
                nombre: nombre
            });
        }
    } else {
        agrupacionesSeleccionadasGlobalFaltas = agrupacionesSeleccionadasGlobalFaltas.filter(a => a.idAgrupNombre !== id);
    }
};

function aceptarSeleccionAgrupacionesModal() {
    console.log('Agrupaciones seleccionadas faltas:', agrupacionesSeleccionadasGlobalFaltas);

    const strDiv = document.getElementById('str');
    if (strDiv && agrupacionesSeleccionadasGlobalFaltas.length > 0) {
        const nombres = agrupacionesSeleccionadasGlobalFaltas.map(a => a.nombre).join(', ');
        strDiv.style.display = 'block';
        strDiv.className = 'alert alert-info mt-3';
        strDiv.innerHTML = `
            <i class="fas fa-filter" style="margin-right: 8px;"></i>
            <strong>Filtrando por agrupaciones:</strong> ${escapeHtmlStringFaltas(nombres)}
            <button type="button" class="close" onclick="limpiarFiltroAgrupacionesFaltas()" style="float: right; background: none; border: none; font-size: 1.25rem; cursor: pointer; color: #0c5460;">
                <i class="fas fa-times"></i>
            </button>
        `;
    } else if (strDiv) {
        strDiv.style.display = 'none';
        strDiv.innerHTML = '';
    }

    if (tablaFaltas) {
        tablaFaltas.ajax.reload();
    }
}

window.limpiarFiltroAgrupacionesFaltas = function () {
    agrupacionesSeleccionadasGlobalFaltas = [];

    const checkboxes = document.querySelectorAll('#modalAgrupacionesList input.modal-agrupaciones-checkbox');
    checkboxes.forEach(cb => {
        cb.checked = false;
    });

    const selectAllCheckbox = document.getElementById('modalAgrupacionesSelectAllCheckbox');
    if (selectAllCheckbox) {
        selectAllCheckbox.checked = false;
    }

    const searchInput = document.getElementById('modalAgrupacionesSearchInput');
    if (searchInput) {
        searchInput.value = '';
    }

    const strDiv = document.getElementById('str');
    if (strDiv) {
        strDiv.style.display = 'none';
        strDiv.innerHTML = '';
    }

    if (tablaFaltas) {
        tablaFaltas.ajax.reload();
    }
};

// =============================================
// EXPORTACIN PARA FALTAS (TODOS LOS DATOS)
// =============================================

/**
 * Obtiene todos los datos del servidor (sin paginacin)
 */
async function obtenerTodosLosDatosFaltas() {
    const date1 = document.getElementById('date1')?.value;
    const date2 = document.getElementById('date2')?.value;
    const estatusABuscar = document.getElementById('estatusABuscar')?.value || 'TODOS';

    if (!date1) {
        Swal.fire({ icon: 'warning', title: 'Fecha requerida', text: 'Seleccione una fecha de inicio' });
        return null;
    }

    mostrarLoadingFaltas(true);

    try {
        const tieneAgrupaciones = agrupacionesSeleccionadasGlobalFaltas && agrupacionesSeleccionadasGlobalFaltas.length > 0;

        const params = new URLSearchParams();
        params.append('inicio', date1);
        params.append('page', 0);
        params.append('size', 100000);
        params.append('estatusABuscar', estatusABuscar);

        if (date2) {
            params.append('fin', date2);
        }

        if (tieneAgrupaciones) {
            agrupacionesSeleccionadasGlobalFaltas.forEach(a => {
                params.append('idsAgrupaciones[]', a.idAgrupNombre);
            });
        }

        const endpoint = tieneAgrupaciones ? '/agrupaciones' : '/usuario';
        const url = `/api/prenomina/faltas${endpoint}?${params.toString()}`;

        const response = await fetch(url, {
            headers: {
                'Accept': 'application/json',
                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content
            }
        });

        const result = await response.json();
        const datos = result.data || [];

        console.log(`Exportación faltas: ${datos.length} registros`);
        return datos;

    } catch (error) {
        console.error('Error:', error);
        Swal.fire({ icon: 'error', title: 'Error', text: 'No se pudieron obtener los datos' });
        return null;
    } finally {
        mostrarLoadingFaltas(false);
    }
}

/**
 * Exportar faltas a Excel
 */
window.exportarFaltasExcel = async function () {
    const datos = await obtenerTodosLosDatosFaltas();
    if (!datos || datos.length === 0) {
        Swal.fire({ icon: 'warning', title: 'Sin datos', text: 'No hay datos para exportar' });
        return;
    }

    Swal.fire({ title: 'Generando Excel...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });

    try {
        const excelData = [['USUARIO', 'NOMBRE DEL EMPLEADO', 'AGRUPACIÓN', 'FECHA', 'JUSTIFICACIÓN']];

        datos.forEach(item => {
            const justificado = !!item.justificacion;
            const justificacionText = justificado ? item.justificacion : 'Sin justificar';

            excelData.push([
                item.usuario || 'Sin usuario',
                item.nombre || 'Sin nombre',
                item.agrupaciones?.map(a => a.nombre).join(', ') || 'Sin agrupación',
                item.fecha,
                justificacionText
            ]);
        });

        const ws = XLSX.utils.aoa_to_sheet(excelData);
        const wb = XLSX.utils.book_new();

        ws['!cols'] = [{ wch: 15 }, { wch: 35 }, { wch: 35 }, { wch: 12 }, { wch: 50 }, { wch: 15 }];

        XLSX.utils.book_append_sheet(wb, ws, 'Faltas');

        const fecha = new Date().toISOString().slice(0, 10);
        XLSX.writeFile(wb, `faltas_${fecha}.xlsx`);

        Swal.fire({ icon: 'success', title: 'Excel generado', text: `Se exportaron ${datos.length} registros`, timer: 2000, showConfirmButton: false });

    } catch (error) {
        console.error('Error:', error);
        Swal.fire({ icon: 'error', title: 'Error', text: 'No se pudo generar el Excel' });
    }
};

/**
 * Exportar faltas a PDF
 */
window.exportarFaltasPDF = async function () {
    const datos = await obtenerTodosLosDatosFaltas();
    if (!datos || datos.length === 0) {
        Swal.fire({ icon: 'warning', title: 'Sin datos', text: 'No hay datos para exportar' });
        return;
    }

    Swal.fire({ title: 'Generando PDF...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });

    try {
        const pdfMake = window.pdfMake;
        const fechaActual = new Date().toLocaleDateString('es-MX');

        const tableBody = [
            [{ text: 'USUARIO', style: 'tableHeader' }, { text: 'NOMBRE', style: 'tableHeader' }, { text: 'AGRUPACIN', style: 'tableHeader' }, { text: 'FECHA', style: 'tableHeader' }, { text: 'JUSTIFICACIN', style: 'tableHeader' }]
        ];

        datos.forEach(item => {
            const justificado = !!item.justificacion;
            const justificacionText = justificado ? (item.justificacion.length > 100 ? item.justificacion.substring(0, 100) + '...' : item.justificacion) : 'Sin justificar';

            tableBody.push([
                item.usuario || 'Sin usuario',
                item.nombre || 'Sin nombre',
                item.agrupaciones?.map(a => a.nombre).join(', ') || 'Sin agrupación',
                item.fecha,
                justificacionText
            ]);
        });

        const docDefinition = {
            pageOrientation: 'landscape',
            pageMargins: [40, 60, 40, 40],
            header: {
                text: 'REGISTRO DE FALTAS',
                style: 'header',
                alignment: 'center',
                margin: [0, 20, 0, 0]
            },
            footer: (cp, pc) => ({
                columns: [
                    { text: 'TeemRH - Sistema de Gestión', alignment: 'left', fontSize: 8, color: '#666' },
                    { text: `P谩gina ${cp} de ${pc} | ${fechaActual}`, alignment: 'right', fontSize: 8, color: '#666' }
                ],
                margin: [40, 0, 40, 10]
            }),
            content: [
                { text: `Total de registros: ${datos.length}`, style: 'subheader', alignment: 'right', margin: [0, 0, 0, 15] },
                {
                    table: {
                        headerRows: 1,
                        widths: ['auto', 'auto', 'auto', 'auto', 'auto', 'auto'],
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

        pdfMake.createPdf(docDefinition).download(`faltas_${new Date().toISOString().slice(0, 10)}.pdf`);
        Swal.close();

    } catch (error) {
        console.error('Error:', error);
        Swal.fire({ icon: 'error', title: 'Error', text: 'No se pudo generar el PDF' });
    }
};

// =============================================
// JUSTIFICAR FALTA
// =============================================
window.justificarFalta = async function (idFalta, nombre, fecha) {
    const result = await Swal.fire({
        title: '<i class="fas fa-file-signature"></i> Justificar Falta',
        html: `
            <div class="justificacion-modal">
                <div class="info-usuario">
                    <div class="info-row">
                        <div class="info-label">
                            <i class="fas fa-user"></i> Usuario:
                        </div>
                        <div class="info-value">
                            <strong>${escapeHtmlStringFaltas(nombre)}</strong>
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
                    <textarea id="justificacion-text" 
                              class="justificacion-textarea" 
                              rows="5" 
                              placeholder="Describa detalladamente el motivo de la justificación..."></textarea>
                </div>
            </div>
        `,
        showCancelButton: true,
        confirmButtonText: '<i class="fas fa-check-circle"></i> Justificar Falta',
        cancelButtonText: '<i class="fas fa-times"></i> Cancelar',
        confirmButtonColor: '#28a745',
        cancelButtonColor: '#6c757d',
        backdrop: true,
        allowOutsideClick: false,
        allowEscapeKey: true,
        width: '550px',
        customClass: {
            popup: 'swal-justificacion-popup',
            confirmButton: 'btn-justificar-confirm',
            cancelButton: 'btn-justificar-cancel'
        },
        preConfirm: () => {
            const justificacion = document.getElementById('justificacion-text').value.trim();

            if (!justificacion) {
                Swal.showValidationMessage(`
                    <i class="fas fa-exclamation-triangle"></i> 
                    La justificación es requerida
                `);
                return false;
            }

            return justificacion;
        }
    });

    if (result.isConfirmed && result.value) {
        mostrarLoadingFaltas(true);

        try {
            const response = await fetch('/api/prenomina/faltas/justificacion', {
                method: 'POST',
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content,
                    'Accept': 'application/json',
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    id_A_Justificar: idFalta,
                    justificacion: result.value
                })
            });

            const data = await response.json();

            if (data.success) {
                await Swal.fire({
                    icon: 'success',
                    title: '<i class="fas fa-check-circle"></i> ¡Justificada!',
                    html: `
                        <div class="success-message">
                            <p>La falta ha sido justificada correctamente</p>
                            <div class="success-details">
                                <small><i class="fas fa-user"></i> ${escapeHtmlStringFaltas(nombre)}</small>
                                <small><i class="fas fa-calendar"></i> ${fecha}</small>
                            </div>
                        </div>
                    `,
                    timer: 2000,
                    showConfirmButton: false,
                    customClass: {
                        popup: 'swal-success-popup'
                    }
                });
                recargarTablaFaltas();
            } else {
                throw new Error(data.message || 'Error al justificar');
            }
        } catch (error) {
            console.error('Error:', error);
            await Swal.fire({
                icon: 'error',
                title: '<i class="fas fa-exclamation-circle"></i> Error',
                html: `
                    <div class="error-message">
                        <p>${error.message || 'No se pudo justificar la falta'}</p>
                        <small>Intente nuevamente</small>
                    </div>
                `,
                confirmButtonText: 'Cerrar',
                confirmButtonColor: '#dc3545'
            });
        } finally {
            mostrarLoadingFaltas(false);
        }
    }
};

window.limpiarFiltroAgrupacionesFaltas = function () {
    agrupacionesSeleccionadasGlobalFaltas = [];

    const checkboxes = document.querySelectorAll('#modalAgrupacionesList input.modal-agrupaciones-checkbox');
    checkboxes.forEach(cb => {
        cb.checked = false;
    });

    const selectAllCheckbox = document.getElementById('modalAgrupacionesSelectAllCheckbox');
    if (selectAllCheckbox) {
        selectAllCheckbox.checked = false;
    }

    const strDiv = document.getElementById('str');
    if (strDiv) {
        strDiv.style.display = 'none';
        strDiv.innerHTML = '';
    }

    if (tablaFaltas) {
        tablaFaltas.ajax.reload();
    }
};

function setFechasDefault() {
    const hoy = new Date();
    const hace7Dias = new Date();
    hace7Dias.setDate(hoy.getDate() - 7);

    const date1 = document.getElementById('date1');
    const date2 = document.getElementById('date2');

    if (date1 && !date1.value) {
        date1.value = hace7Dias.toISOString().split('T')[0];
    }
    if (date2 && !date2.value) {
        date2.value = hoy.toISOString().split('T')[0];
    }
}

// =============================================
// UTILERAS
// =============================================
function mostrarLoadingFaltas(mostrar) {
    const loading = document.getElementById('faltasLoading');
    if (loading) loading.style.display = mostrar ? 'flex' : 'none';
}

function mostrarErrorFaltas(titulo, mensaje) {
    Swal.fire({
        icon: 'error',
        title: titulo,
        text: mensaje,
        confirmButtonColor: '#dc3545'
    });
}

function escapeHtmlStringFaltas(str) {
    if (!str) return '';
    return String(str).replace(/[&<>]/g, function (m) {
        if (m === '&') return '&amp;';
        if (m === '<') return '&lt;';
        if (m === '>') return '&gt;';
        return m;
    });
}