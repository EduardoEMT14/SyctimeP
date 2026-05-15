// resources/js/reportes/registros-usuarios.js

const RegistrosUsuarios = {
    // Estado
    usuarioSeleccionado: null,
    filtros: {
        usuario: '',
        nombre: ''
    },
    dataTable: null,
    reporteActual: 'registros',
    fechasReporte: {
        inicio: '',
        fin: ''
    },

    async init() {

        // Establecer fechas por defecto (últimos 30 días)
        const hoy = new Date();
        const hace30Dias = new Date();
        hace30Dias.setDate(hoy.getDate() - 30);

        this.fechasReporte.inicio = this.formatearFechaInput(hace30Dias);
        this.fechasReporte.fin = this.formatearFechaInput(hoy);

        // Configurar eventos
        this.configurarEventos();

        // Inicializar DataTable
        this.inicializarDataTable();
        this.reinicializarEventos();
    },

    inicializarDataTable() {
        const tabla = document.getElementById('tablaUsuarios');

        if (typeof $ !== 'undefined' && $.fn.DataTable && tabla) {
            if (this.dataTable) {
                try {
                    this.dataTable.destroy();
                    this.dataTable = null;
                } catch (e) {
                    console.warn('Error destruyendo DataTable:', e);
                }
            }

            try {
                this.dataTable = $(tabla).DataTable({
                    language: {
                        url: '/js/datatables/es-ES.json',
                        search: 'Buscar:',  // Buscador global de DataTables
                        lengthMenu: 'Mostrar _MENU_ registros',
                        info: 'Mostrando _START_ a _END_ de _TOTAL_ registros',
                        infoEmpty: 'Mostrando 0 a 0 de 0 registros',
                        zeroRecords: 'No se encontraron registros'
                    },
                    ordering: false,
                    processing: false,
                    serverSide: true,
                    ajax: (dataDraw, callback, settings) => {
                        this.mostrarLoaderUsuarios(true);

                        let endpoint = '';
                        let params = new URLSearchParams();

                        params.append('page', Math.floor(dataDraw.start / dataDraw.length));
                        params.append('size', dataDraw.length);
                        params.append('estado', 1);

                        // ✅ 1. BÚSQUEDA GLOBAL de DataTables
                        let busquedaGlobal = dataDraw.search?.value || '';

                        // ✅ 2. FILTROS MANUALES (usuario, nombre)
                        let filtroUsuario = this.filtros.usuario || '';
                        let filtroNombre = this.filtros.nombre || '';

                        // ✅ 3. COMBINAR: Si hay búsqueda global, usarla como nombre
                        let busquedaFinal = busquedaGlobal || filtroNombre || '';

                        // Si hay filtro específico de usuario, priorizarlo
                        if (filtroUsuario) {
                            busquedaFinal = filtroUsuario;
                        }

                        if (busquedaFinal) {
                            params.append('nombre', busquedaFinal);
                            endpoint = '/api/personas/buscar/usuarios/por-nombre';
                        } else {
                            endpoint = '/api/personas/buscar/usuarios';
                        }

                        console.log('🔍 Búsqueda global:', busquedaGlobal);
                        console.log('🔍 Filtro usuario:', filtroUsuario);
                        console.log('🔍 Filtro nombre:', filtroNombre);
                        console.log('🔍 Busqueda final:', busquedaFinal);
                        console.log('🔍 Endpoint:', endpoint);

                        fetch(`${endpoint}?${params.toString()}`, {
                            headers: {
                                'Accept': 'application/json',
                                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content
                            }
                        })
                            .then(response => response.json())
                            .then(data => {
                                let totalRegistros = 0;
                                let registros = [];

                                if (data.success && data.data) {
                                    registros = data.data;
                                    totalRegistros = data.totalRegistros || data.totalPaginas * data.size || registros.length;
                                } else if (data.data) {
                                    registros = data.data;
                                    totalRegistros = data.totalRegistros || data.totalPaginas * dataDraw.length || registros.length;
                                } else if (Array.isArray(data)) {
                                    registros = data;
                                    totalRegistros = data.length;
                                } else if (data.pagination) {
                                    registros = data.data || [];
                                    totalRegistros = data.pagination.totalRegistros || 0;
                                }

                                if (!registros.length) totalRegistros = 0;

                                callback({
                                    draw: dataDraw.draw,
                                    recordsTotal: totalRegistros,
                                    recordsFiltered: totalRegistros,
                                    data: registros.map(usuario => ({
                                        idPersona: usuario.idPersona,
                                        usuario: usuario.usuario || '-',
                                        nombre: usuario.nombre || 'Sin nombre',
                                        rol: `<span class="badge ${usuario.rol === 'ADMINISTRADOR' ? 'bg-primary' : 'bg-secondary'}">${usuario.rol || 'EMPLEADO'}</span>`,
                                        numeroEmpleado: usuario.numeroEmpleado || '--',
                                        acciones: `<button class="btn-accion editar" onclick="window.verDetalleUsuario(${usuario.idPersona}, '${this.escapeHtml(usuario.usuario || '')}', '${this.escapeHtml(usuario.nombre || '')}')" title="Ver detalles"><i class="fas fa-eye"></i></button>`
                                    }))
                                });

                                this.actualizarTotal(totalRegistros);
                            })
                            .catch(error => {
                                console.error('Error:', error);
                                callback({
                                    draw: dataDraw.draw,
                                    recordsTotal: 0,
                                    recordsFiltered: 0,
                                    data: []
                                });
                                this.mostrarError('Error de conexión: ' + error.message);
                            })
                            .finally(() => {
                                this.mostrarLoaderUsuarios(false);
                            });
                    },
                    columns: [
                        { data: 'usuario', title: 'USUARIO' },
                        { data: 'nombre', title: 'NOMBRE COMPLETO' },
                        { data: 'rol', title: 'ROL', orderable: false, searchable: false },
                        { data: 'numeroEmpleado', title: 'NÚMERO EMPLEADO' },
                        { data: 'acciones', title: 'ACCIONES', orderable: false, searchable: false, className: 'text-center' }
                    ],
                    pageLength: 10,
                    lengthMenu: [[5, 10, 25, 50, 100], [5, 10, 25, 50, 100]],
                    order: [[0, 'asc']],
                    responsive: true,
                    scrollX: true,
                    dom: '<"d-flex justify-content-between align-items-center mb-3"<"table-controls-left"l><"table-controls-right"f>>rt<"d-flex justify-content-between align-items-center mt-3"<"table-info"i><"table-pagination"p>>'
                });
            } catch (error) {
                console.error('Error inicializando DataTable:', error);
            }
        }
    },

    mostrarLoaderUsuarios(show) {
        const tbody = document.getElementById('load_data_usuarios');
        if (!tbody) return;

        if (show) {
            tbody.innerHTML = `
            <tr class="table-loader">
                <td colspan="5" class="text-center py-5">
                    <div class="spinner-custom" style="width: 40px; height: 40px; margin: 0 auto 16px;"></div>
                    <p class="text-muted">Cargando usuarios...</p>
                <\/td>
            <\/tr>
        `;
        }
    },

    async verDetalleUsuario(idUsuario, usuario, nombre) {
        this.usuarioSeleccionado = { id: idUsuario, usuario: usuario, nombre: nombre };

        const date1Input = document.getElementById('date1');
        const date2Input = document.getElementById('date2');

        let fechaInicio = '';
        let fechaFin = '';

        if (date1Input && date1Input.value) {
            fechaInicio = date1Input.value;
        } else {
            const hace30Dias = new Date();
            hace30Dias.setDate(hace30Dias.getDate() - 30);
            fechaInicio = this.formatearFechaInput(hace30Dias);
        }

        if (date2Input && date2Input.value) {
            fechaFin = date2Input.value;
        } else {
            fechaFin = this.formatearFechaInput(new Date());
        }

        const template = document.getElementById('registrosUsuarioDetalleTemplate');
        const reportDetailContent = document.getElementById('asistenciaDetailContent');

        if (template && reportDetailContent) {
            reportDetailContent.innerHTML = template.innerHTML;

            setTimeout(() => {
                // 🔥 CORRECCIÓN AQUÍ: ENVÍA 4 PARÁMETROS, NO 5
                if (typeof window.initRegistrosUsuarioDetalle === 'function') {
                    window.initRegistrosUsuarioDetalle(idUsuario, nombre, fechaInicio, fechaFin);
                }
            }, 100);
        }
    },

    buscarUsuarios() {
        const filtroUsuario = document.getElementById('filtroUsuario');
        const filtroNombre = document.getElementById('filtroNombre');

        this.filtros.usuario = filtroUsuario?.value || '';
        this.filtros.nombre = filtroNombre?.value || '';

        console.log('Buscando con filtros:', this.filtros);

        if (this.dataTable) {
            // ✅ Limpiar el buscador de DataTables para evitar duplicidad
            const searchInput = document.querySelector('#tablaUsuarios_filter input');
            if (searchInput) {
                searchInput.value = '';
            }
            // Recargar la tabla
            this.dataTable.page(0).draw('page');
        }
    },

    limpiarFiltros() {
        const filtroUsuario = document.getElementById('filtroUsuario');
        const filtroNombre = document.getElementById('filtroNombre');

        if (filtroUsuario) filtroUsuario.value = '';
        if (filtroNombre) filtroNombre.value = '';

        this.filtros = { usuario: '', nombre: '' };

        console.log('Filtros limpiados');

        if (this.dataTable) {
            // ✅ Limpiar el buscador de DataTables
            const searchInput = document.querySelector('#tablaUsuarios_filter input');
            if (searchInput) {
                searchInput.value = '';
            }
            // Recargar la tabla
            this.dataTable.page(0).draw('page');
        }
    },

    aplicarFiltrosFechas() {
        const inicio = document.getElementById('fechaInicioReporte');
        const fin = document.getElementById('fechaFinReporte');

        if (inicio) this.fechasReporte.inicio = inicio.value;
        if (fin) this.fechasReporte.fin = fin.value;

        this.cargarReporte(this.reporteActual);
    },

    configurarEventos() {
        // Botones de lista
        const btnBuscar = document.getElementById('btnBuscarUsuarios');
        if (btnBuscar) btnBuscar.addEventListener('click', () => this.buscarUsuarios());

        const btnLimpiar = document.getElementById('btnLimpiarFiltros');
        if (btnLimpiar) btnLimpiar.addEventListener('click', () => this.limpiarFiltros());

        // Eventos delegados para pestañas (se agregan después de renderizar el modal)
        document.addEventListener('click', (e) => {
            const tabBtn = e.target.closest('.tab-btn');
            if (tabBtn && tabBtn.dataset.tab) {
                const tab = tabBtn.dataset.tab;
                document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
                tabBtn.classList.add('active');
                this.cargarReporte(tab);
            }

            const btnFechas = e.target.closest('#btnAplicarFechas');
            if (btnFechas) {
                this.aplicarFiltrosFechas();
            }
        });
    },

    // En registros-usuarios.js, fuera del objeto, o dentro del objeto:
    reinicializarEventos() {
        // Botón buscar
        const btnBuscar = document.getElementById('btnBuscarUsuarios');
        if (btnBuscar) {
            // Remover eventos anteriores
            const nuevoBtn = btnBuscar.cloneNode(true);
            btnBuscar.parentNode.replaceChild(nuevoBtn, btnBuscar);
            nuevoBtn.addEventListener('click', () => this.buscarUsuarios());
        }

        // Botón limpiar
        const btnLimpiar = document.getElementById('btnLimpiarFiltros');
        if (btnLimpiar) {
            const nuevoBtn = btnLimpiar.cloneNode(true);
            btnLimpiar.parentNode.replaceChild(nuevoBtn, btnLimpiar);
            nuevoBtn.addEventListener('click', () => this.limpiarFiltros());
        }

        // Botón volver al grid principal
        const backButton = document.getElementById('backToReportsFromTemplate');
        if (backButton) {
            const nuevoBtn = backButton.cloneNode(true);
            backButton.parentNode.replaceChild(nuevoBtn, backButton);
            nuevoBtn.onclick = () => {
                const reportsGrid = document.getElementById('asistencia-cards');
                const reportContent = document.getElementById('asistenciaContent');
                const reportDetailContent = document.getElementById('asistenciaDetailContent');

                if (reportsGrid) reportsGrid.style.display = 'grid';
                if (reportContent) reportContent.style.display = 'none';
                if (reportDetailContent) reportDetailContent.innerHTML = '';

                if (typeof window.initReportCards === 'function') {
                    window.initReportCards();
                }
            };
        }
    },

    actualizarTotal(total) {
        const totalSpan = document.getElementById('totalUsuarios');
        if (totalSpan) {
            const totalNumero = total || 0;
            totalSpan.innerHTML = `<i class="fas fa-users"></i> Total: ${totalNumero}`;
        }
    },

    mostrarError(mensaje) {
        console.error('ERROR:', mensaje);
        const errorContainer = document.getElementById('errorContainer');
        if (errorContainer) {
            errorContainer.innerHTML = `
                <div class="alert alert-danger alert-dismissible fade show" role="alert">
                    <i class="fas fa-exclamation-triangle"></i> ${this.escapeHtml(mensaje)}
                    <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
                </div>
            `;
            setTimeout(() => {
                errorContainer.innerHTML = '';
            }, 5000);
        }
    },

    formatearFechaInput(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    },

    escapeHtml(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
};

// Funciones globales
window.verDetalleUsuario = function (id, usuario, nombre) {
    RegistrosUsuarios.verDetalleUsuario(id, usuario, nombre);
};

window.RegistrosUsuarios = RegistrosUsuarios;

window.initRegistrosEmpleado = function () {
    RegistrosUsuarios.init();
};