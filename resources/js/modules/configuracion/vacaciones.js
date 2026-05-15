// =============================================
// CONFIGURACIÓN Y CONSTANTES
// =============================================
const CONFIG = {
    selectores: {
        tabla: '#tablaVacaciones',
        tbody: '#vacaciones-data',
        modalDelete: '#modalConfirmDeleteVacacion',
        modalConfig: '#modalConfiguracion',
        loading: '#vacacionLoading',
        configGrid: '#asistencia-cards',
        configContent: '#asistenciaContent',
        configDetail: '#asistenciaDetailContent',
        template: '#nuevaVacacionTemplate',
        vacacionesTemplate: '#vacacionesTemplate'
    },
    endpoints: {
        vacaciones: '/api/vacaciones',
        razonesSociales: '/api/catalogos/RAZONSOCIAL',
        configuracion: '/api/vacaciones/config'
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
                'Accept': 'application/json'
            }
        };

        if (data) {
            options.headers['Content-Type'] = 'application/json';
            options.body = JSON.stringify(data);
        }

        const response = await fetch(url, options);
        return response.json();
    },

    get: (url) => ApiService.request(url),
    post: (url, data) => ApiService.request(url, 'POST', data),
    patch: (url, data) => ApiService.request(url, 'PATCH', data),
    delete: (url, data) => ApiService.request(url, 'DELETE', data)
};

// =============================================
// DATA TABLE MANAGER
// =============================================
const DataTableManager = {
    destruir: (selector) => {
        if ($.fn?.DataTable && $.fn.DataTable.isDataTable(selector)) {
            try {
                $(selector).DataTable().destroy();
                $(selector).removeClass('dataTable no-footer').attr('style', '');
            } catch (e) { }
        }
    },

    inicializar: (selector, opciones = {}) => {
        if (!$.fn?.DataTable) return;

        const $table = $(selector);
        if (!$table.length || ($table.find('tbody tr').first().find('td[colspan]').length)) return;

        if ($.fn.DataTable.isDataTable(selector)) {
            return $(selector).DataTable({ retrieve: true });
        }

        $(selector).DataTable({
            language: {
                url: '/js/datatables/es-ES.json',
                emptyTable: "No hay configuraciones de vacaciones disponibles",
                zeroRecords: "No se encontraron configuraciones",
                infoEmpty: "Mostrando 0 a 0 de 0 configuraciones",
            },
            pageLength: 10,
            lengthMenu: [[5, 10, 25, 50, -1], [5, 10, 25, 50, "Todos"]],
            responsive: true,
            autoWidth: false,
            ordering: true,
            ...opciones
        });
    }
};

// =============================================
// SERVICIOS DE DATOS
// =============================================
const VacacionService = {
    obtenerTodos: () => ApiService.get(CONFIG.endpoints.vacaciones),
    obtenerPorId: (id) => ApiService.get(`${CONFIG.endpoints.vacaciones}/${id}`),

    async guardar(data, esNuevo) {
        if (esNuevo) {
            const payload = {
                clave: data.clave,
                descripcion: data.descripcion,
                razonSocial: {
                    id: data.razonSocialId
                }
            };

            // Solo agregar configuracion si existe
            if (data.configuracion && data.configuracion.length > 0) {
                payload.configuracion = data.configuracion.map(c => ({
                    inicio: c.inicio,
                    fin: c.fin,
                    dias: c.dias,
                    diasPrima: c.diasPrima,
                    prima: c.prima
                }));
            }

            const response = await ApiService.post(CONFIG.endpoints.vacaciones, payload);

            if (response.success || response.IdVacaciones) {
                const newId = response.IdVacaciones || response.data?.IdVacaciones;
                return ApiService.get(`${CONFIG.endpoints.vacaciones}/${newId}`);
            }
            return response;
        }

        // ✅ SOLO para edición validamos ID
        if (!data.IdVacaciones || data.IdVacaciones === 0) {
            throw new Error('ID de vacaciones no válido para edición');
        }

        const idVacaciones = data.IdVacaciones;
        // PATCH 1 - Datos básicos
        const payloadBasicos = {
            IdVacaciones: idVacaciones,
            clave: data.clave,
            descripcion: data.descripcion,
            razonSocial: { id: data.razonSocialId },
            estatus: data.estatus
        };

        const result1 = await ApiService.patch(CONFIG.endpoints.vacaciones, payloadBasicos);
        if (!result1.success) {
            throw new Error('Error al actualizar datos básicos');
        }

        const existentesConfigs = data.configuracion.filter(c => c.idConfig);
        const nuevasConfigs = data.configuracion.filter(c => !c.idConfig);

        // PATCH 2 - Actualizar existentes
        if (existentesConfigs.length > 0) {
            const payloadExistentes = {
                IdVacaciones: idVacaciones,
                configuracion: existentesConfigs.map(c => ({
                    idConfig: c.idConfig,
                    inicio: c.inicio,
                    fin: c.fin,
                    dias: c.dias,
                    diasPrima: c.diasPrima,
                    prima: c.prima
                }))
            };

            const result2 = await ApiService.patch(CONFIG.endpoints.configuracion, payloadExistentes);
            if (!result2.success) {
                throw new Error('Error al actualizar configuraciones existentes');
            }
        }

        // POST 3 - Agregar nuevas
        if (nuevasConfigs.length > 0) {
            const payloadNuevas = {
                IdVacaciones: idVacaciones,
                configuracion: nuevasConfigs.map(c => ({
                    inicio: c.inicio,
                    fin: c.fin,
                    dias: c.dias,
                    diasPrima: c.diasPrima,
                    prima: c.prima
                }))
            };

            const result3 = await ApiService.post(CONFIG.endpoints.configuracion, payloadNuevas);
            if (!result3.success) {
                throw new Error('Error al agregar nuevas configuraciones');
            }
        }

        // GET final con el ID guardado
        return ApiService.get(`${CONFIG.endpoints.vacaciones}/${idVacaciones}`);
    },

    eliminar: (IdVacaciones) => ApiService.delete(CONFIG.endpoints.vacaciones, { IdVacaciones })
};

const RazonSocialService = {
    obtenerTodos: () => ApiService.get(CONFIG.endpoints.razonesSociales)
};

// =============================================
// RENDERIZADO DE TABLA
// =============================================
const TablaVacaciones = {
    renderLoading() {
        this._renderTemplate(`
            <div class="spinner-border text-primary" role="status">
                <span class="visually-hidden">Cargando configuraciones...</span>
            </div>
        `);
    },

    renderError(mensaje) {
        this._renderTemplate(`
            <i class="fas fa-exclamation-circle" style="font-size: 32px;"></i>
            <p>${mensaje}</p>
            <button class="btn btn-sm btn-primary" onclick="cargarVacaciones()">
                <i class="fas fa-sync-alt"></i> Reintentar
            </button>
        `);
    },

    renderVacio() {
        this._renderTemplate(`
            <i class="fas fa-umbrella-beach" style="font-size: 32px; opacity: 0.5;"></i>
            <p>No hay configuraciones de vacaciones registradas</p>
        `);
    },

    _renderTemplate(contenido) {
        const tbody = document.querySelector(CONFIG.selectores.tbody);
        if (!tbody) return;
        tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; padding: 40px;">${contenido}</td></tr>`;
    },

    renderVacaciones(vacaciones) {
        const tbody = document.querySelector(CONFIG.selectores.tbody);
        if (!tbody) return;

        if (!vacaciones?.length) {
            this.renderVacio();
            return;
        }

        tbody.innerHTML = vacaciones.map(item => {
            const razonSocial = item.razonSocial?.nombre || 'Sin razón social';
            const configCount = item.configuracion?.length || 0;
            const estatus = item.estatus ?
                '<span style="color: #28a745;">ACTIVO</span>' :
                '<span style="color: #dc3545;">INACTIVO</span>';

            return `
                <tr>
                    <td>${item.clave || 'Sin clave'}</td>
                    <td>${item.descripcion || 'Sin descripción'}</td>
                    <td>${razonSocial}</td>
                    <td>${configCount} rango(s)</td>
                    <td>${estatus}</td>
                    <td style="padding: 8px; text-align: center;">
                        <div style="display: flex; gap: 5px; justify-content: center;">
                            <button class="btn-accion editar" onclick="editarVacacion(${item.IdVacaciones})">
                                <i class="fas fa-pencil-alt"></i>
                            </button>
                            <button class="btn-accion eliminar" onclick="confirmarEliminarVacacion(${item.IdVacaciones}, '${item.clave}')">
                                <i class="fas fa-trash" style="color: #dc3545;"></i>
                            </button>
                        </div>
                    </td>
                </tr>
        `}).join('');

        setTimeout(() => DataTableManager.inicializar(CONFIG.selectores.tabla, { order: [[0, 'asc']] }), 100);
    }
};

// =============================================
// FORMULARIO VACACIONES
// =============================================
const FormularioVacacion = {
    elementos: {
        id: () => document.getElementById('IdVacaciones'),
        clave: () => document.getElementById('clave'),
        descripcion: () => document.getElementById('descripcion'),
        razonSocial: () => document.getElementById('razonSocial'),
        estatus: () => document.getElementById('estatus')
    },

    configuraciones: [],

    configurarEventos() {
        const backBtn = document.getElementById('backToVacacionesFromTemplate');
        if (backBtn) backBtn.onclick = (e) => { e.preventDefault(); window.volverATablaVacaciones(); };

        const cancelarBtn = document.querySelector('.btn.btn-secondary[onclick*="goBackToConfigGrid"]');
        if (cancelarBtn) cancelarBtn.onclick = (e) => { e.preventDefault(); window.volverATablaVacaciones(); };

        const limpiarBtn = document.getElementById('limpiarFormularioVacacion');
        if (limpiarBtn) {
            limpiarBtn.onclick = (e) => {
                e.preventDefault();
                this.limpiar();
            };
        }

        const guardarBtn = document.getElementById('btnGuardarVacacion');
        if (guardarBtn) guardarBtn.onclick = (e) => { e.preventDefault(); window.guardarVacacion(e); };

        const agregarBtn = document.getElementById('btnAgregarRango');
        if (agregarBtn) {
            agregarBtn.onclick = (e) => {
                e.preventDefault();
                ModalConfiguracion.abrirParaNuevo();
            };
        }
    },

    limpiar() {
        if (this.elementos.clave()) this.elementos.clave().value = '';
        if (this.elementos.descripcion()) this.elementos.descripcion().value = '';
        if (this.elementos.razonSocial()) this.elementos.razonSocial().value = '';
        if (this.elementos.estatus()) this.elementos.estatus().checked = true;
        if (this.elementos.id()) this.elementos.id().value = '0';

        this.configuraciones = [];
        this.renderizarConfiguraciones();
    },

    renderizarConfiguraciones() {
        const tbody = document.getElementById('configuraciones-data');
        if (!tbody) return;

        if (this.configuraciones.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="6" class="text-center py-4">
                        <i class="fas fa-plus-circle text-muted"></i>
                        <p class="text-muted mt-2">Agregue rangos de años</p>
                    </td>
                </tr>
            `;
            return;
        }

        let html = '';
        this.configuraciones.forEach((config, index) => {
            html += `
                <tr>
                    <td>${config.inicio}</td>
                    <td>${config.fin}</td>
                    <td>${config.dias}</td>
                    <td>${config.diasPrima}</td>
                    <td>${config.prima}%</td>
                    <td style="text-align: center;">
                        <div style="display: flex; gap: 5px; justify-content: center;">
                            <button class="btn-accion editar" data-index="${index}">
                                <i class="fas fa-pencil-alt"></i>
                            </button>
                            <button class="btn-accion eliminar" data-index="${index}">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </td>
                </tr>
            `;
        });
        tbody.innerHTML = html;

        // Agregar event listeners a los botones
        tbody.querySelectorAll('.btn-accion.editar').forEach(btn => {
            btn.onclick = (e) => {
                const index = e.currentTarget.getAttribute('data-index');
                ModalConfiguracion.abrirParaEditar(parseInt(index));
            };
        });

        tbody.querySelectorAll('.btn-accion.eliminar').forEach(btn => {
            btn.onclick = (e) => {
                const index = e.currentTarget.getAttribute('data-index');
                FormularioVacacion.eliminarConfiguracion(parseInt(index));
            };
        });
    },

    agregarConfiguracion(config) {
        this.configuraciones.push(config);
        this.renderizarConfiguraciones();
    },

    actualizarConfiguracion(index, config) {
        this.configuraciones[index] = config;
        this.renderizarConfiguraciones();
    },

    eliminarConfiguracion(index) {
        this.configuraciones.splice(index, 1);
        this.renderizarConfiguraciones();
    },

    obtenerDatos() {
        const id = parseInt(this.elementos.id?.()?.value || '0');
        const razonSocialId = parseInt(this.elementos.razonSocial?.()?.value || '0');

        const datos = {
            clave: this.elementos.clave?.()?.value || '',
            descripcion: this.elementos.descripcion?.()?.value || '',
            razonSocialId: razonSocialId,
            configuracion: this.configuraciones.map(c => ({
                ...(c.idConfig ? { idConfig: c.idConfig } : {}),
                inicio: c.inicio,
                fin: c.fin,
                dias: c.dias,
                diasPrima: c.diasPrima,
                prima: c.prima
            })),
            estatus: this.elementos.estatus?.()?.checked || true
        };

        datos.IdVacaciones = id;

        return datos;
    },

    validar() {
        const clave = this.elementos.clave()?.value?.trim();
        const descripcion = this.elementos.descripcion()?.value?.trim();
        const razonSocial = this.elementos.razonSocial()?.value;

        if (!clave || !descripcion || !razonSocial || razonSocial === '0') {
            Utils.mostrarAlerta('error', 'Campos requeridos', 'Complete todos los campos obligatorios');
            return false;
        }

        if (this.configuraciones.length === 0) {
            Utils.mostrarAlerta('error', 'Configuración requerida', 'Agregue al menos un rango de años');
            return false;
        }

        return true;
    },

    cargarDatos(data) {
        if (this.elementos.id()) this.elementos.id().value = data.IdVacaciones || 0;
        if (this.elementos.clave()) this.elementos.clave().value = data.clave || '';
        if (this.elementos.descripcion()) this.elementos.descripcion().value = data.descripcion || '';
        if (this.elementos.estatus()) this.elementos.estatus().checked = data.estatus !== false;

        if (data.razonSocial?.id && this.elementos.razonSocial()) {
            setTimeout(() => {
                if (this.elementos.razonSocial()) {
                    this.elementos.razonSocial().value = data.razonSocial.id;
                }
            }, 500);
        }

        this.configuraciones = (data.configuracion || []).map(c => ({
            ...c,
            idConfig: parseInt(c.idConfig) || null
        }));
        this.renderizarConfiguraciones();
    }
};

// =============================================
// MODAL CONFIGURACIÓN
// =============================================
const ModalConfiguracion = {
    abrirParaNuevo() {
        document.getElementById('modalConfigTitulo').textContent = 'Agregar Rango';
        document.getElementById('configIndex').value = '-1';
        document.getElementById('modalInicio').value = '1';
        document.getElementById('modalFin').value = '2';
        document.getElementById('modalDias').value = '12';
        document.getElementById('modalDiasPrima').value = '12';
        document.getElementById('modalPrima').value = '50';
        ModalManager.abrir(CONFIG.selectores.modalConfig);
    },

    abrirParaEditar(index) {
        const config = FormularioVacacion.configuraciones[index];
        if (!config) return;

        document.getElementById('modalConfigTitulo').textContent = 'Editar Rango';
        document.getElementById('configIndex').value = index;
        document.getElementById('modalInicio').value = config.inicio;
        document.getElementById('modalFin').value = config.fin;
        document.getElementById('modalDias').value = config.dias;
        document.getElementById('modalDiasPrima').value = config.diasPrima;
        document.getElementById('modalPrima').value = config.prima;
        ModalManager.abrir(CONFIG.selectores.modalConfig);
    },

    guardar() {
        const config = {
            inicio: parseInt(document.getElementById('modalInicio').value) || 0,
            fin: parseInt(document.getElementById('modalFin').value) || 0,
            dias: parseInt(document.getElementById('modalDias').value) || 0,
            diasPrima: parseInt(document.getElementById('modalDiasPrima').value) || 0,
            prima: parseInt(document.getElementById('modalPrima').value) || 0
        };

        if (config.inicio <= 0 || config.fin <= 0 || config.fin < config.inicio) {
            Utils.mostrarAlerta('error', 'Error', 'Los años deben ser válidos y el fin debe ser mayor o igual al inicio');
            return;
        }

        const index = parseInt(document.getElementById('configIndex').value);

        if (index >= 0) {
            const configActual = FormularioVacacion.configuraciones[index];
            if (configActual?.idConfig) {
                config.idConfig = configActual.idConfig;
            }
            FormularioVacacion.actualizarConfiguracion(index, config);
        } else {
            FormularioVacacion.agregarConfiguracion(config);
        }

        ModalManager.cerrar(CONFIG.selectores.modalConfig);
    },

    configurarBotones() {
        const guardarBtn = document.getElementById('guardarConfig');
        if (guardarBtn) {
            guardarBtn.onclick = (e) => {
                e.preventDefault();
                this.guardar();
            };
        }

        const cancelarBtn = document.getElementById('cancelarConfig');
        if (cancelarBtn) {
            cancelarBtn.onclick = (e) => {
                e.preventDefault();
                ModalManager.cerrar(CONFIG.selectores.modalConfig);
            };
        }

        const closeBtn = document.querySelector('#modalConfiguracion .modal-close-custom');
        if (closeBtn) {
            closeBtn.onclick = (e) => {
                e.preventDefault();
                ModalManager.cerrar(CONFIG.selectores.modalConfig);
            };
        }
    }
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
// FUNCIONES DE NAVEGACIÓN
// =============================================
async function abrirFormularioVacacion(id = null) {
    const configGrid = document.querySelector(CONFIG.selectores.configGrid);
    const configContent = document.querySelector(CONFIG.selectores.configContent);
    const configDetail = document.querySelector(CONFIG.selectores.configDetail);
    const template = document.querySelector(CONFIG.selectores.template);

    if (!configGrid || !configContent || !configDetail || !template) return;

    configGrid.style.display = 'none';
    configContent.style.display = 'block';
    configDetail.innerHTML = template.innerHTML;

    await new Promise(resolve => setTimeout(resolve, 100));

    const titulo = document.getElementById('tituloPagina');
    const subtitulo = document.getElementById('subtituloPagina');

    await cargarRazonesSociales();
    ModalConfiguracion.configurarBotones();

    if (id) {
        if (titulo) titulo.textContent = 'Editar Configuración de Vacaciones';
        if (subtitulo) subtitulo.innerHTML = 'Modificar configuración existente';
        document.getElementById('IdVacaciones').value = id;
        await cargarDatosVacacion(id);
    } else {
        if (titulo) titulo.textContent = 'Nueva Configuración de Vacaciones';
        if (subtitulo) subtitulo.innerHTML = 'Crear nueva configuración';
        document.getElementById('IdVacaciones').value = '0';
        FormularioVacacion.limpiar();
    }

    FormularioVacacion.configurarEventos();
}

window.volverATablaVacaciones = async function () {
    const vacacionesTemplate = document.querySelector(CONFIG.selectores.vacacionesTemplate);
    const configContent = document.querySelector(CONFIG.selectores.configContent);
    const configDetail = document.querySelector(CONFIG.selectores.configDetail);

    if (vacacionesTemplate && configContent && configDetail) {
        configDetail.innerHTML = vacacionesTemplate.innerHTML;
        configContent.style.display = 'block';

        await cargarVacaciones();
        configurarEventosVacaciones();
    }
};

window.cancelarEdicionVacacion = window.volverATablaVacaciones;

// =============================================
// CARGA DE DATOS
// =============================================
async function cargarVacaciones() {
    const tbody = document.querySelector(CONFIG.selectores.tbody);
    if (!tbody) return;

    DataTableManager.destruir(CONFIG.selectores.tabla);
    TablaVacaciones.renderLoading();

    try {
        const result = await VacacionService.obtenerTodos();
        TablaVacaciones.renderVacaciones(result.success ? result.data : []);
    } catch (error) {
        TablaVacaciones.renderError(error.message);
    }
}

async function cargarRazonesSociales() {
    const select = document.getElementById('razonSocial');
    if (!select) return;

    try {
        const result = await RazonSocialService.obtenerTodos();
        if (result.success && Array.isArray(result.data)) {
            select.innerHTML = '<option value="">SELECCIONAR RAZÓN SOCIAL</option>' +
                result.data.map(rs => `<option value="${rs.id}">${rs.nombre}</option>`).join('');
        } else {
            select.innerHTML = '<option value="">ERROR AL CARGAR</option>';
        }
    } catch {
        select.innerHTML = '<option value="">ERROR DE CONEXIÓN</option>';
    }
}

async function cargarDatosVacacion(id) {
    Utils.mostrarLoading(true);

    try {
        const result = await VacacionService.obtenerPorId(id);

        if (result.success && result.data) {
            FormularioVacacion.cargarDatos(result.data);

            if (result.data.estatus === false) {
                Utils.mostrarAlerta('warning', 'Atención', 'Esta configuración está INACTIVA', 3000);
            }
        } else {
            Utils.mostrarError(result.message || 'No se pudo cargar la configuración');
            setTimeout(() => window.volverATablaVacaciones(), 2000);
        }
    } catch {
        Utils.mostrarError('Error de conexión');
        setTimeout(() => window.volverATablaVacaciones(), 2000);
    } finally {
        Utils.mostrarLoading(false);
    }
}

// =============================================
// CONFIGURACIÓN DE EVENTOS PRINCIPAL
// =============================================
function configurarEventosVacaciones() {
    document.getElementById('btnNuevaVacacion')?.addEventListener('click', (e) => {
        e.preventDefault();
        abrirFormularioVacacion();
    });

    ['closeModalDeleteVacacion', 'cancelarEliminarVacacion'].forEach(id => {
        document.getElementById(id)?.addEventListener('click', () => ModalManager.cerrar(CONFIG.selectores.modalDelete));
    });

    document.getElementById('confirmarEliminarVacacion')?.addEventListener('click', eliminarVacacion);

    window.addEventListener('click', (e) => {
        if (e.target === document.querySelector(CONFIG.selectores.modalDelete))
            ModalManager.cerrar(CONFIG.selectores.modalDelete);
        if (e.target === document.querySelector(CONFIG.selectores.modalConfig))
            ModalManager.cerrar(CONFIG.selectores.modalConfig);
    });
}

// =============================================
// GUARDAR VACACIÓN
// =============================================
window.guardarVacacion = async function (event) {


    if (event) {
        event.preventDefault();
        event.stopPropagation();
    }

    if (!FormularioVacacion.validar()) return false;

    Utils.mostrarLoading(true);

    const data = FormularioVacacion.obtenerDatos();
    const esNuevo = data.IdVacaciones === 0;

    try {
        const result = await VacacionService.guardar(data, esNuevo);

        if (result.success || result.IdVacaciones) {
            await Swal.fire({
                icon: 'success',
                title: 'Éxito',
                text: esNuevo ? 'Configuración guardada correctamente' : 'Configuración actualizada correctamente',
                timer: 1500,
                showConfirmButton: false
            });

            await window.volverATablaVacaciones();
        } else {
            Utils.mostrarError(result.message || 'Error al guardar la configuración');
        }
    } catch (error) {
        Utils.mostrarError('Error: ' + error.message);
    } finally {
        Utils.mostrarLoading(false);
    }

    return false;
};

// =============================================
// ELIMINACIÓN
// =============================================
window.confirmarEliminarVacacion = function (id, clave) {
    const modal = document.querySelector(CONFIG.selectores.modalDelete);
    const span = document.getElementById('vacacionEliminar');

    if (modal && span) {
        span.textContent = clave;
        modal.dataset.id = id;
        ModalManager.abrir(CONFIG.selectores.modalDelete);
    }
};

async function eliminarVacacion() {
    const modal = document.querySelector(CONFIG.selectores.modalDelete);
    const id = modal?.dataset.id;
    if (!id) return;

    Utils.mostrarLoading(true);
    ModalManager.cerrar(CONFIG.selectores.modalDelete);

    try {
        const result = await VacacionService.eliminar(parseInt(id));

        if (result.success) {
            await Swal.fire({
                icon: 'success',
                title: 'Eliminado',
                text: 'Configuración eliminada correctamente',
                timer: 1500,
                showConfirmButton: false
            });

            await cargarVacaciones();
        } else {
            Utils.mostrarError(result.message || 'No se pudo eliminar');
        }
    } catch (error) {
        Utils.mostrarError('Error de conexión');
    } finally {
        Utils.mostrarLoading(false);
    }
}

// =============================================
// EDITAR (wrapper)
// =============================================
window.editarVacacion = async function (id) {
    await abrirFormularioVacacion(id);
};

// =============================================
// INICIALIZACIÓN
// =============================================
window.initVacaciones = function () {
    cargarVacaciones();
    configurarEventosVacaciones();
};

document.addEventListener('DOMContentLoaded', function () {
    if (document.getElementById('tablaVacaciones')) initVacaciones();
});