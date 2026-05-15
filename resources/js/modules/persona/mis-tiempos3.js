// resources/js/modules/reportes/mis-tiempos.js

const MisTiempos = {
    dataTable: null,
    fechas: {
        inicio: '',
        fin: ''
    },
    usuarioId: null,

    async init() {
        console.log('🟢 Inicializando Mis Tiempos...');

        // ✅ Obtener ID del usuario del meta tag
        this.usuarioId = this.obtenerUsuarioId();

        if (!this.usuarioId) {
            console.error('❌ No se pudo obtener el ID del usuario');
            this.mostrarError('No se pudo identificar al usuario');
            return;
        }

        console.log('👤 Usuario ID:', this.usuarioId);

        // Establecer fechas por defecto (últimos 30 días)
        const hoy = new Date();
        const hace30Dias = new Date();
        hace30Dias.setDate(hoy.getDate() - 30);

        this.fechas.inicio = this.formatearFechaInput(hace30Dias);
        this.fechas.fin = this.formatearFechaInput(hoy);

        // Establecer valores en los inputs
        const date1Input = document.getElementById('date1');
        const date2Input = document.getElementById('date2');

        if (date1Input) date1Input.value = this.fechas.inicio;
        if (date2Input) date2Input.value = this.fechas.fin;

        // Configurar eventos
        this.configurarEventos();

        // Inicializar DataTable
        this.inicializarDataTable();
    },

    obtenerUsuarioId() {
        // ✅ Obtener del meta tag
        const metaUserId = document.querySelector('meta[name="user-id"]');
        if (metaUserId && metaUserId.content) {
            return parseInt(metaUserId.content);
        }

        // Fallback: intentar obtener de sessionStorage
        const sessionUserId = sessionStorage.getItem('UserId');
        if (sessionUserId) {
            return parseInt(sessionUserId);
        }

        return null;
    },

    inicializarDataTable() {
        const tabla = document.getElementById('tablaTiempos');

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
                    ordering: true,
                    order: [[0, 'desc']],
                    processing: false,
                    serverSide: false,
                    searching: false,
                    ajax: async (dataDraw, callback) => {
                        this.mostrarLoader(true);

                        const params = new URLSearchParams();
                        params.append('inicio', this.fechas.inicio);
                        params.append('fin', this.fechas.fin);
                        params.append('idUsuario', this.usuarioId);
                        params.append('page', 0);
                        params.append('size', 1000);

                        try {
                            // Obtener tiempo laborado
                            const tiempoLaboradoRes = await fetch(`/reporteria/registroempleado/tiempo_laborado?${params.toString()}`, {
                                headers: { 'Accept': 'application/json' }
                            });
                            const tiempoLaboradoData = await tiempoLaboradoRes.json();
                            const tiempos = tiempoLaboradoData.data || [];

                            // Obtener faltas
                            const faltasRes = await fetch(`/reporteria/registroempleado/faltas?${params.toString()}`, {
                                headers: { 'Accept': 'application/json' }
                            });
                            const faltasData = await faltasRes.json();
                            const faltas = faltasData.data || [];

                            // Obtener retardos
                            const retardosRes = await fetch(`/reporteria/registroempleado/retardos?${params.toString()}`, {
                                headers: { 'Accept': 'application/json' }
                            });
                            const retardosData = await retardosRes.json();
                            const retardos = retardosData.data || [];

                            // Combinar todos los registros
                            const registros = this.combinarRegistros(tiempos, faltas, retardos);

                            callback({
                                draw: dataDraw.draw,
                                recordsTotal: registros.length,
                                recordsFiltered: registros.length,
                                data: registros
                            });

                        } catch (error) {
                            console.error('Error cargando datos:', error);
                            callback({
                                draw: dataDraw.draw,
                                recordsTotal: 0,
                                recordsFiltered: 0,
                                data: []
                            });
                            this.mostrarError('Error de conexión: ' + error.message);
                        } finally {
                            this.mostrarLoader(false);
                        }
                    },
                    columns: [
                        { data: 'fecha', title: 'FECHA', className: 'text-center' },
                        { data: 'entrada', title: 'ENTRADA', className: 'text-center' },
                        { data: 'salida', title: 'SALIDA', className: 'text-center' },
                        { data: 'tiempoRetardo', title: 'TIEMPO RETARDO', className: 'text-center' },
                        {
                            data: 'estatus',
                            title: 'ESTATUS',
                            className: 'text-center',
                            render: (data) => this.renderizarEstatus(data)
                        },
                        {
                            data: 'horasLaboradas',
                            title: 'HORAS LABORADAS',
                            className: 'text-center',
                            render: (data) => data || '--:--:--'
                        },
                        {
                            data: null,
                            title: 'ACCIÓN',
                            className: 'text-center',
                            orderable: false,
                            render: (data, type, row) => {
                                if (row.tieneDetalle) {
                                    return `<button class="btn-accion ver-detalle" onclick="window.MisTiempos.verDetalle('${row.fecha}')" title="Ver detalles">
                                        <i class="fas fa-eye"></i>
                                    </button>`;
                                }
                                return '<span class="text-muted">-</span>';
                            }
                        }
                    ],
                    pageLength: 10,
                    lengthMenu: [[5, 10, 25, 50, 100], [5, 10, 25, 50, 100]],
                    responsive: true,
                    scrollX: true,
                    dom: '<"d-flex justify-content-between align-items-center mb-3"<"table-controls-left"l><"table-controls-right">>rt<"d-flex justify-content-between align-items-center mt-3"<"table-info"i><"table-pagination"p>>'
                });

                console.log('✅ DataTable inicializada correctamente');

            } catch (error) {
                console.error('Error inicializando DataTable:', error);
            }
        }
    },

    combinarRegistros(tiempos, faltas, retardos) {
        const registrosMap = new Map();

        // Agregar tiempos laborados
        tiempos.forEach(tiempo => {
            const fecha = tiempo.fecha;
            registrosMap.set(fecha, {
                fecha: fecha,
                entrada: this.formatearHora(tiempo.entrada),
                salida: this.formatearHora(tiempo.salida),
                horasLaboradas: tiempo.tiempoLaborado ? tiempo.tiempoLaborado.substring(0, 8) : '--:--:--',
                tiempoRetardo: '--:--:--',
                estatus: 'COMPLETO',
                tieneDetalle: true,
                tiempoData: tiempo
            });
        });

        // Agregar retardos
        retardos.forEach(retardo => {
            const fecha = retardo.fecha;
            const tiempoRetardo = retardo.tiempoRetardo ? retardo.tiempoRetardo.substring(0, 8) : '--:--:--';

            if (registrosMap.has(fecha)) {
                const registro = registrosMap.get(fecha);
                registro.tiempoRetardo = tiempoRetardo;
                registro.estatus = this.calcularEstatus(registro, retardo);
                registro.retardoData = retardo;
            } else {
                registrosMap.set(fecha, {
                    fecha: fecha,
                    entrada: this.formatearHora(retardo.horaEntrada),
                    salida: '--:--',
                    horasLaboradas: '--:--:--',
                    tiempoRetardo: tiempoRetardo,
                    estatus: 'RETARDO',
                    tieneDetalle: true,
                    retardoData: retardo
                });
            }
        });

        // Agregar faltas
        faltas.forEach(falta => {
            const fecha = falta.fecha;
            const estaJustificada = falta.justificacion === 'Justificado' || falta.justificacion === 'Justificada';

            if (registrosMap.has(fecha)) {
                const registro = registrosMap.get(fecha);
                registro.estatus = estaJustificada ? 'FALTA JUSTIFICADA' : 'FALTA';
                registro.faltaData = falta;
            } else {
                registrosMap.set(fecha, {
                    fecha: fecha,
                    entrada: '--:--',
                    salida: '--:--',
                    horasLaboradas: '--:--:--',
                    tiempoRetardo: '--:--:--',
                    estatus: estaJustificada ? 'FALTA JUSTIFICADA' : 'FALTA',
                    tieneDetalle: true,
                    faltaData: falta
                });
            }
        });

        // Convertir a array y ordenar por fecha descendente
        const registros = Array.from(registrosMap.values());
        registros.sort((a, b) => {
            const fechaA = a.fecha.split('-').reverse().join('-');
            const fechaB = b.fecha.split('-').reverse().join('-');
            return new Date(fechaB) - new Date(fechaA);
        });

        return registros;
    },

    calcularEstatus(registro, retardo) {
        if (!registro.entrada || registro.entrada === '--:--') {
            return 'FALTA';
        }
        if (retardo && retardo.tiempoRetardo) {
            return 'RETARDO';
        }
        return 'COMPLETO';
    },

    renderizarEstatus(estatus) {
        const estilos = {
            'COMPLETO': { clase: 'badge-success', icono: 'fa-check-circle', texto: 'COMPLETO' },
            'RETARDO': { clase: 'badge-warning', icono: 'fa-clock', texto: 'RETARDO' },
            'FALTA': { clase: 'badge-danger', icono: 'fa-times-circle', texto: 'FALTA' },
            'FALTA JUSTIFICADA': { clase: 'badge-info', icono: 'fa-check-double', texto: 'FALTA JUSTIFICADA' }
        };

        const estilo = estilos[estatus] || { clase: 'badge-secondary', icono: 'fa-question-circle', texto: estatus || 'DESCONOCIDO' };

        return `<span class="badge ${estilo.clase}"><i class="fas ${estilo.icono}"></i> ${estilo.texto}</span>`;
    },

    async verDetalle(fecha) {
        const modal = document.getElementById('modalDetalleRegistro');
        const content = document.getElementById('detalleRegistroContent');

        if (!modal || !content) return;

        // Buscar el registro en la tabla
        const registro = this.dataTable?.rows().data().toArray().find(r => r.fecha === fecha);
        if (!registro) return;

        let html = `
            <div class="detalle-registro">
                <div class="detalle-header">
                    <i class="fas fa-calendar-alt"></i>
                    <h4>Registro del día ${fecha}</h4>
                </div>
                <div class="detalle-body">
        `;

        // Información básica
        html += `
            <div class="detalle-grid">
                <div class="detalle-item">
                    <label><i class="fas fa-clock"></i> Entrada:</label>
                    <span>${registro.entrada || '--:--'}</span>
                </div>
                <div class="detalle-item">
                    <label><i class="fas fa-clock"></i> Salida:</label>
                    <span>${registro.salida || '--:--'}</span>
                </div>
                <div class="detalle-item">
                    <label><i class="fas fa-hourglass-half"></i> Horas Laboradas:</label>
                    <span>${registro.horasLaboradas || '--:--:--'}</span>
                </div>
        `;

        if (registro.tiempoRetardo && registro.tiempoRetardo !== '--:--:--') {
            html += `
                <div class="detalle-item">
                    <label><i class="fas fa-exclamation-triangle"></i> Tiempo Retardo:</label>
                    <span class="text-warning">${registro.tiempoRetardo}</span>
                </div>
            `;
        }

        html += `</div>`;

        // Detalles de falta si existe
        if (registro.faltaData) {
            const justificacion = registro.faltaData.justificacion || 'Sin justificar';
            const estaJustificada = justificacion === 'Justificado' || justificacion === 'Justificada';
            html += `
                <div class="detalle-seccion">
                    <h5><i class="fas fa-times-circle"></i> Detalle de Falta</h5>
                    <div class="detalle-item">
                        <label>Justificación:</label>
                        <span class="${estaJustificada ? 'text-success' : 'text-danger'}">${justificacion}</span>
                    </div>
                    ${registro.faltaData.comentarios ? `
                    <div class="detalle-item">
                        <label>Comentarios:</label>
                        <span>${this.escapeHtml(registro.faltaData.comentarios)}</span>
                    </div>
                    ` : ''}
                </div>
            `;
        }

        // Detalles de retardo si existe
        if (registro.retardoData) {
            const justificacion = registro.retardoData.justificacion || 'Sin justificar';
            const estaJustificada = justificacion === 'Justificado' || justificacion === 'Justificada';
            html += `
                <div class="detalle-seccion">
                    <h5><i class="fas fa-clock"></i> Detalle de Retardo</h5>
                    <div class="detalle-item">
                        <label>Hora entrada real:</label>
                        <span>${this.formatearHora(registro.retardoData.horaEntrada)}</span>
                    </div>
                    <div class="detalle-item">
                        <label>Tiempo retardo:</label>
                        <span class="text-warning">${registro.tiempoRetardo}</span>
                    </div>
                    <div class="detalle-item">
                        <label>Justificación:</label>
                        <span class="${estaJustificada ? 'text-success' : 'text-warning'}">${justificacion}</span>
                    </div>
                    ${registro.retardoData.comentarios ? `
                    <div class="detalle-item">
                        <label>Comentarios:</label>
                        <span>${this.escapeHtml(registro.retardoData.comentarios)}</span>
                    </div>
                    ` : ''}
                </div>
            `;
        }

        // Detalles de tiempo laborado
        if (registro.tiempoData) {
            html += `
                <div class="detalle-seccion">
                    <h5><i class="fas fa-chart-line"></i> Detalle de Jornada</h5>
                    <div class="detalle-item">
                        <label>Turno:</label>
                        <span>${registro.tiempoData.turno || 'No asignado'}</span>
                    </div>
                    <div class="detalle-item">
                        <label>Horario esperado:</label>
                        <span>${registro.tiempoData.horarioEsperado || '--:-- a --:--'}</span>
                    </div>
                </div>
            `;
        }

        html += `
                </div>
            </div>
        `;

        content.innerHTML = html;
        modal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
    },

    buscar() {
        const date1Input = document.getElementById('date1');
        const date2Input = document.getElementById('date2');

        if (date1Input && date1Input.value) {
            this.fechas.inicio = date1Input.value;
        }
        if (date2Input && date2Input.value) {
            this.fechas.fin = date2Input.value;
        }

        console.log('Buscando registros desde:', this.fechas.inicio, 'hasta:', this.fechas.fin);

        if (this.dataTable) {
            this.dataTable.ajax.reload();
        }
    },

    resetFiltros() {
        const hoy = new Date();
        const hace30Dias = new Date();
        hace30Dias.setDate(hoy.getDate() - 30);

        this.fechas.inicio = this.formatearFechaInput(hace30Dias);
        this.fechas.fin = this.formatearFechaInput(hoy);

        const date1Input = document.getElementById('date1');
        const date2Input = document.getElementById('date2');

        if (date1Input) date1Input.value = this.fechas.inicio;
        if (date2Input) date2Input.value = this.fechas.fin;

        if (this.dataTable) {
            this.dataTable.ajax.reload();
        }
    },

    async exportarExcel() {
        if (!this.dataTable) return;

        this.mostrarLoader(true);

        try {
            const data = this.dataTable.rows().data().toArray();

            const excelData = data.map(row => ({
                'FECHA': row.fecha,
                'ENTRADA': row.entrada,
                'SALIDA': row.salida,
                'TIEMPO RETARDO': row.tiempoRetardo,
                'ESTATUS': row.estatus,
                'HORAS LABORADAS': row.horasLaboradas
            }));

            const ws = XLSX.utils.json_to_sheet(excelData);
            const wb = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, ws, 'Mis Tiempos');

            XLSX.writeFile(wb, `mis_tiempos_${this.fechas.inicio}_al_${this.fechas.fin}.xlsx`);

            Swal.fire({
                icon: 'success',
                title: 'Exportado',
                text: 'Archivo exportado correctamente',
                timer: 1500,
                showConfirmButton: false
            });
        } catch (error) {
            console.error('Error exportando:', error);
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'No se pudo exportar el archivo'
            });
        } finally {
            this.mostrarLoader(false);
        }
    },

    configurarEventos() {
        const btnBuscar = document.getElementById('btn_search');
        if (btnBuscar) {
            const newBtn = btnBuscar.cloneNode(true);
            btnBuscar.parentNode.replaceChild(newBtn, btnBuscar);
            newBtn.addEventListener('click', () => this.buscar());
        }

        const btnReset = document.getElementById('btnReset');
        if (btnReset) {
            const newBtn = btnReset.cloneNode(true);
            btnReset.parentNode.replaceChild(newBtn, btnReset);
            newBtn.addEventListener('click', () => this.resetFiltros());
        }

        const btnExportar = document.getElementById('btnExportarTiempos');
        if (btnExportar) {
            const newBtn = btnExportar.cloneNode(true);
            btnExportar.parentNode.replaceChild(newBtn, btnExportar);
            newBtn.addEventListener('click', () => this.exportarExcel());
        }

        // Modal events
        const closeModal = document.getElementById('closeModalDetalle');
        const cerrarDetalle = document.getElementById('cerrarDetalle');

        if (closeModal) {
            closeModal.onclick = () => this.cerrarModal();
        }
        if (cerrarDetalle) {
            cerrarDetalle.onclick = () => this.cerrarModal();
        }

        const modal = document.getElementById('modalDetalleRegistro');
        if (modal) {
            modal.onclick = (e) => {
                if (e.target === modal) {
                    this.cerrarModal();
                }
            };
        }

        const backButton = document.getElementById('backToReportsFromTemplate');
        if (backButton) {
            const newBtn = backButton.cloneNode(true);
            backButton.parentNode.replaceChild(newBtn, backButton);
            newBtn.onclick = (e) => {
                e.preventDefault();
                if (typeof window.goBackToReportsGrid === 'function') {
                    window.goBackToReportsGrid();
                }
            };
        }
    },

    cerrarModal() {
        const modal = document.getElementById('modalDetalleRegistro');
        if (modal) {
            modal.style.display = 'none';
            document.body.style.overflow = '';
        }
    },

    mostrarLoader(show) {
        const loader = document.getElementById('tiemposLoading');
        if (loader) {
            loader.style.display = show ? 'flex' : 'none';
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
        }
    },

    formatearFechaInput(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    },

    formatearHora(hora) {
        if (!hora) return '--:--';
        return hora.substring(0, 5);
    },

    escapeHtml(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
};

// Función global para inicializar
window.initMisTiempos = function () {
    MisTiempos.init();
};

window.MisTiempos = MisTiempos;