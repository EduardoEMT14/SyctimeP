// =============================================
// PERFIL DE USUARIO - CONTROLADOR CORREGIDO
// =============================================

const PerfilController = {
    // Estado
    datosOriginales: null,
    userId: null,
    modoEdicion: true,
    catalogosCache: new Map(),

    // Flags de carga
    catalogosCargados: false,
    paisesCargados: false,
    turnosCargados: false,

    // Campos editables por el usuario
    camposEditables: [],
    tieneSolicitudPendiente: false,

    // Endpoints
    endpoints: {
        perfil: '/perfil/data',
        guardarCambios: '/api/configuracion/empleado',
        solicitudPendiente: '/perfil/dataCambios',
        catalogos: {
            genero: '/api/catalogos/GENERO',
            estadoCivil: '/api/catalogos/ESTADOCIVIL',
            tipoSangre: '/api/catalogos/fijos/TIPOSANGRE',
            estudio: '/api/catalogos/fijos/ESTUDIO'
        },
        turnos: '/api/turnos',
        ubicacion: {
            paises: '/api/ubicacion/paises',
            estados: (id) => `/api/ubicacion/estados/${id}`,
            ciudades: (pais, estado) => `/api/ubicacion/ciudades/${pais}/${estado}`,
            colonias: (pais, estado, ciudad) => `/api/ubicacion/colonias/${pais}/${estado}/${ciudad}`
        }
    },

    // =============================================
    // INICIALIZACIÓN
    // =============================================

    async init() {
        this.showLoading(true);

        try {
            // Cargar catálogos básicos primero
            await this.cargarCatalogosBasicos();

            // Cargar datos del perfil
            await this.cargarDatosPerfil();

            // Llenar el formulario
            await this.llenarFormularioCompleto();

            // Verificar si hay solicitud pendiente
            await this.verificarSolicitudPendiente();

            // Configurar eventos
            this.configurarEventos();
            this.configurarSeccionesPlegables();

        } catch (error) {
            console.error('Error en inicialización:', error);
            this.mostrarError('Error al cargar el perfil: ' + error.message);
        } finally {
            this.showLoading(false);
        }
    },

    // =============================================
    // CARGA DE CATÁLOGOS
    // =============================================

    async cargarCatalogosBasicos() {
        await Promise.all([
            this.cargarGenero(),
            this.cargarEstadoCivil(),
            this.cargarTipoSangre(),
            this.cargarEscolaridad(),
            this.cargarTurnos(),
            this.cargarPaises()
        ]);
    },

    async cargarGenero() {
        const select = document.getElementById('generoId');
        if (!select) return;
        const data = await this.fetchCatalogo(this.endpoints.catalogos.genero);
        this.llenarSelect(select, data, 'id', 'descripcion');
    },

    async cargarEstadoCivil() {
        const select = document.getElementById('estadoCivilId');
        if (!select) return;
        const data = await this.fetchCatalogo(this.endpoints.catalogos.estadoCivil);
        this.llenarSelect(select, data, 'id', 'descripcion');
    },

    async cargarTipoSangre() {
        const select = document.getElementById('tipoSangreId');
        if (!select) return;
        const data = await this.fetchCatalogo(this.endpoints.catalogos.tipoSangre);
        if (data && data.length) {
            this.llenarSelect(select, data, 'id', 'descripcion');
        }
    },

    async cargarEscolaridad() {
        const select = document.getElementById('estudioId');
        if (!select) return;
        const data = await this.fetchCatalogo(this.endpoints.catalogos.estudio);
        if (data && data.length) {
            this.llenarSelect(select, data, 'id', 'descripcion');
        }
    },

    async cargarTurnos() {
        const select = document.getElementById('turnoId');
        if (!select) return;
        const data = await this.fetchCatalogo(this.endpoints.turnos);
        if (data && data.length) {
            this.llenarSelect(select, data, 'idTurno', 'nombre');
        }
        this.turnosCargados = true;
    },

    async cargarPaises() {
        const paises = await this.fetchCatalogo(this.endpoints.ubicacion.paises);

        ['paisId', 'paisNacimientoId'].forEach(id => {
            const select = document.getElementById(id);
            if (select && paises.length) {
                this.llenarSelect(select, paises, 'idPais', 'nombre');
                select.disabled = false;
            }
        });

        this.configurarCascadaPais();
        this.configurarCascadaPaisNacimiento();
        this.paisesCargados = true;
    },

    // =============================================
    // CASCADAS DE UBICACIÓN
    // =============================================

    configurarCascadaPais() {
        const paisSelect = document.getElementById('paisId');
        const estadoSelect = document.getElementById('estadoId');
        const ciudadSelect = document.getElementById('ciudadId');
        const coloniaSelect = document.getElementById('coloniaId');

        if (!paisSelect || !estadoSelect) return;

        paisSelect.addEventListener('change', async () => {
            const paisId = paisSelect.value;
            estadoSelect.innerHTML = '<option value="">Cargando...</option>';
            estadoSelect.disabled = true;
            ciudadSelect.innerHTML = '<option value="">Seleccione estado primero</option>';
            ciudadSelect.disabled = true;
            coloniaSelect.innerHTML = '<option value="">Seleccione ciudad primero</option>';
            coloniaSelect.disabled = true;

            if (paisId) {
                const estados = await this.fetchCatalogo(this.endpoints.ubicacion.estados(paisId));
                this.llenarSelect(estadoSelect, estados, 'idEstadoCodigo', 'nombre');
                estadoSelect.disabled = false;
            } else {
                estadoSelect.innerHTML = '<option value="">Seleccione país primero</option>';
            }
        });

        estadoSelect.addEventListener('change', async () => {
            const paisId = paisSelect.value;
            const estadoId = estadoSelect.value;
            ciudadSelect.innerHTML = '<option value="">Cargando...</option>';
            ciudadSelect.disabled = true;
            coloniaSelect.innerHTML = '<option value="">Seleccione ciudad primero</option>';
            coloniaSelect.disabled = true;

            if (paisId && estadoId) {
                const ciudades = await this.fetchCatalogo(this.endpoints.ubicacion.ciudades(paisId, estadoId));
                this.llenarSelect(ciudadSelect, ciudades, 'idCiudad', 'nombre');
                ciudadSelect.disabled = false;
            }
        });

        ciudadSelect.addEventListener('change', async () => {
            const paisId = paisSelect.value;
            const estadoId = estadoSelect.value;
            const ciudadId = ciudadSelect.value;
            coloniaSelect.innerHTML = '<option value="">Cargando...</option>';
            coloniaSelect.disabled = true;

            if (paisId && estadoId && ciudadId) {
                const colonias = await this.fetchCatalogo(this.endpoints.ubicacion.colonias(paisId, estadoId, ciudadId));
                this.llenarSelect(coloniaSelect, colonias, 'id', 'nombre');
                coloniaSelect.disabled = false;
            }
        });
    },

    configurarCascadaPaisNacimiento() {
        const paisSelect = document.getElementById('paisNacimientoId');
        const estadoSelect = document.getElementById('estadoNacimientoId');
        const ciudadSelect = document.getElementById('ciudadNacimientoId');

        if (!paisSelect || !estadoSelect) return;

        paisSelect.addEventListener('change', async () => {
            const paisId = paisSelect.value;
            estadoSelect.innerHTML = '<option value="">Cargando...</option>';
            estadoSelect.disabled = true;
            ciudadSelect.innerHTML = '<option value="">Seleccione estado primero</option>';
            ciudadSelect.disabled = true;

            if (paisId) {
                const estados = await this.fetchCatalogo(this.endpoints.ubicacion.estados(paisId));
                this.llenarSelect(estadoSelect, estados, 'idEstadoCodigo', 'nombre');
                estadoSelect.disabled = false;
            } else {
                estadoSelect.innerHTML = '<option value="">Seleccione país primero</option>';
            }
        });

        estadoSelect.addEventListener('change', async () => {
            const paisId = paisSelect.value;
            const estadoId = estadoSelect.value;
            ciudadSelect.innerHTML = '<option value="">Cargando...</option>';
            ciudadSelect.disabled = true;

            if (paisId && estadoId) {
                const ciudades = await this.fetchCatalogo(this.endpoints.ubicacion.ciudades(paisId, estadoId));
                this.llenarSelect(ciudadSelect, ciudades, 'idCiudad', 'nombre');
                ciudadSelect.disabled = false;
            }
        });
    },

    // =============================================
    // CARGA DE DATOS DEL PERFIL
    // =============================================

    async cargarDatosPerfil() {
        try {
            const response = await fetch(this.endpoints.perfil, {
                headers: this.getHeaders()
            });
            const result = await response.json();

            if (result.success && result.data) {
                this.datosOriginales = result.data;
                this.userId = result.data.idPersona;
            } else {
                throw new Error('No se pudieron cargar los datos');
            }
        } catch (error) {
            console.error('Error cargando datos:', error);
            throw error;
        }
    },

    // =============================================
    // LLENADO DEL FORMULARIO
    // =============================================

    async llenarFormularioCompleto() {
        if (!this.datosOriginales) return;

        this.llenarDatosPersonales();
        this.llenarDatosEmpleado();
        await this.llenarUbicacionesCascada();
        await this.llenarLugarNacimientoCascada();
    },

    llenarDatosPersonales() {
        const dp = this.datosOriginales.datosPersonales || {};

        this.setValor('nombre', dp.nombre);
        this.setValor('apellidoPaterno', dp.apellidoPaterno);
        this.setValor('apellidoMaterno', dp.apellidoMaterno);
        this.setValor('fechaNacimiento', dp.fechaNacimiento);
        this.setValor('correoPersonal', dp.correoPersonal);
        this.setValor('telefonoCelular', dp.telefonoCelular);
        this.setValor('nombreContactoEmergencia', dp.nombreContactoEmergencia);
        this.setValor('parentescoEmergencia', dp.parentescoEmergencia);
        this.setValor('telefonoEmergencia', dp.telefonoEmergencia);
        this.setValor('curp', dp.curp);
        this.setValor('rfc', dp.rfc);
        this.setValor('nss', dp.nss);
        this.setValor('calleDomicilio', dp.calleDomicilio);
        this.setValor('codigoPostal', dp.codigoPostal);

        this.setSelectValue('generoId', dp.genero);
        this.setSelectValue('estadoCivilId', dp.estadoCivil);
        this.setSelectValue('tipoSangreId', dp.tipoSangre);
        this.setSelectValue('estudioId', dp.estudio);
    },

    llenarDatosEmpleado() {
        this.setValor('usuario', this.datosOriginales.usuario);

        const de = this.datosOriginales.datosEmpleado || {};
        this.setValor('numeroEmpleado', de.numeroEmpleado);
        this.setValor('correoEmpresa', de.correoEmpresa);
        this.setValor('telefonoTrabajo', de.telefonoTrabajo);
        this.setSelectValue('turnoId', de.turno);
    },

    async llenarUbicacionesCascada() {
        const dp = this.datosOriginales.datosPersonales || {};

        // País
        if (dp.pais) {
            await this.setSelectValueCascada('paisId', dp.pais);
            await this.delay(300);
        }

        // Estado
        if (dp.estado) {
            await this.setSelectValueCascada('estadoId', dp.estado);
            await this.delay(300);
        }

        // Ciudad
        if (dp.ciudad) {
            await this.setSelectValueCascada('ciudadId', dp.ciudad);
            await this.delay(300);
        }

        // Colonia
        if (dp.colonia) {
            await this.setSelectValueCascada('coloniaId', dp.colonia);
        }

        // Código Postal
        if (dp.codigoPostal) {
            this.setValor('codigoPostal', dp.codigoPostal);
        }
    },

    async llenarLugarNacimientoCascada() {
        const dp = this.datosOriginales.datosPersonales || {};

        if (dp.paisNacimiento) {
            await this.setSelectValueCascada('paisNacimientoId', dp.paisNacimiento);
            await this.delay(300);
        }

        if (dp.estadoNacimiento) {
            await this.setSelectValueCascada('estadoNacimientoId', dp.estadoNacimiento);
            await this.delay(300);
        }

        if (dp.ciudadNacimiento) {
            await this.setSelectValueCascada('ciudadNacimientoId', dp.ciudadNacimiento);
        }
    },

    async setSelectValueCascada(selectId, valor) {
        const select = document.getElementById(selectId);
        if (!select || !valor) return;

        await this.esperarSelectListo(selectId);

        for (let i = 0; i < select.options.length; i++) {
            if (select.options[i].value == valor) {
                select.selectedIndex = i;
                select.dispatchEvent(new Event('change'));
                break;
            }
        }
    },

    esperarSelectListo(selectId) {
        return new Promise((resolve) => {
            const select = document.getElementById(selectId);
            if (!select) {
                resolve(null);
                return;
            }

            if (select.options.length > 1) {
                resolve(select);
                return;
            }

            const observer = new MutationObserver((mutations, obs) => {
                if (select.options.length > 1) {
                    obs.disconnect();
                    resolve(select);
                }
            });

            observer.observe(select, { childList: true, subtree: true });
            setTimeout(() => {
                observer.disconnect();
                resolve(select);
            }, 3000);
        });
    },

    // =============================================
    // SOLICITUDES PENDIENTES
    // =============================================

    async verificarSolicitudPendiente() {
        try {
            const response = await fetch(this.endpoints.solicitudPendiente, {
                headers: this.getHeaders()
            });
            const result = await response.json();

            let tienePendiente = false;
            if (result.success && result.data?.datosPersonales) {
                tienePendiente = Object.values(result.data.datosPersonales).some(v => v?.estado === 0);
            }

            this.tieneSolicitudPendiente = tienePendiente;

            if (tienePendiente) {
                this.deshabilitarTodosLosCampos();
                this.mostrarMensajePendiente();
            } else {
                await this.cargarCamposEditables();
                this.habilitarCamposEditables();
            }
        } catch (error) {
            console.error('Error verificando solicitud:', error);
            await this.cargarCamposEditables();
            this.habilitarCamposEditables();
        }
    },

    async cargarCamposEditables() {
        try {
            const response = await fetch('/api/configuracion/empleado/campos/PERSONALES', {
                headers: this.getHeaders()
            });
            const result = await response.json();
            if (result.success) {
                this.camposEditables = result.data.filter(c => c.editableUsuario === true);
            }
        } catch (error) {
            console.error('Error cargando campos editables:', error);
            this.camposEditables = [];
        }
    },

    deshabilitarTodosLosCampos() {
        const inputs = document.querySelectorAll('#formNuevoEmpleado input, #formNuevoEmpleado select');
        inputs.forEach(input => {
            input.disabled = true;
            input.classList.add('campo-no-editable');
        });

        const btnGuardar = document.getElementById('guardarPerfil');
        if (btnGuardar) btnGuardar.style.display = 'none';
    },

    habilitarCamposEditables() {
        // Deshabilitar todos primero
        const inputs = document.querySelectorAll('#formNuevoEmpleado input, #formNuevoEmpleado select');
        inputs.forEach(input => {
            input.disabled = true;
            input.classList.remove('campo-editable-habilitado');
        });

        // Mapeo de campos del backend a IDs del frontend
        const campoMap = {
            'nombre': 'nombre',
            'apellidoPaterno': 'apellidoPaterno',
            'apellidoMaterno': 'apellidoMaterno',
            'fechaNacimiento': 'fechaNacimiento',
            'genero': 'generoId',
            'estadoCivil': 'estadoCivilId',
            'tipoSangre': 'tipoSangreId',
            'estudio': 'estudioId',
            'correoPersonal': 'correoPersonal',
            'telefonoCelular': 'telefonoCelular',
            'nombreContactoEmergencia': 'nombreContactoEmergencia',
            'parentescoEmergencia': 'parentescoEmergencia',
            'telefonoEmergencia': 'telefonoEmergencia',
            'calleDomicilio': 'calleDomicilio',
            'codigoPostal': 'codigoPostal',
            'pais': 'paisId',
            'estado': 'estadoId',
            'ciudad': 'ciudadId',
            'colonia': 'coloniaId',
            'paisNacimiento': 'paisNacimientoId',
            'estadoNacimiento': 'estadoNacimientoId',
            'ciudadNacimiento': 'ciudadNacimientoId'
        };

        // Habilitar solo los campos editables
        this.camposEditables.forEach(campo => {
            const campoNombre = campo.campo;
            const inputId = campoMap[campoNombre];

            if (inputId) {
                const input = document.getElementById(inputId);
                if (input) {
                    input.disabled = false;
                    input.classList.add('campo-editable-habilitado');

                    const formGroup = input.closest('.form-group');
                    if (formGroup && !formGroup.querySelector('.editable-badge')) {
                        const label = formGroup.querySelector('label');
                        if (label) {
                            const badge = document.createElement('span');
                            badge.className = 'editable-badge';
                            badge.innerHTML = '<i class="fas fa-edit"></i> Editable';
                            label.appendChild(badge);
                        }
                    }
                }
            }
        });

        const btnGuardar = document.getElementById('guardarPerfil');
        if (btnGuardar) btnGuardar.style.display = 'inline-flex';

        const mensajeCampos = document.getElementById('mensajeCamposNoEditables');
        if (mensajeCampos) {
            mensajeCampos.style.display = 'flex';
            mensajeCampos.innerHTML = '<i class="fas fa-edit"></i> Puedes editar los campos marcados como "Editable". Los cambios serán enviados para autorización.';
        }
    },

    // =============================================
    // GUARDAR CAMBIOS
    // =============================================

    async guardarCambiosPerfil() {
        if (this.tieneSolicitudPendiente) {
            this.mostrarAlerta('warning', 'Solicitud pendiente', 'Ya tienes cambios pendientes de autorización');
            return;
        }

        const datosActualizar = {
            idPersona: parseInt(this.userId),
            datosPersonales: {}
        };

        const campoMap = {
            'nombre': 'nombre',
            'apellidoPaterno': 'apellidoPaterno',
            'apellidoMaterno': 'apellidoMaterno',
            'fechaNacimiento': 'fechaNacimiento',
            'genero': 'generoId',
            'estadoCivil': 'estadoCivilId',
            'tipoSangre': 'tipoSangreId',
            'estudio': 'estudioId',
            'correoPersonal': 'correoPersonal',
            'telefonoCelular': 'telefonoCelular',
            'nombreContactoEmergencia': 'nombreContactoEmergencia',
            'parentescoEmergencia': 'parentescoEmergencia',
            'telefonoEmergencia': 'telefonoEmergencia',
            'calleDomicilio': 'calleDomicilio',
            'codigoPostal': 'codigoPostal',
            'pais': 'paisId',
            'estado': 'estadoId',
            'ciudad': 'ciudadId',
            'colonia': 'coloniaId',
            'paisNacimiento': 'paisNacimientoId',
            'estadoNacimiento': 'estadoNacimientoId',
            'ciudadNacimiento': 'ciudadNacimientoId'
        };

        let hayCambios = false;

        for (const campo of this.camposEditables) {
            const campoNombre = campo.campo;
            const inputId = campoMap[campoNombre];

            if (inputId) {
                const input = document.getElementById(inputId);
                const valorOriginal = this.datosOriginales?.datosPersonales?.[campoNombre];
                let valorActual = input?.value;

                // Convertir a número si es necesario
                if (input?.tagName === 'SELECT' && valorActual && !isNaN(valorActual)) {
                    valorActual = parseInt(valorActual);
                }

                if (valorActual && valorActual !== valorOriginal && valorActual !== '') {
                    datosActualizar.datosPersonales[campoNombre] = valorActual;
                    hayCambios = true;
                }
            }
        }

        if (!hayCambios) {
            this.mostrarAlerta('info', 'Sin cambios', 'No se detectaron cambios para guardar');
            return;
        }

        const confirm = await Swal.fire({
            title: '¿Guardar cambios?',
            text: 'Los cambios serán enviados para autorización.',
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: 'Sí, enviar',
            cancelButtonText: 'Cancelar'
        });

        if (!confirm.isConfirmed) return;

        this.showLoading(true);

        try {
            const response = await fetch(this.endpoints.guardarCambios, {
                method: 'PATCH',
                headers: this.getHeaders(),
                body: JSON.stringify(datosActualizar)
            });

            const result = await response.json();

            if (response.ok && result.success) {
                this.mostrarAlerta('success', 'Solicitud enviada', 'Tus cambios han sido enviados para autorización', 2000);
                setTimeout(() => location.reload(), 2000);
            } else {
                throw new Error(result.message || 'Error al enviar cambios');
            }
        } catch (error) {
            this.mostrarError(error.message);
        } finally {
            this.showLoading(false);
        }
    },

    // =============================================
    // FUNCIONES AUXILIARES
    // =============================================

    setValor(id, valor) {
        const el = document.getElementById(id);
        if (el && valor !== undefined && valor !== null && valor !== 'null') {
            el.value = valor;
        }
    },

    setSelectValue(id, valor) {
        const select = document.getElementById(id);
        if (select && valor !== undefined && valor !== null && valor !== 'null') {
            for (let i = 0; i < select.options.length; i++) {
                if (select.options[i].value == valor) {
                    select.selectedIndex = i;
                    break;
                }
            }
        }
    },

    async fetchCatalogo(url) {
        const cacheKey = url;
        if (this.catalogosCache.has(cacheKey)) {
            return this.catalogosCache.get(cacheKey);
        }

        try {
            const response = await fetch(url, { headers: this.getHeaders() });
            const result = await response.json();

            let data = [];
            if (result.success && result.data) {
                data = Array.isArray(result.data) ? result.data : [];
            } else if (Array.isArray(result)) {
                data = result;
            }

            this.catalogosCache.set(cacheKey, data);
            return data;
        } catch (error) {
            console.error(`Error fetching ${url}:`, error);
            return [];
        }
    },

    llenarSelect(select, data, valueKey = 'id', textKey = 'nombre') {
        if (!select) return;

        if (!data || !data.length) {
            select.innerHTML = '<option value="">Sin opciones disponibles</option>';
            select.disabled = true;
            return;
        }

        const currentValue = select.value;
        select.innerHTML = '<option value="">Seleccione una opción</option>';

        data.forEach(item => {
            const valor = item[valueKey] || item.id;
            const texto = item[textKey] || item.descripcion || item.nombre || String(valor);
            if (valor && texto) {
                select.appendChild(new Option(texto, valor));
            }
        });

        select.disabled = false;

        if (currentValue && currentValue !== '') {
            for (let i = 0; i < select.options.length; i++) {
                if (select.options[i].value == currentValue) {
                    select.selectedIndex = i;
                    break;
                }
            }
        }
    },

    configurarEventos() {
        const guardarBtn = document.getElementById('guardarPerfil');
        if (guardarBtn) {
            const newBtn = guardarBtn.cloneNode(true);
            guardarBtn.parentNode.replaceChild(newBtn, guardarBtn);
            newBtn.addEventListener('click', () => this.guardarCambiosPerfil());
        }

        const cancelarBtn = document.getElementById('cancelarPerfil');
        if (cancelarBtn) {
            const newBtn = cancelarBtn.cloneNode(true);
            cancelarBtn.parentNode.replaceChild(newBtn, cancelarBtn);
            newBtn.addEventListener('click', () => this.volver());
        }

        const backBtn = document.getElementById('backToPersonaGrid');
        if (backBtn) {
            const newBtn = backBtn.cloneNode(true);
            backBtn.parentNode.replaceChild(newBtn, backBtn);
            newBtn.addEventListener('click', () => this.volver());
        }
    },

    configurarSeccionesPlegables() {
        document.querySelectorAll('.folder-header').forEach(header => {
            header.addEventListener('click', () => {
                const section = header.closest('.folder-section')?.querySelector('.section-content');
                const arrow = header.querySelector('.folder-arrow');
                if (section) {
                    const isHidden = section.style.display === 'none';
                    section.style.display = isHidden ? 'block' : 'none';
                    if (arrow) arrow.style.transform = isHidden ? 'rotate(0deg)' : 'rotate(-90deg)';
                }
            });
        });

        const firstSection = document.querySelector('.folder-section .section-content');
        if (firstSection) firstSection.style.display = 'block';
    },

    volver() {
        const sectionInicio = document.getElementById('section-inicio');
        const sectionPerfil = document.getElementById('section-perfil');

        if (sectionInicio && sectionPerfil) {
            sectionPerfil.classList.remove('active');
            sectionInicio.classList.add('active');
            const pageTitle = document.getElementById('pageTitle');
            if (pageTitle) pageTitle.textContent = 'Inicio';
        } else {
            window.history.back();
        }
    },

    mostrarMensajePendiente() {
        this.mostrarAlerta('info', 'Solicitud pendiente', 'Tienes cambios pendientes de autorización.', 3000);
    },

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    },

    getHeaders() {
        return {
            'Accept': 'application/json',
            'Content-Type': 'application/json',
            'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content
        };
    },

    showLoading(show) {
        const loading = document.getElementById('perfilLoading');
        if (loading) loading.style.display = show ? 'flex' : 'none';
    },

    mostrarAlerta(icon, title, text, timer = 3000) {
        Swal.fire({ icon, title, text, timer, showConfirmButton: false });
    },

    mostrarError(mensaje) {
        Swal.fire({ icon: 'error', title: 'Error', text: mensaje });
    }
};

// =============================================
// FUNCIONES GLOBALES
// =============================================

window.initPerfil = function () {
    PerfilController.init();
};

// =============================================
// FUNCIONES GLOBALES PARA EL PERFIL
// =============================================

window.switchMainTab = function(tabId) {
    // Ocultar todos los tabs
    document.querySelectorAll('.tab-principal').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Ocultar todos los contenidos
    document.querySelectorAll('.tab-content').forEach(content => {
        content.style.display = 'none';
    });
    
    // Activar el tab clickeado
    const clickedTab = document.querySelector(`[data-tab="${tabId}Tab"]`);
    if (clickedTab) {
        clickedTab.classList.add('active');
    }
    
    // Mostrar el contenido correspondiente
    const tabContent = document.getElementById(`${tabId}Tab`);
    if (tabContent) {
        tabContent.style.display = 'block';
    }
};

window.toggleFormSection = function(sectionId) {
    const section = document.getElementById(`section-${sectionId}`);
    const arrow = document.getElementById(`arrow-${sectionId}`);
    
    if (section) {
        const isHidden = section.style.display === 'none';
        section.style.display = isHidden ? 'block' : 'none';
        if (arrow) {
            arrow.style.transform = isHidden ? 'rotate(0deg)' : 'rotate(-90deg)';
        }
    }
};

window.soloLetras = function(e) {
    const char = e.which || e.keyCode;
    // Permitir letras (mayúsculas y minúsculas) y espacio
    if ((char < 65 || char > 90) && char !== 32 && (char < 97 || char > 122)) {
        e.preventDefault();
        return false;
    }
    return true;
};

window.soloNumeros = function(e) {
    const char = e.which || e.keyCode;
    // Permitir solo números
    if (char < 48 || char > 57) {
        e.preventDefault();
        return false;
    }
    return true;
};