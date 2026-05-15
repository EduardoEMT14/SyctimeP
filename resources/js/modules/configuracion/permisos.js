// =============================================
// PERMISOS - MÓDULO COMPLETO
// =============================================

// =============================================
// CONFIGURACIÓN Y CONSTANTES
// =============================================
const CONFIG = {
    selectores: {
        tabla: '#tablaPermisos',
        tbody: '#permisos-data',
        modalDelete: '#modalConfirmDeletePermiso',
        loading: '#permisoLoading',
        configGrid: '#asistencia-cards',
        configContent: '#asistenciaContent',
        configDetail: '#asistenciaDetailContent',
        template: '#nuevaPoliticaPermisoTemplate',
        permisosTemplate: '#permisosTemplate'
    },
    endpoints: {
        permisos: '/api/permisos',
        guardarRelaciones: '/api/permisos/guardar-relaciones',
        eliminarRelaciones: '/api/permisos/eliminar-relaciones',
        estatus: '/api/permisos/estatus',
        agrupaciones: '/api/agrupaciones',
        generos: '/api/catalogos/GENERO'
    }
};

// =============================================
// VARIABLES GLOBALES
// =============================================
let agrupacionesSeleccionadasGlobal = [];
let personasSeleccionadasGlobal = [];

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

    mostrarConfirmacion: (titulo, texto, confirmarTexto = 'Sí, continuar') => {
        return Swal.fire({
            title: titulo,
            text: texto,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#3085d6',
            cancelButtonColor: '#d33',
            confirmButtonText: confirmarTexto,
            cancelButtonText: 'Cancelar'
        });
    },

    obtenerValorInput: (id) => document.getElementById(id)?.value?.trim() || '',
    obtenerId: (id) => document.getElementById(id)?.value || '0',

    escapeHtml: (str) => {
        if (!str) return '';
        return str.replace(/[&<>]/g, function (m) {
            if (m === '&') return '&amp;';
            if (m === '<') return '&lt;';
            if (m === '>') return '&gt;';
            return m;
        });
    },

    formatGenero: (genero) => {
        const generosMap = { 1: 'NO ESPECIFICADO', 2: 'MASCULINO', 3: 'FEMENINO' };
        return generosMap[genero] || 'TODOS';
    },

    formatAplica: (esParaTodos, genero, usuarios, agrupaciones) => {
        if (esParaTodos) return 'TODOS';
        if (usuarios?.length) return `PERSONAS (${usuarios.length})`;
        if (agrupaciones?.length) return `AGRUPACIONES (${agrupaciones.length})`;
        return genero ? Utils.formatGenero(genero) : 'TODOS';
    },

    formatRecurrencia: (recurrencia) => {
        if (!recurrencia) return 'NO';
        const tipos = { 1: 'ANUAL', 2: 'MENSUAL', 3: 'SEMANAL' };
        return tipos[recurrencia.recurrencia] || 'NO';
    }
};

// =============================================
// API SERVICE
// =============================================
const ApiService = {
    async request(url, method = 'GET', data = null) {
        const options = {
            method, // ← Aquí debe llegar 'PATCH'
            headers: {
                'X-CSRF-TOKEN': Utils.getToken(),
                'Accept': 'application/json'
            }
        };

        if (data && method !== 'GET') {
            options.headers['Content-Type'] = 'application/json';
            options.body = JSON.stringify(data);
        }

        try {
            const response = await fetch(url, options);
            const result = await response.json();
            return result;
        } catch (error) {
            console.error('Error en API:', error);
            return { success: false, message: 'Error de conexión' };
        }
    },

    get: (url) => ApiService.request(url),
    post: (url, data) => ApiService.request(url, 'POST', data),
    patch: (url, data) => ApiService.request(url, 'PATCH', data)
};

// =============================================
// DATA TABLE MANAGER
// =============================================
const DataTableManager = {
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
                emptyTable: "No hay políticas de permiso disponibles",
                zeroRecords: "No se encontraron políticas",
                infoEmpty: "Mostrando 0 a 0 de 0 políticas",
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

const PermisoService = {
    obtenerTodos: () => ApiService.get(CONFIG.endpoints.permisos),
    obtenerPorId: (id) => ApiService.get(`${CONFIG.endpoints.permisos}/${id}`),

    async guardar(data, esNuevo) {
        if (esNuevo) {
            return ApiService.post(CONFIG.endpoints.permisos, data);
        } else {
            return ApiService.patch(CONFIG.endpoints.permisos, data);
        }
    },

    agregarRelaciones: (data) => ApiService.post(CONFIG.endpoints.guardarRelaciones, data),
    eliminarRelaciones: (data) => ApiService.patch(CONFIG.endpoints.eliminarRelaciones, data),

    desactivar: (id) => ApiService.patch('/api/permisos/baja', {
        idPermiso: id
    }),

    activar: (id) => ApiService.patch('/api/permisos/estatus', {
        idPermiso: id,
        estatus: true
    })
};

const CatalogoService = {
    obtenerGeneros: () => ApiService.get(CONFIG.endpoints.generos)
};

const AgrupacionService = {
    obtenerTodas: () => ApiService.get(CONFIG.endpoints.agrupaciones),
    obtenerElementos: (idAgrupNombre) => ApiService.get(`${CONFIG.endpoints.agrupaciones}/${idAgrupNombre}`)
};

const PersonaService = {
    obtenerUsuarios: (page = 0, busqueda = '') => {
        if (busqueda && busqueda.trim() !== '') {
            return ApiService.get('/api/personas/buscar/usuarios/por-nombre?page=' + page + '&size=10&nombre=' + encodeURIComponent(busqueda));
        } else {
            return ApiService.get('/api/personas/buscar/usuarios?estado=1&page=' + page + '&size=10');
        }
    }
};
// =============================================
// RENDERIZADO DE TABLA
// =============================================
const TablaPermisos = {
    _renderTemplate(contenido) {
        const tbody = document.querySelector(CONFIG.selectores.tbody);
        if (tbody) tbody.innerHTML = `<tr><td colspan="8" class="text-center py-5">${contenido}</td></tr>`;
    },

    renderLoading() {
        this._renderTemplate(`<div class="spinner-border text-primary" role="status"></div>`);
    },

    renderError(mensaje) {
        this._renderTemplate(`
            <i class="fas fa-exclamation-circle fa-3x text-muted mb-3"></i>
            <p class="text-muted">${mensaje}</p>
            <button class="btn btn-sm btn-primary" onclick="cargarPermisos()">
                <i class="fas fa-sync-alt"></i> Reintentar
            </button>
        `);
    },

    renderVacio() {
        this._renderTemplate(`
            <i class="fas fa-key fa-3x text-muted mb-3"></i>
            <p class="text-muted">No hay políticas de permiso registradas</p>
        `);
    },

    renderPermisos(permisos) {
        const tbody = document.querySelector(CONFIG.selectores.tbody);
        if (!tbody) return;

        if (!permisos?.length) return this.renderVacio();

        tbody.innerHTML = permisos.map(item => {
            const aplica = Utils.formatAplica(item.esParaTodosLosUsuarios, item.genero, item.usuarios, item.agrupaciones);
            const recurrente = Utils.formatRecurrencia(item.esRecurrente);
            const preNomina = item.preNomina ? 'SÍ' : 'NO';
            const estatus = item.estatus ?
                '<span style="color: #28a745;">ACTIVO</span>' :
                '<span style="color: #dc3545;">INACTIVO</span>';

            const botones = [];

            if (item.estatus) {
                botones.push(`
                    <button class="btn-accion editar" 
                            onclick="editarPermiso(${item.idPermiso})" 
                            title="Editar">
                        <i class="fas fa-pencil-alt"></i>
                    </button>
                `);
                // ACTIVO → Mostrar botón desactivar
                botones.push(`
                    <button class="btn-accion desactivar" 
                            onclick="window.cambiarEstatusPermiso(${item.idPermiso}, '${Utils.escapeHtml(item.nombre)}', ${item.estatus})" 
                            title="Desactivar">
                        <i class="fas fa-toggle-off"></i>
                    </button>
                `);
            } else {
                // INACTIVO → Mostrar botón activar
                botones.push(`
                    <button class="btn-accion activar" 
                            onclick="window.cambiarEstatusPermiso(${item.idPermiso}, '${Utils.escapeHtml(item.nombre)}', ${item.estatus})" 
                            title="Activar">
                        <i class="fas fa-toggle-on"></i>
                    </button>
                `);
            }

            return `
                <tr>
                    <td>${Utils.escapeHtml(item.nombre || 'Sin nombre')}</td>
                    <td>${item.diasOtorgados || 0}</td>
                    <td>${aplica}</td>
                    <td>${recurrente}</td>
                    <td>${preNomina}</td>
                    <td>${item.claveConcepto || '-'}</td>
                    <td>${estatus}</td>
                    <td class="text-center">
                        <div class="d-flex gap-2 justify-content-center">
                            ${botones.join('')}
                        </div>
                       </td>
                </tr>
            `;
        }).join('');

        setTimeout(() => DataTableManager.inicializar(CONFIG.selectores.tabla, { order: [[0, 'asc']] }), 100);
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
// MODAL DE AGRUPACIONES (CON ESTILOS DE DÍAS FESTIVOS)
// =============================================
const ModalAgrupaciones = {
    agrupacionesOriginales: [],
    agrupacionesFiltradas: [],
    seleccionTemporal: [],

    async abrir() {
        this.seleccionTemporal = [...agrupacionesSeleccionadasGlobal];
        await this.cargarEnModal();
        ModalManager.abrir('#modalAgrupaciones');
        this.configurarBotones();
    },

    async cargarEnModal() {
        const container = document.getElementById('modalAgrupacionesContainer');
        if (!container) return;

        container.innerHTML = '<div style="grid-column: span 2; text-align: center; padding: 40px;"><div class="spinner-border text-primary"></div><p style="margin-top: 15px;">Cargando agrupaciones...</p></div>';

        try {
            const result = await AgrupacionService.obtenerTodas();
            if (result.success && Array.isArray(result.data)) {
                this.agrupacionesOriginales = result.data;
                this.agrupacionesFiltradas = [...result.data];
                this.renderizar();
                this.configurarBuscador();
            } else {
                container.innerHTML = '<div style="color: red; text-align: center;">Error al cargar agrupaciones</div>';
            }
        } catch (error) {
            container.innerHTML = '<div style="color: red; text-align: center;">Error de conexión</div>';
        }
    },

    renderizar() {
        const container = document.getElementById('modalAgrupacionesContainer');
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
                    <select id="modal_agrup_${idAgrupNombre}" class="form-control" style="width: 100%;">
                        <option value="0">SELECCIONAR</option>
                    </select>
                    <div style="font-size: 11px; color: var(--text-muted); margin-top: 5px;">
                        <span id="modal_nombreAgrup_${idAgrupNombre}">Seleccione una opción</span>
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
            const select = document.getElementById(`modal_agrup_${idAgrupNombre}`);

            if (select && result.success && result.data) {
                const items = Array.isArray(result.data) ? result.data : (result.data.lista || []);
                let options = '<option value="0">SELECCIONAR</option>';

                items.forEach(agrup => {
                    const idAgrup = agrup.idAgrup || agrup.IdAgrup || agrup.id;
                    const clave = agrup.clave || agrup.Clave || 'S/C';
                    const nombre = agrup.nombreAgrup || agrup.NombreAgrup || agrup.nombre || '';
                    const seleccionado = this.seleccionTemporal.some(s => s.idAgrup === idAgrup);
                    options += `<option value="${idAgrup}" data-nombre="${Utils.escapeHtml(nombre)}" ${seleccionado ? 'selected' : ''}>${Utils.escapeHtml(clave)}</option>`;
                });

                select.innerHTML = options;

                select.onchange = function () {
                    const span = document.getElementById(`modal_nombreAgrup_${idAgrupNombre}`);
                    span.innerHTML = this.value == 0 ? 'Seleccione una opción' : (this.options[this.selectedIndex]?.dataset.nombre || '');
                };
            }
        } catch (error) {
            const select = document.getElementById(`modal_agrup_${idAgrupNombre}`);
            if (select) select.innerHTML = '<option value="0">ERROR</option>';
        }
    },

    configurarBuscador() {
        const buscador = document.getElementById('buscadorAgrupaciones');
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
        const cancelarBtn = document.getElementById('cancelarAgrupaciones');
        if (cancelarBtn) {
            const newBtn = cancelarBtn.cloneNode(true);
            cancelarBtn.parentNode.replaceChild(newBtn, cancelarBtn);
            newBtn.onclick = () => ModalManager.cerrar('#modalAgrupaciones');
        }

        const aceptarBtn = document.getElementById('aceptarAgrupaciones');
        if (aceptarBtn) {
            const newBtn = aceptarBtn.cloneNode(true);
            aceptarBtn.parentNode.replaceChild(newBtn, aceptarBtn);
            newBtn.onclick = () => this.guardar();
        }

        const closeBtn = document.querySelector('#modalAgrupaciones .modal-close-custom');
        if (closeBtn) {
            const newBtn = closeBtn.cloneNode(true);
            closeBtn.parentNode.replaceChild(newBtn, closeBtn);
            newBtn.onclick = () => ModalManager.cerrar('#modalAgrupaciones');
        }
    },

    guardar() {
        agrupacionesSeleccionadasGlobal = [];
        document.querySelectorAll('[id^="modal_agrup_"]').forEach(select => {
            if (select.value && select.value !== '0') {
                const idAgrupNombre = select.id.replace('modal_agrup_', '');
                const option = select.options[select.selectedIndex];
                agrupacionesSeleccionadasGlobal.push({
                    idAgrup: parseInt(select.value),
                    idAgrupNombre: parseInt(idAgrupNombre),
                    nombreAgrup: option?.dataset.nombre || 'Agrupación'
                });
            }
        });
        this.mostrarSeleccionadas();
        ModalManager.cerrar('#modalAgrupaciones');
        if (typeof FormularioPermiso?.gestionarMutuaExclusion === 'function') {
            FormularioPermiso.gestionarMutuaExclusion();
        }
    },

    mostrarSeleccionadas() {
        const container = document.getElementById('agrupacionesSeleccionadasContainer');
        if (!container) return;

        if (!agrupacionesSeleccionadasGlobal.length) {
            container.innerHTML = '<div class="seleccion-empty">No hay agrupaciones seleccionadas</div>';
            return;
        }

        let html = '';
        agrupacionesSeleccionadasGlobal.forEach(a => {
            html += `
                <div class="seleccion-tag">
                    <span><i class="fas fa-layer-group"></i> ${Utils.escapeHtml(a.nombreAgrup)}</span>
                    <button class="btn-remove-tag" onclick="window.eliminarAgrupacionSeleccionadaPermiso(${a.idAgrup})">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
            `;
        });
        container.innerHTML = html;
    }
};

// =============================================
// MODAL DE PERSONAS (COMPLETO CON PAGINACIÓN)
// =============================================
const ModalPersonas = {
    paginaActual: 0,
    totalPaginas: 1,
    activos: 1,
    busquedaActual: '',
    seleccionTemporal: [],

    async abrir() {
        this.seleccionTemporal = [...personasSeleccionadasGlobal];
        this.paginaActual = 0;
        this.busquedaActual = '';
        await this.cargarPagina();
        ModalManager.abrir('#modalPersonas');
        this.configurarBuscador();
        this.configurarBotones();
    },

    async cargarPagina() {
        const container = document.getElementById('personas-list');
        if (!container) return;

        container.innerHTML = '<td><td colspan="4" class="text-center py-4"><div class="spinner-border text-primary"></div><p>Cargando...</p></td></table>';

        try {
            const result = await PersonaService.obtenerUsuarios(this.paginaActual, this.busquedaActual);

            let usuarios = [];
            if (result.success && result.data) {
                usuarios = result.data.data || result.data;
                this.totalPaginas = result.data.pagination?.totalPaginas || result.totalPaginas || 1;
            }

            if (!usuarios.length) {
                container.innerHTML = '<tr><td colspan="4" class="text-center py-4 text-muted">No se encontraron personas</td></tr>';
                return;
            }

            let html = '';
            usuarios.forEach(p => {
                const seleccionada = this.seleccionTemporal.some(sp => sp.idPersona === p.idPersona);
                html += `
                    <tr class="${seleccionada ? 'selected' : ''}" data-id="${p.idPersona}">
                        <td class="text-center">
                            <input type="checkbox" class="persona-checkbox" 
                                   value="${p.idPersona}" 
                                   data-persona='${JSON.stringify(p).replace(/'/g, "&apos;")}' 
                                   ${seleccionada ? 'checked' : ''}>
                        </td>
                        <td>${Utils.escapeHtml(p.usuario || '-')}</td>
                        <td>${Utils.escapeHtml(p.nombre || 'Sin nombre')}</td>
                        <td>${Utils.escapeHtml(p.rol || '-')}</td>
                    </table>
                `;
            });

            html += `
                <tr>
                    <td colspan="4" class="text-center py-3">
                        <div class="d-flex justify-content-center gap-2 align-items-center">
                            <button class="btn-paginacion" id="btnAnteriorPersonas" ${this.paginaActual === 0 ? 'disabled' : ''}>
                                <i class="fas fa-chevron-left"></i> Anterior
                            </button>
                            <span>Página ${this.paginaActual + 1} de ${this.totalPaginas}</span>
                            <button class="btn-paginacion" id="btnSiguientePersonas" ${this.paginaActual + 1 >= this.totalPaginas ? 'disabled' : ''}>
                                Siguiente <i class="fas fa-chevron-right"></i>
                            </button>
                        </div>
                    </td>
                </table>
            `;

            container.innerHTML = html;
            this.configurarEventosTabla();
            this.configurarEventosPaginacion();

        } catch (error) {
            container.innerHTML = '<tr><td colspan="4" class="text-center py-4 text-danger">Error de conexión</td></tr>';
        }
    },

    configurarEventosPaginacion() {
        const btnAnterior = document.getElementById('btnAnteriorPersonas');
        const btnSiguiente = document.getElementById('btnSiguientePersonas');

        if (btnAnterior) {
            const newBtn = btnAnterior.cloneNode(true);
            btnAnterior.parentNode.replaceChild(newBtn, btnAnterior);
            newBtn.onclick = () => {
                if (this.paginaActual > 0) {
                    this.paginaActual--;
                    this.cargarPagina();
                }
            };
        }

        if (btnSiguiente) {
            const newBtn = btnSiguiente.cloneNode(true);
            btnSiguiente.parentNode.replaceChild(newBtn, btnSiguiente);
            newBtn.onclick = () => {
                if (this.paginaActual + 1 < this.totalPaginas) {
                    this.paginaActual++;
                    this.cargarPagina();
                }
            };
        }
    },

    configurarEventosTabla() {
        const selectAll = document.getElementById('seleccionarTodasPersonas');
        if (selectAll) {
            const newSelectAll = selectAll.cloneNode(true);
            selectAll.parentNode.replaceChild(newSelectAll, selectAll);
            newSelectAll.onchange = (e) => {
                document.querySelectorAll('.persona-checkbox').forEach(cb => {
                    cb.checked = e.target.checked;
                    cb.closest('tr')?.classList.toggle('selected', e.target.checked);
                });
            };
        }

        document.querySelectorAll('.persona-checkbox').forEach(cb => {
            const newCb = cb.cloneNode(true);
            cb.parentNode.replaceChild(newCb, cb);
            newCb.onchange = (e) => {
                e.target.closest('tr')?.classList.toggle('selected', e.target.checked);
                const selectAll = document.getElementById('seleccionarTodasPersonas');
                if (selectAll) {
                    const allChecked = [...document.querySelectorAll('.persona-checkbox')].every(cb => cb.checked);
                    selectAll.checked = allChecked;
                }
            };
        });

        document.querySelectorAll('#personas-list tr').forEach(row => {
            const newRow = row.cloneNode(true);
            row.parentNode.replaceChild(newRow, row);
            newRow.onclick = (e) => {
                if (e.target.type === 'checkbox') return;
                const cb = newRow.querySelector('.persona-checkbox');
                if (cb) {
                    cb.checked = !cb.checked;
                    cb.dispatchEvent(new Event('change', { bubbles: true }));
                }
            };
        });
    },

    configurarBuscador() {
        const buscador = document.getElementById('buscadorPersonas');
        if (buscador) {
            const newBuscador = buscador.cloneNode(true);
            buscador.parentNode.replaceChild(newBuscador, buscador);
            let timeout;
            newBuscador.oninput = (e) => {
                clearTimeout(timeout);
                timeout = setTimeout(() => {
                    this.busquedaActual = e.target.value;
                    this.paginaActual = 0;
                    this.cargarPagina();
                }, 500);
            };
        }
    },

    configurarBotones() {
        const cancelarBtn = document.getElementById('cancelarPersonas');
        if (cancelarBtn) {
            const newBtn = cancelarBtn.cloneNode(true);
            cancelarBtn.parentNode.replaceChild(newBtn, cancelarBtn);
            newBtn.onclick = () => ModalManager.cerrar('#modalPersonas');
        }

        const aceptarBtn = document.getElementById('aceptarPersonas');
        if (aceptarBtn) {
            const newBtn = aceptarBtn.cloneNode(true);
            aceptarBtn.parentNode.replaceChild(newBtn, aceptarBtn);
            newBtn.onclick = () => this.guardar();
        }

        const closeBtn = document.querySelector('#modalPersonas .modal-close-custom');
        if (closeBtn) {
            const newBtn = closeBtn.cloneNode(true);
            closeBtn.parentNode.replaceChild(newBtn, closeBtn);
            newBtn.onclick = () => ModalManager.cerrar('#modalPersonas');
        }
    },

    guardar() {
        personasSeleccionadasGlobal = [];
        document.querySelectorAll('.persona-checkbox:checked').forEach(cb => {
            try {
                const persona = JSON.parse(cb.dataset.persona.replace(/&apos;/g, "'"));
                personasSeleccionadasGlobal.push(persona);
            } catch (e) {
                console.error('Error parseando persona:', e);
            }
        });
        this.mostrarSeleccionadas();
        ModalManager.cerrar('#modalPersonas');
        if (typeof FormularioPermiso?.gestionarMutuaExclusion === 'function') {
            FormularioPermiso.gestionarMutuaExclusion();
        }
    },

    mostrarSeleccionadas() {
        const container = document.getElementById('personasSeleccionadasContainer');
        if (!container) return;

        if (!personasSeleccionadasGlobal.length) {
            container.innerHTML = '<div class="seleccion-empty">No hay personas seleccionadas</div>';
            return;
        }

        let html = '';
        personasSeleccionadasGlobal.forEach(p => {
            html += `
                <div class="seleccion-tag">
                    <span><i class="fas fa-user"></i> ${Utils.escapeHtml(p.nombre || 'Sin nombre')} (${Utils.escapeHtml(p.usuario || 'Sin usuario')})</span>
                    <button class="btn-remove-tag" onclick="window.eliminarPersonaSeleccionada(${p.idPersona})">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
            `;
        });
        container.innerHTML = html;
    }
};

// =============================================
// FORMULARIO PERMISO
// =============================================
const FormularioPermiso = {
    datosOriginales: null,

    obtenerElementos() {
        return {
            id: document.getElementById('idPermiso'),
            nombre: document.getElementById('nombrePermiso'),
            diasOtorgados: document.getElementById('diasOtorgados'),
            requiereAutorizacion: document.getElementById('requiereAutorizacion'),
            paraTodosUsuarios: document.getElementById('paraTodosUsuarios'),
            genero: document.getElementById('genero'),
            preNomina: document.getElementById('preNomina'),
            claveConcepto: document.getElementById('claveConcepto'),
            esRecurrente: document.getElementById('esRecurrente'),
            recurrencia: document.getElementById('recurrencia'),
            diasAumenta: document.getElementById('diasAumenta'),
            recurrenciasSaltar: document.getElementById('recurrenciasSaltar'),
            diasMaximos: document.getElementById('diasMaximos'),
            acumulable: document.getElementById('acumulable')
        };
    },

    configurarEventos() {
        const elementos = this.obtenerElementos();

        const backBtn = document.getElementById('backToPermisosFromTemplate');
        if (backBtn) {
            backBtn.onclick = (e) => { e.preventDefault(); window.volverATablaPermisos(); };
        }

        const limpiarBtn = document.getElementById('limpiarFormularioPermiso');
        if (limpiarBtn) {
            limpiarBtn.onclick = (e) => {
                window.limpiarFormularioPermiso();
            };
        }

        const guardarBtn = document.getElementById('btnGuardarPermiso');
        if (guardarBtn) {
            guardarBtn.onclick = (e) => { e.preventDefault(); window.guardarPermiso(); };
        }

        // Switch para todos los usuarios
        if (elementos.paraTodosUsuarios) {
            elementos.paraTodosUsuarios.onchange = (e) => {
                const field = document.getElementById('aplicaFields');
                if (field) {
                    field.style.display = e.target.checked ? 'none' : 'block';
                    if (e.target.checked) {
                        agrupacionesSeleccionadasGlobal = [];
                        personasSeleccionadasGlobal = [];
                        ModalAgrupaciones.mostrarSeleccionadas();
                        ModalPersonas.mostrarSeleccionadas();
                    }
                }
                this.gestionarMutuaExclusion();
            };
        }

        // Select de género
        if (elementos.genero) {
            elementos.genero.onchange = () => this.gestionarMutuaExclusion();
        }

        // Switch pre-nómina
        if (elementos.preNomina) {
            elementos.preNomina.onchange = (e) => {
                const field = document.getElementById('claveConceptoField');
                if (field) field.style.display = e.target.checked ? 'block' : 'none';
            };
        }

        // Switch recurrente
        if (elementos.esRecurrente) {
            elementos.esRecurrente.onchange = (e) => {
                const field = document.getElementById('recurrenciaFields');
                if (field) field.style.display = e.target.checked ? 'block' : 'none';
            };
        }
    },

    // =============================================
    // GESTIÓN DE EXCLUSIÓN MUTUA (CORREGIDO)
    // =============================================
    gestionarMutuaExclusion() {

        // ✅ PRIMERO: Declarar todas las variables
        const elementos = this.obtenerElementos();
        const checkTodos = elementos.paraTodosUsuarios?.checked || false;
        const generoValue = elementos.genero?.value || '';
        const tieneGenero = generoValue !== '' && generoValue !== '0';
        const tieneAgrupaciones = agrupacionesSeleccionadasGlobal.length > 0;
        const tienePersonas = personasSeleccionadasGlobal.length > 0;

        const btnAgrupaciones = document.getElementById('btnSeleccionarAgrupaciones');
        const btnPersonas = document.getElementById('btnSeleccionarPersonas');

        // 🔥 CASO 1: "Para todos" seleccionado
        if (checkTodos) {

            if (elementos.genero) {
                elementos.genero.disabled = true;
                elementos.genero.value = '';
            }
            if (btnAgrupaciones) {
                btnAgrupaciones.disabled = true;
                btnAgrupaciones.style.opacity = '0.5';
                btnAgrupaciones.style.cursor = 'not-allowed';
            }
            if (btnPersonas) {
                btnPersonas.disabled = true;
                btnPersonas.style.opacity = '0.5';
                btnPersonas.style.cursor = 'not-allowed';
            }
            return;
        }

        if (elementos.genero) {
            elementos.genero.disabled = false;
        }
        if (btnAgrupaciones) {
            btnAgrupaciones.disabled = false;
            btnAgrupaciones.style.opacity = '1';
            btnAgrupaciones.style.cursor = 'pointer';
        }
        if (btnPersonas) {
            btnPersonas.disabled = false;
            btnPersonas.style.opacity = '1';
            btnPersonas.style.cursor = 'pointer';
        }

        // 🔥 CASO 2: Hay género seleccionado → deshabilitar agrupaciones y personas
        if (tieneGenero) {

            if (btnAgrupaciones) {
                btnAgrupaciones.disabled = true;
                btnAgrupaciones.style.opacity = '0.5';
                btnAgrupaciones.style.cursor = 'not-allowed';
            }
            if (btnPersonas) {
                btnPersonas.disabled = true;
                btnPersonas.style.opacity = '0.5';
                btnPersonas.style.cursor = 'not-allowed';
            }

            // Limpiar selecciones si existen
            if (tieneAgrupaciones) {
                agrupacionesSeleccionadasGlobal = [];
                ModalAgrupaciones.mostrarSeleccionadas();
            }
            if (tienePersonas) {
                personasSeleccionadasGlobal = [];
                ModalPersonas.mostrarSeleccionadas();
            }
        }
        // 🔥 CASO 3: Hay agrupaciones → deshabilitar género y personas
        else if (tieneAgrupaciones) {

            if (elementos.genero) {
                elementos.genero.disabled = true;
                elementos.genero.value = '';
            }
            if (btnPersonas) {
                btnPersonas.disabled = true;
                btnPersonas.style.opacity = '0.5';
                btnPersonas.style.cursor = 'not-allowed';
            }

            // Limpiar personas si existen
            if (tienePersonas) {
                personasSeleccionadasGlobal = [];
                ModalPersonas.mostrarSeleccionadas();
            }
        }
        // 🔥 CASO 4: Hay personas → deshabilitar género y agrupaciones
        else if (tienePersonas) {

            if (elementos.genero) {
                elementos.genero.disabled = true;
                elementos.genero.value = '';
            }
            if (btnAgrupaciones) {
                btnAgrupaciones.disabled = true;
                btnAgrupaciones.style.opacity = '0.5';
                btnAgrupaciones.style.cursor = 'not-allowed';
            }

            // Limpiar agrupaciones si existen
            if (tieneAgrupaciones) {
                agrupacionesSeleccionadasGlobal = [];
                ModalAgrupaciones.mostrarSeleccionadas();
            }
        }
    },

    limpiar() {
        const elementos = this.obtenerElementos();

        if (elementos.nombre) elementos.nombre.value = '';
        if (elementos.diasOtorgados) elementos.diasOtorgados.value = '0';
        if (elementos.requiereAutorizacion) elementos.requiereAutorizacion.value = '1';
        if (elementos.genero) elementos.genero.value = '';
        if (elementos.claveConcepto) elementos.claveConcepto.value = '';
        if (elementos.recurrencia) elementos.recurrencia.value = '1';
        if (elementos.diasAumenta) elementos.diasAumenta.value = '0';
        if (elementos.recurrenciasSaltar) elementos.recurrenciasSaltar.value = '0';
        if (elementos.diasMaximos) elementos.diasMaximos.value = '0';

        if (elementos.paraTodosUsuarios) elementos.paraTodosUsuarios.checked = true;
        if (elementos.preNomina) elementos.preNomina.checked = false;
        if (elementos.esRecurrente) elementos.esRecurrente.checked = false;
        if (elementos.acumulable) elementos.acumulable.checked = false;
        if (elementos.id) elementos.id.value = '0';

        const aplicaFields = document.getElementById('aplicaFields');
        if (aplicaFields) aplicaFields.style.display = 'none';

        const claveConceptoField = document.getElementById('claveConceptoField');
        if (claveConceptoField) claveConceptoField.style.display = 'none';

        const recurrenciaFields = document.getElementById('recurrenciaFields');
        if (recurrenciaFields) recurrenciaFields.style.display = 'none';

        this.gestionarMutuaExclusion();
    },

    obtenerDatos() {
        const elementos = this.obtenerElementos();

        const data = {
            idPermiso: parseInt(elementos.id?.value || '0'),
            nombre: elementos.nombre?.value?.trim() || '',
            diasOtorgados: parseInt(elementos.diasOtorgados?.value || '0'),
            requiereAutorizacion: elementos.requiereAutorizacion?.value === '1',
            esParaTodosLosUsuarios: elementos.paraTodosUsuarios?.checked || false,
            preNomina: elementos.preNomina?.checked || false
        };

        // Clave de concepto (solo si pre-nómina está activado)
        if (data.preNomina) {
            data.claveConcepto = elementos.claveConcepto?.value?.trim() || '';
        }

        // Datos de recurrencia
        if (elementos.esRecurrente?.checked) {
            data.esRecurrente = {
                recurrencia: parseInt(elementos.recurrencia?.value || '1'),
                cuantosDiasAumentaEnLaSiguienteRecurencia: parseInt(elementos.diasAumenta?.value || '0'),
                cuantasRecurrenciaDebeSaltar: parseInt(elementos.recurrenciasSaltar?.value || '0'),
                cuantosDiasMaximosPermitidos: parseInt(elementos.diasMaximos?.value || '0'),
                esAcumulabreParaUsuario: elementos.acumulable?.checked || false
            };
        }

        return data;
    },
    validar() {
        const elementos = this.obtenerElementos();

        if (!elementos.nombre?.value?.trim()) {
            Utils.mostrarAlerta('error', 'Campo requerido', 'El nombre es obligatorio');
            return false;
        }

        const dias = parseInt(elementos.diasOtorgados?.value || '0');
        if (dias <= 0) {
            Utils.mostrarAlerta('error', 'Campo requerido', 'Los días otorgados deben ser mayor a 0');
            return false;
        }

        if (elementos.preNomina?.checked && !elementos.claveConcepto?.value?.trim()) {
            Utils.mostrarAlerta('error', 'Campo requerido', 'La clave de concepto es obligatoria');
            return false;
        }

        const tieneGenero = elementos.genero?.value && elementos.genero.value !== '' && elementos.genero.value !== '0';
        const tieneAgrupaciones = agrupacionesSeleccionadasGlobal.length > 0;
        const tienePersonas = personasSeleccionadasGlobal.length > 0;

        if (tieneGenero && (tieneAgrupaciones || tienePersonas)) {
            Utils.mostrarError('No puede seleccionar agrupaciones o personas cuando ha seleccionado un género');
            return false;
        }
        if (tieneAgrupaciones && (tieneGenero || tienePersonas)) {
            Utils.mostrarError('No puede seleccionar género o personas cuando ha seleccionado agrupaciones');
            return false;
        }
        if (tienePersonas && (tieneGenero || tieneAgrupaciones)) {
            Utils.mostrarError('No puede seleccionar género o agrupaciones cuando ha seleccionado personas');
            return false;
        }

        return true;
    },

    async cargarDatos(id) {
        Utils.mostrarLoading(true);
        try {
            const result = await PermisoService.obtenerPorId(id);
            if (result.success && result.data) {
                const data = result.data;
                const elementos = this.obtenerElementos();

                console.log('📥 Datos recibidos del backend:', data);

                // Limpiar selecciones globales ANTES de cargar
                agrupacionesSeleccionadasGlobal = [];
                personasSeleccionadasGlobal = [];

                // Cargar datos básicos
                if (elementos.id) elementos.id.value = data.idPermiso;
                if (elementos.nombre) elementos.nombre.value = data.nombre || '';
                if (elementos.diasOtorgados) elementos.diasOtorgados.value = data.diasOtorgados || 0;
                if (elementos.requiereAutorizacion) {
                    elementos.requiereAutorizacion.value = data.requiereAutorizacion ? '1' : '0';
                }

                if (elementos.paraTodosUsuarios) {
                    elementos.paraTodosUsuarios.checked = data.esParaTodosLosUsuarios || false;
                    const field = document.getElementById('aplicaFields');
                    if (field) field.style.display = data.esParaTodosLosUsuarios ? 'none' : 'block';
                }

                // Cargar género (solo si no es "para todos")
                if (!data.esParaTodosLosUsuarios && data.genero && elementos.genero) {
                    console.log('🎯 Cargando género:', data.genero);
                    elementos.genero.value = data.genero;
                } else if (elementos.genero) {
                    elementos.genero.value = '';
                }

                if (elementos.preNomina) {
                    elementos.preNomina.checked = data.preNomina || false;
                    const field = document.getElementById('claveConceptoField');
                    if (field) field.style.display = data.preNomina ? 'block' : 'none';
                    if (data.claveConcepto && elementos.claveConcepto) {
                        elementos.claveConcepto.value = data.claveConcepto;
                    }
                }

                const esRecurrente = data.esRecurrente !== null && data.esRecurrente !== undefined;
                if (elementos.esRecurrente) {
                    elementos.esRecurrente.checked = esRecurrente;
                    const field = document.getElementById('recurrenciaFields');
                    if (field) field.style.display = esRecurrente ? 'block' : 'none';
                }

                if (esRecurrente && data.esRecurrente) {
                    if (elementos.recurrencia) elementos.recurrencia.value = data.esRecurrente.recurrencia || 1;
                    if (elementos.diasAumenta) elementos.diasAumenta.value = data.esRecurrente.cuantosDiasAumentaEnLaSiguienteRecurencia || 0;
                    if (elementos.recurrenciasSaltar) elementos.recurrenciasSaltar.value = data.esRecurrente.cuantasRecurrenciaDebeSaltar || 0;
                    if (elementos.diasMaximos) elementos.diasMaximos.value = data.esRecurrente.cuantosDiasMaximosPermitidos || 0;
                    if (elementos.acumulable) elementos.acumulable.checked = data.esRecurrente.esAcumulabreParaUsuario || false;
                }

                // 🔥 Cargar agrupaciones CON VALIDACIONES
                if (data.agrupaciones && Array.isArray(data.agrupaciones)) {
                    console.log('📦 Agrupaciones recibidas:', data.agrupaciones);

                    agrupacionesSeleccionadasGlobal = data.agrupaciones
                        .filter(a => a !== null && a !== undefined)
                        .map(a => ({
                            idAgrup: a.idAgrup || a.IdAgrup || a.id || 0,
                            idAgrupNombre: a.idAgrupNombre || a.IdAgrupNombre || 0,
                            nombreAgrup: a.nombreAgrup || a.NombreAgrup || a.nombre || 'Agrupación'
                        }))
                        .filter(a => a.idAgrup !== 0);

                    if (agrupacionesSeleccionadasGlobal.length > 0) {
                        console.log('✅ Agrupaciones cargadas:', agrupacionesSeleccionadasGlobal.length);
                        ModalAgrupaciones.mostrarSeleccionadas();
                    }
                }

                // 🔥 Cargar personas CON VALIDACIONES
                if (data.usuarios && Array.isArray(data.usuarios)) {
                    console.log('👥 Usuarios recibidos:', data.usuarios);

                    personasSeleccionadasGlobal = data.usuarios
                        .filter(u => u !== null && u !== undefined)
                        .map(u => ({
                            idPersona: u.idPersona || u.IdPersona || u.id || 0,
                            nombre: u.nombre || u.Nombre || 'Sin nombre',
                            usuario: u.usuario || u.Usuario || 'Sin usuario',
                            rol: u.rol || u.Rol || '-'
                        }))
                        .filter(p => p.idPersona !== 0);

                    if (personasSeleccionadasGlobal.length > 0) {
                        console.log('✅ Personas cargadas:', personasSeleccionadasGlobal.length);
                        ModalPersonas.mostrarSeleccionadas();
                    }
                }

                // GUARDAR LOS DATOS ORIGINALES
                this.datosOriginales = {
                    esParaTodosUsuarios: data.esParaTodosLosUsuarios || false,
                    genero: data.genero || null,
                    agrupaciones: JSON.parse(JSON.stringify(agrupacionesSeleccionadasGlobal)),
                    personas: JSON.parse(JSON.stringify(personasSeleccionadasGlobal))
                };

                console.log('💾 Datos originales guardados:', this.datosOriginales);

                setTimeout(() => this.gestionarMutuaExclusion(), 100);
            }
        } catch (error) {
            console.error('❌ Error cargando datos:', error);
            Utils.mostrarError('Error al cargar datos: ' + error.message);
        } finally {
            Utils.mostrarLoading(false);
        }
    }
};

// =============================================
// FUNCIONES DE NAVEGACIÓN
// =============================================
async function abrirFormularioPermiso(id = null) {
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

    await new Promise(resolve => setTimeout(resolve, 100));

    FormularioPermiso.configurarEventos();
    await cargarGeneros();

    const titulo = document.getElementById('tituloPagina');
    const subtitulo = document.getElementById('subtituloPagina');

    if (id) {
        if (titulo) titulo.textContent = 'Editar Política de Permiso';
        if (subtitulo) subtitulo.innerHTML = 'Modificar política existente';
        await FormularioPermiso.cargarDatos(id);
    } else {
        if (titulo) titulo.textContent = 'Nueva Política de Permiso';
        if (subtitulo) subtitulo.innerHTML = 'Crear nueva política de permiso';
        FormularioPermiso.limpiar();
        agrupacionesSeleccionadasGlobal = [];
        personasSeleccionadasGlobal = [];
        ModalAgrupaciones.mostrarSeleccionadas();
        ModalPersonas.mostrarSeleccionadas();
        FormularioPermiso.gestionarMutuaExclusion();
    }
}

// Agrega esta función de diagnóstico
window.diagnosticoGenero = function () {
    const elementos = FormularioPermiso.obtenerElementos();
    const generoSelect = elementos.genero;

    console.log('=== DIAGNÓSTICO DE GÉNERO ===');
    console.log('Select de género existe:', !!generoSelect);
    console.log('Valor del select:', generoSelect?.value);
    console.log('Opciones del select:');

    if (generoSelect) {
        for (let i = 0; i < generoSelect.options.length; i++) {
            console.log(`  ${generoSelect.options[i].value} = ${generoSelect.options[i].text}`);
        }
        console.log('Selected index:', generoSelect.selectedIndex);
        console.log('Selected value:', generoSelect.options[generoSelect.selectedIndex]?.value);
        console.log('Selected text:', generoSelect.options[generoSelect.selectedIndex]?.text);
    }

    console.log('esParaTodosUsuarios:', elementos.paraTodosUsuarios?.checked);
    console.log('agrupaciones seleccionadas:', agrupacionesSeleccionadasGlobal.length);
    console.log('personas seleccionadas:', personasSeleccionadasGlobal.length);
};

window.volverATablaPermisos = async function () {
    const template = document.querySelector(CONFIG.selectores.permisosTemplate);
    const content = document.querySelector(CONFIG.selectores.configContent);
    const detail = document.querySelector(CONFIG.selectores.configDetail);

    if (template && content && detail) {
        detail.innerHTML = template.innerHTML;
        content.style.display = 'block';
        agrupacionesSeleccionadasGlobal = [];
        personasSeleccionadasGlobal = [];
        await cargarPermisos();
        configurarEventosPermisos();
    }
};

// =============================================
// CARGA DE DATOS
// =============================================
async function cargarPermisos() {
    const tbody = document.querySelector(CONFIG.selectores.tbody);
    if (!tbody) return;

    DataTableManager.destruir(CONFIG.selectores.tabla);
    TablaPermisos.renderLoading();

    try {
        const result = await PermisoService.obtenerTodos();
        const datos = result.success ? (result.data || []) : [];
        TablaPermisos.renderPermisos(datos);
    } catch (error) {
        console.error('Error cargando permisos:', error);
        TablaPermisos.renderError('Error al cargar datos');
    }
}

async function cargarGeneros() {
    try {
        console.log('🔄 Cargando géneros...');
        const result = await CatalogoService.obtenerGeneros();
        const select = document.getElementById('genero');

        console.log('Resultado géneros:', result);

        if (select && result.success && Array.isArray(result.data)) {
            select.innerHTML = '<option value="">TODOS</option>' +
                result.data.map(g => `<option value="${g.id}">${Utils.escapeHtml(g.descripcion?.toUpperCase() || '')}</option>`).join('');

            console.log('✅ Géneros cargados:', result.data.length);
            console.log('Opciones del select:', select.innerHTML);
        } else {
            console.error('❌ Error cargando géneros:', result);
        }
    } catch (error) {
        console.error('❌ Error cargando géneros:', error);
    }
}

// =============================================
// EVENTOS DE TABLA
// =============================================
function configurarEventosPermisos() {
    const btnNuevo = document.getElementById('btnNuevaPoliticaPermiso');
    if (btnNuevo) {
        const newBtn = btnNuevo.cloneNode(true);
        btnNuevo.parentNode.replaceChild(newBtn, btnNuevo);
        newBtn.onclick = (e) => { e.preventDefault(); abrirFormularioPermiso(); };
    }

    ['closeModalDeletePermiso', 'cancelarEliminarPermiso'].forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            const newEl = el.cloneNode(true);
            el.parentNode.replaceChild(newEl, el);
            newEl.onclick = () => ModalManager.cerrar(CONFIG.selectores.modalDelete);
        }
    });
}

async function sincronizarRelacionesPermiso(idPermiso, datosOriginales) {
    const elementos = FormularioPermiso.obtenerElementos();
    const esParaTodosActual = elementos.paraTodosUsuarios?.checked || false;
    const generoActual = elementos.genero?.value && elementos.genero.value !== '' ? parseInt(elementos.genero.value) : null;

    // Si no hay datos originales
    if (!datosOriginales) {
        console.warn('⚠️ No hay datos originales para comparar');
        return;
    }

    // CASO 1: Cambió a "Para todos" - Eliminar TODAS las relaciones (incluyendo género)
    if (esParaTodosActual && !datosOriginales.esParaTodosUsuarios) {

        // Eliminar género si existía
        if (datosOriginales.genero) {
            await PermisoService.eliminarRelaciones({
                idPermiso,
                genero: datosOriginales.genero
            });
        }

        // Eliminar todas las agrupaciones
        if (datosOriginales.agrupaciones && datosOriginales.agrupaciones.length > 0) {
            await PermisoService.eliminarRelaciones({
                idPermiso,
                agrupaciones: datosOriginales.agrupaciones.map(a => ({ idAgrup: a.idAgrup }))
            });
        }

        // Eliminar todas las personas
        if (datosOriginales.personas && datosOriginales.personas.length > 0) {
            await PermisoService.eliminarRelaciones({
                idPermiso,
                usuarios: datosOriginales.personas.map(p => ({ idPersona: p.idPersona }))
            });
        }
        return;
    }

    // CASO 2: Manejo de GÉNERO (usando el endpoint de relaciones)
    if (generoActual !== datosOriginales.genero) {

        // Eliminar género anterior si existía
        if (datosOriginales.genero) {
            await PermisoService.eliminarRelaciones({
                idPermiso,
                genero: datosOriginales.genero
            });
        }

        // Agregar nuevo género (si no es "Para todos")
        if (generoActual && !esParaTodosActual) {
            await PermisoService.agregarRelaciones({
                idPermiso,
                genero: generoActual
            });
        }
    }

    // CASO 3: Sincronizar AGRUPACIONES
    const agrupacionesActualesSet = new Set(agrupacionesSeleccionadasGlobal.map(a => a.idAgrup));
    const agrupacionesOriginalesSet = new Set((datosOriginales.agrupaciones || []).map(a => a.idAgrup));

    const agrupacionesParaAgregar = agrupacionesSeleccionadasGlobal.filter(a => !agrupacionesOriginalesSet.has(a.idAgrup));
    const agrupacionesParaEliminar = (datosOriginales.agrupaciones || []).filter(a => !agrupacionesActualesSet.has(a.idAgrup));

    if (agrupacionesParaAgregar.length > 0) {
        await PermisoService.agregarRelaciones({
            idPermiso,
            agrupaciones: agrupacionesParaAgregar.map(a => ({ idAgrup: a.idAgrup }))
        });
    }

    if (agrupacionesParaEliminar.length > 0) {
        await PermisoService.eliminarRelaciones({
            idPermiso,
            agrupaciones: agrupacionesParaEliminar.map(a => ({ idAgrup: a.idAgrup }))
        });
    }

    // CASO 4: Sincronizar PERSONAS
    const personasActualesSet = new Set(personasSeleccionadasGlobal.map(p => p.idPersona));
    const personasOriginalesSet = new Set((datosOriginales.personas || []).map(p => p.idPersona));

    const personasParaAgregar = personasSeleccionadasGlobal.filter(p => !personasOriginalesSet.has(p.idPersona));
    const personasParaEliminar = (datosOriginales.personas || []).filter(p => !personasActualesSet.has(p.idPersona));

    if (personasParaAgregar.length > 0) {
        await PermisoService.agregarRelaciones({
            idPermiso,
            usuarios: personasParaAgregar.map(p => ({ idPersona: p.idPersona }))
        });
    }

    if (personasParaEliminar.length > 0) {
        await PermisoService.eliminarRelaciones({
            idPermiso,
            usuarios: personasParaEliminar.map(p => ({ idPersona: p.idPersona }))
        });
    }
}

// =============================================
// GUARDAR PERMISO - VERSIÓN FUNCIONAL
// =============================================
window.guardarPermiso = async function () {
    if (!FormularioPermiso.validar()) return;

    Utils.mostrarLoading(true);
    const data = FormularioPermiso.obtenerDatos();
    const esNuevo = data.idPermiso === 0;

    // Obtener género directamente
    const generoSelect = document.getElementById('genero');
    const generoValor = generoSelect ? generoSelect.value : '';
    const tieneGenero = generoValor && generoValor !== '' && generoValor !== '0';

    try {
        let result;
        let idPermiso = data.idPermiso;

        if (esNuevo) {
            // 1. Crear permiso
            result = await PermisoService.guardar(data, true);

            if (result.success && result.data?.idPermiso) {
                idPermiso = result.data.idPermiso;

                // 2. Si tiene género, guardarlo
                if (tieneGenero && !data.esParaTodosLosUsuarios) {
                    await PermisoService.agregarRelaciones({
                        idPermiso: idPermiso,
                        genero: parseInt(generoValor)
                    });
                }

                // 3. Si tiene agrupaciones, guardarlas
                if (agrupacionesSeleccionadasGlobal.length > 0) {
                    await PermisoService.agregarRelaciones({
                        idPermiso: idPermiso,
                        agrupaciones: agrupacionesSeleccionadasGlobal.map(a => ({ idAgrup: a.idAgrup }))
                    });
                }

                // 4. Si tiene personas, guardarlas
                if (personasSeleccionadasGlobal.length > 0) {
                    await PermisoService.agregarRelaciones({
                        idPermiso: idPermiso,
                        usuarios: personasSeleccionadasGlobal.map(p => ({ idPersona: p.idPersona }))
                    });
                }

                Utils.mostrarAlerta('success', 'Éxito', 'Permiso creado correctamente');
                await window.volverATablaPermisos();
            } else {
                Utils.mostrarError(result.message || 'Error al crear permiso');
            }
        } else {
            // ACTUALIZAR: Guardar cambios básicos
            result = await PermisoService.guardar(data, false);

            if (result.success) {
                // PRIMERO: Eliminar relaciones antiguas que ya no existen

                // Eliminar género anterior si existe y cambió
                if (FormularioPermiso.datosOriginales?.genero &&
                    FormularioPermiso.datosOriginales.genero !== parseInt(generoValor)) {
                    await PermisoService.eliminarRelaciones({
                        idPermiso: idPermiso,
                        genero: FormularioPermiso.datosOriginales.genero
                    });
                }

                // Eliminar agrupaciones que ya no están
                const agrupacionesOriginales = FormularioPermiso.datosOriginales?.agrupaciones || [];
                const agrupacionesActualesIds = new Set(agrupacionesSeleccionadasGlobal.map(a => a.idAgrup));
                const agrupacionesAEliminar = agrupacionesOriginales.filter(a => !agrupacionesActualesIds.has(a.idAgrup));

                if (agrupacionesAEliminar.length > 0) {
                    await PermisoService.eliminarRelaciones({
                        idPermiso: idPermiso,
                        agrupaciones: agrupacionesAEliminar.map(a => ({ idAgrup: a.idAgrup }))
                    });
                }

                // Eliminar personas que ya no están
                const personasOriginales = FormularioPermiso.datosOriginales?.personas || [];
                const personasActualesIds = new Set(personasSeleccionadasGlobal.map(p => p.idPersona));
                const personasAEliminar = personasOriginales.filter(p => !personasActualesIds.has(p.idPersona));

                if (personasAEliminar.length > 0) {
                    await PermisoService.eliminarRelaciones({
                        idPermiso: idPermiso,
                        usuarios: personasAEliminar.map(p => ({ idPersona: p.idPersona }))
                    });
                }

                // SEGUNDO: Agregar relaciones nuevas

                // Agregar nuevo género
                if (tieneGenero && !data.esParaTodosLosUsuarios) {
                    await PermisoService.agregarRelaciones({
                        idPermiso: idPermiso,
                        genero: parseInt(generoValor)
                    });
                }

                // Agregar nuevas agrupaciones
                const agrupacionesOriginalesIds = new Set(agrupacionesOriginales.map(a => a.idAgrup));
                const agrupacionesAAgregar = agrupacionesSeleccionadasGlobal.filter(a => !agrupacionesOriginalesIds.has(a.idAgrup));

                if (agrupacionesAAgregar.length > 0) {
                    await PermisoService.agregarRelaciones({
                        idPermiso: idPermiso,
                        agrupaciones: agrupacionesAAgregar.map(a => ({ idAgrup: a.idAgrup }))
                    });
                }

                // Agregar nuevas personas
                const personasOriginalesIds = new Set(personasOriginales.map(p => p.idPersona));
                const personasAAgregar = personasSeleccionadasGlobal.filter(p => !personasOriginalesIds.has(p.idPersona));

                if (personasAAgregar.length > 0) {
                    await PermisoService.agregarRelaciones({
                        idPermiso: idPermiso,
                        usuarios: personasAAgregar.map(p => ({ idPersona: p.idPersona }))
                    });
                }

                Utils.mostrarAlerta('success', 'Éxito', 'Permiso actualizado correctamente');
                await window.volverATablaPermisos();
            } else {
                Utils.mostrarError(result.message || 'Error al actualizar permiso');
            }
        }
    } catch (error) {
        console.error('Error guardando:', error);
        Utils.mostrarError('Error de conexión: ' + (error.message || 'Desconocido'));
    } finally {
        Utils.mostrarLoading(false);
    }
};

window.limpiarFormularioPermiso = function () {
    FormularioPermiso.limpiar();
    agrupacionesSeleccionadasGlobal = [];
    personasSeleccionadasGlobal = [];
    ModalAgrupaciones.mostrarSeleccionadas();
    ModalPersonas.mostrarSeleccionadas();
    FormularioPermiso.gestionarMutuaExclusion();
};
// =============================================
// CAMBIAR ESTATUS
// =============================================
// =============================================
// CAMBIAR ESTATUS (VERSIÓN RESUMIDA)
// =============================================
window.cambiarEstatusPermiso = async function (id, nombre, estatusActual) {
    const esActivo = estatusActual;
    const accion = esActivo ? 'desactivar' : 'activar';
    const servicio = esActivo ? PermisoService.desactivar : PermisoService.activar;

    const result = await Utils.mostrarConfirmacion(
        `${accion.toUpperCase()} permiso`,
        `¿${accion} el permiso "${nombre}"?`
    );

    if (!result.isConfirmed) return;

    Utils.mostrarLoading(true);
    try {
        const response = await servicio(id);

        if (response.success) {
            Utils.mostrarAlerta('success', 'Éxito', `Permiso ${accion}do correctamente`);
            await cargarPermisos();
        } else {
            Utils.mostrarError(response.message || `Error al ${accion} el permiso`);
        }
    } catch (error) {
        console.error('Error:', error);
        Utils.mostrarError('Error de conexión');
    } finally {
        Utils.mostrarLoading(false);
    }
};

// =============================================
// FUNCIONES GLOBALES PARA MODALES
// =============================================
window.abrirModalAgrupacionesPermiso = () => ModalAgrupaciones.abrir();
window.abrirModalPersonasPermiso = () => ModalPersonas.abrir();

window.eliminarAgrupacionSeleccionadaPermiso = (id) => {
    agrupacionesSeleccionadasGlobal = agrupacionesSeleccionadasGlobal.filter(a => a.idAgrup !== id);
    ModalAgrupaciones.mostrarSeleccionadas();
    if (typeof FormularioPermiso?.gestionarMutuaExclusion === 'function') {
        FormularioPermiso.gestionarMutuaExclusion();
    }
};

window.eliminarPersonaSeleccionadaPermiso = (id) => {
    personasSeleccionadasGlobal = personasSeleccionadasGlobal.filter(p => p.idPersona !== id);
    ModalPersonas.mostrarSeleccionadas();
    if (typeof FormularioPermiso?.gestionarMutuaExclusion === 'function') {
        FormularioPermiso.gestionarMutuaExclusion();
    }
};

// =============================================
// EDITAR
// =============================================
window.editarPermiso = async (id) => {
    agrupacionesSeleccionadasGlobal = [];
    personasSeleccionadasGlobal = [];
    await abrirFormularioPermiso(id);
};

// =============================================
// INICIALIZACIÓN
// =============================================
window.initPermisos = function () {
    cargarPermisos();
    configurarEventosPermisos();
    window.limpiarFormularioPermiso();
};