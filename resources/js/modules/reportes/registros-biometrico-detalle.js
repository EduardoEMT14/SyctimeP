// resources/js/reportes/registros-biometrico-detalle.js

const RegistrosBiometricoDetalle = {
    idEmpleado: null,
    nombreEmpleado: null,
    dataTable: null,
    fechaInicio: '',
    fechaFin: '',

    init(idEmpleado, nombreEmpleado, fechaInicio, fechaFin) {
        this.idEmpleado = idEmpleado;
        this.nombreEmpleado = nombreEmpleado;
        this.fechaInicio = fechaInicio;
        this.fechaFin = fechaFin;

        // Configurar eventos
        this.configurarEventos();

        // Establecer fechas en los inputs
        const date1Input = document.getElementById('date1Biometrico');
        const date2Input = document.getElementById('date2Biometrico');

        if (date1Input) date1Input.value = fechaInicio;
        if (date2Input) date2Input.value = fechaFin;

        // Mostrar nombre del empleado
        const empleadoNombreSpan = document.getElementById('empleadoNombreBiometrico');
        if (empleadoNombreSpan) {
            empleadoNombreSpan.textContent = nombreEmpleado;
        }

        // Inicializar DataTable
        this.inicializarDataTable();
    },

    inicializarDataTable() {
        const tabla = document.getElementById('tablaRegistrosBiometrico');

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
                        zeroRecords: 'No se encontraron registros biométricos'
                    },
                    searching: false,
                    ordering: false,
                    order: [[2, 'asc'], [3, 'asc']], // Ordenar por fecha y luego hora
                    processing: false,
                    serverSide: true,
                    ajax: (dataDraw, callback, settings) => {
                        this.mostrarLoaderRegistros(true);

                        const params = new URLSearchParams();
                        params.append('page', Math.floor(dataDraw.start / dataDraw.length));
                        params.append('size', dataDraw.length);
                        params.append('inicio', this.fechaInicio);
                        params.append('idUsuario', this.idEmpleado);

                        if (this.fechaFin) {
                            params.append('fin', this.fechaFin);
                        }

                        const url = `/reporteria/registroempleado/registro_biometrico/usuario?${params.toString()}`;

                        console.log('📡 Llamando a:', url);

                        fetch(url, {
                            headers: {
                                'Accept': 'application/json',
                                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content
                            }
                        })
                            .then(response => response.json())
                            .then(data => {
                                let registros = [];
                                let totalRegistros = 0;

                                if (data.success && data.data) {
                                    registros = data.data;
                                    totalRegistros = data.pagination?.totalRegistros || registros.length;
                                }

                                callback({
                                    draw: dataDraw.draw,
                                    recordsTotal: totalRegistros,
                                    recordsFiltered: totalRegistros,
                                    data: registros.map(registro => ({
                                        num_empleado: registro.num_empleado || '-',
                                        nombre: registro.nombre || '-',
                                        fecha: registro.fecha || '-',
                                        hora: registro.hora || '-',
                                        dispositivo: registro.dispositivo || '-',
                                        texto: this.getBadgeTexto(registro.texto)
                                    }))
                                });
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
                                this.mostrarLoaderRegistros(false);
                            });
                    },
                    columns: [
                        { data: 'num_empleado', title: 'NÚMERO EMPLEADO' },
                        { data: 'nombre', title: 'NOMBRE' },
                        { data: 'fecha', title: 'FECHA' },
                        { data: 'hora', title: 'HORA' },
                        { data: 'dispositivo', title: 'DISPOSITIVO' },
                        { data: 'texto', title: 'ESTADO' }
                    ],
                    pageLength: 20,
                    lengthMenu: [[10, 20, 50, 100], [10, 20, 50, 100]],
                    responsive: true,
                    scrollX: true,
                    dom: '<"d-flex justify-content-between align-items-center mb-3"<"table-controls-left"l><"table-controls-right"f>>rt<"d-flex justify-content-between align-items-center mt-3"<"table-info"i><"table-pagination"p>>'
                });
            } catch (error) {
                console.error('Error inicializando DataTable:', error);
            }
        }
    },

    getBadgeTexto(texto) {
        if (!texto) return '<span class="badge bg-secondary">Desconocido</span>';

        const textoLower = texto.toLowerCase();
        if (textoLower === 'procesado') {
            return '<span class="badge bg-success"><i class="fas fa-check-circle"></i> Procesado</span>';
        } else if (textoLower === 'pendiente') {
            return '<span class="badge bg-warning"><i class="fas fa-clock"></i> Pendiente</span>';
        } else if (textoLower === 'error') {
            return '<span class="badge bg-danger"><i class="fas fa-exclamation-circle"></i> Error</span>';
        }
        return `<span class="badge bg-secondary">${this.escapeHtml(texto)}</span>`;
    },

    aplicarFiltrosFechas() {
        const date1Input = document.getElementById('date1Biometrico');
        const date2Input = document.getElementById('date2Biometrico');

        if (date1Input && date1Input.value) {
            this.fechaInicio = date1Input.value;
        }
        if (date2Input && date2Input.value) {
            this.fechaFin = date2Input.value;
        }

        // Recargar DataTable con nuevas fechas
        if (this.dataTable) {
            this.dataTable.ajax.reload();
        }
    },

    mostrarLoaderRegistros(show) {
        const tbody = document.getElementById('load_data_registros_biometrico');
        if (!tbody) return;

        if (show) {
            tbody.innerHTML = `
            <tr class="table-loader">
                <td colspan="6" class="text-center py-5">
                    <div class="spinner-custom" style="width: 40px; height: 40px; margin: 0 auto 16px;"></div>
                    <p class="text-muted">Cargando registros biométricos...</p>
                </td>
            </tr>
        `;
        }
    },

    configurarEventos() {
        // Botón aplicar fechas
        const btnAplicarFechas = document.getElementById('btnAplicarFechasBiometrico');
        if (btnAplicarFechas) {
            const newBtn = btnAplicarFechas.cloneNode(true);
            btnAplicarFechas.parentNode.replaceChild(newBtn, btnAplicarFechas);
            newBtn.addEventListener('click', () => this.aplicarFiltrosFechas());
        }

        // ✅ Botón volver - USAR LA NUEVA FUNCIÓN
        const backButton = document.getElementById('backToEmpleadosFromBiometrico');
        if (backButton) {
            const newBtn = backButton.cloneNode(true);
            backButton.parentNode.replaceChild(newBtn, backButton);
            newBtn.onclick = (e) => {
                e.preventDefault();
                if (typeof window.volverATablaBiometrico === 'function') {
                    window.volverATablaBiometrico();
                } else {
                    console.error('❌ window.volverATablaBiometrico no está definida');
                }
            };
        }
    },

    mostrarError(mensaje) {
        console.error('ERROR:', mensaje);
        const errorContainer = document.getElementById('errorContainerBiometricoDetalle');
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

    escapeHtml(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
};

// Función global para volver a la tabla de empleados (lista principal)
window.volverATablaBiometrico = async function () {
    console.log('🔄 Volviendo a la tabla de empleados biométricos...');

    // Obtener el template principal (el que tiene la tabla de empleados)
    const template = document.getElementById('preregistrosTemplate');
    const reportContent = document.getElementById('reportContent');
    const reportDetailContent = document.getElementById('reportDetailContent');

    if (template && reportContent && reportDetailContent) {
        // Restaurar el contenido del template
        reportDetailContent.innerHTML = template.innerHTML;
        reportContent.style.display = 'block';

        // Reinicializar el módulo de registros biométricos
        if (typeof window.initRegistrosBiometrico === 'function') {
            window.initRegistrosBiometrico();
        } else {
            console.error('❌ initRegistrosBiometrico no está definida');
            // Fallback: inicializar directamente
            if (window.RegistrosBiometrico && typeof window.RegistrosBiometrico.init === 'function') {
                window.RegistrosBiometrico.init();
            }
        }
    } else {
        console.error('❌ No se encontró el template o contenedores necesarios');
    }
};

// Funciones globales
window.initRegistrosBiometricoDetalle = function (idEmpleado, nombreEmpleado, fechaInicio, fechaFin) {
    RegistrosBiometricoDetalle.init(idEmpleado, nombreEmpleado, fechaInicio, fechaFin);
};