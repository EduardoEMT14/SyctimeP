// resources/js/calendario-solicitudes.js

const CalendarioSolicitudes = {
    // Estado
    fechaReferencia: new Date(),
    vistaActual: 3,
    solicitudes: [],
    filtros: {
        tipoSolicitud: 'todos',
        fechaDesde: '',
        fechaHasta: ''
    },

    async init() {
        console.log('Inicializando calendario de solicitudes...');
        await this.cargarSolicitudes();
        this.configurarEventos();
        this.renderizar();
    },

    async cargarSolicitudes() {
        try {
            const response = await fetch('/api/solicitudes/permisos/las_mias', {
                headers: {
                    'Accept': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content
                }
            });
            this.solicitudes = await response.json();
            console.log('Solicitudes cargadas:', this.solicitudes.length);
            this.actualizarEstadisticas();
        } catch (error) {
            console.error('Error cargando solicitudes:', error);
            this.solicitudes = [];
        }
    },

    obtenerTipoEvento(nombrePermiso) {
        const nombre = (nombrePermiso || '').toLowerCase();
        if (nombre.includes('vacacion')) return 'vacacion';
        if (nombre.includes('incapacidad')) return 'incapacidad';
        return 'permiso';
    },

    filtrarSolicitudes() {
        let filtradas = [...this.solicitudes];
        
        // Filtrar por tipo
        if (this.filtros.tipoSolicitud !== 'todos') {
            filtradas = filtradas.filter(s => {
                const tipo = this.obtenerTipoEvento(s.permiso?.nombre);
                return tipo === this.filtros.tipoSolicitud;
            });
        }
        
        // Filtrar por rango de fechas
        if (this.filtros.fechaDesde) {
            const desde = new Date(this.filtros.fechaDesde);
            filtradas = filtradas.filter(s => new Date(s.fechaDesde) >= desde);
        }
        
        if (this.filtros.fechaHasta) {
            const hasta = new Date(this.filtros.fechaHasta);
            filtradas = filtradas.filter(s => new Date(s.fechaDesde) <= hasta);
        }
        
        return filtradas;
    },

    getEventoEnFecha(year, month, day) {
        const fechaStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const solicitudesFiltradas = this.filtrarSolicitudes();
        
        return solicitudesFiltradas.find(s => s.fechaDesde === fechaStr);
    },

    getSolicitudesEnRango(fechaInicio, fechaFin) {
        const inicio = new Date(fechaInicio);
        const fin = new Date(fechaFin);
        return this.filtrarSolicitudes().filter(s => {
            const fecha = new Date(s.fechaDesde);
            return fecha >= inicio && fecha <= fin;
        });
    },

    renderizar() {
        const container = document.getElementById('calendariosContainer');
        if (!container) return;

        container.className = `calendarios-container vista-${this.vistaActual}`;
        container.innerHTML = '';

        let meses = [];
        
        if (this.vistaActual === 1) {
            meses = [new Date(this.fechaReferencia)];
        } else if (this.vistaActual === 3) {
            meses = [
                new Date(this.fechaReferencia),
                new Date(this.fechaReferencia.getFullYear(), this.fechaReferencia.getMonth() + 1, 1),
                new Date(this.fechaReferencia.getFullYear(), this.fechaReferencia.getMonth() + 2, 1)
            ];
        } else {
            const year = this.fechaReferencia.getFullYear();
            for (let i = 0; i < 12; i++) {
                meses.push(new Date(year, i, 1));
            }
        }

        meses.forEach(fecha => {
            const mesCard = this.crearMesCard(fecha);
            container.appendChild(mesCard);
        });

        this.actualizarTituloPeriodo();
    },

    crearMesCard(fecha) {
        const card = document.createElement('div');
        card.className = 'calendario-card';
        
        const year = fecha.getFullYear();
        const month = fecha.getMonth();
        const nombreMes = this.getNombreMes(month);
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const firstDay = new Date(year, month, 1);
        const startDay = firstDay.getDay();
        const startOffset = startDay === 0 ? 6 : startDay - 1;
        
        card.innerHTML = `
            <div class="calendario-header">
                <h4>${nombreMes} ${year}</h4>
            </div>
            <div class="calendario-semana">
                <span>Lun</span><span>Mar</span><span>Mié</span><span>Jue</span><span>Vie</span>
                <span class="weekend">Sáb</span><span class="weekend">Dom</span>
            </div>
            <div class="calendario-dias" data-mes="${month}" data-year="${year}">
            </div>
        `;
        
        const diasContainer = card.querySelector('.calendario-dias');
        
        // Días del mes anterior
        const prevMonthDays = new Date(year, month, 0).getDate();
        for (let i = startOffset - 1; i >= 0; i--) {
            const day = prevMonthDays - i;
            diasContainer.appendChild(this.crearDia(day, month - 1, year, true));
        }
        
        // Días del mes actual
        for (let day = 1; day <= daysInMonth; day++) {
            const diaSemana = new Date(year, month, day).getDay();
            const esFinSemana = diaSemana === 0 || diaSemana === 6;
            const evento = this.getEventoEnFecha(year, month, day);
            
            diasContainer.appendChild(this.crearDia(day, month, year, false, esFinSemana, evento));
        }
        
        // Días del mes siguiente para completar
        const totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7;
        const nextMonthDays = totalCells - (startOffset + daysInMonth);
        for (let day = 1; day <= nextMonthDays; day++) {
            diasContainer.appendChild(this.crearDia(day, month + 1, year, true));
        }
        
        return card;
    },

    crearDia(day, month, year, isOtherMonth, isWeekend = false, evento = null) {
        const div = document.createElement('div');
        div.className = 'calendario-dia';
        
        if (isOtherMonth) {
            div.classList.add('disabled');
        } else {
            if (isWeekend) {
                div.classList.add('weekend');
            }
            if (evento) {
                const tipo = this.obtenerTipoEvento(evento.permiso?.nombre);
                div.classList.add('evento', tipo);
                
                // Agregar clase según estado
                if (evento.estado === 1) div.classList.add('estado-pendiente');
                else if (evento.estado === 3) div.classList.add('estado-aprobada');
                else if (evento.estado === 4) div.classList.add('estado-cancelada');
                
                div.title = `${evento.permiso?.nombre} - ${evento.textoEstado}`;
                div.onclick = () => this.mostrarDetalleEvento(evento);
            }
        }
        
        div.innerHTML = `<span class="dia-numero">${day}</span>`;
        div.dataset.fecha = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        
        return div;
    },

    mostrarDetalleEvento(evento) {
        const solicitante = evento.solicitante || {};
        const permiso = evento.permiso || {};
        
        const getBadgeEstado = () => {
            if (evento.estado === 1) return '<span class="badge" style="background: #ffc107; color: #000;">PENDIENTE</span>';
            if (evento.estado === 3) return '<span class="badge" style="background: #28a745;">APROBADA</span>';
            if (evento.estado === 4) return '<span class="badge" style="background: #6c757d;">CANCELADA</span>';
            if (evento.estado === 6) return '<span class="badge" style="background: #dc3545;">RECHAZADA</span>';
            return `<span class="badge" style="background: #6c757d;">${evento.textoEstado || 'DESCONOCIDO'}</span>`;
        };
        
        const html = `
            <div class="detalle-solicitud">
                <div class="detalle-campo">
                    <label>Empleado:</label>
                    <p><strong>${solicitante.nombre || solicitante.usuario || 'N/A'}</strong></p>
                </div>
                <div class="detalle-campo">
                    <label>Tipo:</label>
                    <p><strong>${permiso.nombre || 'N/A'}</strong></p>
                </div>
                <div class="detalle-campo">
                    <label>Fechas:</label>
                    <p><strong>${this.formatearFecha(evento.fechaDesde)} ${evento.horaDesde ? evento.horaDesde.slice(0,5) : ''} - ${this.formatearFecha(evento.fechaHasta)} ${evento.horaHasta ? evento.horaHasta.slice(0,5) : ''}</strong></p>
                </div>
                <div class="detalle-campo">
                    <label>Estado:</label>
                    <p>${getBadgeEstado()}</p>
                </div>
                ${evento.comentario ? `
                    <div class="detalle-campo">
                        <label>Motivo:</label>
                        <p>${this.escapeHtml(evento.comentario)}</p>
                    </div>
                ` : ''}
                ${evento.usuarioAutorizo ? `
                    <div class="detalle-campo">
                        <label>Autorizado por:</label>
                        <p>${evento.usuarioAutorizo.usuario || evento.usuarioAutorizo.nombre || 'Admin'} - ${this.formatearFechaHora(evento.fechaAutorizacion)}</p>
                    </div>
                ` : ''}
            </div>
        `;
        
        document.getElementById('modalEventoBody').innerHTML = html;
        document.getElementById('modalDetalleEvento').style.display = 'flex';
    },

    actualizarEstadisticas() {
        const solicitudes = this.filtrarSolicitudes();
        const total = solicitudes.length;
        const pendientes = solicitudes.filter(s => s.estado === 1).length;
        const aprobadas = solicitudes.filter(s => s.estado === 3).length;
        const canceladas = solicitudes.filter(s => s.estado === 4).length;
        
        document.getElementById('totalSolicitudes').textContent = total;
        document.getElementById('totalPendientes').textContent = pendientes;
        document.getElementById('totalAprobadas').textContent = aprobadas;
        document.getElementById('totalCanceladas').textContent = canceladas;
        
        const estadisticasDiv = document.getElementById('estadisticasCalendario');
        if (total > 0) {
            estadisticasDiv.style.display = 'flex';
        } else {
            estadisticasDiv.style.display = 'none';
        }
    },

    cambiarVista(vista) {
        this.vistaActual = vista;
        document.querySelectorAll('.vista-btn').forEach(btn => {
            btn.classList.remove('active');
            if (parseInt(btn.dataset.vista) === vista) {
                btn.classList.add('active');
            }
        });
        this.renderizar();
    },

    cambiarPeriodo(delta) {
        if (this.vistaActual === 1) {
            this.fechaReferencia.setMonth(this.fechaReferencia.getMonth() + delta);
        } else if (this.vistaActual === 3) {
            this.fechaReferencia.setMonth(this.fechaReferencia.getMonth() + delta);
        } else {
            this.fechaReferencia.setFullYear(this.fechaReferencia.getFullYear() + delta);
        }
        this.renderizar();
    },

    irAHoy() {
        this.fechaReferencia = new Date();
        this.renderizar();
    },

    actualizarTituloPeriodo() {
        const tituloSpan = document.getElementById('periodoTitulo');
        if (!tituloSpan) return;
        
        if (this.vistaActual === 1) {
            tituloSpan.textContent = `${this.getNombreMes(this.fechaReferencia.getMonth())} ${this.fechaReferencia.getFullYear()}`;
        } else if (this.vistaActual === 3) {
            const inicio = new Date(this.fechaReferencia);
            const fin = new Date(this.fechaReferencia);
            fin.setMonth(fin.getMonth() + 2);
            tituloSpan.textContent = `${this.getNombreMes(inicio.getMonth())} - ${this.getNombreMes(fin.getMonth())} ${fin.getFullYear()}`;
        } else {
            tituloSpan.textContent = `Año ${this.fechaReferencia.getFullYear()}`;
        }
    },

    aplicarFiltros() {
        this.filtros.tipoSolicitud = document.getElementById('calendarioTipoSolicitud')?.value || 'todos';
        this.filtros.fechaDesde = document.getElementById('fechaDesde')?.value || '';
        this.filtros.fechaHasta = document.getElementById('fechaHasta')?.value || '';
        
        this.actualizarEstadisticas();
        this.renderizar();
    },

    limpiarFiltros() {
        document.getElementById('calendarioTipoSolicitud').value = 'todos';
        document.getElementById('fechaDesde').value = '';
        document.getElementById('fechaHasta').value = '';
        
        this.filtros = {
            tipoSolicitud: 'todos',
            fechaDesde: '',
            fechaHasta: ''
        };
        
        this.actualizarEstadisticas();
        this.renderizar();
    },

    cerrarModal() {
        document.getElementById('modalDetalleEvento').style.display = 'none';
    },

    volver() {
        const template = document.getElementById('administrarSolicitudesTemplate');
        const personaDetailContent = document.getElementById('personaDetailContent');
        
        if (template && personaDetailContent) {
            personaDetailContent.innerHTML = template.innerHTML;
            setTimeout(() => {
                if (typeof window.initAdminSolicitudes === 'function') {
                    window.initAdminSolicitudes();
                }
            }, 100);
        }
    },

    getNombreMes(month) {
        const meses = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
        return meses[month];
    },

    formatearFecha(fecha) {
        if (!fecha) return '';
        const partes = fecha.split('-');
        return `${partes[2]}/${partes[1]}/${partes[0]}`;
    },

    formatearFechaHora(fecha) {
        if (!fecha) return '';
        return new Date(fecha).toLocaleString('es-MX');
    },

    escapeHtml(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    },

    configurarEventos() {
        // Vistas
        document.querySelectorAll('.vista-btn').forEach(btn => {
            btn.addEventListener('click', () => this.cambiarVista(parseInt(btn.dataset.vista)));
        });
        
        // Navegación
        document.getElementById('btnMesAnterior')?.addEventListener('click', () => this.cambiarPeriodo(-1));
        document.getElementById('btnMesSiguiente')?.addEventListener('click', () => this.cambiarPeriodo(1));
        document.getElementById('btnHoy')?.addEventListener('click', () => this.irAHoy());
        
        // Filtros
        document.getElementById('btnAplicarFiltros')?.addEventListener('click', () => this.aplicarFiltros());
        document.getElementById('btnLimpiarFiltros')?.addEventListener('click', () => this.limpiarFiltros());
        
        // Modal
        document.getElementById('closeModalEvento')?.addEventListener('click', () => this.cerrarModal());
        document.getElementById('btnCerrarEvento')?.addEventListener('click', () => this.cerrarModal());
        
        // Cerrar modal al hacer clic fuera
        window.addEventListener('click', (e) => {
            const modal = document.getElementById('modalDetalleEvento');
            if (e.target === modal) this.cerrarModal();
        });
        
        // Volver
        document.getElementById('cancelarSolicitudCalendario')?.addEventListener('click', () => this.volver());
        document.getElementById('backToPersonaGrid')?.addEventListener('click', () => this.volver());
    }
};

// Función global para inicializar
window.initCalendarioSolicitudes = function() {
    CalendarioSolicitudes.init();
};