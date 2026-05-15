// =============================================
// MIS TIEMPOS - CONTROLADOR CON TABLA NORMAL
// =============================================

const MisTiempos = {
    fechas: {
        inicio: '',
        fin: ''
    },
    usuarioId: null,
    pestaniaActual: 'exitosos',
    registrosCompletos: [],

    async init() {
        console.log('🟢 Inicializando Mis Tiempos...');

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

        // Cargar datos iniciales
        await this.cargarRegistros();
    },

    obtenerUsuarioId() {
        const metaUserId = document.querySelector('meta[name="user-id"]');
        if (metaUserId && metaUserId.content) {
            return parseInt(metaUserId.content);
        }

        const metaIdUsuario = document.querySelector('meta[name="IdUsuario"]');
        if (metaIdUsuario && metaIdUsuario.content) {
            return parseInt(metaIdUsuario.content);
        }

        const sessionUserId = sessionStorage.getItem('UserId');
        if (sessionUserId) {
            return parseInt(sessionUserId);
        }

        return null;
    },

    // =============================================
    // CARGA DE REGISTROS
    // =============================================

    async cargarRegistros() {
        if (!this.fechas.inicio || !this.fechas.fin) {
            this.mostrarError('Seleccione ambas fechas para buscar');
            return;
        }

        this.mostrarLoader(true);

        try {
            const params = new URLSearchParams();
            params.append('inicio', this.fechas.inicio);
            params.append('fin', this.fechas.fin);
            params.append('idUsuario', this.usuarioId);
            params.append('page', 0);
            params.append('size', 1000);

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
            this.registrosCompletos = this.combinarRegistros(tiempos, faltas, retardos);

            // Actualizar contadores
            this.actualizarContadores();

            // Renderizar tabla según pestaña activa
            this.renderizarTabla();

        } catch (error) {
            console.error('Error cargando datos:', error);
            this.mostrarError('Error de conexión: ' + error.message);
            this.renderizarTablaVacia();
        } finally {
            this.mostrarLoader(false);
        }
    },

    // =============================================
    // COMBINACIÓN DE REGISTROS
    // =============================================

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

    // =============================================
    // PESTAÑAS Y FILTROS
    // =============================================

    cambiarPestania(pestania) {
        this.pestaniaActual = pestania;

        // Actualizar UI de las pestañas
        document.querySelectorAll('.stat-tab').forEach(tab => {
            tab.classList.remove('active');
            if (tab.getAttribute('data-tab') === pestania) {
                tab.classList.add('active');
            }
        });

        // Renderizar tabla con el nuevo filtro
        this.renderizarTabla();
    },

    filtrarPorPestania() {
        if (!this.registrosCompletos || this.registrosCompletos.length === 0) return [];

        switch (this.pestaniaActual) {
            case 'exitosos':
                return this.registrosCompletos.filter(r =>
                    r.estatus === 'COMPLETO' ||
                    r.estatus === 'EXITOSO' ||
                    (r.horasLaboradas !== '--:--:--' && r.estatus !== 'FALTA' && r.estatus !== 'RETARDO' && r.estatus !== 'FALTA JUSTIFICADA')
                );
            case 'faltas':
                return this.registrosCompletos.filter(r =>
                    r.estatus === 'FALTA' || r.estatus === 'FALTA JUSTIFICADA'
                );
            case 'retardos':
                return this.registrosCompletos.filter(r =>
                    r.estatus === 'RETARDO'
                );
            default:
                return this.registrosCompletos;
        }
    },

    actualizarContadores() {
        const exitosos = this.registrosCompletos.filter(r =>
            r.estatus === 'COMPLETO' || r.estatus === 'EXITOSO'
        ).length;

        const faltas = this.registrosCompletos.filter(r =>
            r.estatus === 'FALTA' || r.estatus === 'FALTA JUSTIFICADA'
        ).length;

        const retardos = this.registrosCompletos.filter(r =>
            r.estatus === 'RETARDO'
        ).length;

        const countExitosos = document.getElementById('countExitosos');
        const countFaltas = document.getElementById('countFaltas');
        const countRetardos = document.getElementById('countRetardos');

        if (countExitosos) countExitosos.textContent = exitosos;
        if (countFaltas) countFaltas.textContent = faltas;
        if (countRetardos) countRetardos.textContent = retardos;
    },

    // =============================================
    // RENDERIZADO DE TABLA
    // =============================================

    renderizarTabla() {
        const tbody = document.getElementById('load_data');
        if (!tbody) return;

        const registrosFiltrados = this.filtrarPorPestania();

        if (registrosFiltrados.length === 0) {
            this.renderizarTablaVacia();
            return;
        }

        tbody.innerHTML = registrosFiltrados.map(reg => `
            <tr>
                <td class="text-center">${this.formatearFecha(reg.fecha)}</td>
                <td class="text-center">${reg.entrada || '--:--'}</td>
                <td class="text-center">${reg.salida || '--:--'}</td>
                <td class="text-center ${reg.tiempoRetardo !== '--:--:--' ? 'text-danger' : ''}">
                    ${reg.tiempoRetardo !== '--:--:--' ? reg.tiempoRetardo : '--:--:--'}
                </td>
                <td class="text-center">
                    ${this.renderizarEstatus(reg.estatus)}
                </td>
                <td class="text-center">${reg.horasLaboradas || '--:--:--'}</td>
                <td class="text-center">
                    <button class="btn-ver-detalle" onclick="MisTiempos.verDetalle('${reg.fecha}')">
                        <i class="fas fa-eye"></i> Ver
                    </button>
                </td>
            </tr>
        `).join('');
    },

    renderizarTablaVacia() {
        const tbody = document.getElementById('load_data');
        if (tbody) {
            let mensaje = '';
            switch (this.pestaniaActual) {
                case 'exitosos':
                    mensaje = 'No hay registros exitosos en el período seleccionado';
                    break;
                case 'faltas':
                    mensaje = 'No hay faltas en el período seleccionado';
                    break;
                case 'retardos':
                    mensaje = 'No hay retardos en el período seleccionado';
                    break;
                default:
                    mensaje = 'No hay registros en el período seleccionado';
            }

            tbody.innerHTML = `
                <tr>
                    <td colspan="7" class="text-center py-5">
                        <i class="fas fa-info-circle fa-3x text-muted mb-3"></i>
                        <p class="text-muted">${mensaje}</p>
                    </td>
                </tr>
            `;
        }
    },

    renderizarEstatus(estatus) {
        const estilos = {
            'COMPLETO': { clase: 'badge-success', icono: 'fa-check-circle', texto: 'COMPLETO' },
            'EXITOSO': { clase: 'badge-success', icono: 'fa-check-circle', texto: 'EXITOSO' },
            'RETARDO': { clase: 'badge-warning', icono: 'fa-clock', texto: 'RETARDO' },
            'FALTA': { clase: 'badge-danger', icono: 'fa-times-circle', texto: 'FALTA' },
            'FALTA JUSTIFICADA': { clase: 'badge-info', icono: 'fa-check-double', texto: 'FALTA JUSTIFICADA' }
        };

        const estilo = estilos[estatus] || { clase: 'badge-secondary', icono: 'fa-question-circle', texto: estatus || 'DESCONOCIDO' };

        return `<span class="badge ${estilo.clase}"><i class="fas ${estilo.icono}"></i> ${estilo.texto}</span>`;
    },

    // =============================================
    // DETALLE DE REGISTRO
    // =============================================

    async verDetalle(fecha) {
        const modal = document.getElementById('modalDetalleRegistro');
        const content = document.getElementById('detalleRegistroContent');

        if (!modal || !content) return;

        const registro = this.registrosCompletos.find(r => r.fecha === fecha);
        if (!registro) return;

        let html = `
            <div class="detalle-registro">
                <div class="detalle-header">
                    <i class="fas fa-calendar-alt"></i>
                    <h4>Registro del día ${this.formatearFecha(fecha)}</h4>
                </div>
                <div class="detalle-body">
        `;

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

    // =============================================
    // BÚSQUEDA Y FILTROS
    // =============================================

    async buscar() {
        const date1Input = document.getElementById('date1');
        const date2Input = document.getElementById('date2');

        if (date1Input && date1Input.value) {
            this.fechas.inicio = date1Input.value;
        }
        if (date2Input && date2Input.value) {
            this.fechas.fin = date2Input.value;
        }

        console.log('Buscando registros desde:', this.fechas.inicio, 'hasta:', this.fechas.fin);
        await this.cargarRegistros();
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

        this.cargarRegistros();
    },

    // =============================================
    // EXPORTAR A EXCEL
    // =============================================

    async exportarExcel() {
        const registros = this.filtrarPorPestania();

        if (registros.length === 0) {
            this.mostrarError('No hay datos para exportar');
            return;
        }

        this.mostrarLoader(true);

        try {
            const excelData = registros.map(row => ({
                'FECHA': this.formatearFecha(row.fecha),
                'ENTRADA': row.entrada,
                'SALIDA': row.salida,
                'TIEMPO RETARDO': row.tiempoRetardo !== '--:--:--' ? row.tiempoRetardo : '',
                'ESTATUS': row.estatus,
                'HORAS LABORADAS': row.horasLaboradas
            }));

            const ws = XLSX.utils.json_to_sheet(excelData);
            const wb = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, ws, `Mis_Tiempos_${this.pestaniaActual}`);

            XLSX.writeFile(wb, `mis_tiempos_${this.pestaniaActual}_${this.fechas.inicio}_al_${this.fechas.fin}.xlsx`);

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

    // =============================================
    // CONFIGURACIÓN DE EVENTOS
    // =============================================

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
    },

    cerrarModal() {
        const modal = document.getElementById('modalDetalleRegistro');
        if (modal) {
            modal.style.display = 'none';
            document.body.style.overflow = '';
        }
    },

    // =============================================
    // FUNCIONES AUXILIARES
    // =============================================

    formatearFecha(fecha) {
        if (!fecha) return '---';
        const partes = fecha.split('-');
        if (partes.length === 3) {
            return `${partes[2]}/${partes[1]}/${partes[0]}`;
        }
        return fecha;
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
    }
};

// =============================================
// FUNCIONES GLOBALES
// =============================================

window.initMisTiempos = function () {
    MisTiempos.init();
};

window.MisTiempos = MisTiempos;