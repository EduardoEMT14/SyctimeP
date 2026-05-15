// modules/prenomina/envio.js

(function () {
    'use strict';

    // ==================== VARIABLES ====================
    let empleadosSeleccionados = [];
    let agrupacionesSeleccionadas = [];
    let conceptosSeleccionados = [];
    let tipoSeleccionActual = '';

    // Cache para modales
    let agrupacionesModalCache = [];
    let conceptosModalCache = [];

    // Variables de paginación
    let paginaActualEmpleados = 0;
    let totalPaginasEmpleados = 1;
    let busquedaEmpleados = '';

    // Variables de paginación de resultados
    let paginaActual = 0;
    let totalPaginas = 0;
    let totalRegistros = 0;

    // ==================== INICIALIZACIÓN ====================
    window.envioPrenomina = function () {
        console.log('🚀 Inicializando módulo de envío de prenómina');
        setTimeout(() => {
            setFechasDefault();
            configurarEventos();
        }, 100);
    };

    function setFechasDefault() {
        const hoy = new Date();
        const hace15Dias = new Date();
        hace15Dias.setDate(hoy.getDate() - 15);

        const fechaDesde = document.getElementById('envio-prenomina-FechaDesde');
        const fechaHasta = document.getElementById('envio-prenomina-FechaHasta');

        if (fechaDesde && !fechaDesde.value) {
            fechaDesde.value = hace15Dias.toISOString().split('T')[0];
        }
        if (fechaHasta && !fechaHasta.value) {
            fechaHasta.value = hoy.toISOString().split('T')[0];
        }
    }

    // ==================== CONFIGURACIÓN DE EVENTOS ====================
    function configurarEventos() {
        console.log('🔧 Configurando eventos');

        const selectBusqueda = document.getElementById('envio-prenomina-Busqueda');
        if (selectBusqueda) {
            selectBusqueda.addEventListener('change', function () {
                cambiarTipoBusqueda(this.value);
            });
            cambiarTipoBusqueda(selectBusqueda.value);
        }

        const btnCancelar = document.getElementById('envio-prenomina-btnCancelar');
        if (btnCancelar) {
            btnCancelar.addEventListener('click', () => limpiarTodo());
        }

        const btnConsultar = document.getElementById('envio-prenomina-btnConsultar');
        if (btnConsultar) {
            btnConsultar.addEventListener('click', () => consultarPrenomina(0));
        }

        const btnExportar = document.getElementById('envio-prenomina-btnExportar');
        if (btnExportar) {
            btnExportar.addEventListener('click', () => exportarExcel());
        }

        configurarCierreModales();
    }

    function cambiarTipoBusqueda(valor) {
        console.log('📌 Cambiando tipo de búsqueda a:', valor);
        tipoSeleccionActual = valor;

        const btnAccion = document.getElementById('envio-prenomina-btnAccionBuscar');
        const btnTexto = document.getElementById('envio-prenomina-btnAccionTexto');
        const tagsContainer = document.getElementById('envio-prenomina-tagsContainer');

        // Limpiar selección al cambiar de tipo
        limpiarSeleccionCompleta();

        if (valor === '0') {
            if (btnAccion) btnAccion.style.display = 'none';
            if (tagsContainer) tagsContainer.style.display = 'none';
            return;
        }

        // Mostrar el botón y cambiar su texto
        if (btnAccion) {
            btnAccion.style.display = 'block';

            switch (valor) {
                case '1': // Agrupación
                    btnTexto.innerHTML = '<i class="fas fa-layer-group"></i> Buscar Agrupación';
                    btnAccion.onclick = () => abrirModalAgrupaciones();
                    break;
                case '2': // Empleado
                    btnTexto.innerHTML = '<i class="fas fa-user"></i> Buscar Empleado';
                    btnAccion.onclick = () => abrirModalEmpleados();
                    break;
                case '3': // Concepto
                    btnTexto.innerHTML = '<i class="fas fa-tag"></i> Buscar Concepto';
                    btnAccion.onclick = () => abrirModalConceptos();
                    break;
            }
        }
    }

    // ==================== CONSULTA PRINCIPAL ====================
    async function consultarPrenomina(page = 0) {
        // Validar que haya seleccionado algo
        if (tipoSeleccionActual === '0') {
            Swal.fire('Error', 'Seleccione un tipo de búsqueda (Empleado, Agrupación o Concepto)', 'warning');
            return;
        }

        // Validar fechas
        const fechaDesde = document.getElementById('envio-prenomina-FechaDesde').value;
        const fechaHasta = document.getElementById('envio-prenomina-FechaHasta').value;

        if (!fechaDesde || !fechaHasta) {
            Swal.fire('Error', 'Seleccione ambas fechas', 'warning');
            return;
        }

        // Validar que haya elementos seleccionados
        if (tipoSeleccionActual === '2' && empleadosSeleccionados.length === 0) {
            Swal.fire('Error', 'Seleccione al menos un empleado', 'warning');
            return;
        }
        if (tipoSeleccionActual === '1' && agrupacionesSeleccionadas.length === 0) {
            Swal.fire('Error', 'Seleccione al menos una agrupación', 'warning');
            return;
        }
        if (tipoSeleccionActual === '3' && conceptosSeleccionados.length === 0) {
            Swal.fire('Error', 'Seleccione al menos un concepto', 'warning');
            return;
        }

        // Mostrar loading
        const loading = document.getElementById('envio-prenomina-loading');
        if (loading) loading.style.display = 'flex';

        try {
            // Construir URL con parámetros
            const params = new URLSearchParams();
            params.append('page', page);
            params.append('inicio', fechaDesde);
            params.append('fin', fechaHasta);

            // Agregar parámetros según el tipo de búsqueda
            if (tipoSeleccionActual === '2') { // Empleados
                empleadosSeleccionados.forEach(emp => {
                    params.append('usuarios', emp.idPersona);
                });
            } else if (tipoSeleccionActual === '1') { // Agrupaciones
                agrupacionesSeleccionadas.forEach(agrup => {
                    params.append('agrupaciones', agrup.id);
                });
            } else if (tipoSeleccionActual === '3') { // Conceptos
                conceptosSeleccionados.forEach(concepto => {
                    params.append('conceptos', concepto.clave);
                });
            }

            const url = `/reporteria/registroempleado/prenomina/consultar?${params.toString()}`;
            console.log('📡 Consultando:', url);

            const response = await fetch(url, {
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content,
                    'Accept': 'application/json'
                }
            });

            const result = await response.json();

            if (loading) loading.style.display = 'none';

            if (result.success) {
                paginaActual = result.paginaActual || 0;
                totalPaginas = result.totalPaginas || 0;
                totalRegistros = result.totalRegistros || 0;

                if (result.datos && result.datos.length > 0) {
                    renderizarTabla(result.datos);
                    renderizarPaginacion();  // ← Llamar aquí
                } else {
                    limpiarTabla();
                    Swal.fire('Sin resultados', 'No se encontraron registros', 'info');
                }
            }
        } catch (error) {
            console.error('Error:', error);
            if (loading) loading.style.display = 'none';
            Swal.fire('Error', 'Error de conexión al consultar el reporte', 'error');
        }
    }

    // ==================== EXPORTAR A EXCEL ====================
    async function exportarExcel() {
        // Validar fechas
        const fechaDesde = document.getElementById('envio-prenomina-FechaDesde').value;
        const fechaHasta = document.getElementById('envio-prenomina-FechaHasta').value;

        Swal.fire({
            icon: 'info',
            title: 'Preparando archivo...',
            html: 'Estamos generando tu archivo Excel, espera un momento.',
            allowOutsideClick: false,
            allowEscapeKey: false,
            didOpen: () => {
                Swal.showLoading();
                const loadingText = document.querySelector('.swal2-html-container');
                if (loadingText) {
                    loadingText.style.color = '#666';
                    loadingText.style.marginTop = '10px';
                }
            }
        });

        try {
            // Construir URL con parámetros
            const params = new URLSearchParams();
            params.append('inicio', fechaDesde);
            params.append('fin', fechaHasta);

            // Agregar parámetros según el tipo de búsqueda
            if (tipoSeleccionActual === '2') { // Empleados
                empleadosSeleccionados.forEach(emp => {
                    params.append('usuarios', emp.idPersona);
                });
            } else if (tipoSeleccionActual === '1') { // Agrupaciones
                agrupacionesSeleccionadas.forEach(agrup => {
                    params.append('agrupaciones', agrup.id);
                });
            } else if (tipoSeleccionActual === '3') { // Conceptos
                conceptosSeleccionados.forEach(concepto => {
                    params.append('conceptos', concepto.clave);
                });
            }

            // Obtener TODOS los registros (página por página)
            let todosLosDatos = [];
            let pagina = 0;
            let hayMas = true;

            while (hayMas) {
                const url = `/reporteria/registroempleado/prenomina/consultar?${params.toString()}&page=${pagina}`;
                const response = await fetch(url, {
                    headers: {
                        'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content,
                        'Accept': 'application/json'
                    }
                });
                const result = await response.json();

                if (result.success && result.datos && result.datos.length > 0) {
                    todosLosDatos = [...todosLosDatos, ...result.datos];
                    pagina++;
                    hayMas = !result.esUltima;
                } else {
                    hayMas = false;
                }
            }

            if (todosLosDatos.length === 0) {
                Swal.close();
                Swal.fire('Error', 'No hay datos para exportar', 'warning');
                return;
            }

            // Generar Excel
            const formatearFecha = (fecha) => {
                if (!fecha) return '';
                const partes = fecha.split('-');
                if (partes.length === 3) {
                    return `${partes[2]}/${partes[1]}/${partes[0]}`;
                }
                return fecha;
            };

            let html = `<!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <title>Reporte Prenomina</title>
            <style>
                th { background-color: #2c3e50; color: white; padding: 8px; border: 1px solid #ccc; }
                td { padding: 6px 8px; border: 1px solid #ccc; }
                table { border-collapse: collapse; width: 100%; }
            </style>
        </head>
        <body>
            <h2>Reporte de Prenómina</h2>
            <p>Período: ${formatearFecha(fechaDesde)} al ${formatearFecha(fechaHasta)}</p>
            <p>Total de registros: ${todosLosDatos.length}</p>
            <table border="1">
                <thead>
                    <tr>
                        <th>NÚMERO DE EMPLEADO</th>
                        <th>NOMBRE</th>
                        <th>CONCEPTO</th>
                        <th>CLAVE CONCEPTO</th>
                        <th>UNIDAD</th>
                        <th>FECHA DESDE</th>
                        <th>FECHA HASTA</th>
                    </tr>
                </thead>
                <tbody>`;

            for (const item of todosLosDatos) {
                html += `
                <td>${escapeHtml(item.numeroEmpleado || '--')}</td>
                <td>${escapeHtml(item.nombre || '--')}</td>
                <td>${escapeHtml(item.tipo || '--')}</td>
                <td>${escapeHtml(item.clave || '--')}</td>
                <td>${item.cantidad || '0'}</td>
                <td>${formatearFecha(item.fechaDesde) || '--'}</td>
                <td>${formatearFecha(item.fechaHasta) || '--'}</td>
            </tr>`;
            }

            html += `</tbody>
            </table>
            <p>Generado: ${new Date().toLocaleString()}</p>
        </body>
        </html>`;

            const blob = new Blob([html], { type: 'application/vnd.ms-excel' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `reporte_prenomina_${Date.now()}.xls`;
            a.click();
            URL.revokeObjectURL(url);

            Swal.close();

            setTimeout(() => {
                Swal.fire({
                    icon: 'success',
                    title: '¡Archivo generado!',
                    html: `Se exportaron <strong>${todosLosDatos.length}</strong> registros correctamente`,
                    confirmButtonText: '✓ Cerrar',
                    confirmButtonColor: '#e64d2e',
                    showConfirmButton: true,
                    showCancelButton: false,
                    allowOutsideClick: false,
                    allowEscapeKey: false
                });
            }, 150);

        } catch (error) {
            console.error('Error:', error);
            Swal.close();
            Swal.fire('Error', 'Error al exportar los datos', 'error');
        }
    }

    // ==================== RENDERIZAR TABLA ====================
    function renderizarTabla(datos) {
        const tbody = document.getElementById('envio-prenomina-resultadosTbody');
        if (!tbody) return;

        if (!datos || datos.length === 0) {
            limpiarTabla();
            return;
        }

        // Limpiar y llenar tbody
        tbody.innerHTML = '';

        datos.forEach(item => {
            const row = tbody.insertRow();
            row.insertCell(0).textContent = item.numeroEmpleado || '--';
            row.insertCell(1).textContent = item.nombre || '--';
            row.insertCell(2).textContent = item.tipo || '--';
            row.insertCell(3).textContent = item.clave || '--';
            row.insertCell(4).textContent = item.cantidad || 0;
            row.insertCell(5).textContent = item.fechaDesde || '--';
            row.insertCell(6).textContent = item.fechaHasta || '--';
        });
    }

    function renderizarPaginacion() {
        const paginationContainer = document.getElementById('envio-prenomina-pagination');
        if (!paginationContainer) return;

        if (totalPaginas <= 1) {
            paginationContainer.innerHTML = '';
            return;
        }

        let html = '<div class="d-flex justify-content-center gap-2 align-items-center flex-wrap">';

        // Botón Anterior
        html += `<button class="btn-paginacion" data-page="${paginaActual - 1}" ${paginaActual === 0 ? 'disabled' : ''}>
            <i class="fas fa-chevron-left"></i> Anterior
        </button>`;

        // Números de página
        for (let i = 0; i < totalPaginas; i++) {
            if (i === 0 || i === totalPaginas - 1 || (i >= paginaActual - 2 && i <= paginaActual + 2)) {
                if (i === paginaActual) {
                    html += `<button class="btn-paginacion active" data-page="${i}" style="background: #2c3e50; color: white; border-color: #2c3e50;">
                        ${i + 1}
                    </button>`;
                } else {
                    html += `<button class="btn-paginacion" data-page="${i}">
                        ${i + 1}
                    </button>`;
                }
            } else if (i === paginaActual - 3 || i === paginaActual + 3) {
                html += `<span class="mx-1">...</span>`;
            }
        }

        // Botón Siguiente
        html += `<button class="btn-paginacion" data-page="${paginaActual + 1}" ${paginaActual + 1 >= totalPaginas ? 'disabled' : ''}>
            Siguiente <i class="fas fa-chevron-right"></i>
        </button>`;

        html += '</div>';

        paginationContainer.innerHTML = html;

        // Agregar eventos
        paginationContainer.querySelectorAll('[data-page]').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                const page = parseInt(btn.dataset.page);
                if (!isNaN(page) && page !== paginaActual) {
                    const loading = document.getElementById('envio-prenomina-loading');
                    if (loading) loading.style.display = 'flex';
                    await consultarPrenomina(page);
                    if (loading) loading.style.display = 'none';
                }
            });
        });
    }

    function limpiarTabla() {
        const tbody = document.getElementById('envio-prenomina-resultadosTbody');
        if (tbody) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="7" class="text-center py-4 text-muted">
                        <i class="fas fa-info-circle"></i> Seleccione filtros y presione "Consultar"
                    </td>
                </tr>
            `;
        }

        const paginationContainer = document.getElementById('envio-prenomina-pagination');
        if (paginationContainer) {
            paginationContainer.innerHTML = '';
        }

        paginaActual = 0;
        totalPaginas = 0;
        totalRegistros = 0;
    }

    // ==================== ACTUALIZAR TAGS ====================
    function actualizarTags() {
        const tagsContainer = document.getElementById('envio-prenomina-tagsContainer');
        if (!tagsContainer) return;

        let elementos = [];

        if (tipoSeleccionActual === '2') {
            elementos = empleadosSeleccionados.map(e => ({
                id: e.idPersona,
                texto: `${e.usuario} - ${e.nombre}`,
                tipo: 'empleado'
            }));
        } else if (tipoSeleccionActual === '1') {
            elementos = agrupacionesSeleccionadas.map(a => ({
                id: a.id,
                texto: `${a.clave} - ${a.nombre}`,
                tipo: 'agrupacion'
            }));
        } else if (tipoSeleccionActual === '3') {
            elementos = conceptosSeleccionados.map(c => ({
                id: c.clave,
                texto: `${c.clave} - ${c.nombre}`,
                tipo: 'concepto'
            }));
        }

        if (elementos.length === 0) {
            tagsContainer.style.display = 'none';
            tagsContainer.innerHTML = '';
            return;
        }

        tagsContainer.style.display = 'block';
        tagsContainer.innerHTML = `
            <div style="display: flex; flex-wrap: wrap; gap: 8px; align-items: center;">
                ${elementos.map(el => `
                    <span class="tag-seleccionado">
                        ${escapeHtml(el.texto)}
                        <button type="button" class="btn-remover-agrupacion" data-id="${el.id}" data-tipo="${el.tipo}">
                            <i class="fas fa-times"></i>
                        </button>
                    </span>
                `).join('')}
            </div>
        `;

        // Eventos para eliminar individual
        document.querySelectorAll('.btn-remover-agrupacion').forEach(btn => {
            btn.removeEventListener('click', handleRemoveClick);
            btn.addEventListener('click', handleRemoveClick);
        });
    }

    function handleRemoveClick(e) {
        e.preventDefault();
        e.stopPropagation();
        const btn = e.currentTarget;
        const id = btn.dataset.id;
        const tipo = btn.dataset.tipo;

        if (tipo === 'empleado') {
            empleadosSeleccionados = empleadosSeleccionados.filter(e => e.idPersona != id);
        } else if (tipo === 'agrupacion') {
            agrupacionesSeleccionadas = agrupacionesSeleccionadas.filter(a => a.id != id);
        } else if (tipo === 'concepto') {
            conceptosSeleccionados = conceptosSeleccionados.filter(c => c.clave != id);
        }
        actualizarTags();
        limpiarTabla();
    }

    function limpiarSeleccionCompleta() {
        empleadosSeleccionados = [];
        agrupacionesSeleccionadas = [];
        conceptosSeleccionados = [];
        actualizarTags();
    }

    function limpiarTodo() {
        setFechasDefault();
        limpiarSeleccionCompleta();
        limpiarTabla();

        const selectBusqueda = document.getElementById('envio-prenomina-Busqueda');
        if (selectBusqueda) {
            selectBusqueda.value = '0';
            cambiarTipoBusqueda('0');
        }

        Swal.fire('Limpio', 'Todos los filtros han sido restablecidos', 'success');
    }

    // ==================== MODAL DE EMPLEADOS ====================
    function abrirModalEmpleados() {
        const modal = document.getElementById('envio-prenomina-modalEmpleados');
        if (!modal) return;

        modal.style.display = 'flex';
        paginaActualEmpleados = 0;
        busquedaEmpleados = '';
        cargarEmpleados();

        const closeBtn = document.getElementById('envio-prenomina-closeEmpleadosModal');
        const cancelBtn = document.getElementById('envio-prenomina-cancelarEmpleados');
        const acceptBtn = document.getElementById('envio-prenomina-aceptarEmpleados');
        const searchInput = document.getElementById('envio-prenomina-buscadorEmpleados');

        const cerrarModal = () => modal.style.display = 'none';

        if (closeBtn) closeBtn.onclick = cerrarModal;
        if (cancelBtn) cancelBtn.onclick = cerrarModal;

        if (acceptBtn) {
            acceptBtn.onclick = () => {
                aceptarSeleccionEmpleados();
                cerrarModal();
            };
        }

        if (searchInput) {
            let timeout;
            searchInput.onkeyup = () => {
                clearTimeout(timeout);
                timeout = setTimeout(() => {
                    busquedaEmpleados = searchInput.value;
                    paginaActualEmpleados = 0;
                    cargarEmpleados();
                }, 500);
            };
        }

        modal.onclick = (e) => { if (e.target === modal) cerrarModal(); };
    }

    async function cargarEmpleados() {
        const tbody = document.getElementById('envio-prenomina-listaEmpleados');
        if (!tbody) return;

        tbody.innerHTML = '<tr><td colspan="3" class="text-center py-4"><i class="fas fa-spinner fa-spin"></i> Cargando...</td</tr>';

        try {
            let url = `/api/personas/buscar/usuarios?page=${paginaActualEmpleados}&size=10&estado=1`;
            if (busquedaEmpleados && busquedaEmpleados.trim() !== '') {
                url = `/api/personas/buscar/usuarios/por-nombre?page=${paginaActualEmpleados}&size=10&estado=1&nombre=${encodeURIComponent(busquedaEmpleados)}`;
            }

            const response = await fetch(url, {
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content,
                    'Accept': 'application/json'
                }
            });
            const result = await response.json();

            let empleados = result.data || [];
            totalPaginasEmpleados = result.totalPaginas || 1;

            if (empleados.length === 0) {
                tbody.innerHTML = '<tr><td colspan="3" class="text-center py-4">No se encontraron empleados</td</tr>';
                return;
            }

            let html = '';
            empleados.forEach(emp => {
                const checked = empleadosSeleccionados.some(e => e.idPersona == emp.idPersona) ? 'checked' : '';
                html += `
                    <tr>
                        <td class="text-center">
                            <input type="checkbox" class="empleado-checkbox" value="${emp.idPersona}" 
                                   data-usuario="${escapeHtml(emp.usuario)}" 
                                   data-nombre="${escapeHtml(emp.nombre)}"
                                   data-numero="${escapeHtml(emp.numeroEmpleado || '')}"
                                   ${checked}>
                        </table>
                        <td>${escapeHtml(emp.usuario)}</td>
                        <td>${escapeHtml(emp.nombre)}</td>
                    </tr>
                `;
            });

            html += `
                <tr>
                    <td colspan="3" class="text-center py-3">
                        <div class="d-flex justify-content-center gap-3 align-items-center">
                            <button class="btn btn-sm btn-secondary" id="btnAnteriorEmpleados" ${paginaActualEmpleados === 0 ? 'disabled' : ''}>
                                <i class="fas fa-chevron-left"></i> Anterior
                            </button>
                            <span>Página ${paginaActualEmpleados + 1} de ${totalPaginasEmpleados}</span>
                            <button class="btn btn-sm btn-secondary" id="btnSiguienteEmpleados" ${paginaActualEmpleados + 1 >= totalPaginasEmpleados ? 'disabled' : ''}>
                                Siguiente <i class="fas fa-chevron-right"></i>
                            </button>
                        </div>
                    </td>
                </tr>
            `;
            tbody.innerHTML = html;

            const btnAnterior = document.getElementById('btnAnteriorEmpleados');
            const btnSiguiente = document.getElementById('btnSiguienteEmpleados');

            if (btnAnterior) {
                btnAnterior.onclick = () => {
                    if (paginaActualEmpleados > 0) {
                        paginaActualEmpleados--;
                        cargarEmpleados();
                    }
                };
            }
            if (btnSiguiente) {
                btnSiguiente.onclick = () => {
                    if (paginaActualEmpleados + 1 < totalPaginasEmpleados) {
                        paginaActualEmpleados++;
                        cargarEmpleados();
                    }
                };
            }

        } catch (error) {
            console.error('Error:', error);
            tbody.innerHTML = '<tr><td colspan="3" class="text-center py-4 text-danger">Error de conexión</td</tr>';
        }
    }

    function aceptarSeleccionEmpleados() {
        const checkboxes = document.querySelectorAll('#envio-prenomina-listaEmpleados input.empleado-checkbox');
        empleadosSeleccionados = [];

        checkboxes.forEach(cb => {
            if (cb.checked) {
                empleadosSeleccionados.push({
                    idPersona: cb.value,
                    usuario: cb.dataset.usuario,
                    nombre: cb.dataset.nombre,
                    numeroEmpleado: cb.dataset.numero
                });
            }
        });

        actualizarTags();
        limpiarTabla();
    }

    // ==================== MODAL DE AGRUPACIONES ====================
    function abrirModalAgrupaciones() {
        const modal = document.getElementById('envio-prenomina-modalAgrupaciones');
        if (!modal) return;

        modal.style.display = 'flex';
        cargarAgrupaciones();

        const closeBtn = document.getElementById('envio-prenomina-closeAgrupacionesModal');
        const cancelBtn = document.getElementById('envio-prenomina-cancelarAgrupaciones');
        const acceptBtn = document.getElementById('envio-prenomina-aceptarAgrupaciones');
        const searchInput = document.getElementById('envio-prenomina-buscadorAgrupaciones');
        const selectAll = document.getElementById('envio-prenomina-selectAllAgrupaciones');

        const cerrarModal = () => modal.style.display = 'none';

        if (closeBtn) closeBtn.onclick = cerrarModal;
        if (cancelBtn) cancelBtn.onclick = cerrarModal;

        if (acceptBtn) {
            acceptBtn.onclick = () => {
                aceptarSeleccionAgrupaciones();
                cerrarModal();
            };
        }

        if (searchInput) {
            let timeout;
            searchInput.onkeyup = () => {
                clearTimeout(timeout);
                timeout = setTimeout(() => {
                    filtrarAgrupaciones(searchInput.value);
                }, 300);
            };
        }

        if (selectAll) {
            selectAll.onchange = () => {
                const checkboxes = document.querySelectorAll('#envio-prenomina-listaAgrupaciones input.agrupacion-checkbox');
                checkboxes.forEach(cb => cb.checked = selectAll.checked);
            };
        }

        modal.onclick = (e) => { if (e.target === modal) cerrarModal(); };
    }

    async function cargarAgrupaciones() {
        const tbody = document.getElementById('envio-prenomina-listaAgrupaciones');
        if (!tbody) return;

        tbody.innerHTML = '<tr><td colspan="3" class="text-center py-4"><i class="fas fa-spinner fa-spin"></i> Cargando...</td</table>';

        try {
            const response = await fetch('/api/agrupaciones/para_filtros', {
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content,
                    'Accept': 'application/json'
                }
            });
            const result = await response.json();

            let agrupaciones = [];
            if (Array.isArray(result)) {
                agrupaciones = result;
            } else if (result.success && Array.isArray(result.data)) {
                agrupaciones = result.data;
            }

            agrupacionesModalCache = agrupaciones;
            renderizarListaAgrupaciones(agrupaciones);

        } catch (error) {
            console.error('Error:', error);
            tbody.innerHTML = '</table><td colspan="3" class="text-center py-4 text-danger">Error de conexión</td</tr>';
        }
    }

    function renderizarListaAgrupaciones(agrupaciones, filtro = '') {
        const tbody = document.getElementById('envio-prenomina-listaAgrupaciones');
        if (!tbody) return;

        let html = '';

        agrupaciones.forEach(catalogo => {
            if (catalogo.lista && catalogo.lista.length) {
                catalogo.lista.forEach(item => {
                    const id = item.idAgrup;
                    const clave = item.clave || '';
                    const nombre = item.nombre || '';
                    const displayText = `${clave} - ${nombre}`;

                    if (filtro && !displayText.toLowerCase().includes(filtro.toLowerCase())) {
                        return;
                    }

                    const checked = agrupacionesSeleccionadas.some(a => a.id == id) ? 'checked' : '';

                    html += `
                        <tr>
                            <td class="text-center">
                                <input type="checkbox" class="agrupacion-checkbox" value="${id}" 
                                       data-clave="${escapeHtml(clave)}"
                                       data-nombre="${escapeHtml(nombre)}"
                                       ${checked}>
                            </td>
                            <td>${escapeHtml(clave)}</td>
                            <td>${escapeHtml(nombre)}</td>
                        </tr>
                    `;
                });
            }
        });

        if (!html) {
            html = '<tr><td colspan="3" class="text-center py-4">No hay agrupaciones disponibles</td</tr>';
        }

        tbody.innerHTML = html;
    }

    function filtrarAgrupaciones(filtro) {
        renderizarListaAgrupaciones(agrupacionesModalCache, filtro);
    }

    function aceptarSeleccionAgrupaciones() {
        const checkboxes = document.querySelectorAll('#envio-prenomina-listaAgrupaciones input.agrupacion-checkbox');
        agrupacionesSeleccionadas = [];

        checkboxes.forEach(cb => {
            if (cb.checked) {
                agrupacionesSeleccionadas.push({
                    id: cb.value,
                    clave: cb.dataset.clave,
                    nombre: cb.dataset.nombre
                });
            }
        });

        actualizarTags();
        limpiarTabla();
    }

    // ==================== MODAL DE CONCEPTOS ====================
    function abrirModalConceptos() {
        const modal = document.getElementById('envio-prenomina-modalConceptos');
        if (!modal) return;

        modal.style.display = 'flex';
        cargarConceptos();

        const closeBtn = document.getElementById('envio-prenomina-closeConceptosModal');
        const cancelBtn = document.getElementById('envio-prenomina-cancelarConceptos');
        const acceptBtn = document.getElementById('envio-prenomina-aceptarConceptos');
        const searchInput = document.getElementById('envio-prenomina-buscadorConceptos');

        const cerrarModal = () => modal.style.display = 'none';

        if (closeBtn) closeBtn.onclick = cerrarModal;
        if (cancelBtn) cancelBtn.onclick = cerrarModal;

        if (acceptBtn) {
            acceptBtn.onclick = () => {
                aceptarSeleccionConceptos();
                cerrarModal();
            };
        }

        if (searchInput) {
            let timeout;
            searchInput.onkeyup = () => {
                clearTimeout(timeout);
                timeout = setTimeout(() => {
                    filtrarConceptos(searchInput.value);
                }, 300);
            };
        }

        modal.onclick = (e) => { if (e.target === modal) cerrarModal(); };
    }

    async function cargarConceptos() {
        const tbody = document.getElementById('envio-prenomina-listaConceptos');
        if (!tbody) return;

        tbody.innerHTML = '<tr><td colspan="3" class="text-center py-4"><i class="fas fa-spinner fa-spin"></i> Cargando...</td>' + '</td>';

        try {
            const response = await fetch('/api/catalogos/editables/CONCEPTOS', {
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content,
                    'Accept': 'application/json'
                }
            });
            const result = await response.json();

            let conceptos = [];
            if (Array.isArray(result)) {
                conceptos = result;
            } else if (result.success && Array.isArray(result.data)) {
                conceptos = result.data;
            }

            conceptosModalCache = conceptos;
            renderizarListaConceptos(conceptos);

        } catch (error) {
            console.error('Error:', error);
            tbody.innerHTML = '<tr><td colspan="3" class="text-center py-4 text-danger">Error de conexión</td</tr>';
        }
    }

    function renderizarListaConceptos(conceptos, filtro = '') {
        const tbody = document.getElementById('envio-prenomina-listaConceptos');
        if (!tbody) return;

        let html = '';

        conceptos.forEach(concepto => {
            const clave = concepto.clave || '';
            const nombre = concepto.nombre || '';
            const displayText = `${clave} - ${nombre}`;

            if (filtro && !displayText.toLowerCase().includes(filtro.toLowerCase())) {
                return;
            }

            const checked = conceptosSeleccionados.some(c => c.clave === clave) ? 'checked' : '';

            html += `
                <tr>
                    <td class="text-center">
                        <input type="checkbox" class="concepto-checkbox" value="${escapeHtml(clave)}" 
                               data-clave="${escapeHtml(clave)}"
                               data-nombre="${escapeHtml(nombre)}"
                               ${checked}>
                    </td>
                    <td>${escapeHtml(clave)}</td>
                    <td>${escapeHtml(nombre)}</td>
                </tr>
            `;
        });

        if (!html) {
            html = '<tr><td colspan="3" class="text-center py-4">No hay conceptos disponibles</td</tr>';
        }

        tbody.innerHTML = html;
    }

    function filtrarConceptos(filtro) {
        renderizarListaConceptos(conceptosModalCache, filtro);
    }

    function aceptarSeleccionConceptos() {
        const checkboxes = document.querySelectorAll('#envio-prenomina-listaConceptos input.concepto-checkbox');
        conceptosSeleccionados = [];

        checkboxes.forEach(cb => {
            if (cb.checked) {
                conceptosSeleccionados.push({
                    clave: cb.value,
                    nombre: cb.dataset.nombre
                });
            }
        });

        actualizarTags();
        limpiarTabla();
    }

    // ==================== CIERRE DE MODALES ====================
    function configurarCierreModales() {
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') {
                document.querySelectorAll('.modal-agrupaciones-overlay').forEach(modal => {
                    modal.style.display = 'none';
                });
            }
        });
    }

    // ==================== UTILERÍAS ====================
    function escapeHtml(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

})();