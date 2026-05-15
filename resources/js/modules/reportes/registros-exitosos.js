// modules/reportes/registros-exitosos.js

(function () {
    'use strict';

    let dataTable = null;
    let currentFilters = {
        inicio: '',
        fin: '',
        idsAgrupaciones: []
    };

    // ========== VARIABLES PARA AGRUPACIONES ==========
    let agrupacionesSeleccionadasExitosos = [];
    let agrupacionesDisponibles = [];
    let agrupacionesModalCache = [];

    // ==================== INICIALIZACIÓN ====================
    async function init() {
        console.log('🔄 Inicializando registros exitosos');

        // Configurar fechas por defecto (últimos 7 días)
        const hoy = new Date();
        const hace7Dias = new Date();
        hace7Dias.setDate(hoy.getDate() - 7);

        const hoyStr = formatearFechaInput(hoy);
        const hace7DiasStr = formatearFechaInput(hace7Dias);

        const date1 = document.getElementById('date1Exitosos');
        const date2 = document.getElementById('date2Exitosos');

        if (date1 && !date1.value) date1.value = hace7DiasStr;
        if (date2 && !date2.value) date2.value = hoyStr;

        currentFilters.inicio = date1?.value || hace7DiasStr;
        currentFilters.fin = date2?.value || hoyStr;

        // Cargar agrupaciones disponibles
        await cargarAgrupaciones();

        // Inicializar DataTable
        inicializarDataTable();

        limpiarFiltroAgrupaciones();

        // Configurar eventos
        configurarEventos();

        // Actualizar display de agrupaciones y mensaje de filtro
        actualizarDisplayAgrupaciones();
    }

    // ==================== CARGAR AGRUPACIONES ====================
    async function cargarAgrupaciones() {
        try {
            console.log('🔄 Cargando catálogo de agrupaciones...');

            const response = await fetch('/api/agrupaciones/para_filtros', {
                headers: {
                    'Accept': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content
                }
            });

            const result = await response.json();
            console.log('📦 Respuesta agrupaciones:', result);

            // Procesar la respuesta
            let agrupacionesArray = [];

            if (Array.isArray(result)) {
                agrupacionesArray = result;
            } else if (result.success && Array.isArray(result.data)) {
                agrupacionesArray = result.data;
            } else if (Array.isArray(result.data)) {
                agrupacionesArray = result.data;
            }

            // Transformar a lista plana de agrupaciones
            agrupacionesDisponibles = [];

            agrupacionesArray.forEach(catalogo => {
                if (catalogo.lista && Array.isArray(catalogo.lista)) {
                    catalogo.lista.forEach(item => {
                        agrupacionesDisponibles.push({
                            id: item.idAgrup,
                            clave: item.clave || '',
                            nombre: item.nombre || '',
                            catalogoNombre: catalogo.nombre || ''
                        });
                    });
                }
            });

            console.log('✅ Agrupaciones disponibles:', agrupacionesDisponibles.length);

            // Renderizar agrupaciones en el modal si ya está abierto
            const modal = document.getElementById('registrosExitosos-modalAgrupaciones');
            if (modal && modal.style.display === 'flex') {
                renderizarListaAgrupacionesModal(agrupacionesDisponibles);
            }

        } catch (error) {
            console.error('❌ Error cargando agrupaciones:', error);
            agrupacionesDisponibles = [];
        }
    }

    // ==================== MODAL DE AGRUPACIONES ====================
    function abrirModalAgrupaciones() {
        const modal = document.getElementById('registrosExitosos-modalAgrupaciones');
        if (!modal) {
            console.error('Modal no encontrado');
            return;
        }

        // Mostrar modal
        modal.style.display = 'flex';

        // Guardar caché de agrupaciones
        agrupacionesModalCache = [...agrupacionesDisponibles];

        // Renderizar lista (ya sea con datos o loading)
        if (agrupacionesDisponibles.length === 0) {
            const tbody = document.getElementById('registrosExitosos-listaAgrupaciones');
            if (tbody) {
                tbody.innerHTML = `
                    <tr>
                        <td colspan="3" class="text-center py-4">
                            <div class="spinner-custom"></div>
                            <p>Cargando agrupaciones...</p>
                        </td>
                    </tr>
                `;
            }
            // Si no hay datos, intentar cargarlos nuevamente
            if (agrupacionesDisponibles.length === 0) {
                cargarAgrupaciones().then(() => {
                    renderizarListaAgrupacionesModal(agrupacionesDisponibles);
                });
            }
        } else {
            renderizarListaAgrupacionesModal(agrupacionesDisponibles);
        }
    }

    function renderizarListaAgrupacionesModal(agrupaciones) {
        const tbody = document.getElementById('registrosExitosos-listaAgrupaciones');
        if (!tbody) return;

        if (!agrupaciones || agrupaciones.length === 0) {
            tbody.innerHTML = '<tr><td colspan="3" class="text-center py-4 text-muted">No hay agrupaciones disponibles</td></tr>';
            return;
        }

        let html = '';
        agrupaciones.forEach(agrup => {
            const id = agrup.id;
            const nombre = agrup.nombre || 'Sin nombre';
            const clave = agrup.clave || '';
            const catalogoNombre = agrup.catalogoNombre || '';

            const seleccionada = agrupacionesSeleccionadasExitosos.some(a => a.id === id);

            html += `
                <tr class="agrupacion-fila" data-id="${id}">
                    <td class="text-center">
                        <input type="checkbox" 
                               class="agrupacion-checkbox-exitosos" 
                               value="${id}"
                               data-nombre="${escapeHtml(nombre)}"
                               data-clave="${escapeHtml(clave)}"
                               data-catalogo="${escapeHtml(catalogoNombre)}"
                               ${seleccionada ? 'checked' : ''}>
                    </td>
                    <td>
                        <strong>${escapeHtml(clave)}</strong>
                        ${catalogoNombre && catalogoNombre !== 'null' ?
                    `<small class="text-muted d-block">${escapeHtml(catalogoNombre)}</small>` : ''}
                    </td>
                    <td>${escapeHtml(nombre)}</td>
                </tr>
            `;
        });

        tbody.innerHTML = html;

        // Configurar eventos de checkboxes
        document.querySelectorAll('.agrupacion-checkbox-exitosos').forEach(cb => {
            cb.addEventListener('change', (e) => {
                e.stopPropagation();
                actualizarSeleccionAgrupacion(e.target);
                actualizarSelectAllCheckbox();
            });
        });

        // Configurar evento de clic en la fila
        document.querySelectorAll('.agrupacion-fila').forEach(fila => {
            fila.addEventListener('click', (e) => {
                if (e.target.type !== 'checkbox') {
                    const checkbox = fila.querySelector('.agrupacion-checkbox-exitosos');
                    if (checkbox) {
                        checkbox.checked = !checkbox.checked;
                        const changeEvent = new Event('change', { bubbles: true });
                        checkbox.dispatchEvent(changeEvent);
                    }
                }
            });
        });

        actualizarSelectAllCheckbox();
    }

    function filtrarAgrupacionesModal() {
        const searchInput = document.getElementById('registrosExitosos-buscadorAgrupaciones');
        if (!searchInput || !agrupacionesModalCache) return;

        const filtro = searchInput.value.toLowerCase().trim();

        if (!filtro) {
            renderizarListaAgrupacionesModal(agrupacionesModalCache);
            return;
        }

        const filtradas = agrupacionesModalCache.filter(a =>
            a.nombre?.toLowerCase().includes(filtro) ||
            a.clave?.toLowerCase().includes(filtro) ||
            a.catalogoNombre?.toLowerCase().includes(filtro)
        );
        renderizarListaAgrupacionesModal(filtradas);
    }

    function seleccionarTodasAgrupacionesModal(seleccionar) {
        const checkboxes = document.querySelectorAll('.agrupacion-checkbox-exitosos');
        checkboxes.forEach(cb => {
            cb.checked = seleccionar;
            const id = parseInt(cb.value);
            const nombre = cb.getAttribute('data-nombre');
            const clave = cb.getAttribute('data-clave');
            const catalogo = cb.getAttribute('data-catalogo');

            if (seleccionar) {
                if (!agrupacionesSeleccionadasExitosos.some(a => a.id === id)) {
                    agrupacionesSeleccionadasExitosos.push({
                        id: id,
                        nombre: nombre,
                        clave: clave,
                        catalogoNombre: catalogo
                    });
                }
            } else {
                agrupacionesSeleccionadasExitosos = agrupacionesSeleccionadasExitosos.filter(a => a.id !== id);
            }
        });
        actualizarSelectAllCheckbox();
    }

    function actualizarSelectAllCheckbox() {
        const selectAllCheckbox = document.getElementById('registrosExitosos-selectAllAgrupaciones');
        if (!selectAllCheckbox) return;

        const checkboxes = document.querySelectorAll('.agrupacion-checkbox-exitosos');
        if (checkboxes.length === 0) {
            selectAllCheckbox.checked = false;
            selectAllCheckbox.disabled = true;
            return;
        }

        selectAllCheckbox.disabled = false;
        const todosCheckeados = Array.from(checkboxes).every(cb => cb.checked);
        selectAllCheckbox.checked = todosCheckeados;
    }

    function actualizarSeleccionAgrupacion(checkbox) {
        const id = parseInt(checkbox.value);
        const nombre = checkbox.getAttribute('data-nombre');
        const clave = checkbox.getAttribute('data-clave');
        const catalogo = checkbox.getAttribute('data-catalogo');

        if (checkbox.checked) {
            if (!agrupacionesSeleccionadasExitosos.some(a => a.id === id)) {
                agrupacionesSeleccionadasExitosos.push({
                    id: id,
                    nombre: nombre,
                    clave: clave,
                    catalogoNombre: catalogo
                });
            }
        } else {
            agrupacionesSeleccionadasExitosos = agrupacionesSeleccionadasExitosos.filter(a => a.id !== id);
        }

        console.log('📌 Agrupaciones seleccionadas:', agrupacionesSeleccionadasExitosos);
    }

    function aceptarSeleccionAgrupaciones() {
        console.log('✅ Aceptando agrupaciones:', agrupacionesSeleccionadasExitosos);

        currentFilters.idsAgrupaciones = agrupacionesSeleccionadasExitosos.map(a => a.id);

        actualizarDisplayAgrupaciones();

        console.log('🔍 Filtros actualizados (idsAgrupaciones):', currentFilters.idsAgrupaciones);

        // Cerrar modal
        const modal = document.getElementById('registrosExitosos-modalAgrupaciones');
        if (modal) modal.style.display = 'none';

        if (dataTable) {
            dataTable.ajax.reload();
        }
    }

    function limpiarFiltroAgrupaciones() {
        agrupacionesSeleccionadasExitosos = [];
        currentFilters.idsAgrupaciones = [];

        // Limpiar checkboxes
        const checkboxes = document.querySelectorAll('.agrupacion-checkbox-exitosos');
        checkboxes.forEach(cb => cb.checked = false);

        const selectAllCheckbox = document.getElementById('registrosExitosos-selectAllAgrupaciones');
        if (selectAllCheckbox) selectAllCheckbox.checked = false;

        const searchInput = document.getElementById('registrosExitosos-buscadorAgrupaciones');
        if (searchInput) searchInput.value = '';

        actualizarDisplayAgrupaciones();

        console.log('🧹 Filtro de agrupaciones limpiado');

        if (dataTable) {
            dataTable.ajax.reload();
        }
    }

    function actualizarDisplayAgrupaciones() {
        const displayDiv = document.getElementById('agrupacionesSeleccionadasExitososDisplay');
        if (!displayDiv) {
            console.error('No se encontró el elemento agrupacionesSeleccionadasExitososDisplay');
            return;
        }

        console.log('Actualizando display con:', agrupacionesSeleccionadasExitosos);

        if (agrupacionesSeleccionadasExitosos.length === 0) {
            displayDiv.innerHTML = '<span class="placeholder-text"><i class="fas fa-info-circle"></i> Ninguna agrupación seleccionada</span>';
            return;
        }

        let html = '<div class="selected-items-list">';
        agrupacionesSeleccionadasExitosos.forEach(agrup => {
            const displayNombre = agrup.catalogoNombre ?
                `${agrup.catalogoNombre} - ${agrup.clave} - ${agrup.nombre}` :
                `${agrup.clave} - ${agrup.nombre}`;

            // ✅ AGREGAR BOTÓN DE ELIMINAR
            html += `
            <span class="selected-item">
                ${escapeHtml(displayNombre)}
                <button type="button" 
                        class="btn-remove-agrupacion" 
                        data-id="${agrup.id}"
                        title="Eliminar agrupación"
                        onclick="window.eliminarAgrupacionSeleccionadaExitosos(${agrup.id})">
                    <i class="fas fa-times"></i>
                </button>
            </span>
        `;
        });
        html += '</div>';

        displayDiv.innerHTML = html;
    }

    function eliminarAgrupacionSeleccionada(idAgrupacion) {
        console.log('🗑️ Eliminando agrupación:', idAgrupacion);

        // Eliminar de la lista de seleccionadas
        agrupacionesSeleccionadasExitosos = agrupacionesSeleccionadasExitosos.filter(
            agrup => agrup.id !== idAgrupacion
        );

        // Actualizar los filtros
        currentFilters.idsAgrupaciones = agrupacionesSeleccionadasExitosos.map(a => a.id);

        // Actualizar el display visual
        actualizarDisplayAgrupaciones();

        // Si el modal está abierto, actualizar el checkbox correspondiente
        const modal = document.getElementById('registrosExitosos-modalAgrupaciones');
        if (modal && modal.style.display === 'flex') {
            const checkbox = document.querySelector(`.agrupacion-checkbox-exitosos[value="${idAgrupacion}"]`);
            if (checkbox) {
                checkbox.checked = false;
            }
            actualizarSelectAllCheckbox();
        }

        // Recargar la tabla con los nuevos filtros
        if (dataTable) {
            dataTable.ajax.reload();
        }

        console.log('✅ Agrupación eliminada. Restantes:', agrupacionesSeleccionadasExitosos);
    }

    // ==================== DATATABLE ====================
    function inicializarDataTable() {
        const tabla = document.getElementById('tabla');

        if (!tabla || typeof $ === 'undefined' || !$.fn.DataTable) {
            setTimeout(() => inicializarDataTable(), 100);
            return;
        }

        if (dataTable) {
            dataTable.destroy();
        }

        dataTable = $(tabla).DataTable({
            language: {
                url: '/js/datatables/es-ES.json',
                emptyTable: "No hay registros disponibles",
                zeroRecords: "No se encontraron registros",
                info: "Mostrando _START_ a _END_ de _TOTAL_ registros",
                infoEmpty: "Mostrando 0 a 0 de 0 registros",
                infoFiltered: "(filtrado de _MAX_ registros totales)",
                search: "Buscar:",
                lengthMenu: "Mostrar _MENU_ registros",
                paginate: {
                    first: "Primero",
                    last: "Último",
                    next: "Siguiente",
                    previous: "Anterior"
                }
            },
            ordering: false,
            searching: false,
            serverSide: true,
            processing: true,
            ajax: async function (dataDraw, callback, settings) {
                try {
                    const page = Math.floor(dataDraw.start / dataDraw.length);
                    const size = dataDraw.length;

                    // 🔥 CORREGIDO - Usar los IDs correctos de los inputs
                    const date1 = document.getElementById('date1Exitosos')?.value;
                    const date2 = document.getElementById('date2Exitosos')?.value;

                    if (!date1) {
                        callback({ data: [] });
                        return;
                    }

                    let url = '';
                    const tieneAgrupaciones = agrupacionesSeleccionadasExitosos && agrupacionesSeleccionadasExitosos.length > 0;

                    const params = new URLSearchParams();
                    params.append('page', page);
                    params.append('size', size);
                    params.append('inicio', date1);

                    if (date2) {
                        params.append('fin', date2);
                    }

                    if (tieneAgrupaciones) {
                        const idsAgrupaciones = agrupacionesSeleccionadasExitosos.map(agrup => agrup.id);
                        params.append('idsAgrupaciones', idsAgrupaciones.join(','));
                    }

                    const endpoint = tieneAgrupaciones ?
                        '/reporteria/registroempleado/registrosexitsos/agrupaciones' :
                        '/reporteria/registroempleado/registrosexitsos/usuario';

                    url = `${endpoint}?${params.toString()}`;

                    console.log('📡 URL:', url);

                    const response = await fetch(url, {
                        headers: {
                            'Accept': 'application/json',
                            'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content
                        }
                    });

                    const result = await response.json();
                    console.log('📦 Respuesta:', result);

                    if (result.success) {
                        callback({
                            draw: dataDraw.draw,
                            recordsTotal: result.pagination?.totalRegistros || 0,
                            recordsFiltered: result.pagination?.totalRegistros || 0,
                            data: result.data || []
                        });

                    } else {
                        console.error('Error:', result.message);
                        callback({ data: [] });
                    }
                } catch (error) {
                    console.error('Error en DataTable:', error);
                    callback({ data: [] });
                }
            },
            columns: [
                { data: 'usuario', title: 'USUARIO', defaultContent: '--' },
                { data: 'nombre', title: 'NOMBRE', defaultContent: '--' },
                { data: 'turno', title: 'TURNO', defaultContent: '--' },
                { data: 'agrupacion', title: 'AGRUPACIÓN', defaultContent: '--' },
                { data: 'fecha', title: 'FECHA', defaultContent: '--' },
                { data: 'entrada', title: 'ENTRADA', defaultContent: '--:--' },
                { data: 'salida', title: 'SALIDA', defaultContent: '--:--' }
            ],
            pageLength: 10,
            lengthMenu: [[5, 10, 25, 50, 100], [5, 10, 25, 50, 100]],
            responsive: true,
            autoWidth: false,
            order: [[4, 'desc']],
            searching: true,
            dom: '<"d-flex justify-content-between align-items-center mb-3"<"table-controls-left"l><"table-controls-right"f>>rt<"d-flex justify-content-between align-items-center mt-3"<"table-info"i><"table-pagination"p>>'
        });
    }

    // ==================== EVENTOS ====================
    function configurarEventos() {
        // Botón buscar - CORREGIDO
        const btnSearch = document.getElementById('btn_searchExitosos');
        if (btnSearch) {
            const newBtn = btnSearch.cloneNode(true);
            btnSearch.parentNode.replaceChild(newBtn, btnSearch);
            newBtn.addEventListener('click', () => {
                const date1 = document.getElementById('date1Exitosos');
                const date2 = document.getElementById('date2Exitosos');

                if (date1) currentFilters.inicio = date1.value;
                if (date2) currentFilters.fin = date2.value;

                console.log('🔍 Buscando con filtros:', currentFilters);

                if (dataTable) {
                    dataTable.ajax.reload();
                }
            });
        }

        // Botón limpiar solo agrupaciones
        const btnLimpiarAgrupaciones = document.getElementById('btnLimpiarAgrupaciones');
        if (btnLimpiarAgrupaciones) {
            btnLimpiarAgrupaciones.addEventListener('click', () => limpiarFiltroAgrupaciones());
        }

        // Botón abrir modal de agrupaciones
        const btnAbrirModal = document.getElementById('btnAgrupacionExitosos');
        if (btnAbrirModal) {
            btnAbrirModal.addEventListener('click', () => abrirModalAgrupaciones());
        }

        // Eventos del modal
        const modal = document.getElementById('registrosExitosos-modalAgrupaciones');
        if (modal) {
            // Botón cerrar (X)
            const closeBtn = document.getElementById('registrosExitosos-closeAgrupacionesModal');
            if (closeBtn) {
                closeBtn.addEventListener('click', () => {
                    modal.style.display = 'none';
                });
            }

            // Botón cancelar
            const cancelBtn = document.getElementById('registrosExitosos-cancelarAgrupaciones');
            if (cancelBtn) {
                cancelBtn.addEventListener('click', () => {
                    modal.style.display = 'none';
                });
            }

            // Botón aceptar
            const acceptBtn = document.getElementById('registrosExitosos-aceptarAgrupaciones');
            if (acceptBtn) {
                acceptBtn.addEventListener('click', () => {
                    aceptarSeleccionAgrupaciones();
                });
            }

            // Checkbox seleccionar todos
            const selectAllCheckbox = document.getElementById('registrosExitosos-selectAllAgrupaciones');
            if (selectAllCheckbox) {
                selectAllCheckbox.addEventListener('change', (e) => {
                    seleccionarTodasAgrupacionesModal(e.target.checked);
                });
            }

            // Búsqueda en tiempo real
            const buscador = document.getElementById('registrosExitosos-buscadorAgrupaciones');
            if (buscador) {
                let timeout;
                buscador.addEventListener('input', () => {
                    clearTimeout(timeout);
                    timeout = setTimeout(() => {
                        filtrarAgrupacionesModal();
                    }, 300);
                });
            }

            // Cerrar modal al hacer clic fuera
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    modal.style.display = 'none';
                }
            });
        }
    }

    // ==================== UTILERÍAS ====================
    function escapeHtml(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    function formatearFechaInput(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }

    function volver() {
        if (dataTable) {
            dataTable.destroy();
            dataTable = null;
        }

        const template = document.getElementById('reportesTemplate');
        const detailContent = document.getElementById('reportDetailContent');
        const cards = document.getElementById('reportsCards');
        const content = document.getElementById('reportContent');

        if (template && detailContent) {
            detailContent.innerHTML = template.innerHTML;
            if (cards) cards.style.display = 'grid';
            if (content) content.style.display = 'none';
        }
    }

    // Exportar funciones globales
    window.initRegistrosExitosos = init;
    window.volverRegistrosExitosos = volver;
    window.limpiarFiltroAgrupacionesExitosos = limpiarFiltroAgrupaciones;
    window.eliminarAgrupacionSeleccionadaExitosos = eliminarAgrupacionSeleccionada;

})();