// =============================================
// SERVICIO DE EMPLEADOS DE BAJA
// =============================================

const EmpleadoBajaService = {
    async obtenerDetalleEmpleado(idPersona) {
        try {
            const response = await fetch(`/api/personas/usuarios/${idPersona}`, {
                headers: {
                    'Accept': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content
                }
            });
            const result = await response.json();
            if (result.success && result.data) {
                return result.data;
            }
            return null;
        } catch (error) {
            console.error(`Error cargando detalle del empleado ${idPersona}:`, error);
            return null;
        }
    }
};

// =============================================
// VARIABLES GLOBALES
// =============================================

let tablaEmpleadosBaja = null;

// =============================================
// FUNCIONES AUXILIARES
// =============================================

function mostrarLoadingBaja(mostrar) {
    const loading = document.getElementById('reingresoEmpleadoLoading');
    if (loading) loading.style.display = mostrar ? 'flex' : 'none';
}

function formatearFechaBaja(fecha) {
    if (!fecha || fecha === 'null' || fecha === 'undefined') {
        return '00/00/0000';
    }

    if (fecha.match(/^\d{2}\/\d{2}\/\d{4}$/)) {
        return fecha;
    }

    if (fecha.match(/^\d{2}-\d{2}-\d{4}$/)) {
        const [dia, mes, anio] = fecha.split('-');
        return `${dia}/${mes}/${anio}`;
    }

    if (fecha.match(/^\d{4}-\d{2}-\d{2}$/)) {
        const [anio, mes, dia] = fecha.split('-');
        return `${dia}/${mes}/${anio}`;
    }

    return '00/00/0000';
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function convertirFechaParaInput(fecha) {
    if (!fecha) return '';
    if (fecha.match(/^\d{4}-\d{2}-\d{2}$/)) return fecha;
    if (fecha.match(/^\d{2}\/\d{2}\/\d{4}$/)) {
        const partes = fecha.split('/');
        return `${partes[2]}-${partes[1]}-${partes[0]}`;
    }
    return fecha;
}

// =============================================
// INICIALIZAR DATATABLE CON SERVER-SIDE
// =============================================

function inicializarDataTableEmpleadosBaja() {
    const tabla = document.getElementById('tablaEmpleadosBaja');

    if (typeof $ !== 'undefined' && $.fn.DataTable && tabla) {
        if (tablaEmpleadosBaja) {
            try {
                tablaEmpleadosBaja.destroy();
                tablaEmpleadosBaja = null;
            } catch (e) {
                console.warn('Error destruyendo DataTable:', e);
            }
        }

        try {
            tablaEmpleadosBaja = $(tabla).DataTable({
                language: {
                    url: '/js/datatables/es-ES.json',
                    processing: '<div class="spinner-border text-primary" role="status"><span class="visually-hidden">Cargando...</span></div>',
                    search: 'Buscar:',
                    lengthMenu: 'Mostrar _MENU_ registros',
                    info: 'Mostrando _START_ a _END_ de _TOTAL_ registros',
                    infoEmpty: 'Mostrando 0 a 0 de 0 registros',
                    infoFiltered: '(filtrado de _MAX_ registros totales)',
                    zeroRecords: 'No se encontraron empleados de baja',
                    paginate: {
                        first: 'Primero',
                        last: 'Último',
                        next: 'Siguiente',
                        previous: 'Anterior'
                    }
                },
                processing: true,
                serverSide: true,
                ajax: async (dataDraw, callback, settings) => {
                    mostrarLoadingBaja(true);

                    const page = Math.floor(dataDraw.start / dataDraw.length);
                    const size = dataDraw.length;
                    const searchValue = dataDraw.search?.value || '';

                    let url = `/api/buscar/usuarios/ingreso_baja?page=${page}&size=${size}&estado=INACTIVO`;

                    if (searchValue && searchValue.trim() !== '') {
                        url += `&nombre=${encodeURIComponent(searchValue)}`;
                    }

                    try {
                        const response = await fetch(url, {
                            headers: {
                                'Accept': 'application/json',
                                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content
                            }
                        });
                        const result = await response.json();

                        if (result.datos !== undefined) {
                            const datos = result.datos || [];
                            const totalRegistros = result.totalRegistros || 0;

                            const processedData = datos.map(empleado => {
                                const nombreCompleto = empleado.nombre || empleado.usuario || 'Sin nombre';
                                const fechaIngreso = formatearFechaBaja(empleado.fechaIngreso);
                                const fechaBaja = formatearFechaBaja(empleado.fechaBaja);

                                return {
                                    usuario: empleado.usuario || '---',
                                    nombreCompleto: nombreCompleto,
                                    fechaIngreso: fechaIngreso,
                                    fechaBaja: fechaBaja,
                                    idPersona: empleado.idPersona,
                                    nombreParaReingreso: nombreCompleto
                                };
                            });

                            callback({
                                draw: dataDraw.draw,
                                recordsTotal: totalRegistros,
                                recordsFiltered: totalRegistros,
                                data: processedData
                            });
                        } else {
                            callback({ data: [] });
                        }
                    } catch (error) {
                        console.error('Error en la petición:', error);
                        callback({ data: [] });
                    } finally {
                        mostrarLoadingBaja(false);
                    }
                },
                columns: [
                    { data: 'usuario', title: 'USUARIO', className: 'text-left' },
                    { data: 'nombreCompleto', title: 'NOMBRE COMPLETO', className: 'text-left' },
                    { data: 'fechaIngreso', title: 'FECHA INGRESO', className: 'text-center' },
                    { data: 'fechaBaja', title: 'FECHA BAJA', className: 'text-center' },
                    {
                        data: null,
                        title: 'ACCIONES',
                        orderable: false,
                        searchable: false,
                        className: 'text-center',
                        render: function (data) {
                            return `
                                <button class="btn-accion autorizar" onclick="window.abrirReingreso(${data.idPersona})" title="Reingresar empleado">
                                    <i class="fas fa-undo-alt"></i>
                                </button>
                            `;
                        }
                    }
                ],
                pageLength: 10,
                lengthMenu: [[5, 10, 25, 50, 100], [5, 10, 25, 50, 100]],
                order: [[0, 'asc']],
                responsive: true,
                scrollX: true,
                dom: '<"d-flex justify-content-between align-items-center mb-3"<"table-controls-left"l><"table-controls-right"f>>rt<"d-flex justify-content-between align-items-center mt-3"<"table-info"i><"table-pagination"p>>'
            });

            console.log('DataTable de empleados de baja inicializada correctamente');
        } catch (error) {
            console.error('Error inicializando DataTable:', error);
        }
    }
}

// =============================================
// INICIALIZACIÓN PRINCIPAL
// =============================================

async function initEmpleadosBaja() {
    console.log('Inicializando empleados de baja...');
    inicializarDataTableEmpleadosBaja();
    configurarEventosBaja();
    configurarBotonVolver();
}

function configurarEventosBaja() { }

function configurarBotonVolver() {
    const backButton = document.getElementById('backToReportsFromTemplate');
    if (backButton) {
        const newBack = backButton.cloneNode(true);
        backButton.parentNode.replaceChild(newBack, backButton);
        newBack.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();

            const personasGrid = document.getElementById('personasCards');
            const personaContent = document.getElementById('personaContent');
            const personaDetailContent = document.getElementById('personaDetailContent');

            if (personasGrid && personaContent && personaDetailContent) {
                personasGrid.style.display = 'grid';
                personaContent.style.display = 'none';
                personaDetailContent.innerHTML = '';

                if (typeof window.initPersonaCards === 'function') {
                    window.initPersonaCards(window.submenuSection || 'personas');
                }
            }
        });
    }
}

// =============================================
// REINGRESO DE EMPLEADO - CONTROLADOR COMPLETO
// =============================================

const ReingresoController = {
    empleadoActual: null,

    // Paginación puestos
    currentPagePuestos: 0,
    totalPagesPuestos: 1,
    searchPuestoTerm: '',

    // Paginación jefes
    currentPageJefes: 0,
    totalPagesJefes: 1,
    searchJefeTerm: '',

    async abrirReingreso(idPersona) {
        mostrarLoadingBaja(true);

        try {
            const response = await fetch(`/api/personas/usuarios/${idPersona}`, {
                headers: {
                    'Accept': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content
                }
            });
            const result = await response.json();

            if (!result.success || !result.data) {
                throw new Error('No se pudieron cargar los datos');
            }

            this.empleadoActual = result.data;
            const empleado = this.empleadoActual;
            const dp = empleado.datosPersonales || {};
            const de = empleado.datosEmpleado || {};
            const relacion = empleado.datosLaborales?.[0] || {};

            const template = document.getElementById('reingresoEmpleadoTemplate');
            const detailContent = document.getElementById('personaDetailContent');
            const cards = document.getElementById('personasCards');
            const content = document.getElementById('personaContent');

            if (!template || !detailContent) {
                throw new Error('No se encontró el template');
            }

            detailContent.innerHTML = template.innerHTML;

            if (cards) cards.style.display = 'none';
            if (content) content.style.display = 'block';

            const titulo = document.querySelector('.card-header-text h2');
            if (titulo) titulo.textContent = 'Reingreso de Empleado';

            const subtitulo = document.querySelector('.card-header-text p');
            if (subtitulo) subtitulo.innerHTML = '<i class="fas fa-undo-alt"></i> Complete los datos para reingresar al colaborador';

            // LLENAR DATOS PERSONALES
            this.setValor('reingresoPNombre', dp.nombre);
            this.setValor('reingresoApellidoPat', dp.apellidoPaterno);
            this.setValor('reingresoApellidoMat', dp.apellidoMaterno);
            this.setValor('reingresoUsuario', empleado.usuario);
            this.setValor('reingresoEmail', de.correoEmpresa);
            this.setValor('reingresoIdPersona', empleado.idPersona);
            const fechaBajaFormateada = this.formatearFechaParaMostrar(relacion.fechaBaja);
            this.setValor('reingresoFechaBaja', fechaBajaFormateada);
            // PUESTO
            if (relacion.puesto) {
                this.setValor('reingresoPuestoId', relacion.puesto);
                await this.cargarPuestoNombre(relacion.puesto);
                await this.cargarJefesPorPuesto(relacion.puesto, relacion.jefe);
            }

            // TURNO
            if (de.turno) {
                this.setValor('reingresoTurnoId', de.turno);
                await this.cargarTurnoNombre(de.turno);
            }

            this.setValor('reingresoTipoUsuario', empleado.rol || 3);

            this.configurarEventosReingreso();

        } catch (error) {
            console.error('Error:', error);
            Swal.fire('Error', 'No se pudieron cargar los datos del empleado: ' + error.message, 'error');
        } finally {
            mostrarLoadingBaja(false);
        }
    },

    setValor(id, valor) {
        const el = document.getElementById(id);
        if (el && valor !== undefined && valor !== null && valor !== 'null') {
            el.value = valor;
        }
    },

    async cargarPuestoNombre(idPuesto) {
        try {
            const response = await fetch(`/api/puestos/${idPuesto}`, {
                headers: { 'Accept': 'application/json' }
            });
            const result = await response.json();
            const puesto = result.success ? result.data : result;
            if (puesto && puesto.nombre) {
                this.setValor('reingresoPuestoNombre', puesto.nombre);
            }
        } catch (error) {
            console.error('Error cargando puesto:', error);
        }
    },

    async cargarTurnoNombre(idTurno) {
        try {
            const response = await fetch(`/api/turnos/${idTurno}`, {
                headers: { 'Accept': 'application/json' }
            });
            const result = await response.json();
            const turno = result.success ? result.data : result;
            if (turno && turno.nombre) {
                this.setValor('reingresoTurnoNombre', turno.nombre);
            }
        } catch (error) {
            console.error('Error cargando turno:', error);
        }
    },

    async cargarJefesPorPuesto(idPuesto, jefeSeleccionado = null) {
        const jefeSelect = document.getElementById('reingresoJefeSelect');
        const jefeIdInput = document.getElementById('reingresoJefeId');
        const jefeNombreInput = document.getElementById('reingresoJefeNombre');

        if (!jefeSelect) return;

        jefeSelect.innerHTML = '<option value="">Cargando jefes...</option>';
        jefeSelect.disabled = true;

        try {
            const url = `/api/buscar/usuarios/jefes_por_puesto?page=0&size=50&idPuesto=${idPuesto}`;
            const response = await fetch(url, {
                headers: {
                    'Accept': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content
                }
            });
            const result = await response.json();

            let jefes = [];
            if (result.success) {
                if (result.data && result.data.content) {
                    jefes = result.data.content;
                } else if (Array.isArray(result.data)) {
                    jefes = result.data;
                } else if (result.datos && Array.isArray(result.datos)) {
                    jefes = result.datos;
                }
            }

            jefeSelect.innerHTML = '<option value="">Seleccione un jefe</option>';

            if (jefes.length > 0) {
                jefes.forEach(jefe => {
                    const nombreCompleto = jefe.nombre || jefe.usuario || '';
                    const idJefe = jefe.idPersona || jefe.id;
                    if (idJefe && nombreCompleto) {
                        const option = document.createElement('option');
                        option.value = parseInt(idJefe); // 🔥 Asegurar que sea número
                        option.textContent = nombreCompleto;
                        jefeSelect.appendChild(option);
                    }
                });
                jefeSelect.disabled = false;
            } else {
                jefeSelect.innerHTML = '<option value="">No hay jefes disponibles</option>';
                jefeSelect.disabled = true;
            }

            if (jefeSeleccionado) {
                jefeSelect.value = parseInt(jefeSeleccionado); // 🔥 Asegurar que sea número
            }

            if (jefeIdInput && jefeNombreInput) {
                const updateValues = () => {
                    const selectedOption = jefeSelect.options[jefeSelect.selectedIndex];
                    if (selectedOption && selectedOption.value) {
                        jefeIdInput.value = parseInt(selectedOption.value); // 🔥 Número
                        jefeNombreInput.value = selectedOption.text;
                    } else {
                        jefeIdInput.value = '';
                        jefeNombreInput.value = '';
                    }
                };

                jefeSelect.removeEventListener('change', updateValues);
                jefeSelect.addEventListener('change', updateValues);
                updateValues();
            }

        } catch (error) {
            console.error('Error cargando jefes:', error);
            jefeSelect.innerHTML = '<option value="">Error al cargar jefes</option>';
            jefeSelect.disabled = true;
        }
    },

    // Agrega esta función dentro de ReingresoController
    formatearFechaParaAPI(fecha) {
        if (!fecha) return null;

        // Si ya está en formato YYYY-MM-DD
        if (fecha.match(/^\d{4}-\d{2}-\d{2}$/)) {
            return fecha;
        }

        // Si está en formato DD-MM-YYYY o DD/MM/YYYY
        if (fecha.match(/^\d{2}[-\/]\d{2}[-\/]\d{4}$/)) {
            const partes = fecha.split(/[-\/]/);
            return `${partes[2]}-${partes[1]}-${partes[0]}`;
        }

        return fecha;
    },

    configurarEventosReingreso() {
        const backBtn = document.getElementById('backToEmpleadosBaja');
        if (backBtn) backBtn.onclick = () => this.volverALista();
        const cancelarBtn = document.getElementById('cancelarReingresoBtn');
        if (cancelarBtn) cancelarBtn.onclick = () => this.volverALista();

        const buscarPuestoBtn = document.getElementById('btnBuscarPuesto');
        if (buscarPuestoBtn) buscarPuestoBtn.onclick = () => this.abrirModalBusquedaPuesto();

        const buscarTurnoBtn = document.getElementById('btnBuscarTurno');
        if (buscarTurnoBtn) buscarTurnoBtn.onclick = () => this.abrirModalBusquedaTurno();

        const buscarJefeBtn = document.getElementById('btnBuscarJefe');
        if (buscarJefeBtn) buscarJefeBtn.onclick = () => this.abrirModalBusquedaJefe();

        const guardarBtn = document.getElementById('confirmarReingresoBtn');
        if (guardarBtn) guardarBtn.onclick = () => this.guardarReingreso();
    },

    async guardarReingreso() {
        mostrarLoadingBaja(true);

        try {
            const idPersona = document.getElementById('reingresoIdPersona')?.value;
            const usuario = document.getElementById('reingresoUsuario')?.value;
            const pNombre = document.getElementById('reingresoPNombre')?.value;
            const apellidoPat = document.getElementById('reingresoApellidoPat')?.value;
            const apellidoMat = document.getElementById('reingresoApellidoMat')?.value;
            const email = document.getElementById('reingresoEmail')?.value;
            const password = document.getElementById('reingresoPassword')?.value;
            const confirmPassword = document.getElementById('reingresoConfirmPassword')?.value;
            const puestoId = document.getElementById('reingresoPuestoId')?.value;
            const turnoId = document.getElementById('reingresoTurnoId')?.value;
            const tipoUsuario = document.getElementById('reingresoTipoUsuario')?.value;
            const fechaIngreso = document.getElementById('reingresoFechaIngreso')?.value;
            const jefeId = document.getElementById('reingresoJefeId')?.value;

            if (password !== confirmPassword) {
                Swal.fire('Error', 'Las contraseñas no coinciden', 'error');
                mostrarLoadingBaja(false);
                return;
            }

            const empleadoActual = this.empleadoActual;
            const dp = empleadoActual?.datosPersonales || {};
            const de = empleadoActual?.datosEmpleado || {};
            const relacionAnterior = empleadoActual?.datosLaborales?.[0] || {};

            const toInt = (val) => {
                if (val === undefined || val === null || val === '') return null;
                const num = parseInt(val);
                return isNaN(num) ? null : num;
            };

            const datosReingreso = {
                idPersona: parseInt(idPersona),
                usuario: usuario,
                estatus: true,
                rol: String(parseInt(tipoUsuario) || 3),

                datosPersonales: {
                    nombre: pNombre || dp.nombre || '',
                    apellidoPaterno: apellidoPat || dp.apellidoPaterno || '',
                    apellidoMaterno: apellidoMat || dp.apellidoMaterno || '',
                    fechaNacimiento: this.formatearFechaParaAPI(dp.fechaNacimiento),
                    genero: toInt(dp.genero),
                    estadoCivil: toInt(dp.estadoCivil),
                    tipoSangre: toInt(dp.tipoSangre),
                    estudio: toInt(dp.estudio),
                    curp: dp.curp || '',
                    rfc: dp.rfc || '',
                    nss: dp.nss || '',
                    telefonoCelular: dp.telefonoCelular || '',
                    correoPersonal: dp.correoPersonal || '',
                    nombreContactoEmergencia: dp.nombreContactoEmergencia || '',
                    parentescoEmergencia: dp.parentescoEmergencia || '',
                    telefonoEmergencia: dp.telefonoEmergencia || '',
                    calleDomicilio: dp.calleDomicilio || '',
                    codigoPostal: dp.codigoPostal || '',
                    pais: toInt(dp.pais),
                    estado: toInt(dp.estado),
                    ciudad: toInt(dp.ciudad),
                    colonia: toInt(dp.colonia),
                    paisNacimiento: toInt(dp.paisNacimiento),
                    estadoNacimiento: toInt(dp.estadoNacimiento),
                    ciudadNacimiento: toInt(dp.ciudadNacimiento)
                },

                datosEmpleado: {
                    numeroEmpleado: usuario || de.numeroEmpleado || '',
                    correoEmpresa: email || de.correoEmpresa || '',
                    turno: toInt(turnoId) || toInt(de.turno),
                    telefonoTrabajo: de.telefonoTrabajo || ''
                },

                datosLaborales: [{
                    idNomina: relacionAnterior.idNomina || 0,
                    fechaIngreso: this.formatearFechaParaAPI(fechaIngreso) || this.formatearFechaParaAPI(relacionAnterior.fechaIngreso),
                    puesto: toInt(puestoId) || toInt(relacionAnterior.puesto),
                    jefe: toInt(jefeId) || toInt(relacionAnterior.jefe),
                    estatus: true,
                    razonSocial: toInt(relacionAnterior.razonSocial),
                    registroPatronal: toInt(relacionAnterior.registroPatronal),
                    tipoNomina: toInt(relacionAnterior.tipoNomina),
                    tipoEmpleado: toInt(relacionAnterior.tipoEmpleado),
                    vacaciones: toInt(relacionAnterior.vacaciones),
                    salarioDiario: relacionAnterior.salarioDiario || 0
                }]
            };

            console.log('📦 Enviando reingreso:', JSON.stringify(datosReingreso, null, 2));

            const response = await fetch('/api/configuracion/empleado/', {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content
                },
                body: JSON.stringify(datosReingreso)
            });

            const res = await response.json();

            if (response.ok || res.success) {
                Swal.fire('Éxito', 'Empleado reingresado correctamente', 'success');
                this.volverALista();
            } else {
                console.error('Error respuesta:', res);
                Swal.fire('Error', res.message || 'Error al reingresar', 'error');
            }

        } catch (error) {
            console.error('Error:', error);
            Swal.fire('Error', 'Error de conexión: ' + error.message, 'error');
        } finally {
            mostrarLoadingBaja(false);
        }
    },

    formatearFechaParaMostrar(fecha) {
        if (!fecha) return '';

        // Si ya está en formato YYYY-MM-DD (lo que espera input date)
        if (fecha.match(/^\d{4}-\d{2}-\d{2}$/)) {
            return fecha;
        }

        // Si está en formato DD/MM/YYYY
        if (fecha.match(/^\d{2}\/\d{2}\/\d{4}$/)) {
            const partes = fecha.split('/');
            return `${partes[2]}-${partes[1]}-${partes[0]}`;
        }

        // Si está en formato DD-MM-YYYY
        if (fecha.match(/^\d{2}-\d{2}-\d{4}$/)) {
            const partes = fecha.split('-');
            return `${partes[2]}-${partes[1]}-${partes[0]}`;
        }

        return fecha;
    },

    volverALista() {
        const template = document.getElementById('empleadosBajaTemplate');
        const detailContent = document.getElementById('personaDetailContent');
        const cards = document.getElementById('personasCards');
        const content = document.getElementById('personaContent');

        if (template && detailContent) {
            detailContent.innerHTML = template.innerHTML;
            if (cards) cards.style.display = 'none';
            if (content) content.style.display = 'block';

            setTimeout(() => {
                inicializarDataTableEmpleadosBaja();
                configurarBotonVolver();
            }, 100);
        }
    },

    // =============================================
    // MODAL DE PUESTOS
    // =============================================

    async abrirModalBusquedaPuesto() {
        this.currentPagePuestos = 0;
        this.searchPuestoTerm = '';

        let modal = document.getElementById('reingreso_modalPuesto');
        if (!modal) {
            const modalHTML = `
                <div class="modal-custom" id="reingreso_modalPuesto" style="display: none;">
                    <div class="modal-content-custom" style="width: 700px; max-width: 90%;">
                        <div class="modal-header-custom">
                            <h3><i class="fas fa-briefcase"></i> Seleccionar Puesto</h3>
                            <button class="modal-close-custom" id="reingreso_closeModalPuesto">&times;</button>
                        </div>
                        <div class="modal-body-custom">
                            <div class="form-group mb-3">
                                <div class="input-with-icon">
                                    <i class="fas fa-search"></i>
                                    <input type="text" id="reingreso_buscarPuesto" class="form-control" placeholder="Buscar por clave o nombre...">
                                </div>
                            </div>
                            <div style="max-height: 400px; overflow-y: auto; overflow-x: auto;">
                                <table class="config-table" id="reingreso_tablaPuestos" style="width: 100%; min-width: 500px;">
                                    <thead>
                                        <tr>
                                            <th style="width: 20%;">CLAVE</th>
                                            <th style="width: 60%;">NOMBRE</th>
                                            <th style="width: 20%;">ACCIÓN</th>
                                        </tr>
                                    </thead>
                                    <tbody id="reingreso_puestosBody">
                                        <tr><td colspan="3" class="text-center py-4">Cargando...</td<%= tr
                                    </tbody>
                                </table>
                            </div>
                            <div id="reingreso_paginacionPuestos" class="d-flex justify-content-center gap-2 mt-3"></div>
                        </div>
                        <div class="modal-footer-custom">
                            <button class="btn btn-secondary" id="reingreso_cancelarPuesto">Cerrar</button>
                        </div>
                    </div>
                </div>
            `;
            document.body.insertAdjacentHTML('beforeend', modalHTML);
            modal = document.getElementById('reingreso_modalPuesto');

            document.getElementById('reingreso_closeModalPuesto').onclick = () => modal.style.display = 'none';
            document.getElementById('reingreso_cancelarPuesto').onclick = () => modal.style.display = 'none';

            const buscarInput = document.getElementById('reingreso_buscarPuesto');
            let timeout;
            buscarInput.onkeyup = () => {
                clearTimeout(timeout);
                timeout = setTimeout(() => {
                    this.searchPuestoTerm = buscarInput.value;
                    this.currentPagePuestos = 0;
                    this.cargarPuestosModal();
                }, 300);
            };
        }

        const buscarInput = document.getElementById('reingreso_buscarPuesto');
        if (buscarInput) buscarInput.value = '';

        modal.style.display = 'flex';
        await this.cargarPuestosModal();
    },

    async cargarPuestosModal() {
        const tbody = document.getElementById('reingreso_puestosBody');
        const paginacionDiv = document.getElementById('reingreso_paginacionPuestos');

        tbody.innerHTML = '<tr><td colspan="3" class="text-center py-4"><div class="spinner-border text-primary"></div></td></tr>';
        paginacionDiv.innerHTML = '';

        try {
            let url = `/api/puestos?page=${this.currentPagePuestos}&size=15`;
            if (this.searchPuestoTerm.trim()) {
                url = `/api/puestos/buscarPuestos?page=${this.currentPagePuestos}&size=15&buscar=${encodeURIComponent(this.searchPuestoTerm)}`;
            }

            const response = await fetch(url, { headers: { 'Accept': 'application/json' } });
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
            }

            if (!puestos.length) {
                tbody.innerHTML = '<tr><td colspan="3" class="text-center py-4 text-muted">No se encontraron puestos</td<%= tr';
                return;
            }

            tbody.innerHTML = '';

            for (const p of puestos) {
                const row = tbody.insertRow();
                const cell1 = row.insertCell(0);
                cell1.className = 'text-center';
                cell1.textContent = p.clave || '-';

                const cell2 = row.insertCell(1);
                cell2.className = 'text-left';
                cell2.textContent = p.nombre || '';

                const cell3 = row.insertCell(2);
                cell3.className = 'text-center';
                cell3.innerHTML = `<button class="btn btn-sm btn-primary" onclick="ReingresoController.seleccionarPuesto(${p.idPuesto}, '${escapeHtml(p.nombre)}')">
                    <i class="fas fa-check"></i> Seleccionar
                </button>`;
            }

            this.renderizarPaginacionPuestos();

        } catch (error) {
            console.error('Error:', error);
            tbody.innerHTML = '<tr><td colspan="3" class="text-center py-4 text-danger">Error de conexión</td<%= tr';
        }
    },

    renderizarPaginacionPuestos() {
        const paginacionDiv = document.getElementById('reingreso_paginacionPuestos');
        if (!paginacionDiv || this.totalPagesPuestos <= 1) return;

        paginacionDiv.innerHTML = `
            <button class="btn-paginacion" ${this.currentPagePuestos === 0 ? 'disabled' : ''} onclick="ReingresoController.cambiarPaginaPuestos(${this.currentPagePuestos - 1})">
                <i class="fas fa-chevron-left"></i> Anterior
            </button>
            <span class="mx-3">Página ${this.currentPagePuestos + 1} de ${this.totalPagesPuestos}</span>
            <button class="btn-paginacion" ${this.currentPagePuestos + 1 >= this.totalPagesPuestos ? 'disabled' : ''} onclick="ReingresoController.cambiarPaginaPuestos(${this.currentPagePuestos + 1})">
                Siguiente <i class="fas fa-chevron-right"></i>
            </button>
        `;
    },

    cambiarPaginaPuestos(page) {
        this.currentPagePuestos = page;
        this.cargarPuestosModal();
    },

    seleccionarPuesto(id, nombre) {
        const puestoIdInput = document.getElementById('reingresoPuestoId');
        const puestoNombreInput = document.getElementById('reingresoPuestoNombre');

        if (puestoIdInput) puestoIdInput.value = id;
        if (puestoNombreInput) puestoNombreInput.value = nombre;

        const jefeIdInput = document.getElementById('reingresoJefeId');
        const jefeNombreInput = document.getElementById('reingresoJefeNombre');
        if (jefeIdInput) jefeIdInput.value = '';
        if (jefeNombreInput) jefeNombreInput.value = '';

        this.cargarJefesPorPuesto(id, null);

        const modal = document.getElementById('reingreso_modalPuesto');
        if (modal) modal.style.display = 'none';
    },

    // =============================================
    // MODAL DE TURNOS
    // =============================================

    async abrirModalBusquedaTurno() {
        let modal = document.getElementById('reingreso_modalTurno');
        if (!modal) {
            const modalHTML = `
                <div class="modal-custom" id="reingreso_modalTurno" style="display: none;">
                    <div class="modal-content-custom" style="width: 600px; max-width: 90%;">
                        <div class="modal-header-custom">
                            <h3><i class="fas fa-clock"></i> Seleccionar Turno</h3>
                            <button class="modal-close-custom" id="reingreso_closeModalTurno">&times;</button>
                        </div>
                        <div class="modal-body-custom">
                            <div class="form-group mb-3">
                                <div class="input-with-icon">
                                    <i class="fas fa-search"></i>
                                    <input type="text" id="reingreso_buscarTurno" class="form-control" placeholder="Buscar por nombre...">
                                </div>
                            </div>
                            <div style="max-height: 400px; overflow-y: auto; overflow-x: auto;">
                                <table class="config-table" id="reingreso_tablaTurnos" style="width: 100%; min-width: 400px;">
                                    <thead>
                                        <tr>
                                            <th style="width: 70%;">NOMBRE</th>
                                            <th style="width: 30%;">ACCIÓN</th>
                                        </tr>
                                    </thead>
                                    <tbody id="reingreso_turnosBody">
                                        <tr><td colspan="2" class="text-center py-4">Cargando...</td<%= tr
                                    </tbody>
                                </table>
                            </div>
                        </div>
                        <div class="modal-footer-custom">
                            <button class="btn btn-secondary" id="reingreso_cancelarTurno">Cerrar</button>
                        </div>
                    </div>
                </div>
            `;
            document.body.insertAdjacentHTML('beforeend', modalHTML);
            modal = document.getElementById('reingreso_modalTurno');

            document.getElementById('reingreso_closeModalTurno').onclick = () => modal.style.display = 'none';
            document.getElementById('reingreso_cancelarTurno').onclick = () => modal.style.display = 'none';

            const buscarInput = document.getElementById('reingreso_buscarTurno');
            let timeout;
            buscarInput.onkeyup = () => {
                clearTimeout(timeout);
                timeout = setTimeout(() => this.cargarTurnosModal(), 300);
            };
        }

        const buscarInput = document.getElementById('reingreso_buscarTurno');
        if (buscarInput) buscarInput.value = '';

        modal.style.display = 'flex';
        await this.cargarTurnosModal();
    },

    async cargarTurnosModal() {
        const tbody = document.getElementById('reingreso_turnosBody');
        const busqueda = document.getElementById('reingreso_buscarTurno')?.value || '';

        tbody.innerHTML = '<tr><td colspan="2" class="text-center py-4"><div class="spinner-border text-primary"></div></td></tr>';

        try {
            const response = await fetch('/api/turnos', { headers: { 'Accept': 'application/json' } });
            const result = await response.json();
            let turnos = Array.isArray(result) ? result : (result.data || []);

            if (busqueda) {
                turnos = turnos.filter(t => t.nombre.toLowerCase().includes(busqueda.toLowerCase()));
            }

            if (!turnos.length) {
                tbody.innerHTML = '<tr><td colspan="2" class="text-center py-4 text-muted">No se encontraron turnos</td<%= tr';
                return;
            }

            tbody.innerHTML = '';

            for (const t of turnos) {
                const row = tbody.insertRow();
                const cell1 = row.insertCell(0);
                cell1.className = 'text-left';
                cell1.textContent = t.nombre || '';

                const cell2 = row.insertCell(1);
                cell2.className = 'text-center';
                cell2.innerHTML = `<button class="btn btn-sm btn-primary" onclick="ReingresoController.seleccionarTurno(${t.idTurno}, '${escapeHtml(t.nombre)}')">
                    <i class="fas fa-check"></i> Seleccionar
                </button>`;
            }
        } catch (error) {
            console.error('Error:', error);
            tbody.innerHTML = '<tr><td colspan="2" class="text-center py-4 text-danger">Error de conexión</td<%= tr';
        }
    },

    seleccionarTurno(id, nombre) {
        document.getElementById('reingresoTurnoId').value = id;
        document.getElementById('reingresoTurnoNombre').value = nombre;
        const modal = document.getElementById('reingreso_modalTurno');
        if (modal) modal.style.display = 'none';
    },

    // =============================================
    // MODAL DE JEFES
    // =============================================

    async abrirModalBusquedaJefe() {
        const puestoId = document.getElementById('reingresoPuestoId')?.value;

        if (!puestoId || puestoId === '') {
            Swal.fire('Advertencia', 'Primero debe seleccionar un puesto', 'warning');
            return;
        }

        this.currentPageJefes = 0;
        this.searchJefeTerm = '';

        let modal = document.getElementById('reingreso_modalJefe');
        if (!modal) {
            const modalHTML = `
                <div class="modal-custom" id="reingreso_modalJefe" style="display: none;">
                    <div class="modal-content-custom" style="width: 800px; max-width: 95%;">
                        <div class="modal-header-custom">
                            <h3><i class="fas fa-user-tie"></i> Seleccionar Jefe</h3>
                            <button class="modal-close-custom" id="reingreso_closeModalJefe">&times;</button>
                        </div>
                        <div class="modal-body-custom">
                            <div class="form-group mb-3">
                                <div class="input-with-icon">
                                    <i class="fas fa-search"></i>
                                    <input type="text" id="reingreso_buscarJefe" class="form-control" placeholder="Buscar por nombre o número de empleado...">
                                </div>
                            </div>
                            <div style="max-height: 400px; overflow-y: auto; overflow-x: auto;">
                                <table class="config-table" id="reingreso_tablaJefes" style="width: 100%; min-width: 600px;">
                                    <thead>
                                        <tr>
                                            <th style="width: 20%;">No. EMPLEADO</th>
                                            <th style="width: 55%;">NOMBRE</th>
                                            <th style="width: 25%;">ACCIÓN</th>
                                        </tr>
                                    </thead>
                                    <tbody id="reingreso_jefesBody">
                                        <tr><td colspan="3" class="text-center py-4">Cargando...</td<%= tr
                                    </tbody>
                                </table>
                            </div>
                            <div id="reingreso_paginacionJefes" class="d-flex justify-content-center gap-2 mt-3"></div>
                        </div>
                        <div class="modal-footer-custom">
                            <button class="btn btn-secondary" id="reingreso_cancelarJefe">Cerrar</button>
                        </div>
                    </div>
                </div>
            `;
            document.body.insertAdjacentHTML('beforeend', modalHTML);
            modal = document.getElementById('reingreso_modalJefe');

            document.getElementById('reingreso_closeModalJefe').onclick = () => modal.style.display = 'none';
            document.getElementById('reingreso_cancelarJefe').onclick = () => modal.style.display = 'none';

            const buscarInput = document.getElementById('reingreso_buscarJefe');
            let timeout;
            buscarInput.onkeyup = () => {
                clearTimeout(timeout);
                timeout = setTimeout(() => {
                    this.searchJefeTerm = buscarInput.value;
                    this.currentPageJefes = 0;
                    this.cargarJefesBusquedaGeneral();
                }, 300);
            };
        }

        const buscarInput = document.getElementById('reingreso_buscarJefe');
        if (buscarInput) buscarInput.value = '';

        modal.style.display = 'flex';
        await this.cargarJefesBusquedaGeneral(puestoId);
    },

    async cargarJefesBusquedaGeneral(idPuesto = null) {
        const tbody = document.getElementById('reingreso_jefesBody');
        const paginacionDiv = document.getElementById('reingreso_paginacionJefes');

        if (!idPuesto) {
            idPuesto = document.getElementById('reingresoPuestoId')?.value;
        }

        if (!idPuesto || idPuesto === '') {
            tbody.innerHTML = '<td><td colspan="3" class="text-center py-4 text-warning">Primero seleccione un puesto</td<%= tr';
            return;
        }

        tbody.innerHTML = '<tr><td colspan="3" class="text-center py-4"><div class="spinner-border text-primary"></div></td></tr>';
        paginacionDiv.innerHTML = '';

        try {
            let url = `/api/buscar/usuarios/jefes_por_puesto?page=${this.currentPageJefes}&size=15&idPuesto=${idPuesto}`;

            if (this.searchJefeTerm.trim()) {
                url += `&nombre=${encodeURIComponent(this.searchJefeTerm)}`;
            }

            const response = await fetch(url, {
                headers: {
                    'Accept': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content
                }
            });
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
                tbody.innerHTML = '<td><td colspan="3" class="text-center py-4 text-muted">No se encontraron jefes para este puesto</td<%= tr';
                return;
            }

            tbody.innerHTML = '';

            for (const emp of empleados) {
                const nombreCompleto = emp.nombre || emp.usuario || '';
                const idJefe = emp.idPersona || emp.id;

                const row = tbody.insertRow();
                const cell1 = row.insertCell(0);
                cell1.className = 'text-center';
                cell1.textContent = emp.numeroEmpleado || emp.usuario || '-';

                const cell2 = row.insertCell(1);
                cell2.className = 'text-left';
                cell2.textContent = nombreCompleto;

                const cell3 = row.insertCell(2);
                cell3.className = 'text-center';
                cell3.innerHTML = `<button class="btn btn-sm btn-primary" onclick="ReingresoController.seleccionarJefeGeneral(${idJefe}, '${escapeHtml(nombreCompleto)}')">
                    <i class="fas fa-check"></i> Seleccionar
                </button>`;
            }

            this.renderizarPaginacionJefes();

        } catch (error) {
            console.error('Error:', error);
            tbody.innerHTML = '<tr><td colspan="3" class="text-center py-4 text-danger">Error de conexión</td<%= tr';
        }
    },

    renderizarPaginacionJefes() {
        const paginacionDiv = document.getElementById('reingreso_paginacionJefes');
        if (!paginacionDiv || this.totalPagesJefes <= 1) return;

        paginacionDiv.innerHTML = `
            <button class="btn-paginacion" ${this.currentPageJefes === 0 ? 'disabled' : ''} onclick="ReingresoController.cambiarPaginaJefes(${this.currentPageJefes - 1})">
                <i class="fas fa-chevron-left"></i> Anterior
            </button>
            <span class="mx-3">Página ${this.currentPageJefes + 1} de ${this.totalPagesJefes}</span>
            <button class="btn-paginacion" ${this.currentPageJefes + 1 >= this.totalPagesJefes ? 'disabled' : ''} onclick="ReingresoController.cambiarPaginaJefes(${this.currentPageJefes + 1})">
                Siguiente <i class="fas fa-chevron-right"></i>
            </button>
        `;
    },

    cambiarPaginaJefes(page) {
        this.currentPageJefes = page;
        this.cargarJefesBusquedaGeneral();
    },

    seleccionarJefeGeneral(id, nombre) {
        const jefeSelect = document.getElementById('reingresoJefeSelect');
        const jefeIdInput = document.getElementById('reingresoJefeId');
        const jefeNombreInput = document.getElementById('reingresoJefeNombre');

        if (jefeSelect) {
            let existe = false;
            for (let i = 0; i < jefeSelect.options.length; i++) {
                if (jefeSelect.options[i].value == id) {
                    jefeSelect.selectedIndex = i;
                    existe = true;
                    break;
                }
            }

            if (!existe) {
                const option = document.createElement('option');
                option.value = id;
                option.textContent = nombre;
                jefeSelect.appendChild(option);
                jefeSelect.value = id;
            }
        }

        if (jefeIdInput) jefeIdInput.value = id;
        if (jefeNombreInput) jefeNombreInput.value = nombre;

        const modal = document.getElementById('reingreso_modalJefe');
        if (modal) modal.style.display = 'none';
    }
};

// =============================================
// FUNCIONES GLOBALES
// =============================================

window.initEmpleadosBaja = initEmpleadosBaja;
window.abrirReingreso = (id) => ReingresoController.abrirReingreso(id);
window.ReingresoController = ReingresoController;

// =============================================
// INICIALIZACIÓN
// =============================================

document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('tablaEmpleadosBaja')) {
        setTimeout(() => initEmpleadosBaja(), 100);
    }
});