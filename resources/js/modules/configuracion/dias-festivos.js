// =============================================
// CONFIGURACIÓN
// =============================================
const CONFIG = {
    selectores: {
        tabla: '#tablaDiasFestivos',
        tbody: '#diasfestivos-data',
        modalDelete: '#modalConfirmDeleteDiaFestivo',
        loading: '#diaFestivoLoading',
        configGrid: '#asistencia-cards',
        configContent: '#asistenciaContent',
        configDetail: '#asistenciaDetailContent',
        template: '#nuevoDiaFestivoTemplate',
        diasfestivosTemplate: '#diasFestivosTemplate'
    },
    endpoints: {
        diasfestivos: '/api/diasfestivos',
        relacion: '/api/diasfestivos/guardar-relaciones',
        bajarelacion: '/api/diasfestivos/eliminar-relaciones',
        bajaGenero: '/api/diasfestivos/baja-genero',
        baja: '/api/diasfestivos/baja',
        year: '/api/diasfestivos/year',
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

    mostrarConfirmacion: (titulo, texto, confirmarTexto = 'Sí, eliminar') => {
        return Swal.fire({
            title: titulo,
            text: texto,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: confirmarTexto,
            cancelButtonText: 'Cancelar'
        });
    },

    escapeHtml: (str) => {
        if (!str) return '';
        return str.replace(/[&<>]/g, function (m) {
            if (m === '&') return '&amp;';
            if (m === '<') return '&lt;';
            if (m === '>') return '&gt;';
            return m;
        });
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

        if (data && method !== 'GET') {
            options.headers['Content-Type'] = 'application/json';
            options.body = JSON.stringify(data);
        }

        try {
            const response = await fetch(url, options);
            const result = await response.json();

            // ✅ Si la respuesta NO es exitosa (400, 409, 500, etc.)
            if (!response.ok) {
                // Devolver el mensaje del backend en un formato consistente
                return {
                    success: false,
                    message: result.mensaje || result.message || `Error ${response.status}`,
                    raw: result
                };
            }

            return result;
        } catch (error) {
            console.error('Error en API:', error);
            return {
                success: false,
                message: 'Error de conexión: ' + error.message
            };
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
        if (!$table.length) return;

        if ($.fn.DataTable.isDataTable(selector)) {
            return $(selector).DataTable({ retrieve: true });
        }

        $table.DataTable({
            language: {
                url: '/js/datatables/es-ES.json',
                emptyTable: "No hay días festivos disponibles",
                zeroRecords: "No se encontraron días festivos",
                infoEmpty: "Mostrando 0 a 0 de 0 días festivos",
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
// SERVICIOS ESPECÍFICOS
// =============================================
const DiaFestivoService = {
    obtenerTodos: () => ApiService.get(CONFIG.endpoints.diasfestivos),
    obtenerPorId: (id) => ApiService.get(`${CONFIG.endpoints.diasfestivos}/${id}`),

    async guardar(data, esNuevo) {
        const url = CONFIG.endpoints.diasfestivos;
        if (esNuevo) {
            return ApiService.post(url, data);
        } else {
            return ApiService.patch(url, data);
        }
    },
    // ✅ NUEVO: Método específico para eliminar género
    eliminarGenero: (idDiaFestivo, genero = 0) => ApiService.patch(CONFIG.endpoints.bajaGenero, {
        idDiaFestivo: idDiaFestivo,
        genero: genero
    }),

    reactivar: (idDiaFestivo) => ApiService.patch(CONFIG.endpoints.diasfestivos, {
        idDiaFestivo: idDiaFestivo,
        estatus: true
    }),

    darBaja: (id) => ApiService.patch(CONFIG.endpoints.baja, { idDiaFestivo: id }),

    agregarRelaciones: (data) => ApiService.post(CONFIG.endpoints.relacion, data),

    eliminarRelaciones: (data) => ApiService.patch(CONFIG.endpoints.bajarelacion, data)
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
const TablaDiasFestivos = {
    _renderTemplate(contenido) {
        const tbody = document.querySelector(CONFIG.selectores.tbody);
        if (tbody) {
            tbody.innerHTML = `<tr><td colspan="5" class="text-center py-5">${contenido}</td></tr>`;
        }
    },

    renderLoading() {
        this._renderTemplate(`<div class="spinner-border text-primary" role="status"></div>`);
    },

    renderError(mensaje) {
        this._renderTemplate(`
            <i class="fas fa-exclamation-circle fa-3x text-muted mb-3"></i>
            <p class="text-muted">${mensaje}</p>
            <button class="btn btn-sm btn-primary" onclick="cargarDiasFestivos()">
                <i class="fas fa-sync-alt"></i> Reintentar
            </button>
        `);
    },

    renderVacio() {
        this._renderTemplate(`
            <i class="fas fa-calendar-alt fa-3x text-muted mb-3"></i>
            <p class="text-muted">No hay días festivos registrados</p>
        `);
    },

    renderDiasFestivos(dias) {
        const tbody = document.querySelector(CONFIG.selectores.tbody);
        if (!tbody) return;

        if (!dias?.length) return this.renderVacio();

        const meses = ['ENERO', 'FEBRERO', 'MARZO', 'ABRIL', 'MAYO', 'JUNIO', 'JULIO', 'AGOSTO', 'SEPTIEMBRE', 'OCTUBRE', 'NOVIEMBRE', 'DICIEMBRE'];
        const ordinales = ['PRIMER', 'SEGUNDO', 'TERCER', 'CUARTO', 'QUINTO'];
        const diasSemana = ['LUNES', 'MARTES', 'MIÉRCOLES', 'JUEVES', 'VIERNES', 'SÁBADO', 'DOMINGO'];

        tbody.innerHTML = dias.map(item => {
            const nombre = item.fechas?.[0]?.nombre || item.nombre || 'Sin nombre';
            let periodicidad = '';

            const esUnica = item.year !== null && item.year > 0;

            if (esUnica) {
                const fechaObj = item.fechas?.[0];
                if (fechaObj && fechaObj.fecha) {
                    const fechaParts = fechaObj.fecha.split('-');
                    const dia = parseInt(fechaParts[2]);
                    const mes = meses[parseInt(fechaParts[1]) - 1];
                    const anio = parseInt(fechaParts[0]);
                    periodicidad = `${dia} DE ${mes} DE ${anio} (ÚNICA)`;
                }
            } else if (item.esFechaFija) {
                periodicidad = `${item.diaMes} DE ${meses[item.mes - 1]} (RECURRENTE)`;
            } else {
                periodicidad = `${ordinales[item.ordinal - 1] || item.ordinal} ${diasSemana[item.diaSemana - 1]} DE ${meses[item.mes - 1]} (RECURRENTE)`;
            }

            let aplicaTexto = 'TODOS';
            if (!item.esParaTodosLosUsuarios) {
                if (item.usuarios?.length) {
                    aplicaTexto = `PERSONAS (${item.usuarios.length})`;
                } else if (item.agrupaciones?.length) {
                    aplicaTexto = `AGRUPACIONES (${item.agrupaciones.length})`;
                } else if (item.genero) {
                    const generosMap = { 1: 'NO ESPECIFICADO', 2: 'MASCULINO', 3: 'FEMENINO' };
                    aplicaTexto = generosMap[item.genero] || 'TODOS';
                }
            }

            return `
                <tr>
                    <td>${Utils.escapeHtml(nombre)}</td>
                    <td>${periodicidad}</td>
                    <td>${aplicaTexto}</td>
                    <td><span style="color: ${item.estatus ? '#28a745' : '#dc3545'};">${item.estatus ? 'ACTIVO' : 'INACTIVO'}</span></td>
                    <td class="text-center">
                        <div class="d-flex gap-2 justify-content-center">
                            <button class="btn-accion editar" onclick="window.editarDiaFestivo(${item.idDiaFestivo})">
                                <i class="fas fa-pencil-alt"></i>
                            </button>
                            <button class="btn-accion eliminar" onclick="window.confirmarEliminarDiaFestivo(${item.idDiaFestivo}, '${Utils.escapeHtml(nombre)}')">
                                <i class="fas fa-trash"></i>
                            </button>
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
// MODAL DE AGRUPACIONES (COMPLETO)
// =============================================
const ModalAgrupaciones = {
    agrupacionesOriginales: [],
    agrupacionesFiltradas: [],
    seleccionTemporal: [],

    async abrir() {
        this.seleccionTemporal = [...agrupacionesSeleccionadasGlobal];
        await this.cargarEnModal();
        ModalManager.abrir('#modalAgrupaciones');
    },

    async cargarEnModal() {
        const container = document.getElementById('modalAgrupacionesContainer');
        if (!container) return;

        container.innerHTML = '<div style="text-align: center; padding: 40px;"><div class="spinner-border text-primary"></div><p>Cargando agrupaciones...</p></div>';

        try {
            const result = await AgrupacionService.obtenerTodas();
            if (result.success && Array.isArray(result.data)) {
                this.agrupacionesOriginales = result.data;
                this.agrupacionesFiltradas = [...result.data];
                this.renderizar();
                this.configurarBuscador();
                this.configurarBotones();
            } else {
                container.innerHTML = '<div class="text-danger text-center">Error al cargar agrupaciones</div>';
            }
        } catch (error) {
            container.innerHTML = '<div class="text-danger text-center">Error de conexión</div>';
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

    renderizar() {
        const container = document.getElementById('modalAgrupacionesContainer');
        if (!container) return;

        if (!this.agrupacionesFiltradas.length) {
            container.innerHTML = '<div class="seleccion-empty text-center">No hay agrupaciones disponibles</div>';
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

                select.onchange = () => {
                    const span = document.getElementById(`modal_nombreAgrup_${idAgrupNombre}`);
                    if (select.value !== '0') {
                        span.innerHTML = select.options[select.selectedIndex]?.dataset.nombre || '';
                    } else {
                        span.innerHTML = 'Seleccione una opción';
                    }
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
        if (typeof FormularioDiaFestivo?.gestionarMutuaExclusion === 'function') {
            FormularioDiaFestivo.gestionarMutuaExclusion();
        }
    },

    mostrarSeleccionadas() {
        const container = document.getElementById('agrupacionesSeleccionadasContainer');
        if (!container) return;

        if (!agrupacionesSeleccionadasGlobal || agrupacionesSeleccionadasGlobal.length === 0) {
            container.innerHTML = '<div class="seleccion-empty">No hay agrupaciones seleccionadas</div>';
            return;
        }

        let html = '';
        agrupacionesSeleccionadasGlobal.forEach(a => {
            html += `
            <div class="seleccion-tag" data-agrup-id="${a.idAgrup}">
                <span><i class="fas fa-layer-group"></i> ${Utils.escapeHtml(a.nombreAgrup)}</span>
                <button class="btn-remove-tag" onclick="window.eliminarAgrupacionSeleccionada(${a.idAgrup})">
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
        if (typeof FormularioDiaFestivo?.gestionarMutuaExclusion === 'function') {
            FormularioDiaFestivo.gestionarMutuaExclusion();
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
// FORMULARIO DÍA FESTIVO
// =============================================
const FormularioDiaFestivo = {
    datosOriginales: null,

    obtenerElementos() {
        return {
            id: document.getElementById('idDiaFestivo'),
            nombre: document.getElementById('nombreDiaFestivo'),
            tipoFijo: document.getElementById('tipoFijo'),
            tipoVariable: document.getElementById('tipoVariable'),
            tipoUnica: document.getElementById('tipoUnica'),
            mesFijo: document.getElementById('mesFijo'),
            mesVariable: document.getElementById('mesVariable'),
            diaMes: document.getElementById('diaMes'),
            ordinal: document.getElementById('ordinal'),
            diaSemana: document.getElementById('diaSemana'),
            fechaUnica: document.getElementById('fechaUnica'),
            recurrente: document.getElementById('recurrente'),
            paraTodosUsuarios: document.getElementById('paraTodosUsuarios'),
            genero: document.getElementById('genero'),
            estatus: document.getElementById('estatus')
        };
    },

    configurarEventos() {
        const elementos = this.obtenerElementos();

        const backBtn = document.getElementById('backToDiasFestivosFromTemplate');
        if (backBtn) {
            backBtn.onclick = (e) => { e.preventDefault(); window.volverATablaDiasFestivos(); };
        }

        const limpiarBtn = document.getElementById('limpiarFormularioDiaFestivo');
        if (limpiarBtn) {
            limpiarBtn.onclick = (e) => {
                e.preventDefault();
                this.limpiar();
                agrupacionesSeleccionadasGlobal = [];
                personasSeleccionadasGlobal = [];
                ModalAgrupaciones.mostrarSeleccionadas();
                ModalPersonas.mostrarSeleccionadas();
                this.gestionarMutuaExclusion();
            };
        }

        const guardarBtn = document.getElementById('btnGuardarDiaFestivo');
        if (guardarBtn) {
            guardarBtn.onclick = (e) => { e.preventDefault(); window.guardarDiaFestivo(); };
        }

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

        if (elementos.genero) {
            elementos.genero.onchange = () => this.gestionarMutuaExclusion();
        }

        if (elementos.tipoFijo) elementos.tipoFijo.onchange = () => this.cambiarTipoFecha('fijo');
        if (elementos.tipoVariable) elementos.tipoVariable.onchange = () => this.cambiarTipoFecha('variable');
        if (elementos.tipoUnica) elementos.tipoUnica.onchange = () => this.cambiarTipoFecha('unica');
    },

    cambiarTipoFecha(tipo) {
        const fijos = document.getElementById('camposFechaFija');
        const variables = document.getElementById('camposFechaVariable');
        const unicos = document.getElementById('camposFechaUnica');
        const recurrenteInput = document.getElementById('recurrente');

        if (fijos) fijos.style.display = tipo === 'fijo' ? 'block' : 'none';
        if (variables) variables.style.display = tipo === 'variable' ? 'block' : 'none';
        if (unicos) unicos.style.display = tipo === 'unica' ? 'block' : 'none';

        if (recurrenteInput) {
            recurrenteInput.value = tipo === 'unica' ? 'false' : 'true';
        }
    },

    gestionarMutuaExclusion() {
        const elementos = this.obtenerElementos();
        const checkTodos = elementos.paraTodosUsuarios?.checked || false;
        const generoValue = elementos.genero?.value || '';
        const tieneGenero = generoValue !== '' && generoValue !== '0';
        const tieneAgrupaciones = agrupacionesSeleccionadasGlobal.length > 0;
        const tienePersonas = personasSeleccionadasGlobal.length > 0;

        const btnAgrupaciones = document.getElementById('btnSeleccionarAgrupaciones');
        const btnPersonas = document.getElementById('btnSeleccionarPersonas');

        if (checkTodos) {
            if (elementos.genero) elementos.genero.disabled = true;
            if (btnAgrupaciones) {
                btnAgrupaciones.disabled = true;
                btnAgrupaciones.style.opacity = '0.5';
            }
            if (btnPersonas) {
                btnPersonas.disabled = true;
                btnPersonas.style.opacity = '0.5';
            }
            return;
        }

        if (elementos.genero) elementos.genero.disabled = false;
        if (btnAgrupaciones) {
            btnAgrupaciones.disabled = false;
            btnAgrupaciones.style.opacity = '1';
        }
        if (btnPersonas) {
            btnPersonas.disabled = false;
            btnPersonas.style.opacity = '1';
        }

        if (tieneGenero) {
            if (btnAgrupaciones) {
                btnAgrupaciones.disabled = true;
                btnAgrupaciones.style.opacity = '0.5';
            }
            if (btnPersonas) {
                btnPersonas.disabled = true;
                btnPersonas.style.opacity = '0.5';
            }
            if (tieneAgrupaciones) {
                agrupacionesSeleccionadasGlobal = [];
                ModalAgrupaciones.mostrarSeleccionadas();
            }
            if (tienePersonas) {
                personasSeleccionadasGlobal = [];
                ModalPersonas.mostrarSeleccionadas();
            }
        } else if (tieneAgrupaciones) {
            if (elementos.genero) {
                elementos.genero.disabled = true;
                elementos.genero.value = '';
            }
            if (btnPersonas) {
                btnPersonas.disabled = true;
                btnPersonas.style.opacity = '0.5';
            }
            if (tienePersonas) {
                personasSeleccionadasGlobal = [];
                ModalPersonas.mostrarSeleccionadas();
            }
        } else if (tienePersonas) {
            if (elementos.genero) {
                elementos.genero.disabled = true;
                elementos.genero.value = '';
            }
            if (btnAgrupaciones) {
                btnAgrupaciones.disabled = true;
                btnAgrupaciones.style.opacity = '0.5';
            }
            if (tieneAgrupaciones) {
                agrupacionesSeleccionadasGlobal = [];
                ModalAgrupaciones.mostrarSeleccionadas();
            }
        }
    },

    limpiar() {
        const elementos = this.obtenerElementos();

        if (elementos.nombre) elementos.nombre.value = '';
        if (elementos.mesFijo) elementos.mesFijo.value = '';
        if (elementos.mesVariable) elementos.mesVariable.value = '';
        if (elementos.diaMes) elementos.diaMes.value = '1';
        if (elementos.ordinal) elementos.ordinal.value = '';
        if (elementos.diaSemana) elementos.diaSemana.value = '';
        if (elementos.genero) elementos.genero.value = '';
        if (elementos.fechaUnica) elementos.fechaUnica.value = '';
        if (elementos.recurrente) elementos.recurrente.value = 'true';
        if (elementos.paraTodosUsuarios) elementos.paraTodosUsuarios.checked = true;
        if (elementos.estatus) elementos.estatus.checked = true;
        if (elementos.id) elementos.id.value = '0';
        if (elementos.tipoFijo) elementos.tipoFijo.checked = true;

        this.cambiarTipoFecha('fijo');

        const field = document.getElementById('aplicaFields');
        if (field) field.style.display = 'none';
    },

    obtenerDatos() {
        const elementos = this.obtenerElementos();
        const tipo = elementos.tipoFijo?.checked ? 'fijo' : (elementos.tipoVariable?.checked ? 'variable' : 'unica');
        const esFechaFija = tipo === 'fijo';
        const esUnica = tipo === 'unica';
        const esRecurrente = !esUnica;

        // Base con valores por defecto
        const data = {
            idDiaFestivo: parseInt(elementos.id?.value || '0'),
            nombre: elementos.nombre?.value?.trim() || '',
            esParaTodosLosUsuarios: elementos.paraTodosUsuarios?.checked || false,
            esFechaFija: esFechaFija,      // true si es fijo, false si es variable o única
            recurrente: esRecurrente,       // true si es fijo o variable, false si es única
            estatus: elementos.estatus?.checked || true,
            // Valores por defecto
            mes: 0,
            diaMes: 0,
            ordinal: 0,
            diaSemana: 0,
            year: null,
            genero: null,
            agrupaciones: null,
            usuarios: null
        };

        // Asignar valores según el tipo
        if (esUnica && elementos.fechaUnica?.value) {
            const fechaCompleta = elementos.fechaUnica.value;
            const partes = fechaCompleta.split('-');
            data.year = parseInt(partes[0]);
            data.mes = parseInt(partes[1]);
            data.diaMes = parseInt(partes[2]);
            data.esFechaFija = true;  // Las fechas únicas son tratadas como fijas
        }
        else if (esFechaFija) {
            data.mes = parseInt(elementos.mesFijo?.value || '0');
            data.diaMes = parseInt(elementos.diaMes?.value || '0');
            // ordinal, diaSemana, year ya están en 0/null
        }
        else {
            // Fecha variable
            data.mes = parseInt(elementos.mesVariable?.value || '0');
            data.ordinal = parseInt(elementos.ordinal?.value || '0');
            data.diaSemana = parseInt(elementos.diaSemana?.value || '0');
            // diaMes ya está en 0, year en null
        }

        // SOLO para nuevos (id === 0) se envían las relaciones
        if (data.idDiaFestivo === 0 && !data.esParaTodosLosUsuarios) {
            if (elementos.genero?.value && elementos.genero.value !== '') {
                data.genero = parseInt(elementos.genero.value);
            } else if (agrupacionesSeleccionadasGlobal.length > 0) {
                data.agrupaciones = agrupacionesSeleccionadasGlobal.map(a => ({ idAgrup: a.idAgrup }));
            } else if (personasSeleccionadasGlobal.length > 0) {
                data.usuarios = personasSeleccionadasGlobal.map(p => ({ idPersona: p.idPersona }));
            }
        }

        return data;
    },

    validar() {
        const elementos = this.obtenerElementos();

        if (!elementos.nombre?.value?.trim()) {
            Utils.mostrarAlerta('error', 'Campo requerido', 'La descripción es obligatoria');
            return false;
        }

        const tipo = elementos.tipoFijo?.checked ? 'fijo' : (elementos.tipoVariable?.checked ? 'variable' : 'unica');

        if (tipo === 'unica') {
            if (!elementos.fechaUnica?.value) {
                Utils.mostrarAlerta('error', 'Campo requerido', 'Seleccione una fecha única');
                return false;
            }
            return true;
        }

        if (tipo === 'fijo') {
            const mes = elementos.mesFijo?.value;
            if (!mes || mes === '0') {
                Utils.mostrarAlerta('error', 'Campo requerido', 'Seleccione un mes');
                return false;
            }
            const dia = parseInt(elementos.diaMes?.value || '0');
            if (dia < 1 || dia > 31) {
                Utils.mostrarAlerta('error', 'Campo requerido', 'Ingrese un día válido (1-31)');
                return false;
            }
        } else if (tipo === 'variable') {
            const mes = elementos.mesVariable?.value;
            if (!mes || mes === '0') {
                Utils.mostrarAlerta('error', 'Campo requerido', 'Seleccione un mes');
                return false;
            }
            const ordinal = elementos.ordinal?.value;
            if (!ordinal || ordinal === '0') {
                Utils.mostrarAlerta('error', 'Campo requerido', 'Seleccione la semana del mes');
                return false;
            }
            const diaSemana = elementos.diaSemana?.value;
            if (!diaSemana || diaSemana === '0') {
                Utils.mostrarAlerta('error', 'Campo requerido', 'Seleccione el día de la semana');
                return false;
            }
        }

        return true;
    },

    async cargarDatos(id) {
        Utils.mostrarLoading(true);
        try {
            const result = await DiaFestivoService.obtenerPorId(id);
            if (result.success && result.data) {
                const data = result.data;
                const elementos = this.obtenerElementos();

                // Datos básicos
                if (elementos.id) elementos.id.value = data.idDiaFestivo;
                if (elementos.nombre) elementos.nombre.value = data.fechas?.[0]?.nombre || data.nombre || '';

                // Tipo de fecha
                const esUnica = data.year !== null && data.year > 0;

                if (esUnica && data.year) {
                    if (elementos.tipoUnica) elementos.tipoUnica.checked = true;
                    this.cambiarTipoFecha('unica');
                    const fechaStr = `${data.year}-${String(data.mes).padStart(2, '0')}-${String(data.diaMes).padStart(2, '0')}`;
                    if (elementos.fechaUnica) elementos.fechaUnica.value = fechaStr;
                } else if (data.esFechaFija) {
                    if (elementos.tipoFijo) elementos.tipoFijo.checked = true;
                    this.cambiarTipoFecha('fijo');
                    if (elementos.mesFijo) elementos.mesFijo.value = data.mes;
                    if (elementos.diaMes) elementos.diaMes.value = data.diaMes;
                } else {
                    if (elementos.tipoVariable) elementos.tipoVariable.checked = true;
                    this.cambiarTipoFecha('variable');
                    if (elementos.mesVariable) elementos.mesVariable.value = data.mes;
                    if (elementos.ordinal) elementos.ordinal.value = data.ordinal;
                    if (elementos.diaSemana) elementos.diaSemana.value = data.diaSemana;
                }

                if (elementos.recurrente) elementos.recurrente.value = esUnica ? 'false' : 'true';
                if (elementos.paraTodosUsuarios) elementos.paraTodosUsuarios.checked = data.esParaTodosLosUsuarios || false;
                if (elementos.estatus) elementos.estatus.checked = data.estatus !== false;

                const field = document.getElementById('aplicaFields');
                if (field) field.style.display = data.esParaTodosLosUsuarios ? 'none' : 'block';

                // 🔥 CORREGIDO: Cargar género solo si existe y es válido
                if (elementos.genero) {
                    // Limpiar primero
                    elementos.genero.value = '';

                    // Solo cargar si hay género válido
                    if (data.genero && (data.genero === 1 || data.genero === 2 || data.genero === 3)) {
                        elementos.genero.value = data.genero;
                        console.log('✅ Género cargado correctamente:', data.genero);
                    } else {
                        console.log('ℹ️ No hay género para cargar');
                    }
                }

                // Cargar agrupaciones
                if (data.agrupaciones?.length) {
                    agrupacionesSeleccionadasGlobal = data.agrupaciones.map(a => ({
                        idAgrup: a.idAgrup,
                        idAgrupNombre: a.idAgrupNombre,
                        nombreAgrup: a.nombreAgrup || a.nombre || 'Agrupación'
                    }));
                    ModalAgrupaciones.mostrarSeleccionadas();
                } else {
                    agrupacionesSeleccionadasGlobal = [];
                    ModalAgrupaciones.mostrarSeleccionadas();
                }

                // Cargar personas
                if (data.usuarios?.length) {
                    personasSeleccionadasGlobal = data.usuarios.map(u => ({
                        idPersona: u.idPersona,
                        nombre: u.nombre,
                        usuario: u.usuario,
                        rol: u.rol
                    }));
                    ModalPersonas.mostrarSeleccionadas();
                } else {
                    personasSeleccionadasGlobal = [];
                    ModalPersonas.mostrarSeleccionadas();
                }

                // Guardar datos originales
                this.datosOriginales = {
                    esParaTodosUsuarios: data.esParaTodosLosUsuarios || false,
                    genero: data.genero || null,
                    agrupaciones: JSON.parse(JSON.stringify(agrupacionesSeleccionadasGlobal)),
                    personas: JSON.parse(JSON.stringify(personasSeleccionadasGlobal))
                };

                setTimeout(() => this.gestionarMutuaExclusion(), 100);
            }
        } catch (error) {
            console.error('Error cargando datos:', error);
            Utils.mostrarError('Error al cargar datos');
        } finally {
            Utils.mostrarLoading(false);
        }
    }
};

// =============================================
// FUNCIONES GLOBALES
// =============================================
window.abrirModalAgrupaciones = () => ModalAgrupaciones.abrir();
window.abrirModalPersonas = () => ModalPersonas.abrir();
window.eliminarAgrupacionSeleccionada = (id) => {
    console.log('Eliminando agrupación con ID:', id); // Debug
    console.log('Agrupaciones actuales:', agrupacionesSeleccionadasGlobal);

    // 🔥 FILTRAR CORRECTAMENTE POR ID
    agrupacionesSeleccionadasGlobal = agrupacionesSeleccionadasGlobal.filter(a => a.idAgrup !== id);

    console.log('Agrupaciones después de eliminar:', agrupacionesSeleccionadasGlobal);

    // Actualizar la vista
    ModalAgrupaciones.mostrarSeleccionadas();

    // Actualizar la mutua exclusión
    if (typeof FormularioDiaFestivo?.gestionarMutuaExclusion === 'function') {
        FormularioDiaFestivo.gestionarMutuaExclusion();
    }
};

window.eliminarPersonaSeleccionada = (id) => {
    personasSeleccionadasGlobal = personasSeleccionadasGlobal.filter(p => p.idPersona !== id);
    ModalPersonas.mostrarSeleccionadas();
    FormularioDiaFestivo.gestionarMutuaExclusion();
};

window.editarDiaFestivo = async (id) => {
    agrupacionesSeleccionadasGlobal = [];
    personasSeleccionadasGlobal = [];
    await abrirFormularioDiaFestivo(id);
};

window.confirmarEliminarDiaFestivo = (id, nombre) => {
    const modal = document.querySelector(CONFIG.selectores.modalDelete);
    const span = document.getElementById('diaFestivoEliminar');
    if (modal && span) {
        span.textContent = nombre;
        modal.dataset.id = id;
        ModalManager.abrir(CONFIG.selectores.modalDelete);
    }
};

async function eliminarDiaFestivo() {
    const modal = document.querySelector(CONFIG.selectores.modalDelete);
    const id = modal?.dataset.id;
    if (!id) return;

    Utils.mostrarLoading(true);
    ModalManager.cerrar(CONFIG.selectores.modalDelete);

    try {
        const result = await DiaFestivoService.darBaja(parseInt(id));

        if (result.success === true) {
            Utils.mostrarAlerta('success', 'Eliminado', 'Día festivo eliminado correctamente');
            await cargarDiasFestivos();
        } else {
            // ✅ EXTRAER EL MENSAJE REAL
            let errorMsg = 'No se pudo eliminar';

            if (result.message) {
                const match = result.message.match(/\\"mensaje\\":\\"([^\\"]+)\\"/);
                if (match && match[1]) {
                    errorMsg = match[1];
                } else {
                    errorMsg = result.message;
                }
            } else if (result.mensaje) {
                errorMsg = result.mensaje;
            }

            Utils.mostrarError(errorMsg);
        }
    } catch (error) {
        console.error('Error eliminando:', error);
        Utils.mostrarError(error.message || 'Error de conexión');
    } finally {
        Utils.mostrarLoading(false);
    }
}

window.guardarDiaFestivo = async () => {
    if (!FormularioDiaFestivo.validar()) return;

    Utils.mostrarLoading(true);
    const data = FormularioDiaFestivo.obtenerDatos();
    const esNuevo = data.idDiaFestivo === 0;

    try {
        let result;

        if (esNuevo) {
            result = await DiaFestivoService.guardar(data, true);
        } else {
            const dataParaEnviar = {
                idDiaFestivo: data.idDiaFestivo,
                nombre: data.nombre,
                esParaTodosLosUsuarios: data.esParaTodosLosUsuarios,
                esFechaFija: data.esFechaFija,
                recurrente: data.recurrente,
                estatus: data.estatus,
                mes: data.mes,
                diaMes: data.diaMes || 0,
                ordinal: data.ordinal || 0,
                diaSemana: data.diaSemana || 0,
                year: data.year || null
            };
            result = await DiaFestivoService.guardar(dataParaEnviar, false);
        }

        if (result.success === true || result.data?.idDiaFestivo || result.idDiaFestivo) {
            const id = result.data?.idDiaFestivo || result.idDiaFestivo || data.idDiaFestivo;

            if (!esNuevo) {
                await sincronizarRelaciones(id, FormularioDiaFestivo.datosOriginales);
            }

            Utils.mostrarAlerta('success', 'Éxito', esNuevo ? 'Guardado correctamente' : 'Actualizado correctamente');
            await window.volverATablaDiasFestivos();
        } else {
            // ✅ EXTRAER EL MENSAJE REAL DEL STRING JSON
            let errorMsg = 'Error al guardar';

            if (result.message) {
                // Intentar extraer el mensaje dentro del string JSON
                const match = result.message.match(/\\"mensaje\\":\\"([^\\"]+)\\"/);
                if (match && match[1]) {
                    errorMsg = match[1];
                } else {
                    errorMsg = result.message;
                }
            } else if (result.mensaje) {
                errorMsg = result.mensaje;
            }

            Utils.mostrarError(errorMsg);
        }
    } catch (error) {
        console.error('Error guardando:', error);
        Utils.mostrarError(error.message || 'Error de conexión');
    } finally {
        Utils.mostrarLoading(false);
    }
};

window.volverATablaDiasFestivos = async () => {
    const template = document.querySelector(CONFIG.selectores.diasfestivosTemplate);
    const content = document.querySelector(CONFIG.selectores.configContent);
    const detail = document.querySelector(CONFIG.selectores.configDetail);

    if (template && content && detail) {
        detail.innerHTML = template.innerHTML;
        content.style.display = 'block';
        agrupacionesSeleccionadasGlobal = [];
        personasSeleccionadasGlobal = [];
        await cargarDiasFestivos();
        configurarEventosDiasFestivos();
    }
};

async function sincronizarRelaciones(idDiaFestivo, datosOriginales) {
    const elementos = FormularioDiaFestivo.obtenerElementos();
    const esParaTodosActual = elementos.paraTodosUsuarios?.checked || false;
    const generoActual = elementos.genero?.value && elementos.genero.value !== '' ? parseInt(elementos.genero.value) : null;

    // Verificar si hay agrupaciones o personas seleccionadas
    const tieneAgrupaciones = agrupacionesSeleccionadasGlobal.length > 0;
    const tienePersonas = personasSeleccionadasGlobal.length > 0;

    // CASO 1: Cambió a "Para todos" - Eliminar TODAS las relaciones
    if (esParaTodosActual && !datosOriginales.esParaTodosUsuarios) {
        // Eliminar género si existía
        if (datosOriginales.genero) {
            await DiaFestivoService.eliminarGenero(idDiaFestivo, 0);
            // Reactivar inmediatamente después de eliminar género
            await DiaFestivoService.reactivar(idDiaFestivo);
        }
        // Eliminar todas las agrupaciones
        if (datosOriginales.agrupaciones?.length) {
            for (const agrup of datosOriginales.agrupaciones) {
                await DiaFestivoService.eliminarRelaciones({
                    idDiaFestivo,
                    agrupaciones: [{ idAgrup: agrup.idAgrup }]
                });
            }
        }
        // Eliminar todas las personas
        if (datosOriginales.personas?.length) {
            for (const persona of datosOriginales.personas) {
                await DiaFestivoService.eliminarRelaciones({
                    idDiaFestivo,
                    usuarios: [{ idPersona: persona.idPersona }]
                });
            }
        }
        return;
    }

    // 🔥 CASO ESPECIAL: Si ahora tiene agrupaciones/personas pero antes tenía género
    if ((tieneAgrupaciones || tienePersonas) && datosOriginales.genero) {
        // PASO 1: Eliminar el género (esto da de baja el día)
        console.log('Eliminando género anterior con ID:', idDiaFestivo);
        await DiaFestivoService.eliminarGenero(idDiaFestivo, 0);

        // PASO 2: Reactivar el día inmediatamente
        console.log('Reactivando día festivo ID:', idDiaFestivo);
        await DiaFestivoService.reactivar(idDiaFestivo);
    }

    // CASO 2: Cambio de género (solo si no hay agrupaciones/personas)
    if (generoActual !== datosOriginales.genero && !tieneAgrupaciones && !tienePersonas) {
        // PRIMERO: Eliminar género anterior si existía
        if (datosOriginales.genero) {
            await DiaFestivoService.eliminarGenero(idDiaFestivo, 0);
            // Reactivar después de eliminar género
            await DiaFestivoService.reactivar(idDiaFestivo);
        }
        // LUEGO: Agregar nuevo género
        if (generoActual) {
            await DiaFestivoService.agregarRelaciones({ idDiaFestivo, genero: generoActual });
        }
    }

    // CASO 3: Agrupaciones - Sincronizar una por una
    const agrupacionesActuales = new Set(agrupacionesSeleccionadasGlobal.map(a => a.idAgrup));
    const agrupacionesOriginalesSet = new Set((datosOriginales.agrupaciones || []).map(a => a.idAgrup));

    const agrupacionesParaAgregar = agrupacionesSeleccionadasGlobal.filter(a => !agrupacionesOriginalesSet.has(a.idAgrup));
    const agrupacionesParaEliminar = (datosOriginales.agrupaciones || []).filter(a => !agrupacionesActuales.has(a.idAgrup));

    // Eliminar agrupaciones que ya no están (una por una)
    for (const agrup of agrupacionesParaEliminar) {
        console.log('Eliminando agrupación:', agrup.idAgrup);
        await DiaFestivoService.eliminarRelaciones({
            idDiaFestivo,
            agrupaciones: [{ idAgrup: agrup.idAgrup }]
        });
    }

    // Agregar nuevas agrupaciones (una por una)
    for (const agrup of agrupacionesParaAgregar) {
        console.log('Agregando agrupación:', agrup.idAgrup);
        await DiaFestivoService.agregarRelaciones({
            idDiaFestivo,
            agrupaciones: [{ idAgrup: agrup.idAgrup }]
        });
    }

    // CASO 4: Personas - Sincronizar una por una
    const personasActuales = new Set(personasSeleccionadasGlobal.map(p => p.idPersona));
    const personasOriginalesSet = new Set((datosOriginales.personas || []).map(p => p.idPersona));

    const personasParaAgregar = personasSeleccionadasGlobal.filter(p => !personasOriginalesSet.has(p.idPersona));
    const personasParaEliminar = (datosOriginales.personas || []).filter(p => !personasActuales.has(p.idPersona));

    // Eliminar personas que ya no están (una por una)
    for (const persona of personasParaEliminar) {
        console.log('Eliminando persona:', persona.idPersona);
        await DiaFestivoService.eliminarRelaciones({
            idDiaFestivo,
            usuarios: [{ idPersona: persona.idPersona }]
        });
    }

    // Agregar nuevas personas (una por una)
    for (const persona of personasParaAgregar) {
        console.log('Agregando persona:', persona.idPersona);
        await DiaFestivoService.agregarRelaciones({
            idDiaFestivo,
            usuarios: [{ idPersona: persona.idPersona }]
        });
    }
}

async function abrirFormularioDiaFestivo(id = null) {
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

    FormularioDiaFestivo.configurarEventos();
    await cargarGeneros();

    const titulo = document.getElementById('tituloPagina');
    const subtitulo = document.getElementById('subtituloPagina');

    if (id) {
        if (titulo) titulo.textContent = 'Editar Día Festivo';
        if (subtitulo) subtitulo.innerHTML = 'Modificar día festivo existente';
        await FormularioDiaFestivo.cargarDatos(id);
    } else {
        if (titulo) titulo.textContent = 'Nuevo Día Festivo';
        if (subtitulo) subtitulo.innerHTML = 'Crear nuevo día festivo';
        FormularioDiaFestivo.limpiar();
        agrupacionesSeleccionadasGlobal = [];
        personasSeleccionadasGlobal = [];
        ModalAgrupaciones.mostrarSeleccionadas();
        ModalPersonas.mostrarSeleccionadas();
        FormularioDiaFestivo.gestionarMutuaExclusion();
    }
}

async function cargarGeneros() {
    try {
        const result = await CatalogoService.obtenerGeneros();
        const select = document.getElementById('genero');
        if (select && result.success && Array.isArray(result.data)) {
            select.innerHTML = '<option value="">TODOS</option>' +
                result.data.map(g => `<option value="${g.id}">${Utils.escapeHtml(g.descripcion?.toUpperCase() || '')}</option>`).join('');
        }
    } catch (error) {
        console.error('Error cargando géneros:', error);
    }
}

async function cargarDiasFestivos() {
    const tbody = document.querySelector(CONFIG.selectores.tbody);
    if (!tbody) return;

    DataTableManager.destruir(CONFIG.selectores.tabla);
    TablaDiasFestivos.renderLoading();

    try {
        const result = await DiaFestivoService.obtenerTodos();
        const datos = (result.success && Array.isArray(result.data)) ? result.data : [];
        TablaDiasFestivos.renderDiasFestivos(datos);
    } catch (error) {
        TablaDiasFestivos.renderError('Error al cargar datos');
    }
}

function configurarEventosDiasFestivos() {
    const btnNuevo = document.getElementById('btnNuevoDiaFestivo');
    if (btnNuevo) {
        const newBtn = btnNuevo.cloneNode(true);
        btnNuevo.parentNode.replaceChild(newBtn, btnNuevo);
        newBtn.onclick = (e) => { e.preventDefault(); abrirFormularioDiaFestivo(); };
    }

    const closeModalBtn = document.getElementById('closeModalDeleteDiaFestivo');
    if (closeModalBtn) {
        const newBtn = closeModalBtn.cloneNode(true);
        closeModalBtn.parentNode.replaceChild(newBtn, closeModalBtn);
        newBtn.onclick = () => ModalManager.cerrar(CONFIG.selectores.modalDelete);
    }

    const cancelarBtn = document.getElementById('cancelarEliminarDiaFestivo');
    if (cancelarBtn) {
        const newBtn = cancelarBtn.cloneNode(true);
        cancelarBtn.parentNode.replaceChild(newBtn, cancelarBtn);
        newBtn.onclick = () => ModalManager.cerrar(CONFIG.selectores.modalDelete);
    }

    const confirmarBtn = document.getElementById('confirmarEliminarDiaFestivo');
    if (confirmarBtn) {
        const newBtn = confirmarBtn.cloneNode(true);
        confirmarBtn.parentNode.replaceChild(newBtn, confirmarBtn);
        newBtn.onclick = eliminarDiaFestivo;
    }
}

// Inicialización
window.initDiasFestivos = () => {
    cargarDiasFestivos();
    configurarEventosDiasFestivos();
};

// Exportar funciones necesarias globalmente
window.cargarDiasFestivos = cargarDiasFestivos;
window.volverATablaDiasFestivos = window.volverATablaDiasFestivos;
window.editarDiaFestivo = window.editarDiaFestivo;
window.confirmarEliminarDiaFestivo = window.confirmarEliminarDiaFestivo;