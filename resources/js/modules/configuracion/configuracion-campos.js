// =============================================
// CONFIGURACIÓN Y CONSTANTES
// =============================================
const CONFIG_CAMPOS = {
    selectores: {
        tabla: '#tablaCampos',
        tbody: '#campos-data',
        modalEditar: '#modalEditarCampo',
        loading: '#camposLoading',
        catalogoSelector: '#catalogoSelector'
    },
    endpoints: {
        campos: '/api/configuracion/empleado/campos',
        camposPorCatalogo: '/api/configuracion/empleado/campos/',
        updateCampo: '/api/configuracion/empleado/campos'
    }
};

// =============================================
// UTILERÍAS
// =============================================
const UtilsCampos = {
    getToken: () => document.querySelector('meta[name="csrf-token"]')?.content,

    mostrarLoading: (mostrar = true) => {
        const loading = document.querySelector(CONFIG_CAMPOS.selectores.loading);
        if (loading) loading.style.display = mostrar ? 'flex' : 'none';
    },

    mostrarAlerta: (icono, titulo, texto, timer = 1500) => {
        if (typeof Swal !== 'undefined') {
            Swal.fire({ icon: icono, title: titulo, text: texto, timer, showConfirmButton: false });
        } else {
            alert(`${titulo}: ${texto}`);
        }
    },

    mostrarError: (mensaje) => {
        if (typeof Swal !== 'undefined') {
            Swal.fire({ icon: 'error', title: 'Error', text: mensaje });
        } else {
            alert(`Error: ${mensaje}`);
        }
    },

    mostrarExito: (mensaje) => {
        if (typeof Swal !== 'undefined') {
            Swal.fire({ icon: 'success', title: 'Éxito', text: mensaje, timer: 1500, showConfirmButton: false });
        } else {
            alert(`Éxito: ${mensaje}`);
        }
    },

    getBadgeClass: (valor, tipo) => {
        if (tipo === 'obligatorio') return valor ? 'activo' : 'inactivo';
        if (tipo === 'editable') return valor ? 'activo' : 'inactivo';
        if (tipo === 'mostrar') return valor ? 'activo' : 'inactivo';
        return '';
    },

    getBadgeIcon: (valor, tipo) => {
        if (tipo === 'obligatorio') return valor ? 'fa-check-circle' : 'fa-times-circle';
        if (tipo === 'editable') return valor ? 'fa-pen' : 'fa-lock';
        if (tipo === 'mostrar') return valor ? 'fa-eye' : 'fa-eye-slash';
        return '';
    },

    getBadgeText: (valor, tipo) => {
        if (tipo === 'obligatorio') return valor ? 'Obligatorio' : 'Opcional';
        if (tipo === 'editable') return valor ? 'Editable' : 'No editable';
        if (tipo === 'mostrar') return valor ? 'Visible' : 'Oculto';
        return '';
    }
};

// =============================================
// API SERVICE
// =============================================
const ApiServiceCampos = {
    async request(url, method = 'GET', data = null) {
        const options = {
            method,
            headers: {
                'X-CSRF-TOKEN': UtilsCampos.getToken(),
                'Accept': 'application/json',
                ...(data && { 'Content-Type': 'application/json' })
            },
            ...(data && { body: JSON.stringify(data) })
        };

        try {
            const response = await fetch(url, options);
            return await response.json();
        } catch (error) {
            console.error('Error en petición API:', error);
            throw error;
        }
    },

    get: (url) => ApiServiceCampos.request(url),
    patch: (url, data) => ApiServiceCampos.request(url, 'PATCH', data)
};

// =============================================
// SERVICIO DE CAMPOS
// =============================================
const CampoService = {
    obtenerCatalogos: () => ApiServiceCampos.get(CONFIG_CAMPOS.endpoints.campos),
    obtenerCamposPorCatalogo: (catalogo) => ApiServiceCampos.get(`${CONFIG_CAMPOS.endpoints.camposPorCatalogo}${catalogo}`),
    actualizarCampo: (data) => ApiServiceCampos.patch(CONFIG_CAMPOS.endpoints.updateCampo, data)
};

// =============================================
// DATA TABLE MANAGER
// =============================================
const DataTableManagerCampos = {
    destruir: (selector) => {
        if ($.fn?.DataTable && $.fn.DataTable.isDataTable(selector)) {
            $(selector).DataTable().destroy();
        }
    },

    inicializar: (selector, opciones = {}) => {
        if (!$.fn?.DataTable) return;
        const $table = $(selector);
        if (!$table.length || $table.find('tbody tr td[colspan]').length) return;

        if ($.fn.DataTable.isDataTable(selector)) {
            return $(selector).DataTable({ retrieve: true });
        }

        $table.DataTable({
            language: {
                url: '/js/datatables/es-ES.json',
                emptyTable: "No hay campos disponibles",
                zeroRecords: "No se encontraron campos",
                infoEmpty: "Mostrando 0 a 0 de 0 campos",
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
// RENDERIZADO DE TABLA
// =============================================
const TablaCampos = {
    _renderTemplate(contenido) {
        const tbody = document.querySelector(CONFIG_CAMPOS.selectores.tbody);
        if (tbody) tbody.innerHTML = `十大<td colspan="6" class="text-center py-5">${contenido}</td>`;
    },

    renderLoading() {
        this._renderTemplate(`
            <div class="spinner-border text-primary" role="status">
                <span class="visually-hidden">Cargando...</span>
            </div>
        `);
    },

    renderError(mensaje) {
        this._renderTemplate(`
            <i class="fas fa-exclamation-circle fa-3x text-muted mb-3"></i>
            <p class="text-muted">${mensaje}</p>
            <button class="btn btn-sm btn-primary" onclick="window.cargarCamposPorCatalogo()">
                <i class="fas fa-sync-alt"></i> Reintentar
            </button>
        `);
    },

    renderVacio() {
        this._renderTemplate(`
            <i class="fas fa-info-circle fa-3x text-muted mb-3"></i>
            <p class="text-muted">No hay campos disponibles en este catálogo</p>
        `);
    },

    renderCampos(campos) {
        const tbody = document.querySelector(CONFIG_CAMPOS.selectores.tbody);
        if (!tbody) return;

        if (!campos?.length) return this.renderVacio();

        tbody.innerHTML = campos.map(campo => `
            <tr>
                <td><strong>${this.escapeHtml(campo.campo)}</strong></td>
                <td>
                    <span class="badge-obligatorio ${UtilsCampos.getBadgeClass(campo.obligatorio, 'obligatorio')}">
                        <i class="fas ${UtilsCampos.getBadgeIcon(campo.obligatorio, 'obligatorio')}"></i>
                        ${UtilsCampos.getBadgeText(campo.obligatorio, 'obligatorio')}
                    </span>
                </td>
                <td>
                    <span class="badge-editable ${UtilsCampos.getBadgeClass(campo.editableUsuario, 'editable')}">
                        <i class="fas ${UtilsCampos.getBadgeIcon(campo.editableUsuario, 'editable')}"></i>
                        ${UtilsCampos.getBadgeText(campo.editableUsuario, 'editable')}
                    </span>
                </td>
                <td>
                    <span class="badge-mostrar ${UtilsCampos.getBadgeClass(campo.mostrarUsuario, 'mostrar')}">
                        <i class="fas ${UtilsCampos.getBadgeIcon(campo.mostrarUsuario, 'mostrar')}"></i>
                        ${UtilsCampos.getBadgeText(campo.mostrarUsuario, 'mostrar')}
                    </span>
                </td>
                <td class="text-center">
                    <button class="btn-accion editar" onclick="window.abrirModalEditarCampo(${campo.idCampo})" title="Editar configuración">
                        <i class="fas fa-edit"></i>
                    </button>
                </td>
            </tr>
        `).join('');

        // Inicializar DataTable después de renderizar
        setTimeout(() => {
            DataTableManagerCampos.inicializar(CONFIG_CAMPOS.selectores.tabla, { order: [[0, 'asc']] });
        }, 100);
    },

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
};

// =============================================
// MODAL MANAGER
// =============================================
const ModalManagerCampos = {
    campoActual: null,

    abrir: () => {
        const modal = document.querySelector(CONFIG_CAMPOS.selectores.modalEditar);
        if (modal) {
            modal.style.display = 'flex';
            document.body.style.overflow = 'hidden';
        }
    },

    cerrar: () => {
        const modal = document.querySelector(CONFIG_CAMPOS.selectores.modalEditar);
        if (modal) {
            modal.style.display = 'none';
            document.body.style.overflow = '';
        }
    },

    llenarFormulario: (campo) => {
        document.getElementById('editIdCampo').value = campo.idCampo;
        document.getElementById('editCampo').value = campo.campo;
        document.getElementById('editObligatorio').checked = campo.obligatorio;
        document.getElementById('editEditableUsuario').checked = campo.editableUsuario;
        document.getElementById('editMostrarUsuario').checked = campo.mostrarUsuario;

        ModalManagerCampos.campoActual = campo;
    },

    obtenerDatosFormulario: () => {
        return {
            idCampo: parseInt(document.getElementById('editIdCampo').value),
            obligatorio: document.getElementById('editObligatorio').checked,
            editableUsuario: document.getElementById('editEditableUsuario').checked,
            mostrarUsuario: document.getElementById('editMostrarUsuario').checked
        };
    }
};

// =============================================
// CONTROLADOR PRINCIPAL
// =============================================
const CamposController = {
    camposData: [],
    catalogoActual: '',
    initialized: false,
    dataTable: null,

    async init() {
        console.log('Inicializando CamposController...');

        // Destruir DataTable existente si la hay
        DataTableManagerCampos.destruir(CONFIG_CAMPOS.selectores.tabla);

        // Esperar a que el template esté cargado en el DOM
        const maxAttempts = 10;
        let attempts = 0;

        const waitForTemplate = setInterval(() => {
            const selector = document.querySelector(CONFIG_CAMPOS.selectores.catalogoSelector);
            attempts++;

            if (selector) {
                clearInterval(waitForTemplate);
                console.log('Template encontrado, inicializando...');
                this.initialized = true;
                this.cargarCatalogos();
                this.configurarEventos();
            } else if (attempts >= maxAttempts) {
                clearInterval(waitForTemplate);
                console.error('No se encontró el template después de', maxAttempts, 'intentos');
            }
        }, 100);
    },

    configurarEventos() {
        console.log('Configurando eventos de CamposController...');

        // Evento del selector de catálogos
        const selector = document.querySelector(CONFIG_CAMPOS.selectores.catalogoSelector);
        if (selector) {
            const newSelector = selector.cloneNode(true);
            selector.parentNode.replaceChild(newSelector, selector);
            newSelector.addEventListener('change', () => this.cargarCamposPorCatalogo());
            console.log('Evento change configurado en selector');
        }

        // Eventos del modal
        const closeBtn = document.getElementById('closeModalEditarCampo');
        const cancelBtn = document.getElementById('cancelarEdicionCampo');
        const guardarBtn = document.getElementById('guardarEdicionCampo');

        if (closeBtn) {
            const newClose = closeBtn.cloneNode(true);
            closeBtn.parentNode.replaceChild(newClose, closeBtn);
            newClose.addEventListener('click', () => ModalManagerCampos.cerrar());
        }

        if (cancelBtn) {
            const newCancel = cancelBtn.cloneNode(true);
            cancelBtn.parentNode.replaceChild(newCancel, cancelBtn);
            newCancel.addEventListener('click', () => ModalManagerCampos.cerrar());
        }

        if (guardarBtn) {
            const newGuardar = guardarBtn.cloneNode(true);
            guardarBtn.parentNode.replaceChild(newGuardar, guardarBtn);
            newGuardar.addEventListener('click', () => this.guardarEdicionCampo());
        }

        // Botones de exportación
        const btnExcel = document.querySelector('.btn-success');
        const btnPDF = document.querySelector('.btn-danger');

        if (btnExcel) {
            const newExcel = btnExcel.cloneNode(true);
            btnExcel.parentNode.replaceChild(newExcel, btnExcel);
            newExcel.addEventListener('click', () => this.exportToExcel('#tablaCampos', 'Campos', 'Configuración de Campos'));
        }

        if (btnPDF) {
            const newPDF = btnPDF.cloneNode(true);
            btnPDF.parentNode.replaceChild(newPDF, btnPDF);
            newPDF.addEventListener('click', () => this.exportToPDF('#tablaCampos', 'Configuración de Campos', 'campos'));
        }
    },

    async cargarCatalogos() {
        UtilsCampos.mostrarLoading(true);
        try {
            console.log('Cargando catálogos...');
            const result = await CampoService.obtenerCatalogos();
            console.log('Resultado catálogos:', result);

            if (result.success && result.data) {
                const selector = document.querySelector(CONFIG_CAMPOS.selectores.catalogoSelector);
                if (selector) {
                    selector.innerHTML = '<option value="">Seleccione un catálogo</option>';

                    result.data.forEach(catalogo => {
                        const option = document.createElement('option');
                        option.value = catalogo;
                        option.textContent = catalogo;
                        selector.appendChild(option);
                    });

                    console.log('Catálogos cargados:', result.data.length);
                } else {
                    console.error('No se encontró el selector de catálogos');
                }
            } else {
                console.error('Error en la respuesta:', result);
                UtilsCampos.mostrarError('Error al cargar catálogos');
            }
        } catch (error) {
            console.error('Error al cargar catálogos:', error);
            UtilsCampos.mostrarError('Error de conexión al cargar catálogos');
        } finally {
            UtilsCampos.mostrarLoading(false);
        }
    },

    async cargarCamposPorCatalogo() {
        const selector = document.querySelector(CONFIG_CAMPOS.selectores.catalogoSelector);
        if (!selector) return;

        this.catalogoActual = selector.value;
        console.log('Catálogo seleccionado:', this.catalogoActual);

        if (!this.catalogoActual) {
            // Destruir DataTable si existe
            DataTableManagerCampos.destruir(CONFIG_CAMPOS.selectores.tabla);
            TablaCampos.renderVacio();
            return;
        }

        UtilsCampos.mostrarLoading(true);

        try {
            const result = await CampoService.obtenerCamposPorCatalogo(this.catalogoActual);
            console.log('Campos del catálogo:', result);

            if (result.success && result.data) {
                this.camposData = result.data;
                // Destruir DataTable antes de renderizar nuevos datos
                DataTableManagerCampos.destruir(CONFIG_CAMPOS.selectores.tabla);
                TablaCampos.renderCampos(this.camposData);
            } else {
                DataTableManagerCampos.destruir(CONFIG_CAMPOS.selectores.tabla);
                TablaCampos.renderError('Error al cargar campos');
            }
        } catch (error) {
            console.error('Error al cargar campos:', error);
            DataTableManagerCampos.destruir(CONFIG_CAMPOS.selectores.tabla);
            TablaCampos.renderError('Error de conexión');
        } finally {
            UtilsCampos.mostrarLoading(false);
        }
    },

    abrirModalEditarCampo(idCampo) {
        const campo = this.camposData.find(c => c.idCampo === idCampo);

        if (!campo) {
            UtilsCampos.mostrarError('Campo no encontrado');
            return;
        }

        ModalManagerCampos.llenarFormulario(campo);
        ModalManagerCampos.abrir();
    },

    async guardarEdicionCampo() {
        const data = ModalManagerCampos.obtenerDatosFormulario();

        UtilsCampos.mostrarLoading(true);

        try {
            const result = await CampoService.actualizarCampo(data);
            console.log('Resultado actualización:', result);

            if (result.success) {
                UtilsCampos.mostrarExito('Campo actualizado exitosamente');
                ModalManagerCampos.cerrar();
                await this.cargarCamposPorCatalogo();
            } else {
                UtilsCampos.mostrarError(result.message || 'Error al actualizar el campo');
            }
        } catch (error) {
            console.error('Error al guardar campo:', error);
            UtilsCampos.mostrarError('Error de conexión');
        } finally {
            UtilsCampos.mostrarLoading(false);
        }
    }
};

// =============================================
// EXPOSICIÓN DE FUNCIONES GLOBALES
// =============================================
window.initCamposPersona = () => {
    console.log('initCamposPersona llamado');
    CamposController.init();
};

window.cargarCamposPorCatalogo = () => CamposController.cargarCamposPorCatalogo();
window.abrirModalEditarCampo = (id) => CamposController.abrirModalEditarCampo(id);