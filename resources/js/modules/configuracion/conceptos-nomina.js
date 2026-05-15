// =============================================
// CONFIGURACIÓN Y CONSTANTES
// =============================================
const CONFIG = {
    selectores: {
        tabla: '#tablaConceptos',
        tbody: '#conceptos-data',
        modalDelete: '#modalConfirmDeleteConcepto',
        modalResultado: '#modalResultado',
        loading: '#conceptoLoading',
        configGrid: '#asistencia-cards',
        configContent: '#asistenciaContent',
        configDetail: '#asistenciaDetailContent',
        template: '#nuevoConceptoTemplate',
        conceptosTemplate: '#conceptosNominaTemplate'
    },
    endpoints: {
        conceptos: '/api/catalogos/editables/CONCEPTOS',
        baja: '/api/catalogos/editables/baja/CONCEPTOS'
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

    mostrarResultado: (titulo, mensaje, exito = true) => {
        Swal.fire({
            icon: exito ? 'success' : 'error',
            title: titulo,
            text: mensaje,
            timer: 2000,
            showConfirmButton: false
        });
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
                emptyTable: "No hay conceptos disponibles",
                zeroRecords: "No se encontraron conceptos",
                infoEmpty: "Mostrando 0 a 0 de 0 conceptos",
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
// SERVICIO DE CONCEPTOS
// =============================================
const ConceptoService = {
    obtenerTodos: () => ApiService.get(CONFIG.endpoints.conceptos),

    async guardar(data, esNuevo) {
        if (esNuevo) {
            // POST /catalogos/editables/CONCEPTOS
            const payload = {
                nombre: data.nombre,
                clave: data.clave
            };
            return ApiService.post(CONFIG.endpoints.conceptos, payload);
        } else {
            // PATCH /catalogos/editables/CONCEPTOS
            const payload = {
                id: data.id,
                nombre: data.nombre,
                clave: data.clave
            };
            return ApiService.patch(CONFIG.endpoints.conceptos, payload);
        }
    },

    eliminar: async (id) => {
        return ApiService.patch(`${CONFIG.endpoints.baja}`, { id: id });
    }
};

// =============================================
// RENDERIZADO DE TABLA
// =============================================
const TablaConceptos = {
    renderLoading() {
        this._renderTemplate(`
            <div class="spinner-border text-primary" role="status">
                <span class="visually-hidden">Cargando conceptos...</span>
            </div>
        `);
    },

    renderError(mensaje) {
        this._renderTemplate(`
            <i class="fas fa-exclamation-circle" style="font-size: 32px;"></i>
            <p>${mensaje}</p>
            <button class="btn btn-sm btn-primary" onclick="cargarConceptos()">
                <i class="fas fa-sync-alt"></i> Reintentar
            </button>
        `);
    },

    renderVacio() {
        this._renderTemplate(`
            <i class="fas fa-coins" style="font-size: 32px; opacity: 0.5;"></i>
            <p>No hay conceptos registrados</p>
        `);
    },

    _renderTemplate(contenido) {
        const tbody = document.querySelector(CONFIG.selectores.tbody);
        if (!tbody) return;
        tbody.innerHTML = `<tr><td colspan="3" style="text-align: center; padding: 40px;">${contenido}</td></tr>`;
    },

    renderConceptos(conceptos) {
        const tbody = document.querySelector(CONFIG.selectores.tbody);
        if (!tbody) return;

        if (!conceptos?.length) {
            this.renderVacio();
            return;
        }

        tbody.innerHTML = conceptos.map(item => `
            <tr>
                <td>${item.nombre || 'Sin nombre'}</td>
                <td>${item.clave || 'Sin clave'}</td>
                <td style="padding: 8px; text-align: center;">
                    <div style="display: flex; gap: 5px; justify-content: center;">
                        <button class="btn-accion editar" onclick="editarConcepto(${item.id}, '${item.nombre}', '${item.clave}')">
                            <i class="fas fa-pencil-alt"></i>
                        </button>
                        <button class="btn-accion eliminar" onclick="confirmarEliminarConcepto(${item.id}, '${item.nombre}')">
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
// FORMULARIO CONCEPTO
// =============================================
const FormularioConcepto = {
    elementos: {
        id: () => document.getElementById('idConcepto'),
        nombre: () => document.getElementById('nombreConcepto'),
        clave: () => document.getElementById('claveConcepto')
    },

    configurarEventos() {
        const backBtn = document.getElementById('backToConceptosFromTemplate');
        if (backBtn) backBtn.onclick = (e) => { e.preventDefault(); window.volverATablaConceptos(); };

        const cancelarBtn =document.getElementById('cancelarConcepto');
        if (cancelarBtn) cancelarBtn.onclick = (e) => { e.preventDefault(); window.volverATablaConceptos(); };

        const limpiarBtn = document.getElementById('limpiarFormularioConcepto');
        if (limpiarBtn) {
            limpiarBtn.onclick = (e) => {
                e.preventDefault();
                this.limpiar();
            };
        }

        const guardarBtn = document.getElementById('btnGuardarConcepto');
        if (guardarBtn) guardarBtn.onclick = (e) => { e.preventDefault(); window.guardarConcepto(e); };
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
            Utils.mostrarAlerta('error', 'Campo requerido', 'El nombre del concepto es obligatorio');
            return false;
        }

        if (!clave) {
            Utils.mostrarAlerta('error', 'Campo requerido', 'La clave del concepto es obligatoria');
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
    },

    cerrarTodos: () => {
        document.querySelectorAll('.modal-custom').forEach(modal => {
            modal.style.display = 'none';
        });
        document.body.style.overflow = '';
    }
};

// =============================================
// FUNCIONES DE NAVEGACIÓN
// =============================================
async function abrirFormularioConcepto(id = null, nombre = '', clave = '') {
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

    // 👇 CONFIGURAR BOTÓN VOLVER
    const backBtn = document.getElementById('backToConceptosFromTemplate');
    if (backBtn) {
        backBtn.onclick = (e) => {
            e.preventDefault();
            window.volverATablaConceptos();
        };
    }

    if (id) {
        if (titulo) titulo.textContent = 'Editar Concepto';
        if (subtitulo) subtitulo.innerHTML = 'Modificar concepto existente';
        FormularioConcepto.cargarDatos(id, nombre, clave);
    } else {
        if (titulo) titulo.textContent = 'Nuevo Concepto';
        if (subtitulo) subtitulo.innerHTML = 'Crear nuevo concepto';
        FormularioConcepto.limpiar();
    }

    FormularioConcepto.configurarEventos();
}

window.volverATablaConceptos = async function () {
    const conceptosTemplate = document.querySelector(CONFIG.selectores.conceptosTemplate);
    const configContent = document.querySelector(CONFIG.selectores.configContent);
    const configDetail = document.querySelector(CONFIG.selectores.configDetail);

    if (conceptosTemplate && configContent && configDetail) {
        configDetail.innerHTML = conceptosTemplate.innerHTML;
        configContent.style.display = 'block';

        await cargarConceptos();
        configurarEventosConceptos();
    }
};


// =============================================
// CARGA DE DATOS
// =============================================
async function cargarConceptos() {
    const tbody = document.querySelector(CONFIG.selectores.tbody);
    if (!tbody) return;

    DataTableManager.destruir(CONFIG.selectores.tabla);
    TablaConceptos.renderLoading();

    try {
        const result = await ConceptoService.obtenerTodos();
        TablaConceptos.renderConceptos(result.success ? result.data : []);
    } catch (error) {
        TablaConceptos.renderError(error.message);
    }
}

// =============================================
// CONFIGURACIÓN DE EVENTOS PRINCIPAL
// =============================================
function configurarEventosConceptos() {
    document.getElementById('btnNuevoConcepto')?.addEventListener('click', (e) => {
        e.preventDefault();
        abrirFormularioConcepto();
    });

    const btnNuevo = document.getElementById('btnNuevoConcepto');
    if (btnNuevo) {
        // Remover eventos anteriores para evitar duplicados
        const nuevoBoton = btnNuevo.cloneNode(true);
        btnNuevo.parentNode.replaceChild(nuevoBoton, btnNuevo);

        nuevoBoton.addEventListener('click', (e) => {
            e.preventDefault();
            abrirFormularioConcepto();
        });
    }

    // Modal de eliminar
    ['closeModalDeleteConcepto', 'cancelarEliminarConcepto'].forEach(id => {
        document.getElementById(id)?.addEventListener('click', () => ModalManager.cerrar(CONFIG.selectores.modalDelete));
    });

    document.getElementById('confirmarEliminarConcepto')?.addEventListener('click', eliminarConcepto);

    // Modal de resultado
    document.getElementById('closeModalResultado')?.addEventListener('click', () => ModalManager.cerrar(CONFIG.selectores.modalResultado));
    document.getElementById('aceptarResultado')?.addEventListener('click', () => ModalManager.cerrar(CONFIG.selectores.modalResultado));

    window.addEventListener('click', (e) => {
        if (e.target === document.querySelector(CONFIG.selectores.modalDelete))
            ModalManager.cerrar(CONFIG.selectores.modalDelete);
        if (e.target === document.querySelector(CONFIG.selectores.modalResultado))
            ModalManager.cerrar(CONFIG.selectores.modalResultado);
    });
}

// =============================================
// GUARDAR CONCEPTO
// =============================================
window.guardarConcepto = async function (event) {
    if (event) {
        event.preventDefault();
        event.stopPropagation();
    }

    if (!FormularioConcepto.validar()) return false;

    Utils.mostrarLoading(true);

    const data = FormularioConcepto.obtenerDatos();
    const esNuevo = !data.id || data.id === 0;

    try {
        const result = await ConceptoService.guardar(data, esNuevo);

        if (result.success || result.id) {
            Utils.mostrarLoading(false);
            Utils.mostrarResultado(
                'Éxito',
                esNuevo ? 'Concepto guardado correctamente' : 'Concepto actualizado correctamente',
                true
            );
            await window.volverATablaConceptos();
        } else {
            Utils.mostrarLoading(false);
            Utils.mostrarResultado('Error', result.message || 'Error al guardar el concepto', false);
        }
    } catch (error) {
        Utils.mostrarLoading(false);
        Utils.mostrarResultado('Error', 'Error de conexión', false);
    }

    return false;
};

// =============================================
// EDITAR
// =============================================
window.editarConcepto = function (id, nombre, clave) {
    abrirFormularioConcepto(id, nombre, clave);
};

// =============================================
// ELIMINAR
// =============================================
window.confirmarEliminarConcepto = function (id, nombre) {
    const modal = document.querySelector(CONFIG.selectores.modalDelete);
    const span = document.getElementById('conceptoEliminar');

    if (modal && span) {
        span.textContent = nombre;
        modal.dataset.id = id;
        ModalManager.abrir(CONFIG.selectores.modalDelete);
    }
};

async function eliminarConcepto() {
    const modal = document.querySelector(CONFIG.selectores.modalDelete);
    const id = modal?.dataset.id;
    if (!id) return;

    Utils.mostrarLoading(true);
    ModalManager.cerrar(CONFIG.selectores.modalDelete);

    try {
        const result = await ConceptoService.eliminar(parseInt(id));

        if (result.success) {
            Utils.mostrarLoading(false);
            Utils.mostrarResultado('Éxito', 'Concepto eliminado correctamente', true);
            await cargarConceptos();
        } else {
            Utils.mostrarLoading(false);
            Utils.mostrarResultado('Error', result.message || 'No se pudo eliminar', false);
        }
    } catch (error) {
        Utils.mostrarLoading(false);
        Utils.mostrarResultado('Error', 'Error de conexión', false);
    }
}

// =============================================
// INICIALIZACIÓN
// =============================================
window.initConceptos = function () {
    cargarConceptos();
    configurarEventosConceptos();
};