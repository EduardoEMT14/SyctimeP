// =============================================
// CONFIGURACIÓN Y CONSTANTES
// =============================================
const CONFIG = {
    selectores: {
        tabla: '#tablaPuestos',
        tbody: '#puestos-data',
        modalDelete: '#modalConfirmDeletePuesto',
        modalBusqueda: '#modalBusquedaPuestoJefe',
        loading: '#puestoLoading',
        configGrid: '#organizacion-cards',
        configContent: '#organizacionContent',
        configDetail: '#organizacionDetailContent',
        template: '#nuevoPuestoTemplate',
        puestosTemplate: '#busquedaPuestoTemplate'
    },
    endpoints: {
        puestos: '/api/puestos',
        puestosGuardar: '/api/puestos/guardar',
        puestosActualizar: '/api/puestos/actualizar',
        bajaPuesto: '/api/puestos/baja',
        bajaAgrupacion: '/api/puestos/agrupaciones/baja',
        altaAgrupacion: '/api/puestos/agrupaciones/asignar'
    }
};

// =============================================
// UTILERÍAS
// =============================================
const Utils = {
    getToken: () => document.querySelector('meta[name="csrf-token"]')?.content,
    mostrarLoading: (mostrar = true) => {
        const loading = document.querySelector(CONFIG.selectores.loading);
        if (loading) loading.style.display = mostrar ? 'flex' : 'none';
    },
    mostrarAlerta: (icono, titulo, texto, timer = 1500) => {
        Swal.fire({ icon: icono, title: titulo, text: texto, timer, showConfirmButton: false });
    },
    mostrarError: (mensaje) => {
        Swal.fire({ icon: 'error', title: 'Error', text: mensaje });
    },
    obtenerValorInput: (id) => document.getElementById(id)?.value?.trim() || '',
    obtenerId: (id) => document.getElementById(id)?.value || '0',
    escapeHtml: (text) => {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
};

// =============================================
// API SERVICE
// =============================================
const ApiService = {
    async request(url, method = 'GET', data = null) {
        const options = {
            method,
            headers: {
                'X-CSRF-TOKEN': Utils.getToken(),
                'Accept': 'application/json',
                ...(data && { 'Content-Type': 'application/json' })
            },
            ...(data && { body: JSON.stringify(data) })
        };
        const response = await fetch(url, options);
        return response.json();
    },
    get: (url) => ApiService.request(url),
    post: (url, data) => ApiService.request(url, 'POST', data),
    patch: (url, data) => ApiService.request(url, 'PATCH', data)
};

// =============================================
// DATA TABLE MANAGER
// =============================================
const DataTableManager = {
    instance: null,

    destruir: (selector) => {
        if ($.fn?.DataTable && $.fn.DataTable.isDataTable(selector)) {
            $(selector).DataTable().destroy();
            $(selector).empty();
        }
    },

    inicializar: (selector) => {
        const tabla = document.querySelector(selector);
        if (!$.fn?.DataTable || !tabla) return;

        if (DataTableManager.instance) {
            DataTableManager.instance.destroy();
        }

        DataTableManager.instance = $(selector).DataTable({
            language: {
                url: '/js/datatables/es-ES.json',
                search: "Buscar:",
                searchPlaceholder: "Buscar por clave o nombre...",
                lengthMenu: "Mostrar _MENU_ registros por página",
                info: "Mostrando _START_ a _END_ de _TOTAL_ registros",
                infoEmpty: "Mostrando 0 a 0 de 0 registros",
                infoFiltered: "(filtrado de _MAX_ registros totales)",
                zeroRecords: "No se encontraron registros coincidentes"
            },
            serverSide: true,
            processing: true,
            ajax: async (dataDraw, callback, settings) => {
                try {
                    const page = Math.floor(dataDraw.start / dataDraw.length);
                    const size = dataDraw.length;
                    const searchValue = dataDraw.search?.value || '';

                    let url;
                    let params = new URLSearchParams({
                        page: page,
                        size: size
                    });

                    if (searchValue && searchValue.trim() !== '') {
                        url = `/api/puestos/buscarPuestos`;
                        params.append('buscar', searchValue.trim());
                    } else {
                        url = CONFIG.endpoints.puestos;
                    }

                    const response = await fetch(`${url}?${params.toString()}`, {
                        headers: {
                            'Accept': 'application/json',
                            'X-CSRF-TOKEN': Utils.getToken()
                        }
                    });

                    const result = await response.json();

                    if (result.success) {
                        callback({
                            draw: dataDraw.draw,
                            recordsTotal: result.pagination.totalRegistros,
                            recordsFiltered: result.pagination.totalRegistros,
                            data: result.data
                        });
                    } else {
                        callback({ data: [] });
                    }
                } catch (error) {
                    console.error("Error en ServerSide DataTable:", error);
                    callback({ data: [] });
                }
            },
            columns: [
                {
                    data: 'clave',
                    title: 'CLAVE',
                    className: 'text-left'
                },
                {
                    data: 'nombre',
                    title: 'NOMBRE',
                    className: 'text-left'
                },
                {
                    data: null,
                    title: 'JEFE',
                    className: 'text-left',
                    render: (data, type, row) => {
                        if (type === 'search' || type === 'filter') {
                            return row.jefeNombre || row.jefe || '';
                        }
                        return Utils.escapeHtml(row.jefeNombre || row.jefe || 'SIN JEFE');
                    }
                },
                {
                    data: 'idPuesto',
                    title: 'ACCIONES',
                    orderable: false,
                    className: 'text-center',
                    render: (data, type, row) => {
                        if (type === 'display') {
                            return `
                            <div class="d-flex gap-2 justify-content-center">
                                <button class="btn-accion editar" onclick="editarPuesto(${data})" title="Editar puesto">
                                    <i class="fas fa-pencil-alt"></i>
                                </button>
                                <button class="btn-accion eliminar" onclick="confirmarEliminarPuesto(${data}, '${Utils.escapeHtml(row.nombre)}')" title="Eliminar puesto">
                                    <i class="fas fa-trash"></i>
                                </button>
                            </div>`;
                        }
                        return data;
                    }
                }
            ],
            pageLength: 10,
            lengthMenu: [[5, 10, 25, 50, -1], [5, 10, 25, 50, "Todos"]],
            responsive: true,
            order: [[0, 'asc']],
            drawCallback: function (settings) {
                if ($('[data-toggle="tooltip"]').length) {
                    $('[data-toggle="tooltip"]').tooltip();
                }

                const api = this.api();
                if (api.data().length === 0) {
                    $(this).closest('.dataTables_wrapper').find('.dataTables_empty').html(
                        '<div class="text-center py-5"><i class="fas fa-briefcase fa-3x text-muted mb-3"></i><p class="text-muted">No hay puestos registrados</p></div>'
                    );
                }
            },
            initComplete: function () {
                const searchInput = $('.dataTables_filter input');
                searchInput.attr('placeholder', 'Buscar por clave o nombre...');
                searchInput.addClass('form-control form-control-sm');
                searchInput.css('width', '250px');

                const filterDiv = $('.dataTables_filter');
                filterDiv.addClass('position-relative');
                if (filterDiv.find('.search-icon').length === 0) {
                    filterDiv.prepend('<i class="fas fa-search search-icon" style="position: absolute; left: 10px; top: 8px; color: #6c757d; z-index: 1;"></i>');
                    searchInput.css('padding-left', '30px');
                }
            }
        });
    },

    recargar: () => {
        if (DataTableManager) {
            DataTableManager.instance.ajax.reload();
        }
    }
};

// =============================================
// PUESTO SERVICE (ACTUALIZADO CON AGRUPACIONES)
// =============================================
const PuestoService = {
    obtenerTodos: () => ApiService.get(CONFIG.endpoints.puestos),
    obtenerPorId: (id) => ApiService.get(`${CONFIG.endpoints.puestos}/${id}`),
    guardar: (data, esNuevo) => {
        if (esNuevo) {
            const datosEnvio = {
                nombre: data.nombre,
                clave: data.clave
            };

            if (data.idJefe && data.idJefe > 0) {
                datosEnvio.idJefe = data.idJefe;
            }

            // ✅ AGREGAR AGRUPACIONES
            if (data.agrupaciones && data.agrupaciones.length > 0) {
                datosEnvio.agrupaciones = data.agrupaciones;
            }

            return ApiService.post(CONFIG.endpoints.puestosGuardar, datosEnvio);
        } else {
            const datosEnvio = {
                idPuesto: data.idPuesto,
                nombre: data.nombre,
                clave: data.clave
            };

            if (data.idJefe && data.idJefe > 0) {
                datosEnvio.idJefe = data.idJefe;
            }

            // ✅ AGREGAR AGRUPACIONES
            if (data.agrupaciones && data.agrupaciones.length > 0) {
                datosEnvio.agrupaciones = data.agrupaciones;
            }

            return ApiService.patch(CONFIG.endpoints.puestosActualizar, datosEnvio);
        }
    },
    eliminar: (id) => ApiService.patch(CONFIG.endpoints.bajaPuesto, { idPuesto: id }),
    asignarAgrupacion: async (idPuesto, idAgrup) => {
        const data = { idPuesto: idPuesto, idAgrup: idAgrup };
        const result = await ApiService.post(CONFIG.endpoints.altaAgrupacion, data);
        return result;
    },
    eliminarAgrupacion: (idPuesto, idAgrup) => ApiService.patch(CONFIG.endpoints.bajaAgrupacion, {
        puesto: { idPuesto: idPuesto },
        agrupaciones: [{ idAgrup: idAgrup }]
    })
};

const AgrupacionService = {
    obtenerTodas: () => ApiService.get('/api/agrupaciones'),
    obtenerElementos: (idAgrupNombre) => ApiService.get(`/api/agrupaciones/${idAgrupNombre}`)
};

// =============================================
// MODAL MANAGER
// =============================================
const ModalManager = {
    abrir: (selector) => {
        const modal = document.querySelector(selector);
        if (modal) {
            modal.style.display = 'flex';
            document.body.style.overflow = 'hidden';
        }
    },
    cerrar: (selector) => {
        const modal = document.querySelector(selector);
        if (modal) {
            modal.style.display = 'none';
            document.body.style.overflow = '';
        }
    }
};

// =============================================
// VARIABLES GLOBALES (MANTENIDAS)
// =============================================
let todosLosPuestosJefes = [];
let agrupacionesOriginales = [];
let agrupacionesSeleccionadasPuestos = [];

// =============================================
// FORMULARIO PUESTO
// =============================================
const FormularioPuesto = {
    elementos: {
        id: () => document.getElementById('idPuesto'),
        clave: () => document.getElementById('clavePuesto'),
        nombre: () => document.getElementById('nombrePuesto'),
        puestoJefe: () => document.getElementById('puestoJefe')
    },

    configurarEventos() {
        const backBtn = document.getElementById('backToPuestosFromTemplate');
        if (backBtn) {
            const newBack = backBtn.cloneNode(true);
            backBtn.parentNode.replaceChild(newBack, backBtn);
            newBack.onclick = (e) => { e.preventDefault(); window.volverATablaPuestos(); };
        }

        const limpiarBtn = document.getElementById('limpiarFormularioPuesto');
        if (limpiarBtn) {
            const newLimpiar = limpiarBtn.cloneNode(true);
            limpiarBtn.parentNode.replaceChild(newLimpiar, limpiarBtn);
            newLimpiar.onclick = (e) => {
                e.preventDefault();
                this.limpiar();
                agrupacionesSeleccionadasPuestos = [];
                ModalAgrupacionesPuestos.mostrarSeleccionadas();
            };
        }

        const guardarBtn = document.getElementById('btnGuardarPuesto');
        if (guardarBtn) {
            const newGuardar = guardarBtn.cloneNode(true);
            guardarBtn.parentNode.replaceChild(newGuardar, guardarBtn);
            newGuardar.onclick = (e) => {
                e.preventDefault();
                window.guardarPuesto(e);
            };
        }

        const buscarJefeBtn = document.getElementById('buscarJefeBtn');
        if (buscarJefeBtn) {
            const newBuscar = buscarJefeBtn.cloneNode(true);
            buscarJefeBtn.parentNode.replaceChild(newBuscar, buscarJefeBtn);
            newBuscar.onclick = (e) => {
                e.preventDefault();
                window.abrirModalBusquedaJefe();
            };
        }
    },

    limpiar() {
        if (this.elementos.clave()) this.elementos.clave().value = '';
        if (this.elementos.nombre()) this.elementos.nombre().value = '';
        if (this.elementos.puestoJefe()) this.elementos.puestoJefe().value = '0';
        const infoJefe = document.getElementById('jefeSeleccionadoTexto');
        if (infoJefe) infoJefe.innerHTML = '';
        agrupacionesOriginales = [];
        agrupacionesSeleccionadasPuestos = [];
        ModalAgrupacionesPuestos.mostrarSeleccionadas();
    },

    obtenerDatos() {
        // ✅ Obtener agrupaciones de la variable global
        const agrupaciones = agrupacionesSeleccionadasPuestos || [];

        return {
            idPuesto: parseInt(Utils.obtenerId('idPuesto')),
            clave: Utils.obtenerValorInput('clavePuesto'),
            nombre: Utils.obtenerValorInput('nombrePuesto'),
            // 🔥 CAMBIO AQUÍ: Enviar 0 en lugar de null
            idJefe: this.elementos.puestoJefe()?.value && this.elementos.puestoJefe().value != '0'
                ? parseInt(this.elementos.puestoJefe().value) : 0,  // ← Cambiado de null a 0
            agrupaciones: agrupaciones.map(a => a.idAgrup)
        };
    },

    validar() {
        const clave = this.elementos.clave()?.value?.trim();
        const nombre = this.elementos.nombre()?.value?.trim();
        if (!clave || !nombre) {
            Utils.mostrarAlerta('error', 'Campos requeridos', 'Complete todos los campos obligatorios');
            return false;
        }
        return true;
    },

    cargarDatos(data) {
        if (this.elementos.id()) this.elementos.id().value = data.idPuesto || 0;
        if (this.elementos.clave()) this.elementos.clave().value = data.clave || '';
        if (this.elementos.nombre()) this.elementos.nombre().value = data.nombre || '';

        if (data.idJefe) {
            sessionStorage.setItem('jefePendiente', data.idJefe);
            cargarPuestosJefes().then(() => {
                const select = document.getElementById('puestoJefe');
                if (select) {
                    select.value = data.idJefe;
                    actualizarInfoJefe();
                    sessionStorage.removeItem('jefePendiente');
                }
            });
        } else {
            cargarPuestosJefes();
        }

        // Cargar agrupaciones
        if (data.agrupaciones && data.agrupaciones.length > 0) {

            agrupacionesSeleccionadasPuestos = data.agrupaciones.map(a => ({
                idAgrup: Number(a.idAgrup),
                idAgrupNombre: a.idAgrupNombre || a.idAgrup,
                nombreAgrup: a.nombreAgrup || a.nombre || 'Agrupación'
            }));

            if (typeof ModalAgrupacionesPuestos !== 'undefined') {
                ModalAgrupacionesPuestos.seleccionTemporal = [...agrupacionesSeleccionadasPuestos];
            }

            ModalAgrupacionesPuestos.mostrarSeleccionadas();
            agrupacionesOriginales = data.agrupaciones.map(a => Number(a.idAgrup));

        } else {
            agrupacionesSeleccionadasPuestos = [];
            agrupacionesOriginales = [];
            ModalAgrupacionesPuestos.mostrarSeleccionadas();
        }
    }
};

// =============================================
// FUNCIONES DE NAVEGACIÓN
// =============================================
async function abrirFormularioPuesto(id = null) {
    const elements = {
        grid: document.querySelector(CONFIG.selectores.configGrid),
        content: document.querySelector(CONFIG.selectores.configContent),
        detail: document.querySelector(CONFIG.selectores.configDetail),
        template: document.querySelector(CONFIG.selectores.template)
    };
    if (!elements.grid || !elements.content || !elements.detail || !elements.template) return;

    elements.grid.style.display = 'none';
    elements.content.style.display = 'block';
    elements.detail.innerHTML = elements.template.innerHTML;
    await new Promise(resolve => setTimeout(resolve, 200));

    FormularioPuesto.configurarEventos();

    const titulo = document.getElementById('tituloPaginaPuesto');
    const subtitulo = document.getElementById('subtituloPaginaPuesto');

    if (id) {
        titulo && (titulo.textContent = 'Editar Puesto');
        subtitulo && (subtitulo.innerHTML = 'Modificar datos del puesto');
        document.getElementById('idPuesto').value = id;
        await cargarPuestosJefes();
        await cargarDatosPuesto(id);
    } else {
        titulo && (titulo.textContent = 'Nuevo Puesto');
        subtitulo && (subtitulo.innerHTML = 'Complete los datos del puesto');
        document.getElementById('idPuesto').value = '0';
        FormularioPuesto.limpiar();
        await cargarPuestosJefes();
        agrupacionesSeleccionadasPuestos = [];
        agrupacionesOriginales = [];
        ModalAgrupacionesPuestos.mostrarSeleccionadas();
    }
}

window.volverATablaPuestos = async function () {
    const template = document.querySelector(CONFIG.selectores.puestosTemplate);
    const content = document.querySelector(CONFIG.selectores.configContent);
    const detail = document.querySelector(CONFIG.selectores.configDetail);

    if (template && content && detail) {
        detail.innerHTML = template.innerHTML;
        content.style.display = 'block';
        agrupacionesSeleccionadasPuestos = [];
        agrupacionesOriginales = [];
        await cargarPuestos();
        configurarEventosTabla();
    }
};

// =============================================
// CARGA DE DATOS
// =============================================
async function cargarPuestos() {
    const tableEl = document.querySelector(CONFIG.selectores.tabla);
    if (!tableEl) return;

    if (typeof $ === 'undefined' || !$.fn.DataTable) {
        setTimeout(() => cargarPuestos(), 100);
        return;
    }

    DataTableManager.inicializar(CONFIG.selectores.tabla);
}

async function cargarPuestosJefes() {
    const select = document.getElementById('puestoJefe');
    if (!select) return;

    try {
        const result = await PuestoService.obtenerTodos();
        const listaPuestos = result.success && Array.isArray(result.data) ? result.data : [];

        const idActual = document.getElementById('idPuesto')?.value;
        let options = '<option value="0">SIN JEFE</option>';

        listaPuestos.forEach(puesto => {
            if (puesto.idPuesto != idActual) {
                options += `<option value="${puesto.idPuesto}">${Utils.escapeHtml(puesto.nombre)}</option>`;
            }
        });

        select.innerHTML = options;

        const jefePendiente = sessionStorage.getItem('jefePendiente');
        if (jefePendiente) {
            let existe = false;
            for (let i = 0; i < select.options.length; i++) {
                if (select.options[i].value == jefePendiente) {
                    existe = true;
                    break;
                }
            }

            if (!existe) {
                try {
                    const jefeResult = await PuestoService.obtenerPorId(jefePendiente);
                    if (jefeResult.success && jefeResult.data) {
                        const jefe = jefeResult.data;
                        const option = document.createElement('option');
                        option.value = jefe.idPuesto;
                        option.textContent = `${jefe.clave} - ${jefe.nombre}`;
                        select.appendChild(option);
                    }
                } catch (error) {
                    console.error('Error cargando jefe específico:', error);
                }
            }

            select.value = jefePendiente;
            sessionStorage.removeItem('jefePendiente');
        }

        actualizarInfoJefe();
    } catch (error) {
        console.error('Error cargando puestos jefes:', error);
        Utils.mostrarError('Error al cargar los puestos jefes');
    }
}

async function cargarDatosPuesto(id) {
    Utils.mostrarLoading(true);
    try {
        const result = await PuestoService.obtenerPorId(id);
        if (result.success && result.data) {
            FormularioPuesto.cargarDatos(result.data);
        } else {
            Utils.mostrarError(result.message || 'No se pudo cargar el puesto');
            setTimeout(() => window.volverATablaPuestos(), 2000);
        }
    } catch (error) {
        console.error('Error cargando datos del puesto:', error);
        Utils.mostrarError('Error de conexión');
        setTimeout(() => window.volverATablaPuestos(), 2000);
    } finally {
        Utils.mostrarLoading(false);
    }
}

function actualizarInfoJefe() {
    const select = document.getElementById('puestoJefe');
    const infoSpan = document.getElementById('jefeSeleccionadoTexto');
    if (!select || !infoSpan) return;

    setTimeout(() => {
        if (!select.value || select.value === '0') {
            infoSpan.innerHTML = '<span style="color: var(--warning);">✗ Sin jefe asignado</span>';
        } else {
            const selectedOption = select.options[select.selectedIndex];
            infoSpan.innerHTML = `✓ Jefe seleccionado: <strong>${Utils.escapeHtml(selectedOption.text)}</strong>`;
        }
    }, 50);
}

// =============================================
// CONFIGURACIÓN DE EVENTOS DE LA TABLA
// =============================================
function configurarEventosTabla() {
    const btnNuevo = document.getElementById('btnNuevoPuesto');
    if (btnNuevo) {
        const newBtn = btnNuevo.cloneNode(true);
        btnNuevo.parentNode.replaceChild(newBtn, btnNuevo);
        newBtn.addEventListener('click', (e) => { e.preventDefault(); abrirFormularioPuesto(); });
    }

    const confirmBtn = document.getElementById('confirmarEliminarPuesto');
    if (confirmBtn) {
        confirmBtn.addEventListener('click', eliminarPuesto);
    }

    const cancelBtn = document.getElementById('cancelarEliminarPuesto');
    if (cancelBtn) {
        cancelBtn.addEventListener('click', () => ModalManager.cerrar(CONFIG.selectores.modalDelete));
    }

    const closeBtn = document.getElementById('closeModalDeletePuesto');
    if (closeBtn) {
        closeBtn.addEventListener('click', () => ModalManager.cerrar(CONFIG.selectores.modalDelete));
    }

    const cancelarBusqueda = document.getElementById('cancelarBusquedaJefe');
    if (cancelarBusqueda) {
        cancelarBusqueda.addEventListener('click', () => ModalManager.cerrar(CONFIG.selectores.modalBusqueda));
    }

    window.addEventListener('click', (e) => {
        if (e.target === document.querySelector(CONFIG.selectores.modalDelete)) {
            ModalManager.cerrar(CONFIG.selectores.modalDelete);
        }
        if (e.target === document.querySelector(CONFIG.selectores.modalBusqueda)) {
            ModalManager.cerrar(CONFIG.selectores.modalBusqueda);
        }
    });
}

// =============================================
// GUARDAR PUESTO CON AGRUPACIONES (VERSIÓN CORREGIDA)
// =============================================
window.guardarPuesto = async function (event) {
    event?.preventDefault();

    if (!FormularioPuesto.validar()) return false;

    Utils.mostrarLoading(true);
    const data = FormularioPuesto.obtenerDatos();
    const esNuevo = data.idPuesto === 0;

    try {
        let idPuestoGuardado = data.idPuesto;

        // ========== PASO 1: Guardar o actualizar el puesto ==========
        if (esNuevo) {
            // NUEVO PUESTO
            const datosNuevoPuesto = {
                nombre: data.nombre,
                clave: data.clave,
                idJefe: data.idJefe
            };

            const result = await ApiService.post(CONFIG.endpoints.puestosGuardar, datosNuevoPuesto);

            if (result.success && result.idPuesto) {
                idPuestoGuardado = result.idPuesto;
            } else {
                throw new Error(result.message || 'Error al crear el puesto');
            }
        } else {
            // EDITAR PUESTO - Actualizar datos básicos
            const datosActualizar = {
                idPuesto: data.idPuesto,
                nombre: data.nombre,
                clave: data.clave,
                idJefe: data.idJefe
            };

            const result = await ApiService.patch(CONFIG.endpoints.puestosActualizar, datosActualizar);

            if (result.success) {
                idPuestoGuardado = data.idPuesto;
            } else {
                throw new Error(result.message || 'Error al actualizar el puesto');
            }
        }

        // ========== PASO 2: SINCRONIZAR AGRUPACIONES ==========
        // Obtener las agrupaciones actuales del puesto (si es edición)
        let agrupacionesActualesIds = [];
        if (!esNuevo) {
            const puestoActual = await PuestoService.obtenerPorId(idPuestoGuardado);
            if (puestoActual.success && puestoActual.data?.agrupaciones) {
                agrupacionesActualesIds = puestoActual.data.agrupaciones.map(a => a.idAgrup);
            }
        }

        // IDs de agrupaciones que queremos (las nuevas selecciones)
        const agrupacionesNuevasIds = data.agrupaciones || [];

        // 🔥 AGREGAR: Las que están en nuevas pero NO en actuales
        const agrupacionesAAgregar = agrupacionesNuevasIds.filter(id => !agrupacionesActualesIds.includes(id));

        // 🔥 ELIMINAR: Las que están en actuales pero NO en nuevas
        const agrupacionesAEliminar = agrupacionesActualesIds.filter(id => !agrupacionesNuevasIds.includes(id));

        // Eliminar agrupaciones que ya no se necesitan
        for (const idAgrup of agrupacionesAEliminar) {
            console.log(`🗑️ Eliminando agrupación ${idAgrup} del puesto ${idPuestoGuardado}`);
            await PuestoService.eliminarAgrupacion(idPuestoGuardado, idAgrup);
        }

        // Agregar nuevas agrupaciones
        for (const idAgrup of agrupacionesAAgregar) {
            console.log(`➕ Agregando agrupación ${idAgrup} al puesto ${idPuestoGuardado}`);
            await PuestoService.asignarAgrupacion(idPuestoGuardado, idAgrup);
        }

        // ========== PASO 3: Mostrar éxito ==========
        Utils.mostrarLoading(false);
        await Swal.fire({
            icon: 'success',
            title: 'Éxito',
            text: esNuevo ? 'Puesto guardado correctamente' : 'Puesto actualizado correctamente',
            timer: 1500,
            showConfirmButton: false
        });
        await window.volverATablaPuestos();

    } catch (error) {
        console.error('❌ Error en el proceso:', error);
        Utils.mostrarLoading(false);
        Swal.fire({
            icon: 'error',
            title: 'Error',
            text: error.message || 'No se pudo guardar el puesto',
            confirmButtonText: 'Aceptar'
        });
    }
    return false;
};

// =============================================
// ELIMINACIÓN
// =============================================
window.confirmarEliminarPuesto = function (id, nombre) {
    const modal = document.querySelector(CONFIG.selectores.modalDelete);
    const span = document.getElementById('puestoEliminar');
    if (modal && span) {
        span.textContent = nombre;
        modal.dataset.id = id;
        ModalManager.abrir(CONFIG.selectores.modalDelete);
    }
};

async function eliminarPuesto() {
    const modal = document.querySelector(CONFIG.selectores.modalDelete);
    const id = modal?.dataset.id;
    const nombre = document.getElementById('puestoEliminar')?.textContent || '';
    if (!id) return;

    Utils.mostrarLoading(true);
    ModalManager.cerrar(CONFIG.selectores.modalDelete);

    try {

        const result = await PuestoService.eliminar(parseInt(id));

        if (result.success) {
            await Swal.fire({
                icon: 'success',
                title: '¡Eliminado!',
                text: `El puesto "${nombre}" ha sido eliminado correctamente.`,
                timer: 1500,
                showConfirmButton: false
            });
            window.initPuestos();
        } else {
            const mensajeError = result.details?.mensaje || result.message || 'No se pudo eliminar';

            await Swal.fire({
                icon: 'warning',
                title: 'No se puede eliminar',
                text: mensajeError,
                confirmButtonText: 'Entendido'
            });
        }
    } catch (error) {
        console.error('Error eliminando puesto:', error);
        await Swal.fire({
            icon: 'error',
            title: 'Error de conexión',
            text: 'No se pudo conectar con el servidor. Intente nuevamente.',
            confirmButtonText: 'Aceptar'
        });
    } finally {
        Utils.mostrarLoading(false);
    }
}

// =============================================
// MODAL BÚSQUEDA JEFE
// =============================================
window.abrirModalBusquedaJefe = function () {
    ModalManager.abrir(CONFIG.selectores.modalBusqueda);
    const buscador = document.getElementById('buscadorPuestosJefes');
    if (buscador) {
        buscador.value = '';
        setTimeout(() => buscador.focus(), 200);
    }
    cargarPaginaPuestosJefes(0);
};

window.cerrarModalBusquedaJefe = () => ModalManager.cerrar(CONFIG.selectores.modalBusqueda);

window.filtrarPuestosJefes = function () {
    const texto = document.getElementById('buscadorPuestosJefes')?.value || '';
    cargarPaginaPuestosJefes(0, texto);
};

window.limpiarBusquedaJefes = function () {
    const buscador = document.getElementById('buscadorPuestosJefes');
    if (buscador) {
        buscador.value = '';
        cargarPaginaPuestosJefes(0);
        buscador.focus();
    }
};

window.seleccionarPuestoJefe = function (idPuesto, textoMostrar) {
    const select = document.getElementById('puestoJefe');
    if (select) {
        let opcionExiste = false;
        for (let i = 0; i < select.options.length; i++) {
            if (select.options[i].value == idPuesto) {
                opcionExiste = true;
                break;
            }
        }

        if (opcionExiste) {
            select.value = idPuesto;
        } else {
            const option = document.createElement('option');
            option.value = idPuesto;
            option.textContent = textoMostrar;
            select.appendChild(option);
            select.value = idPuesto;
        }

        select.dispatchEvent(new Event('change', { bubbles: true }));
        actualizarInfoJefe();
    }
    window.cerrarModalBusquedaJefe();
};

window.seleccionarSinJefe = function () {
    const select = document.getElementById('puestoJefe');
    if (select) {
        select.value = '0';
        select.dispatchEvent(new Event('change', { bubbles: true }));
        actualizarInfoJefe();
    }
    window.cerrarModalBusquedaJefe();
};

window.cargarPaginaPuestosJefes = async function (page, busqueda = '') {
    const tbody = document.getElementById('puestosJefes-data');
    const contador = document.getElementById('contadorPuestosJefes');
    if (!tbody) return;

    tbody.innerHTML = `
        <tr>
            <td colspan="3" class="text-center py-4">
                <div class="spinner-border text-primary"></div>
                <p class="mt-2 text-muted">Cargando puestos jefes...</p>
            </td>
        </tr>
    `;

    try {
        const size = 10;
        let url = `${CONFIG.endpoints.puestos}?page=${page}&size=${size}`;

        if (busqueda && busqueda.trim() !== '') {
            url = `/api/puestos/buscarPuestos?page=${page}&size=${size}&buscar=${encodeURIComponent(busqueda)}`;
        }

        const response = await fetch(url, {
            headers: {
                'Accept': 'application/json',
                'X-CSRF-TOKEN': Utils.getToken()
            }
        });

        const result = await response.json();

        if (result.success) {
            const puestos = result.data || [];
            const totalRegistros = result.pagination?.totalRegistros || 0;
            const totalPaginas = result.pagination?.totalPaginas || 1;
            const paginaActual = result.pagination?.paginaActual || page;
            const idActual = document.getElementById('idPuesto')?.value;

            const puestosFiltrados = puestos.filter(puesto => puesto.idPuesto != idActual);

            if (puestosFiltrados.length === 0 && totalRegistros === 0) {
                tbody.innerHTML = `
                    <tr>
                        <td colspan="3" class="text-center py-5 text-muted">
                            <i class="fas fa-search fa-2x mb-3"></i>
                            <p>${busqueda ? `No se encontraron puestos con "${Utils.escapeHtml(busqueda)}"` : 'No hay puestos jefes disponibles'}</p>
                        </td>
                    </tr>
                `;
                if (contador) contador.innerHTML = '<i class="fas fa-times-circle"></i> 0 resultados';
                return;
            }

            let html = '';
            puestosFiltrados.forEach(puesto => {
                const textoMostrar = `${puesto.clave} - ${puesto.nombre}`;
                html += `
                    <tr ondblclick="seleccionarPuestoJefe(${puesto.idPuesto}, '${Utils.escapeHtml(textoMostrar)}')" style="cursor: pointer;">
                        <td class="fw-semibold" style="color: var(--primary-dark);">${Utils.escapeHtml(puesto.clave || 'S/C')}</td>
                        <td>${Utils.escapeHtml(puesto.nombre || 'Sin nombre')}</td>
                        <td class="text-center">
                            <button class="btn-accion editar" onclick="seleccionarPuestoJefe(${puesto.idPuesto}, '${Utils.escapeHtml(textoMostrar)}')" title="Seleccionar">
                                <i class="fas fa-check"></i>
                            </button>
                        </td>
                    </tr>
                `;
            });

            const inicio = paginaActual * size + 1;
            const fin = Math.min((paginaActual + 1) * size, totalRegistros);

            html += `
                <tr class="pagination-row">
                    <td colspan="3" class="text-center py-3">
                        <div class="d-flex justify-content-center align-items-center gap-3">
                            <button class="btn-paginacion" onclick="cargarPaginaPuestosJefes(${paginaActual - 1}, '${busqueda}')" ${paginaActual === 0 ? 'disabled' : ''}>
                                <i class="fas fa-chevron-left"></i> Anterior
                            </button>
                            <span class="px-3">
                                <strong>Página ${paginaActual + 1}</strong> de ${totalPaginas}
                                <span class="text-muted mx-2">|</span>
                                Mostrando ${inicio} - ${fin} de ${totalRegistros} registros
                            </span>
                            <button class="btn-paginacion" onclick="cargarPaginaPuestosJefes(${paginaActual + 1}, '${busqueda}')" ${paginaActual + 1 >= totalPaginas ? 'disabled' : ''}>
                                Siguiente <i class="fas fa-chevron-right"></i>
                            </button>
                        </div>
                    </td>
                </tr>
            `;

            tbody.innerHTML = html;

            if (contador) {
                contador.innerHTML = `<i class="fas fa-list"></i> ${totalRegistros} resultado${totalRegistros !== 1 ? 's' : ''}`;
            }
        } else {
            throw new Error(result.message || 'Error al cargar datos');
        }
    } catch (error) {
        console.error('Error cargando puestos jefes:', error);
        tbody.innerHTML = `
            <tr>
                <td colspan="3" class="text-center py-4 text-danger">
                    <i class="fas fa-exclamation-circle fa-2x"></i>
                    <p class="mt-2">Error al cargar los puestos</p>
                    <button class="btn btn-sm btn-primary" onclick="cargarPaginaPuestosJefes(0, '')">
                        <i class="fas fa-sync-alt"></i> Reintentar
                    </button>
                </td>
            </tr>
        `;
    }
};

// =============================================
// EDITAR
// =============================================
window.editarPuesto = async (id) => {
    agrupacionesSeleccionadasPuestos = [];
    agrupacionesOriginales = [];
    await abrirFormularioPuesto(id);
};

// =============================================
// MODAL DE AGRUPACIONES PARA PUESTOS
// =============================================
const ModalAgrupacionesPuestos = {
    agrupacionesOriginales: [],
    agrupacionesFiltradas: [],
    seleccionTemporal: [],

    async abrir() {
        this.seleccionTemporal = [...agrupacionesSeleccionadasPuestos];
        await this.cargarEnModal();
        ModalManager.abrir('#modalAgrupacionesPuestos');
        this.configurarBotones();
    },

    async cargarEnModal() {
        const container = document.getElementById('modalAgrupacionesPuestosContainer');
        if (!container) return;

        container.innerHTML = '<div class="text-center py-4"><div class="spinner-border text-primary"></div><p>Cargando...</p></div>';

        try {
            const result = await AgrupacionService.obtenerTodas();
            if (result.success && Array.isArray(result.data)) {
                this.agrupacionesOriginales = result.data;
                this.agrupacionesFiltradas = [...result.data];
                this.renderizar();
                this.configurarBuscador();
            } else {
                container.innerHTML = '<div class="text-danger text-center">Error al cargar agrupaciones</div>';
            }
        } catch (error) {
            console.error('Error:', error);
            container.innerHTML = '<div class="text-danger text-center">Error de conexión</div>';
        }
    },

    renderizar() {
        const container = document.getElementById('modalAgrupacionesPuestosContainer');
        if (!container) return;

        if (!this.agrupacionesFiltradas.length) {
            container.innerHTML = '<div class="seleccion-empty">No hay agrupaciones disponibles</div>';
            return;
        }

        let html = '';
        this.agrupacionesFiltradas.forEach((item, index) => {
            const idAgrupNombre = item.idAgrupNombre || item.IdNmAgrup || index + 1;
            const nombre = item.nombre || item.Nombre || 'Agrupación';

            html += `
                <div class="agrupacion-item" style="background: var(--input-bg); border-radius: 8px; padding: 12px; border: 1px solid var(--border-color);">
                    <label style="font-weight: 500; color: var(--primary); margin-bottom: 8px; display: block;">
                        <i class="fas fa-tag"></i> ${Utils.escapeHtml(nombre)}
                    </label>
                    <select id="puestos_modal_agrup_${idAgrupNombre}" class="form-control" style="width: 100%;">
                        <option value="0">SELECCIONAR</option>
                    </select>
                    <div style="font-size: 11px; color: var(--text-muted); margin-top: 5px;">
                        <span id="puestos_modal_nombreAgrup_${idAgrupNombre}">Seleccione una opción</span>
                    </div>
                </div>
            `;
        });
        container.innerHTML = html;

        this.agrupacionesFiltradas.forEach((item, index) => {
            const idAgrupNombre = item.idAgrupNombre || item.IdNmAgrup || index + 1;
            this.cargarOpciones(idAgrupNombre);
        });
    },

    async cargarOpciones(idAgrupNombre) {
        try {
            const result = await AgrupacionService.obtenerElementos(idAgrupNombre);
            const select = document.getElementById(`puestos_modal_agrup_${idAgrupNombre}`);

            if (select && result.success && result.data) {
                const items = Array.isArray(result.data) ? result.data : (result.data.lista || []);
                let options = '<option value="0">SELECCIONAR</option>';

                items.forEach(agrup => {
                    const idAgrup = agrup.idAgrup || agrup.IdAgrup || agrup.id;
                    const clave = agrup.clave || agrup.Clave || 'S/C';
                    const nombre = agrup.nombreAgrup || agrup.NombreAgrup || agrup.nombre || '';
                    const seleccionado = this.seleccionTemporal.some(s => Number(s.idAgrup) === Number(idAgrup));
                    options += `<option value="${idAgrup}" data-nombre="${Utils.escapeHtml(nombre)}" ${seleccionado ? 'selected' : ''}>${Utils.escapeHtml(clave)}</option>`;
                });

                select.innerHTML = options;

                if (select.value !== '0') {
                    const selectedOption = select.options[select.selectedIndex];
                    const span = document.getElementById(`puestos_modal_nombreAgrup_${idAgrupNombre}`);
                    if (span) {
                        span.innerHTML = selectedOption?.dataset.nombre || 'Seleccione una opción';
                    }
                }

                select.onchange = function () {
                    const span = document.getElementById(`puestos_modal_nombreAgrup_${idAgrupNombre}`);
                    span.innerHTML = this.value == 0 ? 'Seleccione una opción' : (this.options[this.selectedIndex]?.dataset.nombre || '');
                };
            }
        } catch (error) {
            console.error('Error cargando opciones:', error);
        }
    },

    configurarBuscador() {
        const buscador = document.getElementById('buscadorAgrupacionesPuestos');
        if (buscador) {
            const newBuscador = buscador.cloneNode(true);
            buscador.parentNode.replaceChild(newBuscador, buscador);
            newBuscador.oninput = (e) => {
                const termino = e.target.value.toLowerCase().trim();
                this.agrupacionesFiltradas = !termino
                    ? [...this.agrupacionesOriginales]
                    : this.agrupacionesOriginales.filter(a => (a.nombre || '').toLowerCase().includes(termino));
                this.renderizar();
            };
        }
    },

    configurarBotones() {
        const cancelarBtn = document.getElementById('cancelarAgrupacionesPuestos');
        if (cancelarBtn) {
            const newBtn = cancelarBtn.cloneNode(true);
            cancelarBtn.parentNode.replaceChild(newBtn, cancelarBtn);
            newBtn.onclick = () => ModalManager.cerrar('#modalAgrupacionesPuestos');
        }

        const aceptarBtn = document.getElementById('aceptarAgrupacionesPuestos');
        if (aceptarBtn) {
            const newBtn = aceptarBtn.cloneNode(true);
            aceptarBtn.parentNode.replaceChild(newBtn, aceptarBtn);
            newBtn.onclick = () => this.guardar();
        }

        const closeBtn = document.querySelector('#modalAgrupacionesPuestos .modal-close-custom');
        if (closeBtn) {
            const newBtn = closeBtn.cloneNode(true);
            closeBtn.parentNode.replaceChild(newBtn, closeBtn);
            newBtn.onclick = () => ModalManager.cerrar('#modalAgrupacionesPuestos');
        }
    },

    guardar() {
        const nuevasSelecciones = [];
        document.querySelectorAll('[id^="puestos_modal_agrup_"]').forEach(select => {
            if (select.value && select.value !== '0') {
                const idAgrupNombre = select.id.replace('puestos_modal_agrup_', '');
                const option = select.options[select.selectedIndex];
                nuevasSelecciones.push({
                    idAgrup: parseInt(select.value),
                    idAgrupNombre: parseInt(idAgrupNombre),
                    nombreAgrup: option?.dataset.nombre || 'Agrupación'
                });
            }
        });

        // ✅ Usar la variable global
        agrupacionesSeleccionadasPuestos = nuevasSelecciones;
        this.mostrarSeleccionadas();
        ModalManager.cerrar('#modalAgrupacionesPuestos');
    },

    mostrarSeleccionadas() {
        const container = document.getElementById('agrupacionesSeleccionadasPuestosContainer');
        if (!container) return;

        if (!agrupacionesSeleccionadasPuestos.length) {
            container.innerHTML = '<div class="seleccion-empty">No hay agrupaciones seleccionadas</div>';
            return;
        }

        let html = '<div class="seleccion-tags">';
        agrupacionesSeleccionadasPuestos.forEach(a => {
            html += `
                <span class="seleccion-tag">
                    ${Utils.escapeHtml(a.nombreAgrup)}
                    <i class="fas fa-times" onclick="eliminarAgrupacionSeleccionadaPuestos(${a.idAgrup})"></i>
                </span>
            `;
        });
        html += '</div>';
        container.innerHTML = html;
    }
};

// =============================================
// FUNCIONES GLOBALES
// =============================================
window.abrirModalAgrupacionesPuestos = () => ModalAgrupacionesPuestos.abrir();

window.eliminarAgrupacionSeleccionadaPuestos = (id) => {
    agrupacionesSeleccionadasPuestos = agrupacionesSeleccionadasPuestos.filter(a => a.idAgrup !== id);
    ModalAgrupacionesPuestos.mostrarSeleccionadas();
};

// =============================================
// INICIALIZACIÓN
// =============================================
window.initPuestos = function () {
    setTimeout(() => {
        cargarPuestos();
        configurarEventosTabla();
    }, 100);
};

window.initNuevoPuesto = function () {
    agrupacionesSeleccionadasPuestos = [];
    agrupacionesOriginales = [];

    if (typeof abrirFormularioPuesto === 'function') {
        abrirFormularioPuesto();
    } else {
        console.error('❌ abrirFormularioPuesto no está definida');
    }
};

document.addEventListener('change', (e) => {
    if (e.target.id === 'puestoJefe') {
        actualizarInfoJefe();
    }
});

// Exponer servicios
window.PuestoService = PuestoService;
window.cargarPuestos = cargarPuestos;
window.cargarPuestosJefes = cargarPuestosJefes;
window.cargarPaginaPuestosJefes = cargarPaginaPuestosJefes;
window.actualizarInfoJefe = actualizarInfoJefe;
window.FormularioPuesto = FormularioPuesto;
window.DataTableManager = DataTableManager;