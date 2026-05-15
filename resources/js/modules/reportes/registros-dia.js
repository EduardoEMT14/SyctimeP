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
    let agrupacionesSeleccionadasGlobal = [];
    let agrupacionesModalCache = [];
    let modoBusqueda = 'usuario';

    // ==================== INICIALIZACIÓN ====================
    function init() {
        console.log('Inicializando registros exitosos');

        // Configurar fechas por defecto
        const hoy = new Date().toISOString().split('T')[0];
        const hace7Dias = new Date();
        hace7Dias.setDate(hace7Dias.getDate() - 7);

        const date1 = document.getElementById('date1');
        const date2 = document.getElementById('date2');

        if (date1 && !date1.value) date1.value = hace7Dias.toISOString().split('T')[0];
        if (date2 && !date2.value) date2.value = hoy;

        currentFilters.inicio = date1?.value || hace7Dias.toISOString().split('T')[0];
        currentFilters.fin = date2?.value || hoy;

        // Inicializar DataTable
        inicializarDataTable();

        // Configurar eventos
        configurarEventos();

        // Limpiar filtro de agrupaciones al inicio
        limpiarFiltroAgrupaciones();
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
                    const searchValue = dataDraw.search?.value || '';

                    const date1 = document.getElementById('date1')?.value;
                    const date2 = document.getElementById('date2')?.value;

                    if (!date1) {
                        callback({ data: [] });
                        return;
                    }

                    let url = '';
                    const tieneAgrupaciones = agrupacionesSeleccionadasGlobal && agrupacionesSeleccionadasGlobal.length > 0;

                    const params = new URLSearchParams();
                    params.append('page', page);
                    params.append('size', size);
                    params.append('inicio', date1);

                    if (date2) {
                        params.append('fin', date2);
                    }

                    if (searchValue) {
                        params.append('buscar', searchValue);
                    }

                    if (tieneAgrupaciones) {
                        const idsAgrupaciones = agrupacionesSeleccionadasGlobal.map(agrup => agrup.idAgrupNombre);
                        params.append('agrupaciones', idsAgrupaciones.join(','));
                    }
                    
                    const endpoint = tieneAgrupaciones ?
                        '/reporteria/registroempleado/registrosexitsos/agrupaciones' :
                        '/reporteria/registroempleado/registrosexitsos/usuario';

                    url = `${endpoint}?${params.toString()}`;

                    console.log('URL:', url);
                    console.log('Agrupaciones:', agrupacionesSeleccionadasGlobal);

                    const response = await fetch(url, {
                        headers: {
                            'Accept': 'application/json',
                            'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content
                        }
                    });

                    const result = await response.json();

                    if (result.success) {
                        callback({
                            draw: dataDraw.draw,
                            recordsTotal: result.pagination?.totalRegistros || 0,
                            recordsFiltered: result.pagination?.totalRegistros || 0,
                            data: result.data || []
                        });

                        actualizarMensajeFiltro();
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
                { data: 'usuario', title: 'USUARIO' },
                { data: 'nombre', title: 'NOMBRE' },
                { data: 'turno', title: 'TURNO' },
                { data: 'agrupacion', title: 'AGRUPACIÓN' },
                { data: 'fecha', title: 'FECHA' },
                { data: 'entrada', title: 'ENTRADA' },
                { data: 'salida', title: 'SALIDA' }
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

    // ==================== MODAL DE AGRUPACIONES (usando tus IDs) ====================
    async function abrirModalSeleccionAgrupaciones() {
        const modal = document.getElementById('registrosDia-modalAgrupaciones');
        if (!modal) {
            console.error('Modal no encontrado');
            return;
        }

        // Mostrar modal
        modal.style.display = 'flex';

        // Mostrar loading en el tbody
        const tbody = document.getElementById('registrosDia-listaAgrupaciones');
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

        try {
            const response = await fetch('/api/agrupaciones/para_filtros', {
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content,
                    'Accept': 'application/json'
                }
            });
            const result = await response.json();

            console.log('Respuesta agrupaciones:', result);

            let agrupacionesSimples = [];

            // Procesar la respuesta
            if (Array.isArray(result)) {
                result.forEach(catalogo => {
                    if (catalogo.lista && Array.isArray(catalogo.lista)) {
                        catalogo.lista.forEach(agrup => {
                            agrupacionesSimples.push({
                                idAgrupNombre: agrup.idAgrup,
                                nombre: agrup.nombre,
                                clave: agrup.clave || '',
                                catalogoNombre: catalogo.nombre
                            });
                        });
                    }
                });
                agrupacionesModalCache = agrupacionesSimples;
                renderizarListaAgrupaciones(agrupacionesSimples);
            }
            else if (result.success && Array.isArray(result.data)) {
                result.data.forEach(catalogo => {
                    if (catalogo.lista && Array.isArray(catalogo.lista)) {
                        catalogo.lista.forEach(agrup => {
                            agrupacionesSimples.push({
                                idAgrupNombre: agrup.idAgrup,
                                nombre: agrup.nombre,
                                clave: agrup.clave || '',
                                catalogoNombre: catalogo.nombre
                            });
                        });
                    }
                });
                agrupacionesModalCache = agrupacionesSimples;
                renderizarListaAgrupaciones(agrupacionesSimples);
            }
            else {
                console.error('Estructura no reconocida:', result);
                if (tbody) {
                    tbody.innerHTML = '<tr><td colspan="3" class="text-center text-danger py-4">Error al cargar agrupaciones</td></tr>';
                }
            }
        } catch (error) {
            console.error('Error cargando agrupaciones:', error);
            if (tbody) {
                tbody.innerHTML = '<tr><td colspan="3" class="text-center text-danger py-4">Error de conexión</td></tr>';
            }
        }
    }

    function renderizarListaAgrupaciones(agrupaciones) {
        const tbody = document.getElementById('registrosDia-listaAgrupaciones');
        if (!tbody) return;

        if (!agrupaciones || agrupaciones.length === 0) {
            tbody.innerHTML = '<tr><td colspan="3" class="text-center py-4 text-muted">No hay agrupaciones disponibles</td></tr>';
            return;
        }

        let html = '';
        agrupaciones.forEach(agrup => {
            const seleccionada = agrupacionesSeleccionadasGlobal.some(a => a.idAgrupNombre === agrup.idAgrupNombre);
            html += `
                <tr class="agrupacion-fila" data-id="${agrup.idAgrupNombre}">
                    <td class="text-center">
                        <input type="checkbox" 
                               class="agrupacion-checkbox-registro-dia" 
                               value="${agrup.idAgrupNombre}"
                               data-nombre="${escapeHtml(agrup.nombre)}"
                               data-clave="${escapeHtml(agrup.clave)}"
                               data-catalogo="${escapeHtml(agrup.catalogoNombre || '')}"
                               ${seleccionada ? 'checked' : ''}>
                    </td>
                    <td>
                        <strong>${escapeHtml(agrup.clave)}</strong>
                        ${agrup.catalogoNombre && agrup.catalogoNombre !== 'null' ?
                    `<small class="text-muted d-block">${escapeHtml(agrup.catalogoNombre)}</small>` : ''}
                    </td>
                    <td>${escapeHtml(agrup.nombre)}</td>
                </tr>
            `;
        });

        tbody.innerHTML = html;

        // Configurar eventos de checkboxes
        document.querySelectorAll('.agrupacion-checkbox-registro-dia').forEach(cb => {
            cb.addEventListener('change', (e) => {
                e.stopPropagation();
                actualizarSeleccionAgrupacionDesdeCheckbox(e.target);
                actualizarContadorSeleccionadas();
            });
        });

        // Configurar evento de clic en la fila para seleccionar/deseleccionar
        document.querySelectorAll('.agrupacion-fila').forEach(fila => {
            fila.addEventListener('click', (e) => {
                // Evitar que el checkbox dispare dos veces
                if (e.target.type !== 'checkbox') {
                    const checkbox = fila.querySelector('.agrupacion-checkbox-registro-dia');
                    if (checkbox) {
                        checkbox.checked = !checkbox.checked;
                        // Disparar el evento change manualmente
                        const changeEvent = new Event('change', { bubbles: true });
                        checkbox.dispatchEvent(changeEvent);
                    }
                }
            });
        });

        actualizarContadorSeleccionadas();
    }

    function actualizarSeleccionAgrupacionDesdeCheckbox(checkbox) {
        const id = parseInt(checkbox.value);
        const nombre = checkbox.getAttribute('data-nombre');
        const clave = checkbox.getAttribute('data-clave');
        const catalogo = checkbox.getAttribute('data-catalogo');

        if (checkbox.checked) {
            if (!agrupacionesSeleccionadasGlobal.some(a => a.idAgrupNombre === id)) {
                agrupacionesSeleccionadasGlobal.push({
                    idAgrupNombre: id,
                    nombre: nombre,
                    clave: clave,
                    catalogoNombre: catalogo
                });
            }
        } else {
            agrupacionesSeleccionadasGlobal = agrupacionesSeleccionadasGlobal.filter(a => a.idAgrupNombre !== id);
        }

        console.log('Seleccionadas:', agrupacionesSeleccionadasGlobal);
    }

    function actualizarContadorSeleccionadas() {
        const selectAllCheckbox = document.getElementById('registrosDia-selectAllAgrupaciones');
        if (!selectAllCheckbox) return;

        const checkboxes = document.querySelectorAll('.agrupacion-checkbox-registro-dia');
        if (checkboxes.length === 0) {
            selectAllCheckbox.checked = false;
            selectAllCheckbox.disabled = true;
            return;
        }

        selectAllCheckbox.disabled = false;
        const todosCheckeados = Array.from(checkboxes).every(cb => cb.checked);
        selectAllCheckbox.checked = todosCheckeados;
    }

    function filtrarAgrupacionesModal() {
        const searchInput = document.getElementById('registrosDia-buscadorAgrupaciones');
        if (!searchInput || !agrupacionesModalCache) return;

        const filtro = searchInput.value.toLowerCase().trim();

        if (!filtro) {
            renderizarListaAgrupaciones(agrupacionesModalCache);
            return;
        }

        const filtradas = agrupacionesModalCache.filter(a =>
            a.nombre?.toLowerCase().includes(filtro) ||
            a.clave?.toLowerCase().includes(filtro) ||
            a.catalogoNombre?.toLowerCase().includes(filtro)
        );
        renderizarListaAgrupaciones(filtradas);
    }

    function seleccionarTodasAgrupaciones(seleccionar) {
        const checkboxes = document.querySelectorAll('.agrupacion-checkbox-registro-dia');
        checkboxes.forEach(cb => {
            cb.checked = seleccionar;
            const id = parseInt(cb.value);
            const nombre = cb.getAttribute('data-nombre');
            const clave = cb.getAttribute('data-clave');
            const catalogo = cb.getAttribute('data-catalogo');

            if (seleccionar) {
                if (!agrupacionesSeleccionadasGlobal.some(a => a.idAgrupNombre === id)) {
                    agrupacionesSeleccionadasGlobal.push({
                        idAgrupNombre: id,
                        nombre: nombre,
                        clave: clave,
                        catalogoNombre: catalogo
                    });
                }
            } else {
                agrupacionesSeleccionadasGlobal = agrupacionesSeleccionadasGlobal.filter(a => a.idAgrupNombre !== id);
            }
        });
    }

    function aceptarSeleccionAgrupaciones() {
        console.log('Agrupaciones seleccionadas:', agrupacionesSeleccionadasGlobal);

        modoBusqueda = agrupacionesSeleccionadasGlobal.length > 0 ? 'agrupacion' : 'usuario';
        currentFilters.idsAgrupaciones = agrupacionesSeleccionadasGlobal.map(a => a.idAgrupNombre);

        // Actualizar display de seleccionadas
        actualizarDisplayAgrupacionesSeleccionadas();
        actualizarMensajeFiltro();

        // Cerrar modal
        const modal = document.getElementById('registrosDia-modalAgrupaciones');
        if (modal) modal.style.display = 'none';

        // Recargar tabla
        if (dataTable) {
            dataTable.ajax.reload();
        }
    }

    function actualizarDisplayAgrupacionesSeleccionadas() {
        const displayDiv = document.getElementById('agrupacionesSeleccionadasDisplay');
        if (!displayDiv) return;

        if (agrupacionesSeleccionadasGlobal.length === 0) {
            displayDiv.innerHTML = '<span class="placeholder-text">Ninguna agrupación seleccionada</span>';
            return;
        }

        const nombres = agrupacionesSeleccionadasGlobal.map(a => {
            if (a.catalogoNombre && a.catalogoNombre !== 'null' && a.catalogoNombre !== 'OTROS') {
                return `${a.catalogoNombre} - ${a.clave} - ${a.nombre}`;
            }
            return `${a.clave} - ${a.nombre}`;
        });

        displayDiv.innerHTML = `
            <div class="selected-items-list">
                ${nombres.map(n => `<span class="selected-item">${escapeHtml(n)}</span>`).join('')}
            </div>
        `;
    }

    function actualizarMensajeFiltro() {
        const strDiv = document.getElementById('str');
        if (!strDiv) return;

        if (agrupacionesSeleccionadasGlobal.length > 0) {
            const nombres = agrupacionesSeleccionadasGlobal.map(a => {
                if (a.catalogoNombre && a.catalogoNombre !== 'null' && a.catalogoNombre !== 'OTROS') {
                    return `${a.catalogoNombre} - ${a.clave} - ${a.nombre}`;
                }
                return `${a.clave} - ${a.nombre}`;
            }).join(', ');

            strDiv.style.display = 'block';
            strDiv.className = 'alert alert-info mt-3';
            strDiv.innerHTML = `
                <i class="fas fa-filter"></i>
                <strong>Filtrando por agrupaciones:</strong> ${escapeHtml(nombres)}
                <button type="button" class="close" onclick="window.limpiarFiltroAgrupacionesRegistroDia()" style="float: right; background: none; border: none; font-size: 1.25rem; cursor: pointer;">
                    <i class="fas fa-times"></i>
                </button>
            `;
        } else {
            strDiv.style.display = 'none';
            strDiv.innerHTML = '';
        }
    }

    function limpiarFiltroAgrupaciones() {
        agrupacionesSeleccionadasGlobal = [];
        currentFilters.idsAgrupaciones = [];
        modoBusqueda = 'usuario';

        // Limpiar checkboxes del modal si existe
        const checkboxes = document.querySelectorAll('.agrupacion-checkbox-registro-dia');
        checkboxes.forEach(cb => {
            cb.checked = false;
        });

        const selectAllCheckbox = document.getElementById('registrosDia-selectAllAgrupaciones');
        if (selectAllCheckbox) {
            selectAllCheckbox.checked = false;
        }

        const searchInput = document.getElementById('registrosDia-buscadorAgrupaciones');
        if (searchInput) {
            searchInput.value = '';
        }

        // Actualizar displays
        actualizarDisplayAgrupacionesSeleccionadas();

        const strDiv = document.getElementById('str');
        if (strDiv) {
            strDiv.style.display = 'none';
            strDiv.innerHTML = '';
        }

        console.log('Filtro de agrupaciones limpiado');

        if (dataTable) {
            dataTable.ajax.reload();
        }
    }

    // ==================== EVENTOS ====================
    function configurarEventos() {
        // Botón buscar
        const btnSearch = document.getElementById('btn_search');
        if (btnSearch) {
            const newBtn = btnSearch.cloneNode(true);
            btnSearch.parentNode.replaceChild(newBtn, btnSearch);
            newBtn.addEventListener('click', () => {
                const date1 = document.getElementById('date1')?.value;
                const date2 = document.getElementById('date2')?.value;

                if (!date1) {
                    Swal.fire({
                        icon: 'warning',
                        title: 'Fecha requerida',
                        text: 'Seleccione una fecha de inicio',
                        confirmButtonColor: '#3085d6'
                    });
                    return;
                }

                currentFilters.inicio = date1;
                currentFilters.fin = date2 || '';

                if (dataTable) {
                    dataTable.ajax.reload();
                }
            });
        }

        // Botón para abrir modal de agrupaciones
        const btnAgrupacion = document.getElementById('btnAbrirModalAgrupaciones');
        if (btnAgrupacion) {
            const newBtn = btnAgrupacion.cloneNode(true);
            btnAgrupacion.parentNode.replaceChild(newBtn, btnAgrupacion);
            newBtn.addEventListener('click', (e) => {
                e.preventDefault();
                abrirModalSeleccionAgrupaciones();
            });
        }

        // Botón de cerrar modal (X)
        const btnCerrar = document.getElementById('registrosDia-closeAgrupacionesModal');
        if (btnCerrar) {
            btnCerrar.addEventListener('click', () => {
                const modal = document.getElementById('registrosDia-modalAgrupaciones');
                if (modal) modal.style.display = 'none';
            });
        }

        // Botón de cancelar
        const btnCancelar = document.getElementById('registrosDia-cancelarAgrupaciones');
        if (btnCancelar) {
            btnCancelar.addEventListener('click', () => {
                const modal = document.getElementById('registrosDia-modalAgrupaciones');
                if (modal) modal.style.display = 'none';
            });
        }

        // Botón de aceptar
        const btnAceptar = document.getElementById('registrosDia-aceptarAgrupaciones');
        if (btnAceptar) {
            btnAceptar.addEventListener('click', () => {
                aceptarSeleccionAgrupaciones();
            });
        }

        // Checkbox de seleccionar todos
        const selectAllCheckbox = document.getElementById('registrosDia-selectAllAgrupaciones');
        if (selectAllCheckbox) {
            selectAllCheckbox.addEventListener('change', (e) => {
                seleccionarTodasAgrupaciones(e.target.checked);
                actualizarContadorSeleccionadas();
            });
        }

        // Búsqueda en tiempo real
        const buscador = document.getElementById('registrosDia-buscadorAgrupaciones');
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
        const modalOverlay = document.getElementById('registrosDia-modalAgrupaciones');
        if (modalOverlay) {
            modalOverlay.addEventListener('click', (e) => {
                if (e.target === modalOverlay) {
                    modalOverlay.style.display = 'none';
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

    // ==================== EXPORTAR FUNCIONES GLOBALES ====================
    window.initRegistrosDia = init;
    window.limpiarFiltroAgrupacionesRegistroDia = limpiarFiltroAgrupaciones;

})();