// resources/js/nueva-solicitud.js

const NuevaSolicitud = {
    permisosDisponibles: [],
    selectedPermiso: null,
    vacacionesDisponibles: null,
    tiposIncapacidad: [],
    tipoActual: 'permiso',
    userType: null,

    async init() {
        this.userType = document.querySelector('meta[name="user-type"]')?.content;
        console.log('userType obtenido:', this.userType);
        await this.cargarPermisosDisponibles();
        await this.cargarVacacionesDisponibles();
        this.configurarEventos();
        this.ajustarVisibilidadPorTipo('permiso');
        this.validar();
    },
    async cargarPermisosDisponibles() {
        const select = document.getElementById('tipoPermisoSelect');
        if (!select) return;

        select.innerHTML = '<option value="">Cargando...</option>';

        try {
            const response = await fetch('/api/solicitudes/permisos/disponibles', {
                headers: {
                    'Accept': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content
                }
            });

            this.permisosDisponibles = await response.json();

            if (!this.permisosDisponibles || this.permisosDisponibles.length === 0) {
                select.innerHTML = '<option value="">No hay permisos disponibles</option>';
                return;
            }

            select.innerHTML = '<option value="">Seleccione un tipo de permiso</option>';
            this.permisosDisponibles.forEach(permiso => {
                const option = document.createElement('option');
                option.value = permiso.idPermiso;
                option.textContent = permiso.nombre;
                option.dataset.dias = permiso.diasOtorgados;
                select.appendChild(option);
            });

        } catch (error) {
            console.error('Error cargando permisos:', error);
            select.innerHTML = '<option value="">Error al cargar permisos</option>';
        }
    },

    async cargarTiposIncapacidad() {

        if (this.userType === '1' || this.userType === '2') {
            await this.cargarEmpleadosParaIncapacidad();
        }

        // Esperar un poco para asegurar que el DOM se ha renderizado
        await new Promise(resolve => setTimeout(resolve, 100));

        const select = document.getElementById('tipoDeIncapacidad');

        // Verificar si el select existe
        if (!select) {
            console.warn('Select tipoDeIncapacidad no encontrado en el DOM');
            // Reintentar después de otro delay
            setTimeout(() => this.cargarTiposIncapacidad(), 200);
            return;
        }

        // Verificar si select.options existe
        if (!select.options) {
            console.warn('Select.options no disponible');
            setTimeout(() => this.cargarTiposIncapacidad(), 200);
            return;
        }

        // Si ya tiene opciones, no recargar
        if (select.options.length > 1) {
            console.log('Tipos ya cargados,', select.options.length - 1, 'opciones');
            return;
        }

        select.innerHTML = '<option value="">Cargando tipos...</option>';

        try {
            const response = await fetch('/api/incapacidades/tipos', {
                headers: {
                    'Accept': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content
                }
            });

            const tipos = await response.json();

            console.log('Tipos recibidos:', tipos);

            if (!tipos || !Array.isArray(tipos) || tipos.length === 0) {
                select.innerHTML = '<option value="">No hay tipos disponibles</option>';
                return;
            }

            select.innerHTML = '<option value="">Seleccione un tipo de incapacidad</option>';

            tipos.forEach(tipo => {
                const option = document.createElement('option');
                option.value = tipo.id;
                option.textContent = tipo.nombre;
                option.dataset.clave = tipo.clave || '';
                select.appendChild(option);
            });

            select.onchange = () => this.generarFolioIncapacidad();
            this.generarFolioIncapacidad();

            console.log('Select cargado correctamente, opciones:', select.options.length - 1);

        } catch (error) {
            console.error('Error cargando tipos:', error);
            select.innerHTML = '<option value="">Error al cargar tipos</option>';
        }
    },

    async cargarVacacionesDisponibles() {
        const container = document.getElementById('diasDisponiblesVacaciones');
        if (!container) return;

        container.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Cargando...';

        try {
            const response = await fetch('/api/solicitudes/vacaciones/disponible', {
                headers: {
                    'Accept': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content
                }
            });

            this.vacacionesDisponibles = await response.json();

            if (response.ok && this.vacacionesDisponibles) {
                let html = `<i class="fas fa-calendar-check"></i> ${this.vacacionesDisponibles.diasDisponible} días disponibles`;

                if (this.vacacionesDisponibles.solicitadas && this.vacacionesDisponibles.solicitadas.length > 0) {
                    const solicitudesAutorizadas = this.vacacionesDisponibles.solicitadas
                        .filter(s => s.estado === 1 || s.estado === 2 || s.estado === 3)
                        .map(s => `${s.fechaDesde} al ${s.fechaHasta} (${s.dias} días) - ${s.textoEstado}`);

                    if (solicitudesAutorizadas.length > 0) {
                        html += `<br><small class="text-muted">Solicitudes previas: ${solicitudesAutorizadas.join(', ')}</small>`;
                    }
                }

                container.innerHTML = html;
            } else {
                container.innerHTML = '<i class="fas fa-exclamation-triangle"></i> Error al cargar días disponibles';
            }
        } catch (error) {
            console.error('Error cargando vacaciones:', error);
            container.innerHTML = '<i class="fas fa-exclamation-triangle"></i> Error al cargar días disponibles';
        }
    },

    generarFolioIncapacidad() {
        const tipoSelect = document.getElementById('tipoIncapacidad');
        const folioInput = document.getElementById('folioIncapacidad');

        if (!folioInput) return;

        let tipoClave = 'INC';

        if (tipoSelect && tipoSelect.selectedIndex > 0) {
            const selectedOption = tipoSelect.options[tipoSelect.selectedIndex];
            tipoClave = selectedOption?.dataset?.clave ||
                selectedOption?.textContent?.substring(0, 3).toUpperCase() ||
                'INC';
        }

        const hoy = new Date();
        const año = hoy.getFullYear().toString().slice(-2);
        const mes = (hoy.getMonth() + 1).toString().padStart(2, '0');
        const dia = hoy.getDate().toString().padStart(2, '0');
        const timestamp = Date.now().toString().slice(-6);

        const folio = `${año}${mes}${dia}-${tipoClave}-${timestamp}`;
        folioInput.value = folio;
    },

    limpiarValidacion() {
        const validacionDiv = document.getElementById('validacionDias');
        if (validacionDiv) {
            validacionDiv.style.display = 'none';
            validacionDiv.innerHTML = '';
        }
    },
    resetearFechas() {
        const hoy = new Date();
        const fechaDesde = document.getElementById('fechaDesde');
        const fechaHasta = document.getElementById('fechaHasta');

        if (!fechaDesde || !fechaHasta) return;

        let fechaInicio;

        if (this.tipoActual === 'permiso') {
            // Permisos: fecha desde = hoy
            fechaInicio = hoy;
        } else if (this.tipoActual === 'vacaciones') {
            // Vacaciones: fecha desde = mañana
            fechaInicio = new Date(hoy);
            fechaInicio.setDate(hoy.getDate() + 1);
        } else {
            fechaInicio = hoy;
        }

        const fechaInicioStr = fechaInicio.toISOString().split('T')[0];
        fechaDesde.value = fechaInicioStr;
        fechaHasta.value = fechaInicioStr;

        // Actualizar min de los inputs
        fechaDesde.min = fechaInicioStr;
        fechaHasta.min = fechaInicioStr;

        // Para vacaciones, la fecha hasta también debe ser >= fecha desde
        if (this.tipoActual === 'vacaciones') {
            fechaHasta.min = fechaInicioStr;
        }

        // Validar después de resetear
        setTimeout(() => this.validar(false), 50);
    },

    configurarEventos() {
        // Selector de tipo de solicitud
        const radiosTipo = document.querySelectorAll('input[name="tipoSolicitud"]');
        radiosTipo.forEach(radio => {
            radio.addEventListener('change', (e) => {
                this.tipoActual = e.target.value;
                this.ajustarVisibilidadPorTipo(this.tipoActual);
                this.resetearFechas();
                this.limpiarValidacion();
            });
        });

        const fechaDesde = document.getElementById('fechaDesde');
        const fechaHasta = document.getElementById('fechaHasta');
        const tipoPermiso = document.getElementById('tipoPermisoSelect');

        if (tipoPermiso) {
            tipoPermiso.addEventListener('change', (e) => {
                const selectedId = parseInt(e.target.value);
                this.selectedPermiso = this.permisosDisponibles.find(p => p.idPermiso === selectedId);
                this.validar(false);
            });
        }

        if (fechaDesde) {
            fechaDesde.addEventListener('change', () => {
                // Al cambiar fecha desde, actualizar min de fecha hasta
                if (fechaHasta) {
                    fechaHasta.min = fechaDesde.value;
                    if (fechaHasta.value < fechaDesde.value) {
                        fechaHasta.value = fechaDesde.value;
                    }
                }
                this.validar(false);
            });
        }

        if (fechaHasta) {
            fechaHasta.addEventListener('change', () => {
                this.validar(false);
            });
        }

        if (tipoPermiso) {
            tipoPermiso.addEventListener('change', () => {
                this.validar(false);
            });
        }

        // Botón cancelar
        const btnCancelar = document.getElementById('cancelarSolicitud');
        if (btnCancelar) {
            btnCancelar.addEventListener('click', () => this.volver());
        }

        // Botón volver
        const backBtn = document.getElementById('backToSolicitudes');
        if (backBtn) {
            backBtn.addEventListener('click', () => this.volver());
        }

        // Formulario
        const form = document.getElementById('formNuevaSolicitud');
        if (form) {
            form.addEventListener('submit', (e) => this.enviarSolicitud(e));
        }
    },

    ajustarVisibilidadPorTipo(tipo) {
        const seccionPermisos = document.getElementById('seccionPermisos');
        const seccionVacaciones = document.getElementById('seccionVacaciones');
        const seccionIncapacidad = document.getElementById('seccionIncapacidad');

        const selectPermiso = document.getElementById('tipoPermisoSelect');
        const selectIncapacidad = document.getElementById('tipoDeIncapacidad');
        const selectEmpleadoIncapacidad = document.getElementById('empleadoIncapacidad');

        if (seccionPermisos) seccionPermisos.style.display = 'none';
        if (seccionVacaciones) seccionVacaciones.style.display = 'none';
        if (seccionIncapacidad) seccionIncapacidad.style.display = 'none';

        // Quitar required de TODOS los campos primero
        if (selectPermiso) selectPermiso.required = false;
        if (selectIncapacidad) selectIncapacidad.required = false;
        if (selectEmpleadoIncapacidad) selectEmpleadoIncapacidad.required = false;

        if (tipo === 'permiso') {
            if (seccionPermisos) seccionPermisos.style.display = 'block';
            this.mostrarHoras(true);
            if (selectPermiso) selectPermiso.required = true;
        } else if (tipo === 'vacaciones') {
            if (seccionVacaciones) seccionVacaciones.style.display = 'block';
            this.mostrarHoras(false);
        } else if (tipo === 'incapacidad') {
            if (this.userType === '1' || this.userType === '2') {
                if (seccionIncapacidad) seccionIncapacidad.style.display = 'block';
                this.mostrarHoras(true);
                // Solo poner required si está visible
                if (selectIncapacidad) selectIncapacidad.required = true;
                if (selectEmpleadoIncapacidad) selectEmpleadoIncapacidad.required = true;
                this.cargarTiposIncapacidad();
            } else {
                this.tipoActual = 'permiso';
                const radioPermiso = document.getElementById('tipoPermiso');
                if (radioPermiso) radioPermiso.checked = true;
                this.ajustarVisibilidadPorTipo('permiso');
                Swal.fire('Información', 'La opción de incapacidad solo está disponible para administradores', 'info');
            }
        }

        this.resetearFechas();
    },
    mostrarHoras(mostrar) {
        const horaDesdeGroup = document.getElementById('horaDesdeGroup');
        const horaHastaGroup = document.getElementById('horaHastaGroup');

        if (horaDesdeGroup) horaDesdeGroup.style.display = mostrar ? 'block' : 'none';
        if (horaHastaGroup) horaHastaGroup.style.display = mostrar ? 'block' : 'none';
    },
    async cargarEmpleadosParaIncapacidad() {
        const select = document.getElementById('empleadoIncapacidad');
        if (!select) return;

        select.innerHTML = '<option value="">Cargando empleados...</option>';

        try {
            const response = await fetch('/api/buscar/usuarios/subordinados/cambios', {
                headers: {
                    'Accept': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content
                }
            });

            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

            const empleados = await response.json();

            if (!empleados || !Array.isArray(empleados) || empleados.length === 0) {
                select.innerHTML = '<option value="">No hay empleados disponibles</option>';
                return;
            }

            select.innerHTML = '<option value="" disabled selected>Seleccione un empleado</option>';

            empleados.forEach(emp => {
                const option = document.createElement('option');
                option.value = emp.idPersona;
                option.textContent = `${emp.usuario} - ${emp.nombre || emp.usuario}`;
                select.appendChild(option);
            });

        } catch (error) {
            console.error('Error cargando empleados:', error);
            select.innerHTML = '<option value="">Error al cargar empleados</option>';
        }
    },
    // ========== VALIDACIÓN ÚNICA ==========
    validar(mostrarAlerta = false) {
        const fechaDesdeInput = document.getElementById('fechaDesde');
        const fechaHastaInput = document.getElementById('fechaHasta');

        const fechaDesde = fechaDesdeInput?.value;
        const fechaHasta = fechaHastaInput?.value;
        const validacionDiv = document.getElementById('validacionDias');
        const tipoPermiso = document.getElementById('tipoPermisoSelect')?.value;

        // Limpiar mensaje anterior
        if (validacionDiv) validacionDiv.style.display = 'none';

        // 1. Validar fechas vacías
        if (!fechaDesde || !fechaHasta) {
            if (mostrarAlerta) Swal.fire('Error', 'Complete las fechas', 'error');
            return false;
        }

        // 2. Validar formato de fecha
        const fechaRegex = /^\d{4}-\d{2}-\d{2}$/;
        if (!fechaRegex.test(fechaDesde) || !fechaRegex.test(fechaHasta)) {
            if (mostrarAlerta) Swal.fire('Error', 'Formato de fecha inválido', 'error');
            return false;
        }

        const desde = new Date(fechaDesde);
        const hasta = new Date(fechaHasta);
        const hoy = new Date();
        hoy.setHours(0, 0, 0, 0);

        // Verificar que las fechas sean válidas
        if (isNaN(desde.getTime()) || isNaN(hasta.getTime())) {
            if (mostrarAlerta) Swal.fire('Error', 'Fecha inválida', 'error');
            return false;
        }

        // 3. Validar que la fecha desde no sea menor a hoy
        if (desde < hoy) {
            const msg = 'No puedes solicitar permisos para fechas pasadas';
            if (mostrarAlerta) Swal.fire('Error', msg, 'error');
            if (validacionDiv) {
                validacionDiv.innerHTML = `<i class="fas fa-exclamation-triangle"></i> ${msg}`;
                validacionDiv.className = 'validation-message error';
                validacionDiv.style.display = 'block';
            }
            return false;
        }

        // 4. Validar orden de fechas
        desde.setHours(0, 0, 0, 0);
        hasta.setHours(0, 0, 0, 0);

        if (hasta < desde) {
            const msg = 'La fecha hasta no puede ser menor a la fecha desde';
            if (mostrarAlerta) Swal.fire('Error', msg, 'error');
            if (validacionDiv) {
                validacionDiv.innerHTML = `<i class="fas fa-exclamation-triangle"></i> ${msg}`;
                validacionDiv.className = 'validation-message error';
                validacionDiv.style.display = 'block';
            }
            return false;
        }

        // 5. Calcular días
        const diffTime = hasta - desde;
        const dias = Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1;

        // 6. Validar según tipo
        if (this.tipoActual === 'permiso') {
            if (!tipoPermiso) {
                if (mostrarAlerta) Swal.fire('Error', 'Seleccione un tipo de permiso', 'error');
                return false;
            }

            if (this.selectedPermiso && dias > this.selectedPermiso.diasOtorgados) {
                const msg = `Este permiso solo permite ${this.selectedPermiso.diasOtorgados} día(s). Has seleccionado ${dias} días.`;
                if (mostrarAlerta) Swal.fire('Error', msg, 'error');
                if (validacionDiv) {
                    validacionDiv.innerHTML = `<i class="fas fa-exclamation-triangle"></i> ${msg}`;
                    validacionDiv.className = 'validation-message error';
                    validacionDiv.style.display = 'block';
                }
                return false;
            }

            // Mensaje de éxito en tiempo real
            if (validacionDiv && !mostrarAlerta) {
                validacionDiv.innerHTML = `<i class="fas fa-check-circle"></i> ✓ Has seleccionado ${dias} día(s). Máximo: ${this.selectedPermiso?.diasOtorgados} día(s)`;
                validacionDiv.className = 'validation-message success';
                validacionDiv.style.display = 'block';
            }

        } else if (this.tipoActual === 'vacaciones') {
            if (this.vacacionesDisponibles && dias > this.vacacionesDisponibles.diasDisponible) {
                const msg = `Solo tienes ${this.vacacionesDisponibles.diasDisponible} días disponibles. Has seleccionado ${dias} días.`;
                if (mostrarAlerta) Swal.fire('Error', msg, 'error');
                if (validacionDiv) {
                    validacionDiv.innerHTML = `<i class="fas fa-exclamation-triangle"></i> ${msg}`;
                    validacionDiv.className = 'validation-message error';
                    validacionDiv.style.display = 'block';
                }
                return false;
            }

            // Mensaje de éxito en tiempo real
            if (validacionDiv && !mostrarAlerta) {
                validacionDiv.innerHTML = `<i class="fas fa-check-circle"></i> ✓ Has seleccionado ${dias} día(s). Días disponibles: ${this.vacacionesDisponibles?.diasDisponible}`;
                validacionDiv.className = 'validation-message success';
                validacionDiv.style.display = 'block';
            }
        }

        return true;
    },

    async enviarSolicitud(event) {
        event.preventDefault();

        // Validar con alerta
        if (!this.validar(true)) return;

        // Construir payload y enviar...
        const fechaDesde = document.getElementById('fechaDesde').value;
        const fechaHasta = document.getElementById('fechaHasta').value;
        const comentario = document.getElementById('comentario').value;

        let url = '';
        let payload = {};

        if (this.tipoActual === 'permiso') {
            url = '/api/solicitudes/permisos';
            payload = {
                idPermiso: parseInt(document.getElementById('tipoPermisoSelect').value),
                fechaDesde: fechaDesde,
                horaDesde: document.getElementById('horaDesde').value,
                fechaHasta: fechaHasta,
                horaHasta: document.getElementById('horaHasta').value,
                comentario: comentario
            };
        } else if (this.tipoActual === 'vacaciones') {
            url = '/api/solicitudes/vacaciones';
            payload = {
                fechaDesde: fechaDesde,
                fechaHasta: fechaHasta,
                comentario: comentario
            };
        } else if (this.tipoActual === 'incapacidad') {
            const empleadoId = document.getElementById('empleadoIncapacidad').value;
            const tipoIncapacidad = document.getElementById('tipoDeIncapacidad').value;
            const folio = document.getElementById('folioIncapacidad').value;

            if (!tipoIncapacidad) {
                Swal.fire('Error', 'Seleccione un tipo de incapacidad', 'error');
                return;
            }

            if (!fechaDesde || !fechaHasta) {
                Swal.fire('Error', 'Complete las fechas de la solicitud', 'error');
                return;
            }

            // Validar que la fecha desde no sea pasada
            const desde = new Date(fechaDesde);
            const hoy = new Date();
            hoy.setHours(0, 0, 0, 0);

            if (desde < hoy) {
                Swal.fire('Error', 'No se pueden registrar incapacidades con fecha pasada', 'error');
                return;
            }

            // Validar que fecha hasta no sea menor que fecha desde
            const hasta = new Date(fechaHasta);
            if (hasta < desde) {
                Swal.fire('Error', 'La fecha hasta no puede ser menor a la fecha desde', 'error');
                return;
            }

            // Calcular días
            const dias = Math.floor((hasta - desde) / (1000 * 60 * 60 * 24)) + 1;

            url = '/api/solicitudes/incapacidades';
            payload = {
                idPersona: parseInt(empleadoId),
                folio: folio,
                fechaDesde: fechaDesde,
                fechaHasta: fechaHasta,
                cantidad: dias,
                incapacidad: parseInt(tipoIncapacidad)
            };

            console.log('Enviando incapacidad:', payload);
        }

        // Mostrar loading y enviar...
        const loading = document.getElementById('nuevaSolicitudLoading');
        if (loading) loading.style.display = 'flex';

        try {
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content
                },
                body: JSON.stringify(payload)
            });

            const result = await response.json();
            if (loading) loading.style.display = 'none';

            if (response.ok) {
                Swal.fire('Éxito', 'Solicitud enviada correctamente', 'success');
                setTimeout(() => this.volver(), 2000);
            } else {
                Swal.fire('Error', result.mensaje || 'Error al enviar', 'error');
            }
        } catch (error) {
            if (loading) loading.style.display = 'none';
            Swal.fire('Error', 'Error de conexión', 'error');
        }
    },

    volver() {
        // Volver a la lista de solicitudes
        const template = document.getElementById('administrarSolicitudesTemplate');
        const personaDetailContent = document.getElementById('personaDetailContent');

        if (template && personaDetailContent) {
            personaDetailContent.innerHTML = template.innerHTML;
            setTimeout(() => {
                if (typeof window.initAdminSolicitudes === 'function') {
                    window.initAdminSolicitudes();
                }
            }, 100);
        } else {
            window.history.back();
        }
    }
};

// Funciones globales
window.toggleFormSection = function (sectionId) {
    const section = document.getElementById(`section-${sectionId}`);
    const arrow = document.getElementById(`arrow-${sectionId}`);
    if (section) {
        if (section.style.display === 'none' || !section.style.display) {
            section.style.display = 'block';
            if (arrow) arrow.style.transform = 'rotate(0deg)';
        } else {
            section.style.display = 'none';
            if (arrow) arrow.style.transform = 'rotate(-90deg)';
        }
    }
};

window.initNuevaSolicitud = function () {
    NuevaSolicitud.init();
};