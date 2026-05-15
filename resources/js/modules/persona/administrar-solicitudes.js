const AdministrarSolicitudes = {
    tipoActual: 'permisos',
    userType: null,
    solicitudesPermisos: [],
    solicitudesVacaciones: [],  // Nueva propiedad
    solicitudesCambios: [],
    misSolicitudes: [],
    solicitudSeleccionada: null,
    dataTablePermisos: null,
    dataTableCambios: null,
    dataTableMisSolicitudes: null,

    async init() {
        this.userType = document.querySelector('meta[name="user-type"]')?.content;
        if (this.userType === '1' || this.userType === '2') {
            await this.initAdminView();
        } else {
            await this.initEmpleadoView();
        }
        this.configurarEventos();
    },

    getBadgeTipoSolicitud(tipo) {
        const config = {
            'permiso': 'bg-warning',
            'vacacion': 'bg-success',
            'cambio': 'bg-info'
        };
        const textos = {
            'permiso': 'PERMISO',
            'vacacion': 'VACACIONES',
            'cambio': 'CAMBIO DATOS'
        };
        const clase = config[tipo] || 'bg-secondary';
        return `<span class="badge ${clase}">${textos[tipo] || tipo.toUpperCase()}</span>`;
    },

    getBadgeEstadoPermiso(estado) {
        const config = {
            1: 'bg-info',
            2: 'bg-success',
            3: 'bg-success',
            4: 'bg-warning',
            5: 'bg-secondary',
            6: 'bg-danger'
        };
        const textos = {
            1: 'PENDIENTE', 2: 'APROBADA', 3: 'AUTORIZADA',
            4: 'CANCELADA', 5: 'VENCIDO', 6: 'NO AUTORIZADA'
        };
        const clase = config[estado] || 'bg-secondary';
        const texto = textos[estado] || 'DESCONOCIDO';
        return `<span class="badge ${clase}">${texto}</span>`;
    },

    getBadgeEstadoCambio(estado) {
        const config = {
            0: 'bg-info', 1: 'bg-success', 2: 'bg-danger', 3: 'bg-warning', 4: 'bg-secondary'
        };
        const textos = {
            0: 'PENDIENTE', 1: 'APROBADO', 2: 'RECHAZADO', 3: 'CANCELADO', 4: 'VENCIDO'
        };
        const clase = config[estado] || 'bg-secondary';
        const texto = textos[estado] || 'DESCONOCIDO';
        return `<span class="badge ${clase}">${texto}</span>`;
    },

    getBadgeEstadoCambioTexto(textoEstado) {
        const config = {
            'PENDIENTE': 'bg-info', 'PROCESADO': 'bg-success', 'APROBADO': 'bg-success',
            'RECHAZADO': 'bg-danger', 'CANCELADO': 'bg-secondary', 'VENCIDO': 'bg-secondary'
        };
        const clase = config[textoEstado] || 'bg-secondary';
        return `<span class="badge ${clase}">${textoEstado || 'DESCONOCIDO'}</span>`;
    },

    async initAdminView() {
        document.getElementById('solicitudesTitulo').textContent = 'Administrar Solicitudes';
        document.getElementById('solicitudesSubtitulo').innerHTML = '<i class="fas fa-tasks"></i> Gestionar permisos, vacaciones y cambios de datos';
        document.getElementById('tabsContainer').style.display = 'block';
        document.getElementById('btnNuevaSolicitudContainer').style.display = 'none';
        document.getElementById('contenidoMisSolicitudes').style.display = 'none';
        document.getElementById('contenidoPermisos').style.display = 'block';
        document.getElementById('contenidoCambios').style.display = 'none';
        await this.cargarSolicitudesPermisos();
        await this.cargarSolicitudesVacaciones();
        await this.cargarSolicitudesCambios();
    },

    async initEmpleadoView() {
        document.getElementById('solicitudesTitulo').textContent = 'Mis Solicitudes';
        document.getElementById('solicitudesSubtitulo').innerHTML = '<i class="fas fa-history"></i> Historial de tus solicitudes';
        document.getElementById('tabsContainer').style.display = 'none';
        document.getElementById('btnNuevaSolicitudContainer').style.display = 'block';
        document.getElementById('contenidoPermisos').style.display = 'none';
        document.getElementById('contenidoCambios').style.display = 'none';
        document.getElementById('contenidoMisSolicitudes').style.display = 'block';
        await this.cargarMisSolicitudes();
    },

    async cargarSolicitudesPermisos() {
        const tbody = document.getElementById('solicitudes-permisos-data');
        if (!tbody) return;

        tbody.innerHTML = `<tr><td colspan="8" class="text-center py-4"><i class="fas fa-spinner fa-spin"></i><p>Cargando...</p><\/td>\/学到了`;

        try {
            const response = await fetch('/api/solicitudes/permisos/por_autorizar', {
                headers: {
                    'Accept': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content
                }
            });
            this.solicitudesPermisos = await response.json();
        } catch {
            this.solicitudesPermisos = [];
        }
    },

    async cargarSolicitudesVacaciones() {
        try {
            const response = await fetch('/api/solicitudes/vacaciones/por_autorizar', {
                headers: {
                    'Accept': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content
                }
            });
            this.solicitudesVacaciones = await response.json();
            this.renderizarTablaPermisos();
            this.actualizarBadgePermisos();
        } catch {
            this.solicitudesVacaciones = [];
            this.renderizarTablaPermisos();
        }
    },
    renderizarTablaPermisos() {
        const tbody = document.getElementById('solicitudes-permisos-data');
        if (!tbody) return;

        const todasSolicitudes = [
            ...(this.solicitudesPermisos || []).map(s => ({ ...s, tipo: 'permiso' })),
            ...(this.solicitudesVacaciones || []).map(s => ({ ...s, tipo: 'vacacion' }))
        ];

        // Si no hay datos, mostrar mensaje y NO inicializar DataTables
        if (!todasSolicitudes.length) {
            tbody.innerHTML = `<tr><td colspan="8" class="text-center py-4"><i class="fas fa-inbox"></i><p>No hay solicitudes pendientes</p><\/td>\/<tr>`;
            // Destruir DataTable si existe
            if (this.dataTablePermisos) {
                this.dataTablePermisos.destroy();
                this.dataTablePermisos = null;
            }
            return;
        }

        tbody.innerHTML = todasSolicitudes.map(s => {
            // Celda de ACCIONES (común para ambos)
            let accionesCell = '';

            if (s.tipo === 'permiso') {
                accionesCell = `<td class="text-center">
                <button class="btn-accion editar" onclick="AdministrarSolicitudes.verDetallePermiso(${s.idSolicitudPermisos})" title="Ver detalle">
                    <i class="fas fa-eye"></i>
                </button>
            </td>`;
            } else {
                accionesCell = `<td class="text-center">
                <button class="btn-accion editar" onclick="AdministrarSolicitudes.verDetalleVacacion(${s.idSolicitudVacaciones})" title="Ver detalle">
                    <i class="fas fa-eye"></i>
                </button>
            </td>`;
            }

            if (s.tipo === 'permiso') {
                const solicitante = s.solicitante || {};
                const permiso = s.permiso || {};
                return `
                <tr>
                    <td>${this.escapeHtml(solicitante.usuario || '')}</td>
                    <td>${this.escapeHtml(solicitante.nombre || '')}</td>
                    <td>${this.escapeHtml(permiso.nombre || '')}</td>
                    <td>${this.formatearFecha(s.fechaDesde)} ${s.horaDesde ? s.horaDesde.slice(0, 5) : ''}</td>
                    <td>${this.formatearFecha(s.fechaHasta)} ${s.horaHasta ? s.horaHasta.slice(0, 5) : ''}</td>
                    <td class="text-center">${this.calcularDias(s.fechaDesde, s.fechaHasta)}</td>
                    <td>${this.getBadgeEstadoPermiso(s.estado)}</td>
                    ${accionesCell}
                </tr>
            `;
            } else {
                // Vacaciones
                const solicitante = s.solicitante || {};
                return `
                <tr>
                    <td>${this.escapeHtml(solicitante.usuario || '')}</td>
                    <td>${this.escapeHtml(solicitante.nombre || '')}</td>
                    <td>VACACIONES</td>
                    <td>${this.formatearFecha(s.fechaDesde)}</td>
                    <td>${this.formatearFecha(s.fechaHasta)}</td>
                    <td class="text-center">${this.calcularDias(s.fechaDesde, s.fechaHasta)}</td>
                    <td>${this.getBadgeEstadoPermiso(s.estado)}</td>
                    ${accionesCell}
                </tr>
            `;
            }
        }).join('');

        this.inicializarDataTable('#tablaSolicitudesPermisos', 7);
    },

    async cargarSolicitudesCambios() {
        const tbody = document.getElementById('solicitudes-cambios-data');
        if (!tbody) return;
        tbody.innerHTML = `<td colspan="6" class="text-center py-4"><i class="fas fa-spinner fa-spin"></i><p>Cargando...</p>`;
        try {
            const token = document.querySelector('meta[name="api-token"]')?.content || localStorage.getItem('jwt_token');
            const response = await fetch('/api/buscar/usuarios/subordinados/cambios', {
                headers: {
                    'Accept': 'application/json',
                    'Authorization': token ? `Bearer ${token}` : '',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content
                }
            });
            this.solicitudesCambios = await response.json();
            this.renderizarTablaCambios();
            this.actualizarBadgeCambios();
        } catch {
            this.solicitudesCambios = [];
            this.renderizarTablaCambios();
        }
    },

    extraerCamposPendientes(datosPersonales) {
        if (!datosPersonales) return [];
        const nombresCampos = {
            'estadoCivil': 'Estado Civil', 'telefonoCelular': 'Teléfono', 'correoPersonal': 'Correo',
            'nombre': 'Nombre', 'apellidoPaterno': 'Apellido Paterno', 'apellidoMaterno': 'Apellido Materno',
            'fechaNacimiento': 'Fecha Nacimiento', 'curp': 'CURP', 'rfc': 'RFC', 'nss': 'NSS', 'genero': 'Género',
            'tipoSangre': 'Tipo Sangre', 'estudio': 'Escolaridad', 'nombreContactoEmergencia': 'Contacto Emergencia',
            'parentescoEmergencia': 'Parentesco', 'telefonoEmergencia': 'Tel. Emergencia',
            'calleDomicilio': 'Calle', 'codigoPostal': 'Código Postal', 'pais': 'País', 'estado': 'Estado',
            'ciudad': 'Ciudad', 'colonia': 'Colonia', 'paisNacimiento': 'País de Nacimiento'
        };

        return Object.entries(datosPersonales)
            .filter(([_, v]) => {
                // Solo mostrar si estado NO ES NULL (hay solicitud)
                if (v?.estado === null || v?.estado === undefined) return false;
                // Y que tenga un valor en despues (el cambio solicitado)
                const tieneDespues = v.despues !== null && v.despues !== undefined && v.despues !== '';
                return tieneDespues;
            })
            .map(([campo]) => nombresCampos[campo] || campo);
    },

    renderizarTablaCambios() {
        const tbody = document.getElementById('solicitudes-cambios-data');
        if (!tbody) return;

        const solicitudesValidas = (this.solicitudesCambios || []).filter(s => {
            const camposPendientes = this.extraerCamposPendientes(s.datosPersonales);
            return camposPendientes.length > 0;
        });

        if (!solicitudesValidas.length) {
            tbody.innerHTML = `<td colspan="6" class="text-center py-4"><i class="fas fa-inbox"></i><p>No hay solicitudes de cambio pendientes</p>`;
            this.inicializarDataTable('#tablaSolicitudesCambios', 5);
            return;
        }

        tbody.innerHTML = solicitudesValidas.map(s => {
            const camposPendientes = this.extraerCamposPendientes(s.datosPersonales);
            return `
                <tr>
                    <td>${this.escapeHtml(s.usuario || '')}</td>
                    <td>${this.escapeHtml(s.nombre || '')}</td>
                    <td>${camposPendientes.map(c => `<span class="campo-badge">${c}</span>`).join('')}</td>
                    <td>${this.formatearFechaHora(s.fechaSolicitud)}</td>
                    <td>${this.getBadgeEstadoCambio(this.obtenerEstadoCambio(s.datosPersonales))}</td>
                    <td class="text-center">
                        <button class="btn-accion editar" onclick="AdministrarSolicitudes.verDetalleCambio(${s.idCambio})" title="Ver detalle">
                            <i class="fas fa-eye"></i>
                        </button>
                    </td>
                </tr>
            `;
        }).join('');

        this.inicializarDataTable('#tablaSolicitudesCambios', 5);
    },

    obtenerEstadoCambio(datosPersonales) {
        if (!datosPersonales) return 4;
        for (const valor of Object.values(datosPersonales)) {
            // Solo considerar si estado NO ES NULL
            if (valor?.estado !== null && valor?.estado !== undefined && valor.estado === 0) {
                return 0;
            }
        }
        return 1;
    },

    async cargarMisSolicitudes() {
        try {
            const [permisosRes, cambiosRes, vacacionesRes] = await Promise.all([
                fetch('/api/solicitudes/permisos/las_mias', {
                    headers: { 'Accept': 'application/json', 'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content }
                }),
                fetch('/api/buscar/usuarios/mis_cambios', {
                    headers: { 'Accept': 'application/json', 'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content }
                }),
                fetch('/api/solicitudes/vacaciones/disponible', {
                    headers: { 'Accept': 'application/json', 'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content }
                })
            ]);

            const permisos = await permisosRes.json();
            const cambios = await cambiosRes.json();
            const vacacionesData = await vacacionesRes.json();
            const vacaciones = vacacionesData.solicitadas;

            console.log('Vacaciones del empleado:', vacaciones);

            this.misSolicitudes = [
                ...this.formatearPermisosParaEmpleado(permisos),
                ...this.formatearCambiosParaEmpleado(cambios),
                ...this.formatearVacacionesParaEmpleado(vacaciones)
            ];

            if ($.fn.DataTable && $.fn.DataTable.isDataTable('#tablaMisSolicitudes')) {
                $('#tablaMisSolicitudes').DataTable().destroy();
            }

            const tbody = document.getElementById('mis-solicitudes-tbody');
            if (!tbody) return;
            tbody.innerHTML = '';

            this.misSolicitudes.forEach(s => {
                const row = tbody.insertRow();
                if (s.tipo === 'permiso') {
                    row.insertCell(0).innerHTML = this.getBadgeTipoSolicitud('permiso');
                    row.insertCell(1).innerHTML = this.escapeHtml(s.concepto);
                    row.insertCell(2).innerHTML = `${this.formatearFecha(s.fechaDesde)} ${s.horaDesde?.slice(0, 5) || ''}`;
                    row.insertCell(3).innerHTML = `${this.formatearFecha(s.fechaHasta)} ${s.horaHasta?.slice(0, 5) || ''}`;
                    row.insertCell(4).innerHTML = s.dias;
                    row.insertCell(5).innerHTML = this.getBadgeEstadoPermiso(s.estado);
                    row.insertCell(6).innerHTML = `
                        <button class="btn-accion editar" onclick="window.verDetallePermisoEmpleado(${s.idSolicitud})" title="Ver detalle">
                            <i class="fas fa-eye"></i>
                        </button>
                        ${s.puedeCancelar ? `<button class="btn-accion eliminar" onclick="window.cancelarPermiso(${s.idSolicitud})" title="Cancelar solicitud"><i class="fas fa-times"></i></button>` : ''}
                    `;
                } else if (s.tipo === 'vacacion') {
                    row.insertCell(0).innerHTML = this.getBadgeTipoSolicitud('vacacion');
                    row.insertCell(1).innerHTML = 'VACACIONES';
                    row.insertCell(2).innerHTML = this.formatearFecha(s.fechaDesde);
                    row.insertCell(3).innerHTML = this.formatearFecha(s.fechaHasta);
                    row.insertCell(4).innerHTML = s.dias;
                    row.insertCell(5).innerHTML = this.getBadgeEstadoPermiso(s.estado);
                    row.insertCell(6).innerHTML = `
                        <button class="btn-accion editar" onclick="window.verDetalleVacacionEmpleado(${s.idSolicitud})" title="Ver detalle">
                            <i class="fas fa-eye"></i>
                        </button>
                        ${s.puedeCancelar ? `<button class="btn-accion eliminar" onclick="window.cancelarVacacion(${s.idSolicitud})" title="Cancelar solicitud"><i class="fas fa-times"></i></button>` : ''}
                    `;
                } else {
                    row.insertCell(0).innerHTML = this.getBadgeTipoSolicitud('cambio');
                    row.insertCell(1).innerHTML = `${this.escapeHtml(s.concepto)}<br><small>${this.escapeHtml(s.detalle)}</small>`;
                    row.insertCell(2).innerHTML = this.formatearFechaHora(s.fechaSolicitud);
                    row.insertCell(3).innerHTML = '—';
                    row.insertCell(4).innerHTML = '—';
                    row.insertCell(5).innerHTML = this.getBadgeEstadoCambioTexto(s.textoEstado);
                    row.insertCell(6).innerHTML = `<button class="btn-accion editar" onclick="window.verDetalleCambioEmpleado(${s.idCambio})" title="Ver detalle"><i class="fas fa-eye"></i></button>`;
                }
            });

            $('#tablaMisSolicitudes').DataTable({
                language: { url: '/js/datatables/es-ES.json', search: "Buscar:", lengthMenu: "Mostrar _MENU_ registros", info: "Mostrando _START_ a _END_ de _TOTAL_ registros", emptyTable: "No hay datos disponibles" },
                pageLength: 10, responsive: true, columnDefs: [{ orderable: false, targets: [6] }]
            });
        } catch (error) {
            console.error('Error cargando mis solicitudes:', error);
            const tbody = document.getElementById('mis-solicitudes-tbody');
            if (tbody) tbody.innerHTML = `<td colspan="7" class="text-center py-4"><i class="fas fa-exclamation-triangle"></i><p>Error al cargar</p>`;
        }
    },

    formatearVacacionesParaEmpleado(vacaciones) {
        if (!Array.isArray(vacaciones)) return [];

        return vacaciones.map(v => ({
            tipo: 'vacacion',
            concepto: 'VACACIONES',
            fechaDesde: v.fechaDesde,
            fechaHasta: v.fechaHasta,
            horaDesde: null,
            horaHasta: null,
            dias: v.dias || this.calcularDias(v.fechaDesde, v.fechaHasta),
            estado: v.estado,
            textoEstado: v.textoEstado,
            idSolicitud: v.idSolicitudVacaciones,
            puedeCancelar: v.estado === 1, // PENDIENTE
            fechaAutorizacion: null,
            usuarioAutorizo: null,
            comentario: v.comentario
        }));
    },

    formatearPermisosParaEmpleado(permisos) {
        if (!Array.isArray(permisos)) return [];
        return permisos.map(p => ({
            tipo: 'permiso', concepto: p.permiso?.nombre || '', fechaDesde: p.fechaDesde, fechaHasta: p.fechaHasta,
            horaDesde: p.horaDesde || '09:00:00', horaHasta: p.horaHasta || '18:00:00',
            dias: this.calcularDias(p.fechaDesde, p.fechaHasta), estado: p.estado, textoEstado: p.textoEstado,
            idSolicitud: p.idSolicitudPermisos, puedeCancelar: p.estado === 1,
            fechaAutorizacion: p.fechaAutorizacion, usuarioAutorizo: p.usuarioAutorizo?.usuario, comentario: p.comentario
        }));
    },

    formatearCambiosParaEmpleado(cambios) {
        if (!cambios?.datosPersonales) return [];

        const camposPendientes = [];

        Object.entries(cambios.datosPersonales).forEach(([campo, valor]) => {
            // Solo mostrar si estado NO ES NULL (es decir, hay una solicitud pendiente)
            if (valor?.estado === null || valor?.estado === undefined) return;

            // También verificar que despues tenga valor (el cambio solicitado)
            const tieneDespues = valor.despues !== null && valor.despues !== undefined && valor.despues !== '';
            if (!tieneDespues) return;

            // Formatear los valores para mostrar
            const antesMostrar = (valor.antes !== null && valor.antes !== undefined && valor.antes !== '') ? valor.antes : 'Vacío';
            const despuesMostrar = valor.despues || 'Vacío';

            // Obtener el texto del estado
            let textoEstado = '';
            switch (valor.estado) {
                case 0: textoEstado = 'PENDIENTE'; break;
                case 1: textoEstado = 'APROBADO'; break;
                case 2: textoEstado = 'RECHAZADO'; break;
                case 3: textoEstado = 'CANCELADO'; break;
                default: textoEstado = 'DESCONOCIDO';
            }

            camposPendientes.push({
                tipo: 'cambio',
                concepto: this.nombreCampo(campo),
                detalle: `${antesMostrar} → ${despuesMostrar}`,
                fechaSolicitud: cambios.fechaSolicitud || new Date().toISOString(),
                estado: valor.estado,
                textoEstado: textoEstado,
                puedeCancelar: valor.estado === 0,
                idCambio: cambios.idCambio
            });
        });

        return camposPendientes;
    },

    getTextoEstadoCambio(estado) {
        const estados = { 0: 'PENDIENTE', 1: 'APROBADO', 2: 'RECHAZADO', 3: 'CANCELADO' };
        return estados[estado] || 'DESCONOCIDO';
    },

    async verDetallePermisoEmpleado(idSolicitud) {
        const solicitud = this.misSolicitudes.find(s => s.idSolicitud === idSolicitud);
        if (!solicitud) return Swal.fire('Error', 'No se encontró la solicitud', 'error');
        Swal.fire({
            title: 'Detalle de Solicitud',
            html: `
                <div style="text-align: left;">
                    <p><strong>Permiso:</strong> ${this.escapeHtml(solicitud.concepto)}</p>
                    <p><strong>Fechas:</strong> ${this.formatearFecha(solicitud.fechaDesde)} ${solicitud.horaDesde?.slice(0, 5) || ''} - ${this.formatearFecha(solicitud.fechaHasta)} ${solicitud.horaHasta?.slice(0, 5) || ''}</p>
                    <p><strong>Días:</strong> ${solicitud.dias}</p>
                    <p><strong>Estado:</strong> ${this.getBadgeEstadoPermiso(solicitud.estado)}</p>
                    ${solicitud.comentario ? `<p><strong>Motivo:</strong> ${this.escapeHtml(solicitud.comentario)}</p>` : ''}
                    ${solicitud.fechaAutorizacion ? `<p><strong>Autorizado por:</strong> ${solicitud.usuarioAutorizo || 'Admin'} el ${this.formatearFechaHora(solicitud.fechaAutorizacion)}</p>` : ''}
                </div>
            `,
            icon: 'info', confirmButtonText: 'Cerrar',
            showCancelButton: solicitud.puedeCancelar, cancelButtonText: 'Cancelar Solicitud', cancelButtonColor: '#dc3545'
        }).then(result => {
            if (result.dismiss === Swal.DismissReason.cancel && solicitud.puedeCancelar) this.cancelarPermiso(idSolicitud);
        });
    },

    async verDetalleVacacionEmpleado(idSolicitud) {
        const solicitud = this.misSolicitudes.find(s => s.idSolicitud === idSolicitud);
        if (!solicitud) return Swal.fire('Error', 'No se encontró la solicitud', 'error');

        Swal.fire({
            title: 'Detalle de Solicitud de Vacaciones',
            html: `
            <div style="text-align: left;">
                <p><strong>Tipo:</strong> Vacaciones</p>
                <p><strong>Fechas:</strong> ${this.formatearFecha(solicitud.fechaDesde)} - ${this.formatearFecha(solicitud.fechaHasta)}</p>
                <p><strong>Días:</strong> ${solicitud.dias}</p>
                <p><strong>Estado:</strong> ${this.getBadgeEstadoPermiso(solicitud.estado)}</p>
                ${solicitud.comentario ? `<p><strong>Comentario:</strong> ${this.escapeHtml(solicitud.comentario)}</p>` : ''}
            </div>
        `,
            icon: 'info',
            confirmButtonText: 'Cerrar',
            showCancelButton: solicitud.puedeCancelar,
            cancelButtonText: 'Cancelar Solicitud',
            cancelButtonColor: '#dc3545'
        }).then(result => {
            if (result.dismiss === Swal.DismissReason.cancel && solicitud.puedeCancelar) {
                this.cancelarVacacion(idSolicitud);
            }
        });
    },

    async cancelarVacacion(idSolicitud) {
        const solicitud = this.misSolicitudes.find(s => s.idSolicitud === idSolicitud);
        if (!solicitud) return Swal.fire('Error', 'No se encontró la solicitud', 'error');

        const confirm = await Swal.fire({
            title: '¿Cancelar solicitud?',
            text: '¿Estás seguro de cancelar esta solicitud de vacaciones?',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Sí, cancelar',
            cancelButtonText: 'No'
        });

        if (!confirm.isConfirmed) return;

        try {
            const response = await fetch('/api/solicitudes/vacaciones', {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content
                },
                body: JSON.stringify({
                    idSolicitudVacaciones: idSolicitud,
                    estado: 4, // CANCELADA
                    comentario: 'Cancelada por el solicitante'
                })
            });

            if (response.ok) {
                Swal.fire('Cancelada', 'Solicitud de vacaciones cancelada', 'success');
                await this.cargarMisSolicitudes();
            } else {
                const error = await response.json();
                Swal.fire('Error', error.mensaje || 'No se pudo cancelar', 'error');
            }
        } catch (error) {
            console.error('Error cancelando vacación:', error);
            Swal.fire('Error', 'Error de conexión', 'error');
        }
    },

    async verDetalleCambioEmpleado(idCambio) {
        const solicitud = this.misSolicitudes.find(s => s.idCambio === idCambio);
        if (!solicitud) return Swal.fire('Error', 'No se encontró la solicitud', 'error');
        Swal.fire({
            title: 'Detalle de Solicitud de Cambio',
            html: `
                <div style="text-align: left;">
                    <p><strong>Campo:</strong> ${this.escapeHtml(solicitud.concepto)}</p>
                    <p><strong>Cambio:</strong> ${this.escapeHtml(solicitud.detalle)}</p>
                    <p><strong>Fecha:</strong> ${this.formatearFechaHora(solicitud.fechaSolicitud)}</p>
                    <p><strong>Estado:</strong> ${this.getBadgeEstadoCambioTexto(solicitud.textoEstado)}</p>
                </div>
            `,
            icon: 'info',
            confirmButtonText: 'Cerrar'
        });
    },

    async cancelarPermiso(idSolicitud) {
        const solicitud = this.misSolicitudes.find(s => s.idSolicitud === idSolicitud);
        if (!solicitud) return Swal.fire('Error', 'No se encontró la solicitud', 'error');
        const confirm = await Swal.fire({ title: '¿Cancelar solicitud?', text: '¿Estás seguro de cancelar esta solicitud?', icon: 'warning', showCancelButton: true, confirmButtonText: 'Sí, cancelar', cancelButtonText: 'No' });
        if (!confirm.isConfirmed) return;
        try {
            const response = await fetch('/api/solicitudes/permisos', {
                method: 'PATCH', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', 'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content },
                body: JSON.stringify({ idSolicitudPermisos: idSolicitud, fechaDesde: solicitud.fechaDesde, horaDesde: solicitud.horaDesde || '09:00:00', fechaHasta: solicitud.fechaHasta, horaHasta: solicitud.horaHasta || '18:00:00', estado: "4", comentario: 'Cancelada por el solicitante' })
            });
            if (response.ok) {
                Swal.fire('Cancelada', 'Solicitud cancelada', 'success');
                await this.cargarMisSolicitudes();
            } else {
                const error = await response.json();
                Swal.fire('Error', error.mensaje || 'No se pudo cancelar', 'error');
            }
        } catch {
            Swal.fire('Error', 'Error de conexión', 'error');
        }
    },

    nombreCampo(campo) {
        const nombres = {
            'estadoCivil': 'Estado Civil', 'telefonoCelular': 'Teléfono', 'correoPersonal': 'Correo', 'nombre': 'Nombre',
            'apellidoPaterno': 'Apellido Paterno', 'apellidoMaterno': 'Apellido Materno', 'fechaNacimiento': 'Fecha Nacimiento',
            'curp': 'CURP', 'rfc': 'RFC', 'nss': 'NSS', 'genero': 'Género', 'tipoSangre': 'Tipo Sangre', 'estudio': 'Escolaridad'
        };
        return nombres[campo] || campo;
    },

    async verDetallePermiso(id) {
        this.solicitudSeleccionada = this.solicitudesPermisos.find(s => s.idSolicitudPermisos === id);
        if (!this.solicitudSeleccionada) return;
        const solicitante = this.solicitudSeleccionada.solicitante || {};
        const permiso = this.solicitudSeleccionada.permiso || {};
        document.getElementById('detalleEmpleado').textContent = solicitante.nombre || '';
        document.getElementById('detallePermiso').textContent = permiso.nombre || '';
        document.getElementById('detalleFechas').textContent = `${this.formatearFecha(this.solicitudSeleccionada.fechaDesde)} ${this.solicitudSeleccionada.horaDesde?.slice(0, 5) || ''} - ${this.formatearFecha(this.solicitudSeleccionada.fechaHasta)} ${this.solicitudSeleccionada.horaHasta?.slice(0, 5) || ''}`;
        document.getElementById('detalleDias').textContent = this.calcularDias(this.solicitudSeleccionada.fechaDesde, this.solicitudSeleccionada.fechaHasta);
        document.getElementById('detalleEstado').innerHTML = this.getBadgeEstadoPermiso(this.solicitudSeleccionada.estado);
        document.getElementById('detalleComentario').textContent = this.solicitudSeleccionada.comentario || 'Sin comentarios';
        document.getElementById('modalDetalleSolicitud').style.display = 'flex';
    },

    async verDetalleVacacion(id) {
        this.solicitudSeleccionada = this.solicitudesVacaciones.find(s => s.idSolicitudVacaciones === id);
        if (!this.solicitudSeleccionada) return;

        const solicitante = this.solicitudSeleccionada.solicitante || {};

        document.getElementById('detalleEmpleado').textContent = solicitante.nombre || '';
        document.getElementById('detallePermiso').textContent = 'VACACIONES';
        document.getElementById('detalleFechas').textContent = `${this.formatearFecha(this.solicitudSeleccionada.fechaDesde)} - ${this.formatearFecha(this.solicitudSeleccionada.fechaHasta)}`;
        document.getElementById('detalleDias').textContent = this.calcularDias(this.solicitudSeleccionada.fechaDesde, this.solicitudSeleccionada.fechaHasta);
        document.getElementById('detalleEstado').innerHTML = this.getBadgeEstadoPermiso(this.solicitudSeleccionada.estado);
        document.getElementById('detalleComentario').textContent = this.solicitudSeleccionada.comentario || 'Sin comentarios';
        document.getElementById('modalDetalleSolicitud').style.display = 'flex';
    },

    async aprobarPermiso() {
        if (!this.solicitudSeleccionada) return;
        const confirm = await Swal.fire({ title: '¿Aprobar solicitud?', text: `¿Aprobar ${this.solicitudSeleccionada.permiso?.nombre || 'VACACIONES'} para ${this.solicitudSeleccionada.solicitante?.nombre || this.solicitudSeleccionada.nombre}?`, icon: 'question', showCancelButton: true, confirmButtonText: 'Sí, aprobar', cancelButtonText: 'Cancelar' });
        if (!confirm.isConfirmed) return;

        // Determinar si es permiso o vacación
        const esVacacion = this.solicitudSeleccionada.hasOwnProperty('idSolicitudVacaciones');

        try {
            let url, payload;
            if (esVacacion) {
                url = '/api/solicitudes/vacaciones';
                payload = {
                    idSolicitudVacaciones: this.solicitudSeleccionada.idSolicitudVacaciones,
                    estado: 3,
                    comentario: 'Autorizada'
                };
            } else {
                url = '/api/solicitudes/permisos';
                payload = {
                    idSolicitudPermisos: this.solicitudSeleccionada.idSolicitudPermisos,
                    fechaDesde: this.solicitudSeleccionada.fechaDesde,
                    horaDesde: this.solicitudSeleccionada.horaDesde || '09:00:00',
                    fechaHasta: this.solicitudSeleccionada.fechaHasta,
                    horaHasta: this.solicitudSeleccionada.horaHasta || '18:00:00',
                    estado: "3",
                    comentario: 'Autorizado'
                };
            }

            const response = await fetch(url, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', 'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content },
                body: JSON.stringify(payload)
            });

            if (response.ok) {
                Swal.fire('Aprobado', 'Solicitud aprobada correctamente', 'success');
                this.cerrarModalDetalle();
                await this.cargarSolicitudesPermisos();
                await this.cargarSolicitudesVacaciones();
            } else {
                const error = await response.json();
                Swal.fire('Error', error.mensaje || 'Error al aprobar', 'error');
            }
        } catch {
            Swal.fire('Error', 'Error de conexión', 'error');
        }
    },

    async rechazarPermiso() {
        if (!this.solicitudSeleccionada) return;
        const confirm = await Swal.fire({ title: '¿Rechazar solicitud?', text: `¿Rechazar ${this.solicitudSeleccionada.permiso?.nombre || 'VACACIONES'} para ${this.solicitudSeleccionada.solicitante?.nombre || this.solicitudSeleccionada.nombre}?`, icon: 'warning', showCancelButton: true, confirmButtonText: 'Sí, rechazar', cancelButtonText: 'Cancelar' });
        if (!confirm.isConfirmed) return;

        const esVacacion = this.solicitudSeleccionada.hasOwnProperty('idSolicitudVacaciones');

        try {
            let url, payload;
            if (esVacacion) {
                url = '/api/solicitudes/vacaciones';
                payload = {
                    idSolicitudVacaciones: this.solicitudSeleccionada.idSolicitudVacaciones,
                    estado: 6,
                    comentario: 'Rechazada'
                };
            } else {
                url = '/api/solicitudes/permisos';
                payload = {
                    idSolicitudPermisos: this.solicitudSeleccionada.idSolicitudPermisos,
                    fechaDesde: this.solicitudSeleccionada.fechaDesde,
                    horaDesde: this.solicitudSeleccionada.horaDesde || '09:00:00',
                    fechaHasta: this.solicitudSeleccionada.fechaHasta,
                    horaHasta: this.solicitudSeleccionada.horaHasta || '18:00:00',
                    estado: "6",
                    comentario: 'Rechazado'
                };
            }

            const response = await fetch(url, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', 'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content },
                body: JSON.stringify(payload)
            });

            if (response.ok) {
                Swal.fire('Rechazado', 'Solicitud rechazada', 'success');
                this.cerrarModalDetalle();
                await this.cargarSolicitudesPermisos();
                await this.cargarSolicitudesVacaciones();
            } else {
                const error = await response.json();
                Swal.fire('Error', error.mensaje || 'Error al rechazar', 'error');
            }
        } catch {
            Swal.fire('Error', 'Error de conexión', 'error');
        }
    },

    async verDetalleCambio(idCambio) {
        this.solicitudSeleccionada = this.solicitudesCambios.find(s => s.idCambio === idCambio);
        if (!this.solicitudSeleccionada) return;
        document.getElementById('detalleCambioEmpleado').textContent = this.solicitudSeleccionada.nombre || '';
        document.getElementById('detalleCambioFecha').textContent = this.formatearFechaHora(this.solicitudSeleccionada.fechaSolicitud);
        document.getElementById('detalleCambioCampos').innerHTML = this.generarHtmlCamposCambio(this.solicitudSeleccionada.datosPersonales);
        document.getElementById('modalDetalleCambio').style.display = 'flex';
    },

    generarHtmlCamposCambio(datosPersonales) {
        if (!datosPersonales) return '<p>No hay cambios registrados</p>';
        const nombresCampos = {
            'estadoCivil': 'Estado Civil', 'telefonoCelular': 'Teléfono Celular', 'correoPersonal': 'Correo Personal',
            'nombre': 'Nombre', 'apellidoPaterno': 'Apellido Paterno', 'apellidoMaterno': 'Apellido Materno',
            'fechaNacimiento': 'Fecha de Nacimiento', 'curp': 'CURP', 'rfc': 'RFC', 'nss': 'NSS', 'genero': 'Género',
            'tipoSangre': 'Tipo de Sangre', 'estudio': 'Escolaridad', 'nombreContactoEmergencia': 'Contacto de Emergencia',
            'parentescoEmergencia': 'Parentesco', 'telefonoEmergencia': 'Teléfono de Emergencia',
            'calleDomicilio': 'Calle', 'codigoPostal': 'Código Postal', 'pais': 'País', 'estado': 'Estado',
            'ciudad': 'Ciudad', 'colonia': 'Colonia', 'paisNacimiento': 'País de Nacimiento'
        };
        let html = '';
        Object.entries(datosPersonales).forEach(([campo, valor]) => {
            // Solo mostrar si estado NO ES NULL (hay solicitud)
            if (valor?.estado === null || valor?.estado === undefined) return;
            // Y que tenga un valor en despues
            const tieneDespues = valor.despues !== null && valor.despues !== undefined && valor.despues !== '';
            if (!tieneDespues) return;

            const antes = (valor.antes !== null && valor.antes !== undefined && valor.antes !== '') ? valor.antes : 'Vacío';
            const despues = valor.despues || 'Vacío';
            html += `
            <div class="campo-cambio-item">
                <span class="campo-nombre">${nombresCampos[campo] || campo}</span>
                <div class="campo-valores">
                    <span class="valor-antiguo"><i class="fas fa-history"></i> ${antes}</span>
                    <i class="fas fa-arrow-right flecha"></i>
                    <span class="valor-nuevo"><i class="fas fa-forward"></i> ${despues}</span>
                </div>
            </div>
        `;
        });
        return html || '<p>No hay cambios pendientes</p>';
    },

    async aprobarCambio() {
        if (!this.solicitudSeleccionada) return;
        const confirm = await Swal.fire({ title: '¿Aprobar cambios?', text: `¿Aprobar los cambios para ${this.solicitudSeleccionada.nombre}?`, icon: 'question', showCancelButton: true, confirmButtonText: 'Sí, aprobar', cancelButtonText: 'Cancelar' });
        if (!confirm.isConfirmed) return;
        const payload = { idPersona: this.solicitudSeleccionada.idPersona, datosPersonales: {} };
        Object.entries(this.solicitudSeleccionada.datosPersonales).forEach(([campo, valor]) => {
            if (valor?.estado === 0 && (valor.antes !== null || valor.despues !== null)) {
                payload.datosPersonales[campo] = { campo, antes: valor.antes, despues: valor.despues, estado: 1 };
            }
        });
        try {
            const token = document.querySelector('meta[name="api-token"]')?.content || localStorage.getItem('jwt_token');
            const response = await fetch('/api/usuario/autorizacion/cambios', {
                method: 'PATCH', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', 'Authorization': token ? `Bearer ${token}` : '', 'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content },
                body: JSON.stringify(payload)
            });
            if (response.ok) {
                Swal.fire('Aprobado', 'Cambios aprobados correctamente', 'success');
                this.cerrarModalDetalleCambio();
                await this.cargarSolicitudesCambios();
            } else {
                const error = await response.json();
                Swal.fire('Error', error.mensaje || 'Error al aprobar', 'error');
            }
        } catch {
            Swal.fire('Error', 'Error de conexión', 'error');
        }
    },

    async rechazarCambio() {
        if (!this.solicitudSeleccionada) return;
        const confirm = await Swal.fire({ title: '¿Rechazar cambios?', text: `¿Rechazar los cambios para ${this.solicitudSeleccionada.nombre}?`, icon: 'warning', showCancelButton: true, confirmButtonText: 'Sí, rechazar', cancelButtonText: 'Cancelar' });
        if (!confirm.isConfirmed) return;
        const payload = { idPersona: this.solicitudSeleccionada.idPersona, datosPersonales: {} };
        Object.entries(this.solicitudSeleccionada.datosPersonales).forEach(([campo, valor]) => {
            if (valor?.estado === 0 && (valor.antes !== null || valor.despues !== null)) {
                payload.datosPersonales[campo] = { campo, antes: valor.antes, despues: valor.despues, estado: 2 };
            }
        });
        try {
            const token = document.querySelector('meta[name="api-token"]')?.content || localStorage.getItem('jwt_token');
            const response = await fetch('/api/usuario/autorizacion/cambios', {
                method: 'PATCH', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', 'Authorization': token ? `Bearer ${token}` : '', 'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content },
                body: JSON.stringify(payload)
            });
            if (response.ok) {
                Swal.fire('Rechazado', 'Cambios rechazados', 'success');
                this.cerrarModalDetalleCambio();
                await this.cargarSolicitudesCambios();
            } else {
                const error = await response.json();
                Swal.fire('Error', error.mensaje || 'Error al rechazar', 'error');
            }
        } catch {
            Swal.fire('Error', 'Error de conexión', 'error');
        }
    },

    actualizarBadgePermisos() {
        const badge = document.getElementById('badgePermisos');
        const total = (this.solicitudesPermisos?.length || 0) + (this.solicitudesVacaciones?.length || 0);
        if (badge) badge.textContent = total;
    },

    actualizarBadgeCambios() {
        const badge = document.getElementById('badgeCambios');
        if (badge) badge.textContent = this.solicitudesCambios?.length || 0;
    },

    inicializarDataTable(selector, ordenColumna) {
        if (!$.fn?.DataTable) return;

        const $table = $(selector);
        const tableId = selector.replace('#', '');

        // Destruir instancia anterior si existe
        if (this[`dataTable${tableId}`]) {
            this[`dataTable${tableId}`].destroy();
            this[`dataTable${tableId}`] = null;
        }

        // Solo inicializar si hay filas
        if ($table.find('tbody tr').length === 0) return;

        this[`dataTable${tableId}`] = $table.DataTable({
            language: {
                url: '/js/datatables/es-ES.json',
                search: "Buscar:",
                lengthMenu: "Mostrar _MENU_ registros",
                info: "Mostrando _START_ a _END_ de _TOTAL_ registros",
                emptyTable: "No hay datos disponibles"
            },
            pageLength: 10,
            responsive: true,
            order: [[ordenColumna, 'desc']],
            columnDefs: [{ orderable: false, targets: [ordenColumna] }]
        });
    },

    calcularDias(fechaDesde, fechaHasta) {
        if (!fechaDesde || !fechaHasta) return 1;
        return Math.ceil((new Date(fechaHasta) - new Date(fechaDesde)) / (1000 * 60 * 60 * 24)) + 1;
    },

    formatearFecha(fecha) {
        return fecha ? new Date(fecha).toLocaleDateString('es-MX') : '';
    },

    formatearFechaHora(fecha) {
        return fecha ? new Date(fecha).toLocaleString('es-MX') : '';
    },

    escapeHtml(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    },

    cerrarModalDetalle() {
        const modal = document.getElementById('modalDetalleSolicitud');
        if (modal) modal.style.display = 'none';
        this.solicitudSeleccionada = null;
    },

    cerrarModalDetalleCambio() {
        const modal = document.getElementById('modalDetalleCambio');
        if (modal) modal.style.display = 'none';
        this.solicitudSeleccionada = null;
    },

    configurarEventos() {
        const btnAprobarPermiso = document.getElementById('btnAprobarPermiso');
        const btnRechazarPermiso = document.getElementById('btnRechazarPermiso');
        if (btnAprobarPermiso) btnAprobarPermiso.addEventListener('click', () => this.aprobarPermiso());
        if (btnRechazarPermiso) btnRechazarPermiso.addEventListener('click', () => this.rechazarPermiso());
        const btnAprobarCambio = document.getElementById('btnAprobarCambio');
        const btnRechazarCambio = document.getElementById('btnRechazarCambio');
        if (btnAprobarCambio) btnAprobarCambio.addEventListener('click', () => this.aprobarCambio());
        if (btnRechazarCambio) btnRechazarCambio.addEventListener('click', () => this.rechazarCambio());
        window.addEventListener('click', (e) => {
            if (e.target === document.getElementById('modalDetalleSolicitud')) this.cerrarModalDetalle();
            if (e.target === document.getElementById('modalDetalleCambio')) this.cerrarModalDetalleCambio();
        });
        const backBtn = document.getElementById('backToPersonaGrid');
        if (backBtn && typeof window.goBackToPersonaGrid === 'function') backBtn.addEventListener('click', () => window.goBackToPersonaGrid());
    }
};

// Funciones globales
window.switchSolicitudTab = (tipo) => {
    document.querySelectorAll('.tab-principal').forEach(tab => {
        tab.classList.toggle('active', tab.getAttribute('data-tab') === tipo);
    });
    document.getElementById('contenidoPermisos').style.display = tipo === 'permisos' ? 'block' : 'none';
    document.getElementById('contenidoCambios').style.display = tipo === 'cambios' ? 'block' : 'none';
    AdministrarSolicitudes.tipoActual = tipo;
};

window.abrirNuevaSolicitud = () => {
    const personaDetailContent = document.getElementById('personaDetailContent');
    const template = document.getElementById('nuevaSolicitudTemplate');
    if (personaDetailContent && template) {
        personaDetailContent.innerHTML = template.innerHTML;
        setTimeout(() => typeof window.initNuevaSolicitud === 'function' && window.initNuevaSolicitud(), 100);
    }
};

window.verDetallePermisoEmpleado = (id) => AdministrarSolicitudes.verDetallePermisoEmpleado(id);
window.verDetalleVacacionEmpleado = (id) => AdministrarSolicitudes.verDetalleVacacionEmpleado(id);
window.verDetalleCambioEmpleado = (id) => AdministrarSolicitudes.verDetalleCambioEmpleado(id);
window.cancelarPermiso = (id) => AdministrarSolicitudes.cancelarPermiso(id);
window.cancelarVacacion = (id) => AdministrarSolicitudes.cancelarVacacion(id);
window.initAdminSolicitudes = () => AdministrarSolicitudes.init();
window.cerrarModalDetalle = () => AdministrarSolicitudes.cerrarModalDetalle();
window.cerrarModalDetalleCambio = () => AdministrarSolicitudes.cerrarModalDetalleCambio();

window.AdministrarSolicitudes = AdministrarSolicitudes;