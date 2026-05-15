// =============================================
// CONFIGURACIÓN Y CONSTANTES
// =============================================
const CONFIG = {
    selectores: {
        tabla: '#tablaIncapacidades',
        tbody: '#incapacidades-data',
        modalDelete: '#modalConfirmDeleteIncapacidad',
        loading: '#incapacidadLoading',
        configGrid: '#asistencia-cards',
        configContent: '#asistenciaContent',
        configDetail: '#asistenciaDetailContent',
        template: '#nuevaIncapacidadTemplate',
        incapacidadesTemplate: '#tiposIncapacidadTemplate'
    },
    endpoints: {
        incapacidades: '/api/catalogos/editables/INCAPACIDADES',
        baja: '/api/catalogos/editables/baja/INCAPACIDADES'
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
        const responseData = await response.json();
        return responseData;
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
                emptyTable: "No hay tipos de incapacidad disponibles",
                zeroRecords: "No se encontraron tipos",
                infoEmpty: "Mostrando 0 a 0 de 0 tipos",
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
// SERVICIO DE INCAPACIDADES
// =============================================
const IncapacidadService = {
    obtenerTodos: () => ApiService.get(CONFIG.endpoints.incapacidades),

    async guardar(data, esNuevo) {
        if (esNuevo) {
            // POST /catalogos/editables/INCAPACIDADES
            const payload = {
                nombre: data.nombre,
                clave: data.clave
            };
            return ApiService.post(CONFIG.endpoints.incapacidades, payload);
        } else {
            // PATCH /catalogos/editables/INCAPACIDADES
            const payload = {
                id: data.id,
                nombre: data.nombre,
                clave: data.clave
            };
            return ApiService.patch(CONFIG.endpoints.incapacidades, payload);
        }
    },

    async eliminar(id) {
        return ApiService.patch(CONFIG.endpoints.baja, { id: id });
    }
};

// =============================================
// RENDERIZADO DE TABLA
// =============================================
const TablaIncapacidades = {
    renderLoading() {
        this._renderTemplate(`
            <div class="spinner-border text-primary" role="status">
                <span class="visually-hidden">Cargando tipos de incapacidad...</span>
            </div>
        `);
    },

    renderError(mensaje) {
        this._renderTemplate(`
            <i class="fas fa-exclamation-circle" style="font-size: 32px;"></i>
            <p>${mensaje}</p>
            <button class="btn btn-sm btn-primary" onclick="cargarIncapacidades()">
                <i class="fas fa-sync-alt"></i> Reintentar
            </button>
        `);
    },

    renderVacio() {
        this._renderTemplate(`
            <i class="fas fa-notes-medical" style="font-size: 32px; opacity: 0.5;"></i>
            <p>No hay tipos de incapacidad registrados</p>
        `);
    },

    _renderTemplate(contenido) {
        const tbody = document.querySelector(CONFIG.selectores.tbody);
        if (!tbody) return;
        tbody.innerHTML = `<tr><td colspan="3" style="text-align: center; padding: 40px;">${contenido}</td></tr>`;
    },

    renderIncapacidades(incapacidades) {
        const tbody = document.querySelector(CONFIG.selectores.tbody);
        if (!tbody) return;

        if (!incapacidades?.length) {
            this.renderVacio();
            return;
        }

        tbody.innerHTML = incapacidades.map(item => `
            <tr>
                <td>${item.nombre || 'Sin nombre'}</td>
                <td>${item.clave || 'Sin clave'}</td>
                <td style="padding: 8px; text-align: center;">
                    <div style="display: flex; gap: 5px; justify-content: center;">
                        <button class="btn-accion editar" onclick="editarIncapacidad(${item.id}, '${item.nombre}', '${item.clave}')">
                            <i class="fas fa-pencil-alt"></i>
                        </button>
                        <button class="btn-accion eliminar" onclick="confirmarEliminarIncapacidad(${item.id}, '${item.nombre}')">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');

        setTimeout(() => DataTableManager.inicializar(CONFIG.selectores.tabla, { order: [[0, 'asc']] }), 100);
    }
};

// =============================================
// FORMULARIO INCAPACIDAD
// =============================================
const FormularioIncapacidad = {
    elementos: {
        id: () => document.getElementById('idIncapacidad'),
        nombre: () => document.getElementById('nombreIncapacidad'),
        clave: () => document.getElementById('claveIncapacidad')
    },

    configurarEventos() {
        const backBtn = document.getElementById('backToIncapacidadesFromTemplate');
        if (backBtn) backBtn.onclick = (e) => { e.preventDefault(); window.volverATablaIncapacidades(); };

        const limpiarBtn = document.getElementById('limpiarFormularioIncapacidad');
        if (limpiarBtn) {
            limpiarBtn.onclick = (e) => {
                e.preventDefault();
                this.limpiar();
            };
        }

        const guardarBtn = document.getElementById('btnGuardarIncapacidad');
        if (guardarBtn) guardarBtn.onclick = (e) => { e.preventDefault(); window.guardarIncapacidad(e); };
    },

    limpiar() {
        if (this.elementos.id()) this.elementos.id().value = '0';
        if (this.elementos.nombre()) this.elementos.nombre().value = '';
        if (this.elementos.clave()) this.elementos.clave().value = '';
    },

    obtenerDatos() {
        const id = parseInt(this.elementos.id?.()?.value || '0');

        const datos = {
            nombre: this.elementos.nombre?.()?.value || '',
            clave: this.elementos.clave?.()?.value || ''
        };

        if (id > 0) {
            datos.id = id;
        }

        return datos;
    },

    validar() {
        const nombre = this.elementos.nombre()?.value?.trim();
        const clave = this.elementos.clave()?.value?.trim();

        if (!nombre) {
            Utils.mostrarAlerta('error', 'Campo requerido', 'El nombre es obligatorio');
            return false;
        }

        if (!clave) {
            Utils.mostrarAlerta('error', 'Campo requerido', 'La clave es obligatoria');
            return false;
        }

        return true;
    },

    cargarDatos(id, nombre, clave) {
        if (this.elementos.id()) this.elementos.id().value = id;
        if (this.elementos.nombre()) this.elementos.nombre().value = nombre;
        if (this.elementos.clave()) this.elementos.clave().value = clave;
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
async function abrirFormularioIncapacidad(id = null, nombre = '', clave = '') {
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

    if (id) {
        if (titulo) titulo.textContent = 'Editar Tipo de Incapacidad';
        if (subtitulo) subtitulo.innerHTML = 'Modificar tipo existente';
        FormularioIncapacidad.cargarDatos(id, nombre, clave);
    } else {
        if (titulo) titulo.textContent = 'Nuevo Tipo de Incapacidad';
        if (subtitulo) subtitulo.innerHTML = 'Crear nuevo tipo';
        FormularioIncapacidad.limpiar();
    }

    FormularioIncapacidad.configurarEventos();
}

window.volverATablaIncapacidades = async function () {
    const incapacidadesTemplate = document.querySelector(CONFIG.selectores.incapacidadesTemplate);
    const configContent = document.querySelector(CONFIG.selectores.configContent);
    const configDetail = document.querySelector(CONFIG.selectores.configDetail);

    if (incapacidadesTemplate && configContent && configDetail) {
        configDetail.innerHTML = incapacidadesTemplate.innerHTML;
        configContent.style.display = 'block';

        await cargarIncapacidades();
        configurarEventosIncapacidades();
    }
};

// =============================================
// CARGA DE DATOS
// =============================================
async function cargarIncapacidades() {
    const tbody = document.querySelector(CONFIG.selectores.tbody);
    if (!tbody) return;

    DataTableManager.destruir(CONFIG.selectores.tabla);
    TablaIncapacidades.renderLoading();

    try {
        const result = await IncapacidadService.obtenerTodos();
        TablaIncapacidades.renderIncapacidades(result.success ? result.data : []);
    } catch (error) {
        TablaIncapacidades.renderError(error.message);
    }
}

// =============================================
// CONFIGURACIÓN DE EVENTOS PRINCIPAL
// =============================================
function configurarEventosIncapacidades() {
    document.getElementById('btnNuevaIncapacidad')?.addEventListener('click', (e) => {
        e.preventDefault();
        abrirFormularioIncapacidad();
    });

    ['closeModalDeleteIncapacidad', 'cancelarEliminarIncapacidad'].forEach(id => {
        document.getElementById(id)?.addEventListener('click', () => ModalManager.cerrar(CONFIG.selectores.modalDelete));
    });

    document.getElementById('confirmarEliminarIncapacidad')?.addEventListener('click', eliminarIncapacidad);

    window.addEventListener('click', (e) => {
        if (e.target === document.querySelector(CONFIG.selectores.modalDelete))
            ModalManager.cerrar(CONFIG.selectores.modalDelete);
    });
}

// =============================================
// GUARDAR INCAPACIDAD
// =============================================
window.guardarIncapacidad = async function (event) {
    if (event) {
        event.preventDefault();
        event.stopPropagation();
    }

    if (!FormularioIncapacidad.validar()) return false;

    Utils.mostrarLoading(true);

    const data = FormularioIncapacidad.obtenerDatos();
    const esNuevo = !data.id || data.id === 0;

    try {
        const result = await IncapacidadService.guardar(data, esNuevo);

        if (result.success || result.id) {
            Utils.mostrarLoading(false);
            await Swal.fire({
                icon: 'success',
                title: 'Éxito',
                text: esNuevo ? 'Tipo de incapacidad guardado correctamente' : 'Tipo de incapacidad actualizado correctamente',
                timer: 1500,
                showConfirmButton: false
            });
            await window.volverATablaIncapacidades();
        } else {
            Utils.mostrarLoading(false);
            Utils.mostrarError(result.message || 'Error al guardar');
        }
    } catch (error) {
        Utils.mostrarLoading(false);
        Utils.mostrarError('Error de conexión');
    }

    return false;
};

// =============================================
// EDITAR
// =============================================
window.editarIncapacidad = function (id, nombre, clave) {
    abrirFormularioIncapacidad(id, nombre, clave);
};

// =============================================
// ELIMINAR
// =============================================
window.confirmarEliminarIncapacidad = function (id, nombre) {
    const modal = document.querySelector(CONFIG.selectores.modalDelete);
    const span = document.getElementById('incapacidadEliminar');

    if (modal && span) {
        span.textContent = nombre;
        modal.dataset.id = id;
        ModalManager.abrir(CONFIG.selectores.modalDelete);
    }
};

async function eliminarIncapacidad() {
    const modal = document.querySelector(CONFIG.selectores.modalDelete);
    const id = modal?.dataset.id;
    if (!id) return;

    Utils.mostrarLoading(true);
    ModalManager.cerrar(CONFIG.selectores.modalDelete);

    try {
        const result = await IncapacidadService.eliminar(parseInt(id));

        if (result.success) {
            Utils.mostrarLoading(false);
            await Swal.fire({
                icon: 'success',
                title: 'Éxito',
                text: 'Tipo de incapacidad eliminado correctamente',
                timer: 1500,
                showConfirmButton: false
            });
            await cargarIncapacidades();
        } else {
            Utils.mostrarLoading(false);
            Utils.mostrarError(result.message || 'No se pudo eliminar');
        }
    } catch (error) {
        Utils.mostrarLoading(false);
        Utils.mostrarError('Error de conexión');
    }
}

// =============================================
// INICIALIZACIÓN
// =============================================
window.initAdminIncapacidades = function () {
    cargarIncapacidades();
    configurarEventosIncapacidades();
};