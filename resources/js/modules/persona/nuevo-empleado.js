// =============================================
// NUEVO EMPLEADO - CONTROLADOR COMPLETO
// =============================================

const NuevoEmpleadoController = {
    // Estado
    relacionesLaborales: [],
    contadorRelaciones: 1,
    catalogosCache: new Map(),

    // Flags de carga
    catalogosBasicosCargados: false,
    catalogosSecundariosCargados: false,
    catalogosRelacionCargados: false,
    paisesCargados: false,
    turnosCargados: false,
    modoEdicion: false,
    idPersonaActual: null,

    // Paginación modales
    currentPuestoRelId: null,
    currentPagePuestos: 0,
    totalPagesPuestos: 1,
    searchPuestoTerm: '',

    currentJefeRelId: null,
    currentPageJefes: 0,
    totalPagesJefes: 1,
    searchJefeTerm: '',
    currentJefePuestoId: null,
    // Endpoints
    endpoints: {
        catalogos: {
            genero: '/api/catalogos/GENERO',
            estadoCivil: '/api/catalogos/ESTADOCIVIL',
            tipoSangre: '/api/catalogos/fijos/TIPOSANGRE',
            estudio: '/api/catalogos/fijos/ESTUDIO',
            razonSocial: '/api/catalogos/RAZONSOCIAL',
            registroPatronal: '/api/catalogos/registro_patronal',
            tipoNomina: '/api/catalogos/tipo_nomina',
            tipoEmpleado: '/api/catalogos/TIPOEMPLEADO',
            vacaciones: '/api/vacaciones'
        },
        turnos: '/api/turnos',
        puestos: '/api/puestos',
        puestosBuscar: '/api/puestos/buscarPuestos',
        jefesPorPuesto: '/api/buscar/usuarios/jefes_por_puesto',
        ubicacion: {
            paises: '/api/ubicacion/paises',
            estados: (id) => `/api/ubicacion/estados/${id}`,
            ciudades: (pais, estado) => `/api/ubicacion/ciudades/${pais}/${estado}`,
            domicilio: (cp) => `/api/catalogos/domicilio/${cp}`
        },
        empleados: {
            ultimoNumero: '/api/personas/usuario/numero_empleado',
            crearBasico: '/api/configuracion/empleado/basico',
            actualizarCompleto: '/api/configuracion/empleado',
            obtener: (id) => `/api/personas/usuarios/${id}`
        }
    },

    // =============================================
    // INICIALIZACIÓN
    // =============================================

    async init(idPersona = null) {
        this.showLoading(true);
        this.idPersonaActual = idPersona;
        this.modoEdicion = !!idPersona;

        try {
            if (this.modoEdicion) {
                await this.cargarDatosEdicionCompleto(idPersona);
            } else {
                await this.cargarDatosIniciales();
            }

            this.configurarEventos();
            this.configurarGeneracionAutomatica();
            this.marcarCamposObligatorios();

        } catch (error) {
            console.error('Error en init:', error);
            this.mostrarError('Error al cargar el formulario: ' + error.message);
        } finally {
            this.showLoading(false);
        }
    },

    // =============================================
    // CARGA INICIAL (MODO NUEVO)
    // =============================================

    async cargarDatosIniciales() {
        // Solo lo visible inmediatamente
        await Promise.all([
            this.cargarGenero(),
            this.cargarEstadoCivil(),
            this.cargarTurnos(),
            this.cargarPaises(),
            this.cargarTipoSangre(),
            this.cargarEscolaridad()
        ]);

        // Generar número de empleado
        await this.generarUsuario();

        // Crear relación laboral principal
        this.relacionesLaborales = [this.crearRelacionVacia()];
        this.renderizarRelaciones();

        // Actualizar títulos
        this.actualizarTitulos('Nuevo Empleado', 'Complete los datos del nuevo colaborador');
    },

    // =============================================
    // CARGA DE DATOS PARA EDICIÓN
    // =============================================

    async cargarDatosEdicionCompleto(idPersona) {
        this.showLoading(true);

        try {
            this.limpiarSelectsPrincipales();

            await Promise.all([
                this.cargarGenero(),
                this.cargarEstadoCivil(),
                this.cargarTipoSangre(),
                this.cargarEscolaridad(),
                this.cargarTurnos(true),      
                this.cargarPaises(true),        
                this.cargarRazonesSociales(),
                this.cargarTiposEmpleado(),
                this.cargarVacaciones()
            ]);

            await this.esperarSelectListo('turnoId');
            await this.esperarSelectListo('paisId');
            await this.esperarSelectListo('paisNacimientoId');

            // Obtener datos del empleado
            const response = await fetch(this.endpoints.empleados.obtener(idPersona), {
                headers: this.getHeaders(),
                cache: 'no-store'  // ✅ Evitar caché
            });
            const result = await response.json();
            const empleado = result.success ? result.data : result;

            if (!empleado) throw new Error('No se encontraron datos del empleado');

            const empleadoIdInput = document.getElementById('empleadoId');
            if (empleadoIdInput) empleadoIdInput.value = empleado.idPersona;

            this.llenarDatosPersonales(empleado);
            this.llenarDatosEmpleado(empleado);

            await this.llenarUbicacionesCascada(empleado);
            await this.llenarLugarNacimientoCascada(empleado);
            await this.llenarRelacionesLaborales(empleado);

            this.actualizarTitulos('Editar Empleado', 'Modificar datos del colaborador');

        } catch (error) {
            console.error('❌ Error:', error);
            this.mostrarError('Error al cargar los datos del empleado');
        } finally {
            this.showLoading(false);
        }
    },

    // =============================================
    // CARGA DE CATÁLOGOS (BAJO DEMANDA)
    // =============================================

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
        } else {
            select.innerHTML = '<option value="">Sin opciones disponibles</option>';
            select.disabled = true;
        }
        this.catalogosSecundariosCargados = true;
    },

    async cargarEscolaridad() {
        const select = document.getElementById('estudioId');
        if (!select) return;
        const data = await this.fetchCatalogo(this.endpoints.catalogos.estudio);
        if (data && data.length) {
            this.llenarSelect(select, data, 'id', 'descripcion');
        } else {
            select.innerHTML = '<option value="">Sin opciones disponibles</option>';
            select.disabled = true;
        }
        this.catalogosSecundariosCargados = true;
    },

    async cargarRazonesSociales() {
        const data = await this.fetchCatalogo(this.endpoints.catalogos.razonSocial);
        this.catalogosCache.set('RAZONSOCIAL', data);
        return data;
    },

    async cargarRegistroPatronal(razonSocialId) {
        if (!razonSocialId) return [];
        const url = `${this.endpoints.catalogos.registroPatronal}?idRazonSocial=${razonSocialId}`;
        return await this.fetchCatalogo(url);
    },

    async cargarTipoNomina(razonSocialId) {
        if (!razonSocialId) return [];
        const url = `${this.endpoints.catalogos.tipoNomina}?idRazonSocial=${razonSocialId}`;
        return await this.fetchCatalogo(url);
    },

    async cargarTiposEmpleado() {
        const data = await this.fetchCatalogo(this.endpoints.catalogos.tipoEmpleado);
        this.catalogosCache.set('TIPOEMPLEADO', data);
        return data;
    },

    async cargarVacaciones() {
        const data = await this.fetchCatalogo(this.endpoints.catalogos.vacaciones);
        this.catalogosCache.set('VACACIONES', data);
        return data;
    },

    async cargarTurnos(forzar = false) {
        if (this.turnosCargados && !forzar) return;

        const select = document.getElementById('turnoId');
        if (!select) return;

        const data = await this.fetchCatalogo(this.endpoints.turnos, forzar);

        if (data && data.length) {
            this.llenarSelect(select, data, 'idTurno', 'nombre');
        } else {
            select.innerHTML = '<option value="">Sin turnos disponibles</option>';
            select.disabled = true;
        }
        this.turnosCargados = true;
    },

    async cargarPaises(forzar = false) {
        if (this.paisesCargados && !forzar) return;

        const paises = await this.fetchCatalogo(this.endpoints.ubicacion.paises, forzar);

        ['paisId', 'paisNacimientoId'].forEach(id => {
            const select = document.getElementById(id);
            if (select && paises.length) {
                this.llenarSelect(select, paises, 'idPais', 'nombre');
                select.disabled = false;
            }
        });

        this.configurarCascadaPais();
        this.configurarCascadaPaisNacimiento();
        this.configurarBusquedaCP();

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

    async cargarPuestosParaSelect(relId) {
        const select = document.getElementById(`puestoId_${relId}`);
        if (!select) return;

        select.innerHTML = '<option value="">Cargando puestos...</option>';
        select.disabled = true;

        try {
            const response = await fetch(`${this.endpoints.puestos}?page=0&size=50`, {
                headers: this.getHeaders()
            });
            const result = await response.json();

            let puestos = [];
            if (result.success) {
                if (result.data && result.data.content) {
                    puestos = result.data.content;
                } else if (Array.isArray(result.data)) {
                    puestos = result.data;
                } else if (result.data && Array.isArray(result.data.data)) {
                    puestos = result.data.data;
                }
            }

            if (puestos && puestos.length) {
                select.innerHTML = '<option value="">Seleccione un puesto</option>';
                puestos.forEach(puesto => {
                    if (puesto.idPuesto && puesto.nombre) {
                        select.appendChild(new Option(puesto.nombre, puesto.idPuesto));
                    }
                });
                select.disabled = false;
            } else {
                select.innerHTML = '<option value="">No hay puestos disponibles</option>';
                select.disabled = true;
            }
        } catch (error) {
            console.error('Error cargando puestos:', error);
            select.innerHTML = '<option value="">Error al cargar puestos</option>';
            select.disabled = true;
        }
    },

    // =============================================
    // BÚSQUEDA POR CÓDIGO POSTAL
    // =============================================

    configurarBusquedaCP() {
        const cpInput = document.getElementById('codigoPostal');
        if (!cpInput) return;

        let timeout;
        cpInput.addEventListener('input', () => {
            clearTimeout(timeout);
            const cp = cpInput.value.trim();
            if (cp.length === 5 && /^\d+$/.test(cp)) {
                timeout = setTimeout(() => this.buscarPorCP(cp), 500);
            }
        });
    },

    async buscarPorCP(cp) {
        try {
            const response = await fetch(this.endpoints.ubicacion.domicilio(cp), {
                headers: this.getHeaders()
            });
            const result = await response.json();

            if (result.success && result.data && result.data.length) {
                // Mostrar selector de colonias
                this.mostrarSelectorColonias(result.data);
            }
        } catch (error) {
            console.error('Error buscando CP:', error);
        }
    },

    mostrarSelectorColonias(opciones) {
        const coloniaSelect = document.getElementById('coloniaId');
        if (coloniaSelect) {
            coloniaSelect.innerHTML = '<option value="">Seleccione colonia</option>';
            opciones.forEach(opt => {
                coloniaSelect.appendChild(new Option(opt.coloniaNombre, opt.colonia));
            });
            coloniaSelect.disabled = false;

            // También llenar país, estado, ciudad si vienen en los datos
            if (opciones[0]) {
                this.setSelectValue('paisId', opciones[0].pais);
                this.setSelectValue('estadoId', opciones[0].estado);
                this.setSelectValue('ciudadId', opciones[0].ciudad);
            }
        }
    },

    async llenarDatosPorCP(data) {
        // País
        const paisSelect = document.getElementById('paisId');
        if (paisSelect && data.pais) {
            for (let i = 0; i < paisSelect.options.length; i++) {
                if (paisSelect.options[i].value == data.pais) {
                    paisSelect.selectedIndex = i;
                    paisSelect.dispatchEvent(new Event('change'));
                    break;
                }
            }
        }

        await this.delay(300);

        // Estado
        const estadoSelect = document.getElementById('estadoId');
        if (estadoSelect && data.estado) {
            for (let i = 0; i < estadoSelect.options.length; i++) {
                if (estadoSelect.options[i].value == data.estado) {
                    estadoSelect.selectedIndex = i;
                    estadoSelect.dispatchEvent(new Event('change'));
                    break;
                }
            }
        }

        await this.delay(300);

        // Ciudad
        const ciudadSelect = document.getElementById('ciudadId');
        if (ciudadSelect && data.ciudad) {
            for (let i = 0; i < ciudadSelect.options.length; i++) {
                if (ciudadSelect.options[i].value == data.ciudad) {
                    ciudadSelect.selectedIndex = i;
                    ciudadSelect.dispatchEvent(new Event('change'));
                    break;
                }
            }
        }

        await this.delay(300);

        // Colonia
        const coloniaSelect = document.getElementById('coloniaId');
        if (coloniaSelect && data.colonia) {
            for (let i = 0; i < coloniaSelect.options.length; i++) {
                if (coloniaSelect.options[i].value == data.colonia) {
                    coloniaSelect.selectedIndex = i;
                    break;
                }
            }
        }
    },

    // =============================================
    // LLENADO DE DATOS (EDICIÓN)
    // =============================================

    llenarDatosPersonales(data) {
        const dp = data.datosPersonales || data;

        this.setValor('nombre', dp.nombre);
        this.setValor('apellidoPaterno', dp.apellidoPaterno);
        this.setValor('apellidoMaterno', dp.apellidoMaterno);

        // Fecha de nacimiento
        if (dp.fechaNacimiento) {
            const fecha = dp.fechaNacimiento;
            if (fecha.match(/^\d{2}[-\/]\d{2}[-\/]\d{4}$/)) {
                const partes = fecha.split(/[-\/]/);
                this.setValor('fechaNacimiento', `${partes[2]}-${partes[1]}-${partes[0]}`);
            } else {
                this.setValor('fechaNacimiento', fecha);
            }
        }

        this.setSelectValue('generoId', dp.genero);
        this.setSelectValue('estadoCivilId', dp.estadoCivil);
        this.setSelectValue('tipoSangreId', dp.tipoSangre);
        this.setSelectValue('estudioId', dp.estudio);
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

        // ✅ Si hay CP y colonia, cargar colonias (solo en edición)
        if (this.modoEdicion && dp.codigoPostal && dp.codigoPostal.length === 5) {
            setTimeout(() => {
                this.cargarColoniaPorCP(dp.codigoPostal, dp.colonia);
            }, 1500);
        }
    },

    llenarDatosEmpleado(data) {
        const de = data.datosEmpleado || {};

        this.setValor('usuario', data.usuario);
        this.setValor('numeroEmpleado', de.numeroEmpleado || ''); 
        this.setValor('correoEmpresa', de.correoEmpresa || '');
        this.setSelectValue('turnoId', de.turno);
        this.setValor('telefonoTrabajo', de.telefonoTrabajo || '');

        // Fecha de ingreso (viene en datosLaborales)
        if (data.datosLaborales && data.datosLaborales.length > 0) {
            const primeraRelacion = data.datosLaborales[0];
            if (primeraRelacion.fechaIngreso) {
                const fecha = primeraRelacion.fechaIngreso;
                if (fecha.match(/^\d{2}[-\/]\d{2}[-\/]\d{4}$/)) {
                    const partes = fecha.split(/[-\/]/);
                    this.setValor(`fechaIngreso_${this.relacionesLaborales[0]?.id}`, `${partes[2]}-${partes[1]}-${partes[0]}`);
                } else {
                    this.setValor(`fechaIngreso_${this.relacionesLaborales[0]?.id}`, fecha);
                }
            }
        }
    },

    async llenarUbicacionesCascada(data) {
        const dp = data.datosPersonales || data;

        // Solo ejecutar en modo edición
        if (!this.modoEdicion) return;

        // País
        if (dp.pais) {
            await this.setSelectValueCascada('paisId', dp.pais);
            await this.delay(300);
        } else {
            this.setSelectValue('paisId', null);
        }

        // Estado
        if (dp.estado) {
            await this.setSelectValueCascada('estadoId', dp.estado);
            await this.delay(300);
        } else {
            this.setSelectValue('estadoId', null);
        }

        // Ciudad
        if (dp.ciudad) {
            await this.setSelectValueCascada('ciudadId', dp.ciudad);
            await this.delay(300);
        } else {
            this.setSelectValue('ciudadId', null);
        }

        // ✅ Colonia - solo si hay datos
        if (dp.colonia) {
            // Si tenemos CP, usarlo para cargar colonias
            if (dp.codigoPostal && dp.codigoPostal.length === 5) {
                await this.cargarColoniaPorCP(dp.codigoPostal, dp.colonia);
            } else {
                // Esperar a que el select de ciudad tenga opciones
                await this.esperarSelectListo('ciudadId');
                await this.delay(300);
                this.setSelectValue('coloniaId', dp.colonia);
            }
        } else {
            // ✅ Si no hay colonia, dejar el select en estado por defecto
            const coloniaSelect = document.getElementById('coloniaId');
            if (coloniaSelect) {
                coloniaSelect.innerHTML = '<option value="" selected>Seleccione colonia</option>';
                coloniaSelect.disabled = false;
            }
        }

        // Código Postal
        if (dp.codigoPostal) {
            this.setValor('codigoPostal', dp.codigoPostal);
        }
    },

    async setSelectValueCascada(selectId, valor) {
        const select = document.getElementById(selectId);
        if (!select || !valor) return;

        // Esperar a que el select tenga opciones
        await this.esperarSelectListo(selectId);

        for (let i = 0; i < select.options.length; i++) {
            if (select.options[i].value == valor) {
                select.selectedIndex = i;
                select.dispatchEvent(new Event('change'));
                break;
            }
        }
    },

    async cargarColoniaPorCP(cp, coloniaId = null) {
        if (!cp || cp.length !== 5) return;

        try {
            const response = await fetch(this.endpoints.ubicacion.domicilio(cp), {
                headers: this.getHeaders()
            });
            const result = await response.json();

            const coloniaSelect = document.getElementById('coloniaId');
            if (!coloniaSelect) return;

            if (result.success && result.data && result.data.length) {
                // Hay colonias disponibles
                coloniaSelect.innerHTML = '<option value="">Seleccione colonia</option>';
                result.data.forEach(opt => {
                    coloniaSelect.appendChild(new Option(opt.coloniaNombre, opt.colonia));
                });
                coloniaSelect.disabled = false;

                // Seleccionar la colonia si coincide
                if (coloniaId) {
                    let encontrado = false;
                    for (let i = 0; i < coloniaSelect.options.length; i++) {
                        if (coloniaSelect.options[i].value == coloniaId) {
                            coloniaSelect.selectedIndex = i;
                            encontrado = true;
                            break;
                        }
                    }
                    if (!encontrado) {
                        coloniaSelect.selectedIndex = 0;
                    }
                }
            } else {
                // ✅ No hay colonias para este CP
                coloniaSelect.innerHTML = '<option value="" selected>No hay colonias para este CP</option>';
                coloniaSelect.disabled = true;
            }
        } catch (error) {
            console.error('Error cargando colonia por CP:', error);
            const coloniaSelect = document.getElementById('coloniaId');
            if (coloniaSelect) {
                coloniaSelect.innerHTML = '<option value="" selected>Error al cargar colonias</option>';
                coloniaSelect.disabled = true;
            }
        }
    },

    async llenarLugarNacimientoCascada(data) {
        const dp = data.datosPersonales || data;

        // País
        if (dp.paisNacimiento) {
            await this.setSelectValueCascada('paisNacimientoId', dp.paisNacimiento);
            await this.delay(500);
        }

        // Estado
        if (dp.estadoNacimiento) {
            await this.setSelectValueCascada('estadoNacimientoId', dp.estadoNacimiento);
            await this.delay(500);
        }

        // Ciudad
        if (dp.ciudadNacimiento) {
            await this.setSelectValueCascada('ciudadNacimientoId', dp.ciudadNacimiento);
        }
    },

    async llenarRelacionesLaborales(data) {
        const relaciones = data.datosLaborales || [];

        if (!relaciones.length) {
            this.relacionesLaborales = [this.crearRelacionVacia()];
            this.contadorRelaciones = 1;
            this.renderizarRelaciones();
            return;
        }

        this.relacionesLaborales = [];
        this.contadorRelaciones = 0;

        for (const relacion of relaciones) {
            this.contadorRelaciones++;
            this.relacionesLaborales.push({
                id: this.contadorRelaciones,
                idNomina: relacion.idNomina || 0,
                datosServidor: relacion
            });
        }

        this.renderizarRelaciones();

        // ✅ Esperar a que los selects estén renderizados
        await new Promise(resolve => setTimeout(resolve, 200));

        // ✅ Cargar todos los catálogos necesarios para las relaciones
        const [razonesSociales, tiposEmpleado, vacaciones] = await Promise.all([
            this.cargarRazonesSociales(),
            this.cargarTiposEmpleado(),
            this.cargarVacaciones()
        ]);

        // ✅ Llenar cada relación
        for (let i = 0; i < this.relacionesLaborales.length; i++) {
            const rel = this.relacionesLaborales[i];
            const relacionServidor = relaciones[i];

            if (relacionServidor) {
                await this.llenarDatosRelacion(rel.id, relacionServidor, razonesSociales, tiposEmpleado, vacaciones);
            }
        }
    },

    async llenarDatosRelacion(relId, relacion, razonesSociales, tiposEmpleado, vacaciones) {
        // Fecha ingreso
        if (relacion.fechaIngreso) {
            const fecha = relacion.fechaIngreso;
            if (fecha.match(/^\d{2}[-\/]\d{2}[-\/]\d{4}$/)) {
                const partes = fecha.split(/[-\/]/);
                this.setValor(`fechaIngreso_${relId}`, `${partes[2]}-${partes[1]}-${partes[0]}`);
            } else {
                this.setValor(`fechaIngreso_${relId}`, fecha);
            }
        }

        // Salario
        this.setValor(`salarioDiario_${relId}`, relacion.salarioDiario);

        // Razón Social
        if (relacion.razonSocial && razonesSociales && razonesSociales.length) {
            // ✅ Verificar que la función existe antes de llamarla
            if (typeof this.llenarSelectConValor === 'function') {
                await this.llenarSelectConValor(`razonSocialId_${relId}`, razonesSociales, relacion.razonSocial, 'id', 'nombre');
            } else {
                console.error('llenarSelectConValor no está definida');
            }

            const [registroPatronal, tipoNomina] = await Promise.all([
                this.cargarRegistroPatronal(relacion.razonSocial),
                this.cargarTipoNomina(relacion.razonSocial)
            ]);

            // Registro Patronal
            const regSelect = document.getElementById(`registroPatronalId_${relId}`);
            if (regSelect) {
                if (registroPatronal && registroPatronal.length) {
                    if (relacion.registroPatronal) {
                        // ✅ Verificar que la función existe
                        if (typeof this.llenarSelectRegistroPatronalConValor === 'function') {
                            await this.llenarSelectRegistroPatronalConValor(`registroPatronalId_${relId}`, registroPatronal, relacion.registroPatronal);
                        } else {
                            this.llenarSelectRegistroPatronal(regSelect, registroPatronal);
                            if (relacion.registroPatronal) {
                                for (let i = 0; i < regSelect.options.length; i++) {
                                    if (regSelect.options[i].value == relacion.registroPatronal) {
                                        regSelect.selectedIndex = i;
                                        break;
                                    }
                                }
                            }
                        }
                        regSelect.disabled = false;
                    } else {
                        this.llenarSelectRegistroPatronal(regSelect, registroPatronal);
                        regSelect.disabled = false;
                    }
                } else {
                    regSelect.innerHTML = '<option value="">No hay registros patronales disponibles</option>';
                    regSelect.disabled = true;
                }
            }

            // Tipo Nómina
            const tnSelect = document.getElementById(`tipoNominaId_${relId}`);
            if (tnSelect) {
                if (tipoNomina && tipoNomina.length) {
                    if (relacion.tipoNomina) {
                        if (typeof this.llenarSelectConValor === 'function') {
                            await this.llenarSelectConValor(`tipoNominaId_${relId}`, tipoNomina, relacion.tipoNomina, 'id', 'nombre');
                        } else {
                            this.llenarSelect(tnSelect, tipoNomina, 'id', 'nombre');
                            for (let i = 0; i < tnSelect.options.length; i++) {
                                if (tnSelect.options[i].value == relacion.tipoNomina) {
                                    tnSelect.selectedIndex = i;
                                    break;
                                }
                            }
                        }
                        tnSelect.disabled = false;
                    } else {
                        this.llenarSelect(tnSelect, tipoNomina, 'id', 'nombre');
                        tnSelect.disabled = false;
                    }
                } else {
                    tnSelect.innerHTML = '<option value="">No hay tipos de nómina disponibles</option>';
                    tnSelect.disabled = true;
                }
            }
        }

        // Tipo Empleado
        const teSelect = document.getElementById(`tipoEmpleadoId_${relId}`);
        if (teSelect) {
            if (tiposEmpleado && tiposEmpleado.length) {
                if (relacion.tipoEmpleado) {
                    if (typeof this.llenarSelectConValor === 'function') {
                        await this.llenarSelectConValor(`tipoEmpleadoId_${relId}`, tiposEmpleado, relacion.tipoEmpleado, 'id', 'nombre');
                    } else {
                        this.llenarSelect(teSelect, tiposEmpleado, 'id', 'nombre');
                        for (let i = 0; i < teSelect.options.length; i++) {
                            if (teSelect.options[i].value == relacion.tipoEmpleado) {
                                teSelect.selectedIndex = i;
                                break;
                            }
                        }
                    }
                    teSelect.disabled = false;
                } else {
                    this.llenarSelect(teSelect, tiposEmpleado, 'id', 'nombre');
                    teSelect.disabled = false;
                }
            } else {
                teSelect.innerHTML = '<option value="">No hay tipos de empleado disponibles</option>';
                teSelect.disabled = true;
            }
        }

        // Vacaciones
        const vacSelect = document.getElementById(`vacacionesId_${relId}`);
        if (vacSelect) {
            if (vacaciones && vacaciones.length) {
                if (relacion.vacaciones) {
                    if (typeof this.llenarSelectConValor === 'function') {
                        await this.llenarSelectConValor(`vacacionesId_${relId}`, vacaciones, relacion.vacaciones, 'idVacaciones', 'descripcion');
                    } else {
                        this.llenarSelect(vacSelect, vacaciones, 'idVacaciones', 'descripcion');
                        for (let i = 0; i < vacSelect.options.length; i++) {
                            if (vacSelect.options[i].value == relacion.vacaciones) {
                                vacSelect.selectedIndex = i;
                                break;
                            }
                        }
                    }
                    vacSelect.disabled = false;
                } else {
                    this.llenarSelect(vacSelect, vacaciones, 'idVacaciones', 'descripcion');
                    vacSelect.disabled = false;
                }
            } else {
                vacSelect.innerHTML = '<option value="" selected>Seleccione política de vacaciones</option>';
                vacSelect.disabled = false;
            }
        }

        // Puesto
        if (relacion.puesto) {
            await this.cargarPuestoEspecifico(relId, relacion.puesto);
        }

        // Jefe
        if (relacion.jefe) {
            await this.cargarJefeEspecifico(relId, relacion.jefe);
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

            // Timeout por si acaso
            setTimeout(() => {
                observer.disconnect();
                resolve(select);
            }, 3000);
        });
    },

    async llenarSelectRegistroPatronalConValor(selectId, data, valor) {
        const select = document.getElementById(selectId);
        if (!select) return;

        if (!data || !data.length) {
            select.innerHTML = '<option value="" selected>Sin registros patronales</option>';
            select.disabled = true;
            return;
        }

        this.llenarSelectRegistroPatronal(select, data);

        if (valor) {
            for (let i = 0; i < select.options.length; i++) {
                if (select.options[i].value == valor) {
                    select.selectedIndex = i;
                    break;
                }
            }
        }
    },

    async cargarPuestoEspecifico(relId, idPuesto) {
        const select = document.getElementById(`puestoId_${relId}`);
        if (!select) return;

        // Verificar si ya existe
        for (let i = 0; i < select.options.length; i++) {
            if (select.options[i].value == idPuesto) {
                select.selectedIndex = i;
                return;
            }
        }

        // Cargar desde API
        try {
            const response = await fetch(`/api/puestos/${idPuesto}`, {
                headers: this.getHeaders()
            });
            const result = await response.json();
            const puesto = result.success ? result.data : result;

            if (puesto && puesto.idPuesto) {
                select.appendChild(new Option(puesto.nombre, puesto.idPuesto));
                select.value = puesto.idPuesto;
            }
        } catch (error) {
            console.error('Error cargando puesto específico:', error);
        }
    },

    async cargarJefeEspecifico(relId, idJefe) {
        const select = document.getElementById(`jefeId_${relId}`);
        if (!select) return;

        // Verificar si ya existe
        for (let i = 0; i < select.options.length; i++) {
            if (select.options[i].value == idJefe) {
                select.selectedIndex = i;
                return;
            }
        }

        // Cargar desde API
        try {
            const response = await fetch(`/api/personas/usuarios/${idJefe}`, {
                headers: this.getHeaders()
            });
            const result = await response.json();
            const jefe = result.success ? result.data : result;

            if (jefe && jefe.idPersona) {
                const nombreCompleto = jefe.datosPersonales ?
                    `${jefe.datosPersonales.nombre || ''} ${jefe.datosPersonales.apellidoPaterno || ''}`.trim() :
                    jefe.nombre || jefe.usuario;
                select.appendChild(new Option(nombreCompleto, jefe.idPersona));
                select.value = jefe.idPersona;
            }
        } catch (error) {
            console.error('Error cargando jefe específico:', error);
        }
    },

    // =============================================
    // MODALES DE BÚSQUEDA
    // =============================================

    async abrirModalBusquedaPuesto(relId) {
        this.currentPuestoRelId = relId;
        this.currentPagePuestos = 0;
        this.searchPuestoTerm = '';

        let modal = document.getElementById('nuevoEmpleado_modalPuesto');
        if (!modal) {
            modal = this.crearModalPuesto();
        }

        const buscarInput = document.getElementById('nuevoEmpleado_buscarPuesto');
        if (buscarInput) buscarInput.value = '';

        modal.style.display = 'flex';
        await this.cargarPuestosModal();
    },

    crearModalPuesto() {
        let modal = document.getElementById('nuevoEmpleado_modalPuesto');
        if (modal) return modal;

        const modalHTML = `
                <div class="modal-custom" id="nuevoEmpleado_modalPuesto" style="display: none;">
                    <div class="modal-content-custom" style="width: 800px; max-width: 95%;">
                        <div class="modal-header-custom">
                            <h3><i class="fas fa-briefcase"></i> Seleccionar Puesto</h3>
                            <button class="modal-close-custom" id="nuevoEmpleado_closeModalPuesto">&times;</button>
                        </div>
                        <div class="modal-body-custom" style="padding: 20px;">
                            <div class="form-group mb-3">
                                <div class="input-with-icon">
                                    <i class="fas fa-search"></i>
                                    <input type="text" id="nuevoEmpleado_buscarPuesto" class="form-control" placeholder="Buscar por clave o nombre...">
                                </div>
                            </div>
                            <div style="max-height: 400px; overflow-y: auto;">
                                <div style="overflow-x: auto;">
                                    <table class="config-table" id="nuevoEmpleado_tablaPuestos" style="min-width: 500px; width: 100%; white-space: nowrap;">
                                        <thead>
                                            <tr>
                                                <th style="width: 20%;">CLAVE</th>
                                                <th style="width: 60%;">NOMBRE</th>
                                                <th style="width: 20%;">ACCIÓN</th>
                                            </tr>
                                        </thead>
                                        <tbody id="nuevoEmpleado_puestosBody">
                                            <tr><td colspan="3" class="text-center py-4">Cargando...</td<%= tr
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                            <div id="nuevoEmpleado_paginacionPuestos" class="d-flex justify-content-center gap-2 mt-3"></div>
                        </div>
                        <div class="modal-footer-custom">
                            <button class="btn btn-secondary" id="nuevoEmpleado_cancelarPuesto">Cerrar</button>
                        </div>
                    </div>
                </div>
            `;

        document.body.insertAdjacentHTML('beforeend', modalHTML);
        modal = document.getElementById('nuevoEmpleado_modalPuesto');

        document.getElementById('nuevoEmpleado_closeModalPuesto').onclick = () => modal.style.display = 'none';
        document.getElementById('nuevoEmpleado_cancelarPuesto').onclick = () => modal.style.display = 'none';

        const buscarInput = document.getElementById('nuevoEmpleado_buscarPuesto');
        let timeout;
        buscarInput.onkeyup = () => {
            clearTimeout(timeout);
            timeout = setTimeout(() => {
                this.searchPuestoTerm = buscarInput.value;
                this.currentPagePuestos = 0;
                this.cargarPuestosModal();
            }, 300);
        };

        modal.onclick = (e) => { if (e.target === modal) modal.style.display = 'none'; };

        return modal;
    },

    async cargarPuestosModal() {
        const tbody = document.getElementById('nuevoEmpleado_puestosBody');
        const paginacionDiv = document.getElementById('nuevoEmpleado_paginacionPuestos');

        if (!tbody) return;

        tbody.innerHTML = '<tr><td colspan="3" class="text-center py-4"><div class="spinner-border text-primary"></div></td<%= tr';
        paginacionDiv.innerHTML = '';

        try {
            let url = `${this.endpoints.puestos}?page=${this.currentPagePuestos}&size=15`;
            if (this.searchPuestoTerm.trim()) {
                url = `${this.endpoints.puestosBuscar}?page=${this.currentPagePuestos}&size=15&buscar=${encodeURIComponent(this.searchPuestoTerm)}`;
            }

            const response = await fetch(url, { headers: this.getHeaders() });
            const result = await response.json();

            let puestos = [];
            let totalPages = 1;

            if (result.success) {
                if (result.data && result.data.content) {
                    puestos = result.data.content;
                    totalPages = result.data.totalPages || 1;
                } else if (Array.isArray(result.data)) {
                    puestos = result.data;
                    totalPages = result.pagination?.totalPaginas || 1;
                }
                this.totalPagesPuestos = totalPages;
            };

            if (!puestos.length) {
                tbody.innerHTML = '<tr><td colspan="3" class="text-center py-4 text-muted">No se encontraron puestos</td<%= tr';
                return;
            }

            // ✅ Construir fila por fila
            tbody.innerHTML = '';

            for (const p of puestos) {
                const clave = p.clave || '-';
                const nombre = p.nombre || '';
                const idPuesto = p.idPuesto;

                const row = tbody.insertRow();

                // Celda 1: Clave
                const cell1 = row.insertCell(0);
                cell1.className = 'text-center';
                cell1.textContent = clave;

                // Celda 2: Nombre
                const cell2 = row.insertCell(1);
                cell2.className = 'text-left';
                cell2.textContent = nombre;

                // Celda 3: Botón
                const cell3 = row.insertCell(2);
                cell3.className = 'text-center';
                cell3.innerHTML = `<button class="btn btn-sm btn-primary" onclick="NuevoEmpleadoController.seleccionarPuestoModal(${idPuesto}, '${this.escapeHtml(nombre)}')">
                <i class="fas fa-check"></i> Seleccionar
            </button>`;

                row.style.cursor = 'pointer';
            }

            this.renderizarPaginacionPuestosModal();

        } catch (error) {
            console.error('Error:', error);
            tbody.innerHTML = '<tr><td colspan="3" class="text-center py-4 text-danger">Error de conexión</td<%= tr';
        }
    },

    renderizarPaginacionPuestosModal() {
        const paginacionDiv = document.getElementById('nuevoEmpleado_paginacionPuestos');
        if (!paginacionDiv || this.totalPagesPuestos <= 1) return;

        paginacionDiv.innerHTML = `
            <button class="btn-paginacion" ${this.currentPagePuestos === 0 ? 'disabled' : ''} onclick="NuevoEmpleadoController.cambiarPaginaPuestosModal(${this.currentPagePuestos - 1})">
                <i class="fas fa-chevron-left"></i> Anterior
            </button>
            <span class="mx-3">Página ${this.currentPagePuestos + 1} de ${this.totalPagesPuestos}</span>
            <button class="btn-paginacion" ${this.currentPagePuestos + 1 >= this.totalPagesPuestos ? 'disabled' : ''} onclick="NuevoEmpleadoController.cambiarPaginaPuestosModal(${this.currentPagePuestos + 1})">
                Siguiente <i class="fas fa-chevron-right"></i>
            </button>
        `;
    },

    cambiarPaginaPuestosModal(page) {
        this.currentPagePuestos = page;
        this.cargarPuestosModal();
    },

    seleccionarPuestoModal(idPuesto, nombrePuesto) {
        const select = document.getElementById(`puestoId_${this.currentPuestoRelId}`);
        if (select) {
            let existe = false;
            for (let i = 0; i < select.options.length; i++) {
                if (select.options[i].value == idPuesto) {
                    select.selectedIndex = i;
                    existe = true;
                    break;
                }
            }
            if (!existe) {
                select.appendChild(new Option(nombrePuesto, idPuesto));
                select.value = idPuesto;
            }
            select.dispatchEvent(new Event('change', { bubbles: true }));
        }

        const modal = document.getElementById('nuevoEmpleado_modalPuesto');
        if (modal) modal.style.display = 'none';
        this.currentPuestoRelId = null;
    },

    async abrirModalBusquedaJefe(relId) {
        const puestoSelect = document.getElementById(`puestoId_${relId}`);
        const idPuesto = puestoSelect?.value;

        if (!idPuesto || idPuesto === '') {
            this.mostrarAlerta('warning', 'Seleccione puesto', 'Primero debe seleccionar un puesto');
            return;
        }

        this.currentJefeRelId = relId;
        this.currentJefePuestoId = idPuesto;
        this.currentPageJefes = 0;
        this.searchJefeTerm = '';

        let modal = document.getElementById('nuevoEmpleado_modalJefe');
        if (!modal) {
            modal = this.crearModalJefe();
        }

        const buscarInput = document.getElementById('nuevoEmpleado_buscarJefe');
        if (buscarInput) buscarInput.value = '';

        modal.style.display = 'flex';
        await this.cargarJefesModal();
    },

    crearModalJefe() {
        let modal = document.getElementById('nuevoEmpleado_modalJefe');
        if (modal) return modal;

        const modalHTML = `
                <div class="modal-custom" id="nuevoEmpleado_modalJefe" style="display: none;">
                    <div class="modal-content-custom" style="width: 800px; max-width: 95%;">
                        <div class="modal-header-custom">
                            <h3><i class="fas fa-user-tie"></i> Seleccionar Jefe Inmediato</h3>
                            <button class="modal-close-custom" id="nuevoEmpleado_closeModalJefe">&times;</button>
                        </div>
                        <div class="modal-body-custom" style="padding: 20px;">
                            <div class="form-group mb-3">
                                <div class="input-with-icon">
                                    <i class="fas fa-search"></i>
                                    <input type="text" id="nuevoEmpleado_buscarJefe" class="form-control" placeholder="Buscar por nombre o número de empleado...">
                                </div>
                            </div>
                            <div style="max-height: 400px; overflow-y: auto;">
                                <div style="overflow-x: auto;">
                                    <table class="config-table" id="nuevoEmpleado_tablaJefes" style="min-width: 600px; width: 100%; white-space: nowrap;">
                                        <thead>
                                            <tr>
                                                <th style="width: 15%;">No. EMPLEADO</th>
                                                <th style="width: 70%;">NOMBRE</th>
                                                <th style="width: 15%;">ACCIÓN</th>
                                            </tr>
                                        </thead>
                                        <tbody id="nuevoEmpleado_jefesBody">
                                            <tr><td colspan="3" class="text-center py-4">Cargando...</td<%= tr
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                            <div id="nuevoEmpleado_paginacionJefes" class="d-flex justify-content-center gap-2 mt-3"></div>
                        </div>
                        <div class="modal-footer-custom">
                            <button class="btn btn-secondary" id="nuevoEmpleado_cancelarJefe">Cerrar</button>
                        </div>
                    </div>
                </div>
            `;
        document.body.insertAdjacentHTML('beforeend', modalHTML);
        modal = document.getElementById('nuevoEmpleado_modalJefe');

        document.getElementById('nuevoEmpleado_closeModalJefe').onclick = () => modal.style.display = 'none';
        document.getElementById('nuevoEmpleado_cancelarJefe').onclick = () => modal.style.display = 'none';

        const buscarInput = document.getElementById('nuevoEmpleado_buscarJefe');
        let timeout;
        buscarInput.onkeyup = () => {
            clearTimeout(timeout);
            timeout = setTimeout(() => {
                this.searchJefeTerm = buscarInput.value;
                this.currentPageJefes = 0;
                this.cargarJefesModal();
            }, 300);
        };

        modal.onclick = (e) => { if (e.target === modal) modal.style.display = 'none'; };

        return modal;
    },

    async cargarJefesModal() {
        const tbody = document.getElementById('nuevoEmpleado_jefesBody');
        const paginacionDiv = document.getElementById('nuevoEmpleado_paginacionJefes');

        if (!tbody) return;

        tbody.innerHTML = '<tr><td colspan="3" class="text-center py-4"><div class="spinner-border text-primary"></div></td></tr>';
        paginacionDiv.innerHTML = '';

        try {
            let url = `${this.endpoints.jefesPorPuesto}?page=${this.currentPageJefes}&size=15&idPuesto=${this.currentJefePuestoId}`;

            if (this.searchJefeTerm.trim()) {
                url += `&nombre=${encodeURIComponent(this.searchJefeTerm)}`;
            }

            const response = await fetch(url, { headers: this.getHeaders() });
            const result = await response.json();


            let empleados = [];
            let totalPages = 1;

            if (result.success) {
                if (result.data && result.data.content) {
                    empleados = result.data.content;
                    totalPages = result.data.totalPages || 1;
                } else if (Array.isArray(result.data)) {
                    empleados = result.data;
                    totalPages = result.pagination?.totalPaginas || 1;
                } else if (result.datos && Array.isArray(result.datos)) {
                    empleados = result.datos;
                    totalPages = result.totalPaginas || 1;
                }
                this.totalPagesJefes = totalPages;
            }

            if (!empleados.length) {
                tbody.innerHTML = '<tr><td colspan="4" class="text-center py-4 text-muted">No se encontraron jefes para este puesto</td<%= tr';
                return;
            }

            // ✅ Construir fila por fila con insertRow
            tbody.innerHTML = '';

            for (const emp of empleados) {
                const numeroEmpleado = emp.numeroEmpleado || emp.usuario || '-';
                const nombreCompleto = emp.nombre || emp.usuario || '';
                const puesto = emp.puesto || '-';
                const idPersona = emp.idPersona;

                const row = tbody.insertRow();
                row.style.cursor = 'pointer';

                // Celda 1: Número de empleado
                const cell1 = row.insertCell(0);
                cell1.className = 'text-center';
                cell1.textContent = numeroEmpleado;

                // Celda 2: Nombre
                const cell2 = row.insertCell(1);
                cell2.className = 'text-left';
                cell2.textContent = nombreCompleto;

                // Celda 4: Botón
                const cell3 = row.insertCell(2);
                cell3.className = 'text-center';
                cell3.innerHTML = `<button class="btn btn-sm btn-primary" onclick="NuevoEmpleadoController.seleccionarJefeModal(${idPersona}, '${this.escapeHtml(nombreCompleto)}')">
                <i class="fas fa-check"></i> Seleccionar
            </button>`;
            }

            this.renderizarPaginacionJefesModal();

        } catch (error) {
            console.error('Error:', error);
            tbody.innerHTML = '<td><td colspan="4" class="text-center py-4 text-danger">Error de conexión</td<%= tr';
        }
    },

    renderizarPaginacionJefesModal() {
        const paginacionDiv = document.getElementById('nuevoEmpleado_paginacionJefes');
        if (!paginacionDiv || this.totalPagesJefes <= 1) return;

        paginacionDiv.innerHTML = `
            <button class="btn-paginacion" ${this.currentPageJefes === 0 ? 'disabled' : ''} onclick="NuevoEmpleadoController.cambiarPaginaJefesModal(${this.currentPageJefes - 1})">
                <i class="fas fa-chevron-left"></i> Anterior
            </button>
            <span class="mx-3">Página ${this.currentPageJefes + 1} de ${this.totalPagesJefes}</span>
            <button class="btn-paginacion" ${this.currentPageJefes + 1 >= this.totalPagesJefes ? 'disabled' : ''} onclick="NuevoEmpleadoController.cambiarPaginaJefesModal(${this.currentPageJefes + 1})">
                Siguiente <i class="fas fa-chevron-right"></i>
            </button>
        `;
    },

    cambiarPaginaJefesModal(page) {
        this.currentPageJefes = page;
        this.cargarJefesModal();
    },

    seleccionarJefeModal(idJefe, nombreJefe) {
        const select = document.getElementById(`jefeId_${this.currentJefeRelId}`);
        if (select) {
            let existe = false;
            for (let i = 0; i < select.options.length; i++) {
                if (select.options[i].value == idJefe) {
                    select.selectedIndex = i;
                    existe = true;
                    break;
                }
            }
            if (!existe) {
                select.appendChild(new Option(nombreJefe, idJefe));
                select.value = idJefe;
            }
            select.dispatchEvent(new Event('change', { bubbles: true }));
        }

        const modal = document.getElementById('nuevoEmpleado_modalJefe');
        if (modal) modal.style.display = 'none';
        this.currentJefeRelId = null;
        this.currentJefePuestoId = null;
    },

    // =============================================
    // RELACIONES LABORALES
    // =============================================

    crearRelacionVacia() {
        return { id: this.contadorRelaciones, idNomina: 0 };
    },

    renderizarRelaciones() {
        const header = document.getElementById('relacionesTabsHeader');
        const content = document.getElementById('relacionesTabsContent');
        if (!header || !content) return;

        header.innerHTML = '';
        content.innerHTML = '';

        this.relacionesLaborales.forEach((rel, idx) => {
            const isPrincipal = idx === 0;
            const tab = document.createElement('button');
            tab.className = `relacion-tab ${isPrincipal ? 'active' : ''}`;
            tab.dataset.relacionId = rel.id;
            tab.innerHTML = `<i class="fas ${isPrincipal ? 'fa-star' : 'fa-building'}"></i>
                <span>${isPrincipal ? 'Principal' : `Relación ${idx + 1}`}</span>
                ${!isPrincipal ? `<span class="tab-close" onclick="event.stopPropagation(); NuevoEmpleadoController.eliminarRelacion(${rel.id})">&times;</span>` : ''}`;
            tab.onclick = () => this.activarRelacion(rel.id);
            header.appendChild(tab);

            const pane = document.createElement('div');
            pane.className = `relacion-pane ${isPrincipal ? 'active' : ''}`;
            pane.id = `relacion-pane-${rel.id}`;
            pane.innerHTML = this.generarHTMLRelacion(rel.id);
            content.appendChild(pane);

            this.inicializarSelectoresRelacion(rel.id);
        });
    },

    generarHTMLRelacion(id) {
        return `
            <div class="relacion-form-group">
                <div class="relacion-section-title">
                    <i class="fas fa-briefcase"></i>
                    <span>Información Laboral</span>
                </div>
                <div class="form-grid grid-cols-3">
                    <div class="form-group">
                        <label>Fecha Ingreso <span class="required">*</span></label>
                        <input type="date" class="form-control" id="fechaIngreso_${id}">
                    </div>
                    <div class="form-group">
                        <label>Razón Social <span class="required">*</span></label>
                        <select id="razonSocialId_${id}" class="form-control"></select>
                    </div>
                    <div class="form-group">
                        <label>Registro Patronal <span class="required">*</span></label>
                        <select id="registroPatronalId_${id}" class="form-control"></select>
                    </div>
                    <div class="form-group">
                        <label>Puesto <span class="required">*</span></label>
                        <div style="display: flex; gap: 8px;">
                            <select id="puestoId_${id}" class="form-control" style="flex: 1;"></select>
                            <button type="button" class="btn btn-warning" onclick="NuevoEmpleadoController.abrirModalBusquedaPuesto(${id})" title="Buscar puesto">
                                <i class="fas fa-search"></i>
                            </button>
                        </div>
                    </div>
                    <div class="form-group">
                        <label>Jefe Inmediato</label>
                        <div style="display: flex; gap: 8px;">
                            <select id="jefeId_${id}" class="form-control" style="flex: 1; appearance: none; -webkit-appearance: none; -moz-appearance: none; background-image: none;"></select>
                            <button type="button" class="btn btn-warning" onclick="NuevoEmpleadoController.abrirModalBusquedaJefe(${id})" title="Buscar jefe">
                                <i class="fas fa-search"></i>
                            </button>
                        </div>
                    </div>
                    <div class="form-group">
                        <label>Tipo Nómina <span class="required">*</span></label>
                        <select id="tipoNominaId_${id}" class="form-control"></select>
                    </div>
                    <div class="form-group">
                        <label>Tipo Empleado <span class="required">*</span></label>
                        <select id="tipoEmpleadoId_${id}" class="form-control"></select>
                    </div>
                    <div class="form-group">
                        <label>Política Vacaciones <span class="required">*</span></label>
                        <select id="vacacionesId_${id}" class="form-control"></select>
                    </div>
                    <div class="form-group">
                        <label>Salario Diario <span class="required">*</span></label>
                        <input type="number" class="form-control" id="salarioDiario_${id}" step="0.01" placeholder="0.00">
                    </div>
                </div>
            </div>
        `;
    },

    async inicializarSelectoresRelacion(relId) {
        const razonSocialSelect = document.getElementById(`razonSocialId_${relId}`);
        const registroSelect = document.getElementById(`registroPatronalId_${relId}`);
        const tipoNominaSelect = document.getElementById(`tipoNominaId_${relId}`);
        const tipoEmpleadoSelect = document.getElementById(`tipoEmpleadoId_${relId}`);
        const vacacionesSelect = document.getElementById(`vacacionesId_${relId}`);
        const puestoSelect = document.getElementById(`puestoId_${relId}`);
        const jefeSelect = document.getElementById(`jefeId_${relId}`);

        // ✅ Inicializar con opción por defecto pero NO deshabilitados permanentemente
        if (registroSelect) {
            registroSelect.innerHTML = '<option value="">Seleccione registro patronal</option>';
            registroSelect.disabled = false;
        }

        if (tipoNominaSelect) {
            tipoNominaSelect.innerHTML = '<option value="">Seleccione tipo nómina</option>';
            tipoNominaSelect.disabled = false;
        }

        if (jefeSelect) {
            jefeSelect.innerHTML = '<option value="">Seleccione un jefe</option>';
            jefeSelect.disabled = true;
        }

        if (puestoSelect) {
            puestoSelect.innerHTML = '<option value="">Cargando puestos...</option>';
            puestoSelect.disabled = true;
        }

        // Cargar puestos
        await this.cargarPuestosParaSelect(relId);

        // Cargar razones sociales
        const razonesSociales = await this.cargarRazonesSociales();
        if (razonSocialSelect && razonesSociales.length) {
            this.llenarSelect(razonSocialSelect, razonesSociales, 'id', 'nombre');
            razonSocialSelect.disabled = false;
        }

        // Cargar tipos de empleado
        const tiposEmpleado = await this.cargarTiposEmpleado();
        if (tipoEmpleadoSelect && tiposEmpleado.length) {
            this.llenarSelect(tipoEmpleadoSelect, tiposEmpleado, 'id', 'nombre');
            tipoEmpleadoSelect.disabled = false;
        }

        // Cargar vacaciones
        const vacaciones = await this.cargarVacaciones();
        if (vacacionesSelect && vacaciones.length) {
            this.llenarSelect(vacacionesSelect, vacaciones, 'idVacaciones', 'descripcion');
            vacacionesSelect.disabled = false;
        }

        // ✅ Configurar dependencias pero sin deshabilitar selects permanentemente
        if (razonSocialSelect) {
            razonSocialSelect.addEventListener('change', async () => {
                const razonSocialId = razonSocialSelect.value;

                if (registroSelect && razonSocialId) {
                    registroSelect.innerHTML = '<option value="">Cargando...</option>';
                    const data = await this.cargarRegistroPatronal(razonSocialId);
                    if (data && data.length) {
                        this.llenarSelectRegistroPatronal(registroSelect, data);
                        registroSelect.disabled = false;
                    } else {
                        registroSelect.innerHTML = '<option value="">No hay registros patronales</option>';
                    }
                }

                if (tipoNominaSelect && razonSocialId) {
                    tipoNominaSelect.innerHTML = '<option value="">Cargando...</option>';
                    const data = await this.cargarTipoNomina(razonSocialId);
                    if (data && data.length) {
                        this.llenarSelect(tipoNominaSelect, data, 'id', 'nombre');
                        tipoNominaSelect.disabled = false;
                    } else {
                        tipoNominaSelect.innerHTML = '<option value="">No hay tipos de nómina</option>';
                    }
                }
            });
        }
    },

    activarRelacion(id) {
        document.querySelectorAll('.relacion-tab').forEach(tab => {
            tab.classList.toggle('active', tab.dataset.relacionId == id);
        });
        document.querySelectorAll('.relacion-pane').forEach(pane => {
            pane.classList.toggle('active', pane.id === `relacion-pane-${id}`);
        });
    },

    agregarRelacion() {
        this.contadorRelaciones++;
        this.relacionesLaborales.push({ id: this.contadorRelaciones, idNomina: 0 });
        this.renderizarRelaciones();
    },

    eliminarRelacion(id) {
        if (this.relacionesLaborales.length <= 1) {
            this.mostrarAlerta('warning', 'No se puede eliminar', 'Debe haber al menos una relación laboral');
            return;
        }
        this.relacionesLaborales = this.relacionesLaborales.filter(r => r.id !== id);
        this.renderizarRelaciones();
    },

    // =============================================
    // GENERACIÓN DE USUARIO Y NÚMERO DE EMPLEADO
    // =============================================

    async generarUsuario() {
        try {
            const response = await fetch(this.endpoints.empleados.ultimoNumero, { headers: this.getHeaders() });
            const result = await response.json();
            let numero = result.success && result.data ? parseInt(result.data) : 4800;
            const nuevoNumero = (numero + 1).toString().padStart(3, '0');

            const usuarioInput = document.getElementById('usuario');
            if (usuarioInput) {
                usuarioInput.value = nuevoNumero;
                usuarioInput.readOnly = true;
            }

            const numEmpleadoInput = document.getElementById('numeroEmpleado');
            if (numEmpleadoInput) numEmpleadoInput.value = nuevoNumero;
        } catch (error) {
            const fallbackNumero = Date.now().toString().slice(-6);
            const usuarioInput = document.getElementById('usuario');
            if (usuarioInput) usuarioInput.value = fallbackNumero;
            const numEmpleadoInput = document.getElementById('numeroEmpleado');
            if (numEmpleadoInput) numEmpleadoInput.value = fallbackNumero;
        }
    },

    // =============================================
    // CURP Y RFC (usando módulo externo)
    // =============================================

    configurarGeneracionAutomatica() {
        const campos = ['nombre', 'apellidoPaterno', 'apellidoMaterno', 'fechaNacimiento', 'generoId', 'estadoNacimientoId'];
        const actualizar = () => {
            if (typeof CURPRFCUtils !== 'undefined') {
                CURPRFCUtils.autoGenerarCURP();
                CURPRFCUtils.autoGenerarRFC();
            }
        };

        campos.forEach(id => {
            const el = document.getElementById(id);
            if (el) {
                el.removeEventListener('change', actualizar);
                el.removeEventListener('blur', actualizar);
                el.addEventListener('change', actualizar);
                el.addEventListener('blur', actualizar);
            }
        });
    },

    // =============================================
    // GUARDAR EMPLEADO
    // =============================================

    async guardarEmpleado() {
        if (!this.validarFormulario()) return;

        this.showLoading(true);

        try {
            const usuario = document.getElementById('usuario').value;
            const empleadoId = document.getElementById('empleadoId')?.value;
            let idPersona;

            if (this.modoEdicion && empleadoId) {
                idPersona = parseInt(empleadoId);
                const datosCompletos = this.obtenerDatosEmpleado();
                const updateResponse = await fetch(this.endpoints.empleados.actualizarCompleto, {
                    method: 'PATCH',
                    headers: this.getHeaders(),
                    body: JSON.stringify({ idPersona, ...datosCompletos })
                });
                const updateResult = await updateResponse.json();
                if (!updateResult.success) throw new Error(updateResult.message);
            } else {
                // Crear usuario básico primero
                const createResponse = await fetch(this.endpoints.empleados.crearBasico, {
                    method: 'POST',
                    headers: this.getHeaders(),
                    body: JSON.stringify({ usuario: usuario, rol: "3" })
                });
                const createResult = await createResponse.json();
                if (!createResult.success) throw new Error(createResult.message);

                idPersona = createResult.idPersona || createResult.data?.idPersona;
                if (!idPersona) throw new Error('No se obtuvo ID del empleado');

                // Actualizar con datos completos
                const datosCompletos = this.obtenerDatosEmpleado();
                const updateResponse = await fetch(this.endpoints.empleados.actualizarCompleto, {
                    method: 'PATCH',
                    headers: this.getHeaders(),
                    body: JSON.stringify({ idPersona, ...datosCompletos })
                });
                const updateResult = await updateResponse.json();
                if (!updateResult.success) throw new Error(updateResult.message);
            }

            this.mostrarAlerta('success', 'Éxito', this.modoEdicion ? 'Empleado actualizado correctamente' : 'Empleado guardado correctamente', 2000);
            setTimeout(() => {
                if (typeof window.volverAListaEmpleados === 'function') {
                    window.volverAListaEmpleados();
                }
            }, 2000);

        } catch (error) {
            this.mostrarAlerta('error', 'Error', error.message);
        } finally {
            this.showLoading(false);
        }
    },

    obtenerDatosEmpleado() {
        const getValor = (id) => document.getElementById(id)?.value || '';
        const getInt = (id) => {
            const val = document.getElementById(id)?.value;
            return val ? parseInt(val) : null;
        };

        return {
            datosPersonales: {
                nombre: getValor('nombre'),
                apellidoPaterno: getValor('apellidoPaterno'),
                apellidoMaterno: getValor('apellidoMaterno'),
                fechaNacimiento: getValor('fechaNacimiento'),
                genero: getInt('generoId'),
                estadoCivil: getInt('estadoCivilId'),
                tipoSangre: getInt('tipoSangreId'),
                estudio: getInt('estudioId'),
                curp: getValor('curp'),
                rfc: getValor('rfc'),
                nss: getValor('nss'),
                telefonoCelular: getValor('telefonoCelular'),
                correoPersonal: getValor('correoPersonal'),
                nombreContactoEmergencia: getValor('nombreContactoEmergencia'),
                parentescoEmergencia: getValor('parentescoEmergencia'),
                telefonoEmergencia: getValor('telefonoEmergencia'),
                calleDomicilio: getValor('calleDomicilio'),
                codigoPostal: getValor('codigoPostal'),
                pais: getValor('paisId') || null,
                estado: getValor('estadoId') || null,
                ciudad: getInt('ciudadId'),
                colonia: getInt('coloniaId'),
                paisNacimiento: getValor('paisNacimientoId') || null,
                estadoNacimiento: getValor('estadoNacimientoId') || null,
                ciudadNacimiento: getInt('ciudadNacimientoId')
            },
            datosEmpleado: {
                numeroEmpleado: getValor('numeroEmpleado'),
                correoEmpresa: getValor('correoEmpresa'),
                turno: getInt('turnoId'),
                telefonoTrabajo: getValor('telefonoTrabajo')
            },
            datosLaborales: this.relacionesLaborales.map((rel, idx) => {
                const salario = parseFloat(document.getElementById(`salarioDiario_${rel.id}`)?.value) || 0;
                return {
                    idNomina: rel.idNomina || 0,
                    fechaIngreso: document.getElementById(`fechaIngreso_${rel.id}`)?.value,
                    puesto: parseInt(document.getElementById(`puestoId_${rel.id}`)?.value),
                    razonSocial: parseInt(document.getElementById(`razonSocialId_${rel.id}`)?.value),
                    registroPatronal: parseInt(document.getElementById(`registroPatronalId_${rel.id}`)?.value),
                    tipoNomina: parseInt(document.getElementById(`tipoNominaId_${rel.id}`)?.value),
                    tipoEmpleado: parseInt(document.getElementById(`tipoEmpleadoId_${rel.id}`)?.value),
                    jefe: parseInt(document.getElementById(`jefeId_${rel.id}`)?.value),
                    vacaciones: parseInt(document.getElementById(`vacacionesId_${rel.id}`)?.value),
                    salarioDiario: salario,
                    salarioMensual: salario * 30,
                    salarioDiarioIntegrado: Math.round(salario * 1.0452),
                    prioridad: idx === 0 ? 1 : 2,
                    estatus: true
                };
            })
        };
    },

    limpiarSelectsPrincipales() {
        const selects = ['turnoId', 'paisId', 'paisNacimientoId', 'estadoId', 'estadoNacimientoId', 'ciudadId', 'ciudadNacimientoId', 'coloniaId'];
        selects.forEach(id => {
            const select = document.getElementById(id);
            if (select) {
                select.innerHTML = '<option value="">Cargando...</option>';
                select.disabled = true;
            }
        });
    },

    validarFormulario() {
        const requeridos = ['nombre', 'apellidoPaterno', 'fechaNacimiento', 'generoId'];
        let faltantes = [];

        requeridos.forEach(id => {
            const input = document.getElementById(id);
            if (!input?.value.trim()) {
                input?.classList.add('is-invalid');
                faltantes.push(id);
            } else {
                input?.classList.remove('is-invalid');
            }
        });
        
        /*
        // Validar CURP y RFC si están presentes
        const curp = document.getElementById('curp')?.value;
        const rfc = document.getElementById('rfc')?.value;
        /*
        if (curp && typeof CURPRFCUtils !== 'undefined' && !CURPRFCUtils.validarCURP(curp)) {
            this.mostrarAlerta('warning', 'CURP inválido', 'Verifique el formato de la CURP');
            return false;
        }

        if (rfc && typeof CURPRFCUtils !== 'undefined' && !CURPRFCUtils.validarRFC(rfc)) {
            this.mostrarAlerta('warning', 'RFC inválido', 'Verifique el formato del RFC');
            return false;
        }
        */
        return true;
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

    async llenarSelectConValor(selectId, data, valor, valueKey, textKey) {
        const select = document.getElementById(selectId);
        if (!select) return;

        if (!data || !data.length) {
            select.innerHTML = '<option value="" selected>Sin opciones disponibles</option>';
            select.disabled = true;
            return;
        }

        this.llenarSelect(select, data, valueKey, textKey);

        if (valor) {
            for (let i = 0; i < select.options.length; i++) {
                if (select.options[i].value == valor) {
                    select.selectedIndex = i;
                    break;
                }
            }
        }
    },

    async fetchCatalogo(url, forzar = false) {
        const cacheKey = url;
        if (!forzar && this.catalogosCache.has(cacheKey)) {
            return this.catalogosCache.get(cacheKey);
        }

        try {
            const response = await fetch(url, {
                headers: this.getHeaders(),
                cache: forzar ? 'no-store' : 'default'
            });

            if (!response.ok) {
                console.warn(`Error ${response.status} al obtener ${url}`);
                return [];
            }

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
            select.innerHTML = '<option value="" disabled selected>Sin opciones disponibles</option>';
            select.disabled = true;
            return;
        }

        const currentValue = select.value;
        select.innerHTML = '<option value="" disabled selected>Seleccione una opción</option>';

        data.forEach(item => {
            const valor = item[valueKey] || item.id;
            const texto = item[textKey] || item.descripcion || item.clave || item.nombre || String(valor);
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
    llenarSelectRegistroPatronal(select, data) {
        if (!select || !data?.length) {
            select.innerHTML = '<option value="">Sin registros patronales</option>';
            select.disabled = true;
            return;
        }

        const currentValue = select.value;
        select.innerHTML = '<option value="">Seleccione</option>';

        data.forEach(item => {
            const valor = item.idRazonSocial || item.id;
            const texto = item.registroPatronal || item.numeroPatronal || 'Sin registro';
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

    actualizarTitulos(titulo, subtitulo) {
        const tituloEl = document.getElementById('tituloPagina');
        const subtituloEl = document.getElementById('subtituloPagina');
        if (tituloEl) tituloEl.textContent = titulo;
        if (subtituloEl) subtituloEl.innerHTML = `<i class="fas fa-user-edit"></i> ${subtitulo}`;
    },

    marcarCamposObligatorios() {
        const obligatorios = ['nombre', 'apellidoPaterno', 'fechaNacimiento'];
        obligatorios.forEach(id => {
            const input = document.getElementById(id);
            if (input) {
                input.setAttribute('required', 'required');
                const label = input.closest('.form-group')?.querySelector('label');
                if (label && !label.querySelector('.required')) {
                    label.innerHTML += '<span class="required"> *</span>';
                }
            }
        });
    },

    configurarEventos() {
        // Botones principales
        const btnGuardar = document.getElementById('guardarNuevoEmpleado');
        if (btnGuardar) btnGuardar.onclick = () => this.guardarEmpleado();

        const btnCancelar = document.getElementById('cancelarNuevoEmpleado');
        if (btnCancelar) btnCancelar.onclick = () => this.cancelar();

        const btnLimpiar = document.getElementById('limpiarFormularioEmpleado');
        if (btnLimpiar) btnLimpiar.onclick = () => this.limpiarFormulario();

        const btnAgregarRelacion = document.getElementById('btnAgregarRelacion');
        if (btnAgregarRelacion) btnAgregarRelacion.onclick = () => this.agregarRelacion();

        const btnVolver = document.getElementById('backToReportsFromTemplate');
        if (btnVolver) btnVolver.onclick = () => this.volverTablaEm();

        // Pestañas principales
        document.querySelectorAll('.tab-principal').forEach(tab => {
            tab.onclick = () => {
                const tabId = tab.getAttribute('data-tab');
                document.querySelectorAll('.tab-principal').forEach(t => t.classList.remove('active'));
                document.querySelectorAll('.tab-content').forEach(c => c.style.display = 'none');
                tab.classList.add('active');
                const content = document.getElementById(tabId);
                if (content) content.style.display = 'block';
            };
        });

        // Secciones colapsables
        document.querySelectorAll('.folder-header').forEach(header => {
            header.onclick = () => {
                const section = header.closest('.folder-section')?.querySelector('.section-content');
                const arrow = header.querySelector('.folder-arrow');
                if (section) {
                    const isHidden = section.style.display === 'none';
                    section.style.display = isHidden ? 'block' : 'none';
                    if (arrow) arrow.style.transform = isHidden ? 'rotate(0deg)' : 'rotate(-90deg)';
                }
            };
        });
    },

    limpiarFormulario() {
        document.getElementById('formNuevoEmpleado')?.reset();
        this.relacionesLaborales = [this.crearRelacionVacia()];
        this.contadorRelaciones = 1;
        this.renderizarRelaciones();
        document.querySelectorAll('.is-invalid').forEach(i => i.classList.remove('is-invalid'));
        this.generarUsuario();
        this.mostrarAlerta('success', 'Formulario limpiado', 'Todos los campos han sido reiniciados', 1500);
    },

    cancelar() {
        this.mostrarConfirmacion('¿Cancelar?', 'Los cambios no guardados se perderán', () => {
            if (typeof window.volverAListaEmpleados === 'function') {
                window.volverAListaEmpleados();
            }
        });
    },

    volverTablaEm() {
        if (typeof window.volverAListaEmpleados === 'function') {
            window.volverAListaEmpleados();
        }
    },

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    },

    escapeHtml(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    },

    getHeaders() {
        return {
            'Accept': 'application/json',
            'Content-Type': 'application/json',
            'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content
        };
    },

    showLoading(show) {
        const loading = document.getElementById('nuevoEmpleadoLoading');
        if (loading) loading.style.display = show ? 'flex' : 'none';
    },

    mostrarAlerta(icon, title, text, timer = 3000) {
        Swal.fire({ icon, title, text, timer, showConfirmButton: false });
    },

    mostrarConfirmacion(title, text, onConfirm) {
        Swal.fire({ title, text, icon: 'warning', showCancelButton: true, confirmButtonText: 'Sí, cancelar' })
            .then(result => result.isConfirmed && onConfirm());
    },

    mostrarError(mensaje) {
        Swal.fire({ icon: 'error', title: 'Error', text: mensaje });
    }
};

// =============================================
// EXPOSICIÓN DE FUNCIONES GLOBALES
// =============================================

window.NuevoEmpleadoController = NuevoEmpleadoController;
window.initNuevoEmpleado = (idPersona = null) => NuevoEmpleadoController.init(idPersona);
window.abrirModalBusquedaPuesto = (relId) => NuevoEmpleadoController.abrirModalBusquedaPuesto(relId);
window.abrirModalBusquedaJefe = (relId) => NuevoEmpleadoController.abrirModalBusquedaJefe(relId);
window.eliminarRelacionLaboral = (id) => NuevoEmpleadoController.eliminarRelacion(id);
window.agregarRelacionLaboral = () => NuevoEmpleadoController.agregarRelacion();

// =============================================
// INICIALIZACIÓN
// =============================================

document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('formNuevoEmpleado')) {
        const empleadoIdInput = document.getElementById('empleadoId');
        const empleadoId = empleadoIdInput ? empleadoIdInput.value : null;
        setTimeout(() => initNuevoEmpleado(empleadoId), 50);
    }
});