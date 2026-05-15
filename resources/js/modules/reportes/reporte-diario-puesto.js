// modules/reportes/reporte-diario-puesto.js

(function () {
    'use strict';

    let currentFilters = {
        inicio: '',
        fin: '',
        agrupaciones: []
    };
    let agrupacionesCache = [];
    let selectedAgrupaciones = [];

    // ==================== INICIALIZACIÓN ====================
    function init() {
        const hoy = new Date().toISOString().split('T')[0];
        const date1 = document.getElementById('reportePuestos-date1');
        const date2 = document.getElementById('reportePuestos-date2');

        if (date1 && !date1.value) date1.value = hoy;
        if (date2 && !date2.value) date2.value = hoy;

        currentFilters.inicio = date1?.value || hoy;
        currentFilters.fin = date2?.value || hoy;

        configurarEventos();
        cargarAgrupaciones();
    }

    // ==================== CARGAR AGRUPACIONES ====================
    async function cargarAgrupaciones() {
        try {
            const response = await fetch('/api/agrupaciones/para_filtros', {
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content
                }
            });
            const result = await response.json();

            let agrupaciones = [];
            if (result.success && Array.isArray(result.data)) {
                result.data.forEach(catalogo => {
                    if (catalogo.lista && Array.isArray(catalogo.lista)) {
                        catalogo.lista.forEach(agrup => {
                            agrupaciones.push({
                                id: agrup.idAgrup,
                                nombre: agrup.nombre,
                                catalogo: catalogo.nombre,
                                clave: agrup.clave || ''
                            });
                        });
                    }
                });
            }
            agrupacionesCache = agrupaciones;
            renderizarListaAgrupaciones(agrupaciones, currentFilters.agrupaciones);
        } catch (error) {
            console.error('Error cargando agrupaciones:', error);
        }
    }

    function renderizarListaAgrupaciones(agrupaciones, seleccionadas) {
        const tbody = document.getElementById('reportePuestos-listaAgrupaciones');
        if (!tbody) return;

        if (!agrupaciones.length) {
            tbody.innerHTML = '<tr><td colspan="3">No hay agrupaciones</td</tr>';
            return;
        }

        let html = '';
        agrupaciones.forEach(agrup => {
            const seleccionada = seleccionadas.some(s => s.id === agrup.id);
            html += `
                <tr>
                    <td style="text-align:center">
                        <input type="checkbox" value="${agrup.id}" data-nombre="${agrup.nombre}" data-catalogo="${agrup.catalogo}" data-clave="${agrup.clave}" ${seleccionada ? 'checked' : ''}>
                    </td>
                    <td>${agrup.clave}</td>
                    <td>${agrup.nombre}</td>
                </tr>
            `;
        });
        tbody.innerHTML = html;

        // Eventos a los checkboxes
        document.querySelectorAll('#reportePuestos-listaAgrupaciones input[type="checkbox"]').forEach(cb => {
            cb.addEventListener('change', function () {
                const id = parseInt(this.value);
                const nombre = this.dataset.nombre;
                const catalogo = this.dataset.catalogo;
                const clave = this.dataset.clave;

                if (this.checked) {
                    if (!selectedAgrupaciones.some(s => s.id === id)) {
                        selectedAgrupaciones.push({ id, nombre, catalogo, clave });
                    }
                } else {
                    selectedAgrupaciones = selectedAgrupaciones.filter(s => s.id !== id);
                }
            });
        });
    }

    function actualizarDisplayAgrupaciones() {
        const container = document.getElementById('reportePuestos-selectedTags');
        const placeholder = document.querySelector('#reportePuestos-agrupacionesSeleccionadoDisplay .placeholder-text');

        if (!container) return;

        if (!currentFilters.agrupaciones.length) {
            if (placeholder) placeholder.style.display = 'block';
            container.innerHTML = '';
        } else {
            if (placeholder) placeholder.style.display = 'none';

            let html = '';
            currentFilters.agrupaciones.forEach((agrup) => {
                const displayText = agrup.catalogo ? `${agrup.catalogo} - ${agrup.nombre}` : agrup.nombre;
                html += `
                <div class="tag-seleccionado">
                    <span>${escapeHtml(displayText)}</span>
                    <button class="btn-remover-agrupacion" data-id="${agrup.id}">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
            `;
            });
            container.innerHTML = html;

            document.querySelectorAll('#reportePuestos-selectedTags .btn-remover-agrupacion').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    const id = parseInt(btn.dataset.id);
                    eliminarAgrupacion(id);
                });
            });
        }
    }

    function eliminarAgrupacion(id) {
        currentFilters.agrupaciones = currentFilters.agrupaciones.filter(a => a.id !== id);
        selectedAgrupaciones = selectedAgrupaciones.filter(a => a.id !== id);
        actualizarDisplayAgrupaciones();
    }

    async function cargarReporte() {
        const inicio = currentFilters.inicio;
        const fin = currentFilters.fin;

        // Validar fechas
        if (!inicio || !fin) {
            Swal.fire({
                icon: 'warning',
                title: 'Fechas incompletas',
                text: 'Por favor seleccione una fecha de inicio y una fecha de fin',
                confirmButtonColor: '#3085d6'
            });
            return;
        }

        // Validar agrupaciones
        if (!currentFilters.agrupaciones.length) {
            Swal.fire({
                icon: 'warning',
                title: 'Sin agrupaciones',
                text: 'Por favor seleccione al menos una agrupación',
                confirmButtonColor: '#3085d6'
            });
            return;
        }

        // Si pasa validaciones, mostrar loader
        const loader = document.getElementById('reportePuestos-loader');
        if (loader) loader.style.display = 'flex';

        try {
            const idsAgrupaciones = currentFilters.agrupaciones.map(a => a.id).join(',');

            let pagina = 0;
            let esUltima = false;
            let todosLosPuestos = [];

            while (!esUltima) {
                const url = `/reporteria/registroempleado/diario/puesto?page=${pagina}&inicio=${inicio}&fin=${fin}&idAgrupaciones=${idsAgrupaciones}`;

                const response = await fetch(url, {
                    headers: {
                        'Accept': 'application/json',
                        'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content
                    }
                });

                const result = await response.json();
                const data = result.success ? result : result;

                if (data.fechas && data.fechas.length) {
                    todosLosPuestos.push(data);
                }

                esUltima = data.pagination?.esUltima || data.esUltima || false;
                pagina++;

                if (pagina > 500) break;
            }

            if (loader) loader.style.display = 'none';

            if (todosLosPuestos.length) {
                renderizarTabla(todosLosPuestos);
            } else {
                Swal.fire({
                    icon: 'info',
                    title: 'Sin datos',
                    text: 'No se encontraron puestos para el período seleccionado',
                    confirmButtonColor: '#3085d6'
                });
                // Limpiar tabla
                const thead = document.getElementById('reportePuestos-cabecera');
                const tbody = document.getElementById('reportePuestos-cuerpo');
                if (thead) thead.innerHTML = '';
                if (tbody) tbody.innerHTML = '';
            }

        } catch (error) {
            console.error(error);
            if (loader) loader.style.display = 'none';
            Swal.fire({
                icon: 'error',
                title: 'Error de conexión',
                text: 'No se pudieron cargar los datos. Intente de nuevo.',
                confirmButtonColor: '#3085d6'
            });
        }
    }

    function renderizarTabla(puestos) {
        const tbody = document.getElementById('reportePuestos-cuerpo');
        const thead = document.getElementById('reportePuestos-cabecera');
        if (!tbody) return;

        // Obtener todas las fechas y tipos únicos
        let todasFechas = new Set();
        let todosTipos = new Set();

        puestos.forEach(puesto => {
            (puesto.fechas || []).forEach(f => todasFechas.add(f));
            (puesto.tipos || []).forEach(t => todosTipos.add(t));
        });

        const fechas = Array.from(todasFechas).sort();
        const tipos = Array.from(todosTipos).sort();

        if (!fechas.length || !tipos.length) {
            tbody.innerHTML = '<tr><td colspan="10">Sin datos</td</tr>';
            thead.innerHTML = '';
            return;
        }

        // Cabecera
        let headerHtml = '<tr>';
        headerHtml += '<th>AGRUPACIÓN</th>';
        headerHtml += '<th>PUESTO</th>';
        headerHtml += '<th>TIPO</th>';
        fechas.forEach(f => {
            headerHtml += `<th>${f}</th>`;
        });
        headerHtml += '</tr>';
        thead.innerHTML = headerHtml;

        // Cuerpo
        let bodyHtml = '';

        puestos.forEach((puesto, idx) => {
            const datos = puesto.datos || {};
            const agrupacion = `${puesto.agrupacionNombre}`.trim();
            const nombrePuesto = `${puesto.nombre}`.trim();

            tipos.forEach((tipo, i) => {
                bodyHtml += '<tr>';

                if (i === 0) {
                    bodyHtml += `<td rowspan="${tipos.length}">${escapeHtml(agrupacion)}</td>`;
                    bodyHtml += `<td rowspan="${tipos.length}">${escapeHtml(nombrePuesto)}</td>`;
                }

                bodyHtml += `<td>${escapeHtml(tipo)}</td>`;

                fechas.forEach(fecha => {
                    // Convertir DD-MM-YYYY a YYYY-MM-DD
                    const partes = fecha.split('-');
                    const fechaKey = `${partes[2]}-${partes[1]}-${partes[0]}`;
                    const valor = datos[fechaKey]?.[tipo] || 0;
                    bodyHtml += `<td style="text-align:center">${valor}</td>`;
                });

                bodyHtml += '</tr>';
            });

            if (idx < puestos.length - 1) {
                bodyHtml += `<tr class="separador"><td colspan="${fechas.length + 3}" style="height:5px; background:#f0f0f0"></td></tr>`;
            }
        });

        tbody.innerHTML = bodyHtml;
    }

    function mostrarError(mensaje) {
        const tbody = document.getElementById('reportePuestos-cuerpo');
        const thead = document.getElementById('reportePuestos-cabecera');
        if (thead) thead.innerHTML = '';
        if (tbody) {
            tbody.innerHTML = `<tr><td colspan="10" style="text-align:center; color:red">${escapeHtml(mensaje)}</td></tr>`;
        }
    }

    // ==================== MODAL ====================
    function abrirModalAgrupaciones() {
        const modal = document.getElementById('reportePuestos-modalAgrupaciones');
        if (!modal) return;

        selectedAgrupaciones = [...currentFilters.agrupaciones];
        renderizarListaAgrupaciones(agrupacionesCache, selectedAgrupaciones);
        modal.style.display = 'flex';

        // Buscador
        const buscador = document.getElementById('reportePuestos-buscadorAgrupaciones');
        if (buscador) {
            buscador.value = '';
            buscador.onkeyup = () => {
                const filtro = buscador.value.toLowerCase();
                if (!filtro) {
                    renderizarListaAgrupaciones(agrupacionesCache, selectedAgrupaciones);
                } else {
                    const filtradas = agrupacionesCache.filter(a =>
                        a.nombre.toLowerCase().includes(filtro) ||
                        a.catalogo.toLowerCase().includes(filtro) ||
                        a.clave.toLowerCase().includes(filtro)
                    );
                    renderizarListaAgrupaciones(filtradas, selectedAgrupaciones);
                }
            };
        }

        // Select all
        const selectAll = document.getElementById('reportePuestos-selectAllAgrupaciones');
        if (selectAll) {
            selectAll.checked = false;
            selectAll.onchange = () => {
                const checkboxes = document.querySelectorAll('#reportePuestos-listaAgrupaciones input[type="checkbox"]');
                checkboxes.forEach(cb => {
                    cb.checked = selectAll.checked;
                    const id = parseInt(cb.value);
                    const nombre = cb.dataset.nombre;
                    const catalogo = cb.dataset.catalogo;
                    const clave = cb.dataset.clave;

                    if (selectAll.checked) {
                        if (!selectedAgrupaciones.some(s => s.id === id)) {
                            selectedAgrupaciones.push({ id, nombre, catalogo, clave });
                        }
                    } else {
                        selectedAgrupaciones = selectedAgrupaciones.filter(s => s.id !== id);
                    }
                });
            };
        }
    }

    function exportarAExcel() {
        if (!currentFilters.agrupaciones.length) {
            Swal.fire({
                icon: 'warning',
                title: 'Sin datos',
                text: 'No hay datos para exportar',
                confirmButtonColor: '#3085d6'
            });
            return;
        }

        // Obtener la tabla
        const tabla = document.getElementById('reportePuestos-tabla');
        if (!tabla) return;

        // Clonar la tabla para no afectar la original
        const tablaClone = tabla.cloneNode(true);

        // Eliminar estilos inline si es necesario
        tablaClone.style.width = '100%';
        tablaClone.style.borderCollapse = 'collapse';

        // Crear libro de Excel
        const wb = XLSX.utils.book_new();
        const ws = XLSX.utils.table_to_sheet(tablaClone, { raw: true });

        // Ajustar anchos de columnas (opcional)
        ws['!cols'] = [{ wch: 25 }, { wch: 35 }, { wch: 20 }];

        // Agregar hoja al libro
        XLSX.utils.book_append_sheet(wb, ws, 'Reporte Diario Puestos');

        // Generar nombre del archivo con fechas
        const fechaInicio = currentFilters.inicio;
        const fechaFin = currentFilters.fin;
        const nombreArchivo = `Reporte_Diario_Puestos_${fechaInicio}_a_${fechaFin}.xlsx`;

        // Exportar
        XLSX.writeFile(wb, nombreArchivo);

        Swal.fire({
            icon: 'success',
            title: '¡Archivo generado!',
             text: 'El reporte se ha exportado correctamente',
            confirmButtonText: '✓ Cerrar',
            confirmButtonColor: '#e64d2e',
            showConfirmButton: true,
            showCancelButton: false,
            allowOutsideClick: false,
            allowEscapeKey: false,
            didOpen: () => {
                // Forzar el foco en el botón
                const confirmButton = Swal.getConfirmButton();
                if (confirmButton) {
                    confirmButton.style.display = 'inline-flex';
                    confirmButton.style.visibility = 'visible';
                    confirmButton.focus();
                }
            }
        });
    }

    function cerrarModal() {
        const modal = document.getElementById('reportePuestos-modalAgrupaciones');
        if (modal) modal.style.display = 'none';
    }

    function aceptarAgrupaciones() {
        currentFilters.agrupaciones = [...selectedAgrupaciones];
        actualizarDisplayAgrupaciones();
        cerrarModal();
    }

    // ==================== EVENTOS ====================
    function configurarEventos() {
        // Botón buscar
        const btnBuscar = document.getElementById('reportePuestos-btnBuscar');
        if (btnBuscar) {
            btnBuscar.addEventListener('click', () => {
                currentFilters.inicio = document.getElementById('reportePuestos-date1')?.value || '';
                currentFilters.fin = document.getElementById('reportePuestos-date2')?.value || '';
                cargarReporte();
            });
        }

        const btnExportar = document.getElementById('reportePuestos-btnExportar');
        if (btnExportar) {
            btnExportar.addEventListener('click', exportarAExcel);
        }

        // Botón elegir agrupaciones
        const btnAgrupaciones = document.getElementById('reportePuestos-btnSeleccionarAgrupaciones');
        if (btnAgrupaciones) {
            btnAgrupaciones.addEventListener('click', abrirModalAgrupaciones);
        }

        // Cerrar modal
        const closeBtn = document.getElementById('reportePuestos-closeAgrupacionesModal');
        if (closeBtn) closeBtn.addEventListener('click', cerrarModal);

        const cancelarBtn = document.getElementById('reportePuestos-cancelarAgrupaciones');
        if (cancelarBtn) cancelarBtn.addEventListener('click', cerrarModal);

        const aceptarBtn = document.getElementById('reportePuestos-aceptarAgrupaciones');
        if (aceptarBtn) aceptarBtn.addEventListener('click', aceptarAgrupaciones);

        // Clic fuera del modal
        window.addEventListener('click', (e) => {
            const modal = document.getElementById('reportePuestos-modalAgrupaciones');
            if (e.target === modal) cerrarModal();
        });
    }

    function escapeHtml(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    window.initReporteDiarioPuesto = init;
})();