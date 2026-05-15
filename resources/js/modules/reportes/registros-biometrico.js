// resources/js/modules/reportes/registros-biometrico.js

const RegistrosBiometrico = {
    // Estado
    empleadoSeleccionado: null,
    filtros: {
        empleado: '',
        nombre: ''
    },
    dataTable: null,
    fechasReporte: {
        inicio: '',
        fin: ''
    },

    async init() {
        console.log('🟢 Inicializando RegistrosBiometrico...');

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
        const tabla = document.getElementById('tablaEmpleados');

        console.log('📊 Inicializando DataTable, tabla existe?', !!tabla);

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
                        search: 'Buscar:',
                        lengthMenu: 'Mostrar _MENU_ registros',
                        info: 'Mostrando _START_ a _END_ de _TOTAL_ registros',
                        infoEmpty: 'Mostrando 0 a 0 de 0 registros',
                        zeroRecords: 'No se encontraron registros'
                    },
                    ordering: false,
                    processing: false,
                    serverSide: true,
                    ajax: (dataDraw, callback, settings) => {
                        this.mostrarLoaderEmpleados(true);

                        let endpoint = '';
                        let params = new URLSearchParams();

                        params.append('page', Math.floor(dataDraw.start / dataDraw.length));
                        params.append('size', dataDraw.length);
                        params.append('estado', 1);

                        // BÚSQUEDA GLOBAL de DataTables
                        let busquedaGlobal = dataDraw.search?.value || '';

                        // FILTROS MANUALES
                        let filtroEmpleado = this.filtros.empleado || '';
                        let filtroNombre = this.filtros.nombre || '';

                        // COMBINAR búsquedas
                        let busquedaFinal = busquedaGlobal || filtroNombre || '';

                        if (filtroEmpleado) {
                            busquedaFinal = filtroEmpleado;
                        }

                        if (busquedaFinal) {
                            params.append('nombre', busquedaFinal);
                            endpoint = '/api/personas/buscar/usuarios/por-nombre';
                        } else {
                            endpoint = '/api/personas/buscar/usuarios';
                        }

                        console.log('🔍 Buscando empleados con endpoint:', endpoint, 'params:', params.toString());

                        fetch(`${endpoint}?${params.toString()}`, {
                            headers: {
                                'Accept': 'application/json',
                                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content
                            }
                        })
                            .then(response => response.json())
                            .then(data => {
                                console.log('📦 Respuesta del servidor:', data);
                                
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

                                const datosTabla = registros.map(empleado => ({
                                    idPersona: empleado.idPersona,
                                    usuario: empleado.usuario || '-',
                                    nombre: empleado.nombre || 'Sin nombre',
                                    numeroEmpleado: empleado.numeroEmpleado || '--',
                                    acciones: `<button class="btn-accion editar" onclick="window.verRegistrosBiometrico(${empleado.idPersona}, '${this.escapeHtml(empleado.usuario || '')}', '${this.escapeHtml(empleado.nombre || '')}')" title="Ver registros biométricos"><i class="fas fa-fingerprint"></i></button>`
                                }));

                                console.log('📊 Datos a mostrar en tabla:', datosTabla.length, 'registros');

                                callback({
                                    draw: dataDraw.draw,
                                    recordsTotal: totalRegistros,
                                    recordsFiltered: totalRegistros,
                                    data: datosTabla
                                });

                                this.actualizarTotal(totalRegistros);
                            })
                            .catch(error => {
                                console.error('Error en fetch:', error);
                                callback({
                                    draw: dataDraw.draw,
                                    recordsTotal: 0,
                                    recordsFiltered: 0,
                                    data: []
                                });
                                this.mostrarError('Error de conexión: ' + error.message);
                            })
                            .finally(() => {
                                this.mostrarLoaderEmpleados(false);
                            });
                    },
                    columns: [
                        { data: 'usuario', title: 'USUARIO' },
                        { data: 'nombre', title: 'NOMBRE COMPLETO' },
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
                
                console.log('✅ DataTable inicializada correctamente');
            } catch (error) {
                console.error('Error inicializando DataTable:', error);
            }
        } else {
            console.warn('⚠️ jQuery o DataTable no disponible, o tabla no existe');
            // Reintentar después de un tiempo
            setTimeout(() => this.inicializarDataTable(), 500);
        }
    },

    async verRegistrosBiometrico(idEmpleado, usuario, nombre) {
        console.log('👤 Ver registros de:', idEmpleado, usuario, nombre);
        
        this.empleadoSeleccionado = { id: idEmpleado, usuario: usuario, nombre: nombre };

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

        const template = document.getElementById('registrosBiometricoDetalleTemplate');
        const reportDetailContent = document.getElementById('reportDetailContent');

        if (template && reportDetailContent) {
            reportDetailContent.innerHTML = template.innerHTML;

            setTimeout(() => {
                if (typeof window.initRegistrosBiometricoDetalle === 'function') {
                    window.initRegistrosBiometricoDetalle(idEmpleado, nombre, fechaInicio, fechaFin);
                } else {
                    console.error('❌ window.initRegistrosBiometricoDetalle no está definida');
                }
            }, 100);
        }
    },

    buscarEmpleados() {
        const filtroEmpleado = document.getElementById('filtroEmpleado');
        const filtroNombre = document.getElementById('filtroNombreEmpleado');

        this.filtros.empleado = filtroEmpleado?.value || '';
        this.filtros.nombre = filtroNombre?.value || '';

        console.log('Buscando con filtros:', this.filtros);

        if (this.dataTable) {
            const searchInput = document.querySelector('#tablaEmpleados_filter input');
            if (searchInput) {
                searchInput.value = '';
            }
            this.dataTable.page(0).draw('page');
        }
    },

    limpiarFiltros() {
        const filtroEmpleado = document.getElementById('filtroEmpleado');
        const filtroNombre = document.getElementById('filtroNombreEmpleado');

        if (filtroEmpleado) filtroEmpleado.value = '';
        if (filtroNombre) filtroNombre.value = '';

        this.filtros = { empleado: '', nombre: '' };

        console.log('Filtros limpiados');

        if (this.dataTable) {
            const searchInput = document.querySelector('#tablaEmpleados_filter input');
            if (searchInput) {
                searchInput.value = '';
            }
            this.dataTable.page(0).draw('page');
        }
    },

    configurarEventos() {
        const btnBuscar = document.getElementById('btnBuscarEmpleados');
        if (btnBuscar) {
            btnBuscar.addEventListener('click', () => this.buscarEmpleados());
        }

        const btnLimpiar = document.getElementById('btnLimpiarFiltrosEmpleados');
        if (btnLimpiar) {
            btnLimpiar.addEventListener('click', () => this.limpiarFiltros());
        }
    },

    reinicializarEventos() {
        const btnBuscar = document.getElementById('btnBuscarEmpleados');
        if (btnBuscar) {
            const nuevoBtn = btnBuscar.cloneNode(true);
            btnBuscar.parentNode.replaceChild(nuevoBtn, btnBuscar);
            nuevoBtn.addEventListener('click', () => this.buscarEmpleados());
        }

        const btnLimpiar = document.getElementById('btnLimpiarFiltrosEmpleados');
        if (btnLimpiar) {
            const nuevoBtn = btnLimpiar.cloneNode(true);
            btnLimpiar.parentNode.replaceChild(nuevoBtn, btnLimpiar);
            nuevoBtn.addEventListener('click', () => this.limpiarFiltros());
        }

        const backButton = document.getElementById('backToReportsFromBiometrico');
        if (backButton) {
            const nuevoBtn = backButton.cloneNode(true);
            backButton.parentNode.replaceChild(nuevoBtn, backButton);
            nuevoBtn.onclick = () => {
                const reportsGrid = document.getElementById('reportsCards');
                const reportContent = document.getElementById('reportContent');
                const reportDetailContent = document.getElementById('reportDetailContent');

                if (reportsGrid) reportsGrid.style.display = 'grid';
                if (reportContent) reportContent.style.display = 'none';
                if (reportDetailContent) reportDetailContent.innerHTML = '';

                if (typeof window.initReportCards === 'function') {
                    window.initReportCards();
                }
            };
        }
    },

    mostrarLoaderEmpleados(show) {
        const tbody = document.getElementById('load_data_empleados');
        if (!tbody) return;

        if (show) {
            tbody.innerHTML = `
            <tr class="table-loader">
                <td colspan="4" class="text-center py-5">
                    <div class="spinner-custom" style="width: 40px; height: 40px; margin: 0 auto 16px;"></div>
                    <p class="text-muted">Cargando empleados...</p>
                <\/td>
            <\/tr>
        `;
        }
    },

    actualizarTotal(total) {
        const totalSpan = document.getElementById('totalEmpleados');
        if (totalSpan) {
            const totalNumero = total || 0;
            totalSpan.innerHTML = `<i class="fas fa-users"></i> Total: ${totalNumero}`;
        }
    },

    mostrarError(mensaje) {
        console.error('ERROR:', mensaje);
        if (typeof Swal !== 'undefined') {
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: mensaje,
                confirmButtonText: 'Aceptar'
            });
        } else {
            alert('Error: ' + mensaje);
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
window.verRegistrosBiometrico = function (id, usuario, nombre) {
    if (RegistrosBiometrico && typeof RegistrosBiometrico.verRegistrosBiometrico === 'function') {
        RegistrosBiometrico.verRegistrosBiometrico(id, usuario, nombre);
    } else {
        console.error('❌ RegistrosBiometrico no está inicializado');
    }
};

window.initRegistrosBiometrico = function () {
    console.log('🚀 Iniciando RegistrosBiometrico...');
    RegistrosBiometrico.init();
};

// Exportar para uso global
window.RegistrosBiometrico = RegistrosBiometrico;