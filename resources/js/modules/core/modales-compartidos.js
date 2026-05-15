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
// API SERVICE CORREGIDO
// =============================================
const ApiService = {
    getToken: () => document.querySelector('meta[name="csrf-token"]')?.content,

    async request(url, method = 'GET', data = null) {
        const options = {
            method,
            headers: {
                'X-CSRF-TOKEN': this.getToken(),
                'Accept': 'application/json'
            }
        };

        if (data) {
            options.headers['Content-Type'] = 'application/json';
            options.body = JSON.stringify(data);
        }

        try {
            const response = await fetch(url, options);
            return await response.json();
        } catch (error) {
            console.error('Error en API:', error);
            return { success: false, message: 'Error de conexión' };
        }
    },

    get: function (url) {
        return this.request(url);
    },

    post: function (url, data) {
        return this.request(url, 'POST', data);
    }
};

// =============================================
// SERVICIOS COMPARTIDOS
// =============================================
const PersonaService = {
    obtenerTodos: (page = 0, busqueda = '') => {
        // Si NO hay búsqueda, usar endpoint de listar todos
        if (!busqueda || busqueda.trim() === '') {
            return ApiService.get('/api/personas/buscar/usuarios?page=' + page + '&size=10');
        }

        // Si SÍ hay búsqueda, usar la ruta que SÍ existe en Laravel
        return ApiService.get('/api/personas/buscar/usuarios/por-nombre?page=' + page + '&size=10&nombre=' + encodeURIComponent(busqueda));
    }
};

const AgrupacionService = {
    obtenerTodas: () => ApiService.get('/api/agrupaciones'),
    obtenerElementos: (idAgrupNombre) => ApiService.get(`/api/agrupaciones/${idAgrupNombre}`)
};

// =============================================
// FUNCIÓN PARA LLAMAR GESTIÓN DE MUTUA EXCLUSIÓN
// =============================================
function llamarGestionMutuaExclusion() {
    // Intentar con la variable global
    if (typeof window.FormularioDiaFestivo !== 'undefined' && window.FormularioDiaFestivo && typeof window.FormularioDiaFestivo.gestionarMutuaExclusion === 'function') {
        window.FormularioDiaFestivo.gestionarMutuaExclusion();
    }
    // Intentar con la variable del objeto FormularioDiaFestivo
    else if (typeof FormularioDiaFestivo !== 'undefined' && FormularioDiaFestivo && typeof FormularioDiaFestivo.gestionarMutuaExclusion === 'function') {
        FormularioDiaFestivo.gestionarMutuaExclusion();
    }
    console.log('🔄 Verificando mutua exclusión');
}

// =============================================
// MODAL PERSONAS
// =============================================
const ModalPersonasCompartido = {
    paginaActual: 0,
    totalPaginas: 1,
    busquedaActual: '',

    async cargarEnModal() {
        const container = document.getElementById('personas-list');
        if (!container) return;

        this.paginaActual = 0;
        this.busquedaActual = '';
        await this.cargarPagina();
        this.configurarBuscador();
        this.configurarBotones();
    },

    async cargarPagina() {
        const container = document.getElementById('personas-list');
        if (!container) return;

        container.innerHTML = '<tr><td colspan="4" class="text-center py-4"><div class="spinner-border text-primary"></div><p class="mt-2">Cargando personas...</p></td></tr>';

        try {
            const result = await PersonaService.obtenerTodos(this.paginaActual, this.busquedaActual);

            let usuarios = [];
            let totalPaginas = 0;

            if (result.success && result.data) {
                usuarios = result.data;
                totalPaginas = result.pagination?.totalPaginas || result.totalPaginas || 1;
            } else if (result.data && Array.isArray(result.data)) {
                usuarios = result.data;
                totalPaginas = result.totalPaginas || 1;
            }

            this.totalPaginas = totalPaginas;

            if (usuarios.length === 0) {
                container.innerHTML = '<tr><td colspan="4" class="text-center py-4 text-muted">No se encontraron personas</td</tr>';
                return;
            }

            let html = '';
            usuarios.forEach(p => {
                const seleccionada = window.personasSeleccionadasGlobal?.some(sp => sp.idPersona === p.idPersona);
                html += `
                    <tr class="${seleccionada ? 'selected' : ''}" data-id="${p.idPersona}">
                        <td class="text-center">
                            <input type="checkbox" class="persona-checkbox" 
                                   value="${p.idPersona}" 
                                   data-persona='${JSON.stringify(p).replace(/'/g, "&apos;")}' 
                                   ${seleccionada ? 'checked' : ''}>
                         </td>
                         <td>${escapeHtml(p.usuario || '-')}</td>
                         <td>${escapeHtml(p.nombre || 'Sin nombre')}</td>
                         <td>${escapeHtml(p.rol || '-')}</td>
                     </tr>
                `;
            });

            // Agregar paginación
            html += `
                <tr>
                    <td colspan="4" class="text-center py-3">
                        <div class="d-flex justify-content-center gap-2 align-items-center">
                            <button class="btn-paginacion" id="btnAnteriorPersonas" ${this.paginaActual === 0 ? 'disabled' : ''}>
                                <i class="fas fa-chevron-left"></i> Anterior
                            </button>
                            <span class="mx-3">Página ${this.paginaActual + 1} de ${this.totalPaginas}</span>
                            <button class="btn-paginacion" id="btnSiguientePersonas" ${this.paginaActual + 1 >= this.totalPaginas ? 'disabled' : ''}>
                                Siguiente <i class="fas fa-chevron-right"></i>
                            </button>
                        </div>
                    </td>
                </tr>
            `;

            container.innerHTML = html;
            this.configurarEventosTabla();
            this.configurarEventosPaginacion();

        } catch (error) {
            console.error('Error:', error);
            container.innerHTML = '<tr><td colspan="4" class="text-center py-4 text-danger">Error de conexión</td</tr>';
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
        // Selector todos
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

        // Checkboxes individuales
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

        // Click en fila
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
        // Cancelar
        const cancelarBtn = document.getElementById('cancelarPersonas');
        if (cancelarBtn) {
            const newCancelar = cancelarBtn.cloneNode(true);
            cancelarBtn.parentNode.replaceChild(newCancelar, cancelarBtn);
            newCancelar.onclick = (e) => {
                e.preventDefault();
                ModalManager.cerrar('#modalPersonas');
            };
        }

        // Aceptar
        const aceptarBtn = document.getElementById('aceptarPersonas');
        if (aceptarBtn) {
            const newAceptar = aceptarBtn.cloneNode(true);
            aceptarBtn.parentNode.replaceChild(newAceptar, aceptarBtn);
            newAceptar.onclick = (e) => {
                e.preventDefault();
                this.guardarSeleccion();
            };
        }

        // Cerrar (X)
        const closeBtn = document.querySelector('#modalPersonas .modal-close-custom');
        if (closeBtn) {
            const newClose = closeBtn.cloneNode(true);
            closeBtn.parentNode.replaceChild(newClose, closeBtn);
            newClose.onclick = (e) => {
                e.preventDefault();
                ModalManager.cerrar('#modalPersonas');
            };
        }
    },

    guardarSeleccion() {
        window.personasSeleccionadasGlobal = [];
        document.querySelectorAll('.persona-checkbox:checked').forEach(cb => {
            try {
                const persona = JSON.parse(cb.dataset.persona.replace(/&apos;/g, "'"));
                window.personasSeleccionadasGlobal.push(persona);
            } catch (e) {
                console.error('Error parseando persona:', e);
            }
        });

        this.mostrarSeleccionadas();
        ModalManager.cerrar('#modalPersonas');

        // Ejecutar mutua exclusión inmediatamente (sin setTimeout)
        if (typeof FormularioDiaFestivo !== 'undefined' && FormularioDiaFestivo.gestionarMutuaExclusion) {
            FormularioDiaFestivo.gestionarMutuaExclusion();
        }
        if (window.FormularioDiaFestivo && window.FormularioDiaFestivo.gestionarMutuaExclusion) {
            window.FormularioDiaFestivo.gestionarMutuaExclusion();
        }
    },

    mostrarSeleccionadas() {
        const container = document.getElementById('personasSeleccionadasContainer');
        if (!container) return;

        if (!window.personasSeleccionadasGlobal?.length) {
            container.innerHTML = '<div class="seleccion-empty">No hay personas seleccionadas</div>';
            return;
        }

        let html = '';
        window.personasSeleccionadasGlobal.forEach(p => {
            html += `
                <div class="seleccion-tag">
                    <span><i class="fas fa-user"></i> ${escapeHtml(p.nombre || 'Sin nombre')} (${escapeHtml(p.usuario || 'Sin usuario')})</span>
                    <button class="btn-remove-tag" onclick="window.eliminarPersonaSeleccionadaGlobal(${p.idPersona})">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
            `;
        });
        container.innerHTML = html;
    },

    eliminarSeleccionada(idPersona) {
        window.personasSeleccionadasGlobal = window.personasSeleccionadasGlobal.filter(p => p.idPersona !== idPersona);
        this.mostrarSeleccionadas();

        if (typeof FormularioDiaFestivo !== 'undefined' && FormularioDiaFestivo.gestionarMutuaExclusion) {
            FormularioDiaFestivo.gestionarMutuaExclusion();
        }
    },
};

// =============================================
// MODAL AGRUPACIONES
// =============================================
const ModalAgrupacionesCompartido = {
    agrupacionesOriginales: [],
    agrupacionesFiltradas: [],

    async cargarEnModal() {
        const container = document.getElementById('modalAgrupacionesContainer');
        if (!container) return;

        container.innerHTML = '<div style="grid-column: span 2; text-align: center; padding: 40px;"><div class="spinner-border text-primary"></div><p style="margin-top: 15px;">Cargando agrupaciones...</p></div>';

        try {
            const result = await AgrupacionService.obtenerTodas();

            if (result.success && Array.isArray(result.data)) {
                this.agrupacionesOriginales = result.data;
                this.agrupacionesFiltradas = [...result.data];
                this.renderizarTabla();
                this.configurarBuscador();
                this.configurarBotones();
            } else {
                container.innerHTML = '<div style="color: red; text-align: center;">Error al cargar agrupaciones</div>';
            }
        } catch (error) {
            container.innerHTML = '<div style="color: red; text-align: center;">Error de conexión</div>';
        }
    },

    renderizarTabla() {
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
                <div style="background: var(--input-bg); border-radius: 8px; padding: 12px; border: 1px solid var(--border-color);">
                    <label style="font-weight: 500; color: var(--primary); margin-bottom: 8px; display: block; font-size: 12px;">
                        <i class="fas fa-tag"></i> ${escapeHtml(nombre)}
                    </label>
                    <select id="modal_agrup_${idAgrupNombre}" class="form-control" style="height: 36px; border-radius: 6px; margin-bottom: 6px; width: 100%;">
                        <option value="0">CARGANDO...</option>
                    </select>
                    <div style="font-size: 11px; color: var(--text-muted); padding: 4px; background: rgba(0,0,0,0.02); border-radius: 4px;">
                        <span id="modal_nombreAgrup_${idAgrupNombre}">Nombre de la agrupación</span>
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
                    options += `<option value="${idAgrup}" data-nombre="${escapeHtml(nombre)}">${escapeHtml(clave)}</option>`;
                });

                select.innerHTML = options;

                select.onchange = function () {
                    const span = document.getElementById(`modal_nombreAgrup_${idAgrupNombre}`);
                    span.innerHTML = this.value == 0 ? 'Nombre de la agrupación' : (this.options[this.selectedIndex]?.dataset.nombre || '');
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
                this.renderizarTabla();
            };
        }
    },

    configurarBotones() {
        // Cancelar
        const cancelarBtn = document.getElementById('cancelarAgrupaciones');
        if (cancelarBtn) {
            const newCancelar = cancelarBtn.cloneNode(true);
            cancelarBtn.parentNode.replaceChild(newCancelar, cancelarBtn);
            newCancelar.onclick = (e) => {
                e.preventDefault();
                ModalManager.cerrar('#modalAgrupaciones');
            };
        }

        // Aceptar
        const aceptarBtn = document.getElementById('aceptarAgrupaciones');
        if (aceptarBtn) {
            const newAceptar = aceptarBtn.cloneNode(true);
            aceptarBtn.parentNode.replaceChild(newAceptar, aceptarBtn);
            newAceptar.onclick = (e) => {
                e.preventDefault();
                this.guardarSeleccion();
            };
        }

        // Cerrar (X)
        const closeBtn = document.querySelector('#modalAgrupaciones .modal-close-custom');
        if (closeBtn) {
            const newClose = closeBtn.cloneNode(true);
            closeBtn.parentNode.replaceChild(newClose, closeBtn);
            newClose.onclick = (e) => {
                e.preventDefault();
                ModalManager.cerrar('#modalAgrupaciones');
            };
        }
    },

    guardarSeleccion() {
        window.agrupacionesSeleccionadasGlobal = [];
        document.querySelectorAll('[id^="modal_agrup_"]').forEach(select => {
            if (select.value && select.value != '0') {
                const idAgrupNombre = select.id.replace('modal_agrup_', '');
                const option = select.options[select.selectedIndex];
                window.agrupacionesSeleccionadasGlobal.push({
                    idAgrup: parseInt(select.value),
                    idAgrupNombre: parseInt(idAgrupNombre),
                    nombreAgrup: option?.dataset.nombre || 'Agrupación'
                });
            }
        });
        this.mostrarSeleccionadas();
        ModalManager.cerrar('#modalAgrupaciones');

        llamarGestionMutuaExclusion();
    },

    mostrarSeleccionadas() {
        const container = document.getElementById('agrupacionesSeleccionadasContainer');

        if (!container) {
            console.log('⚠️ Contenedor no disponible, reintentando en 100ms');
            setTimeout(() => this.mostrarSeleccionadas(), 100);
            return;
        }

        if (!window.agrupacionesSeleccionadasGlobal?.length) {
            container.innerHTML = '<div class="seleccion-empty">No hay agrupaciones seleccionadas</div>';
            return;
        }

        let html = '';
        window.agrupacionesSeleccionadasGlobal.forEach(a => {
            html += `
            <div class="seleccion-tag">
                <span><i class="fas fa-layer-group"></i> ${escapeHtml(a.nombreAgrup)}</span>
                <button class="btn-remove-tag" onclick="window.eliminarAgrupacionSeleccionadaGlobal(${a.idAgrup})">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;
        });
        container.innerHTML = html;
    },

    eliminarSeleccionada(idAgrup) {
        window.agrupacionesSeleccionadasGlobal = window.agrupacionesSeleccionadasGlobal.filter(a => a.idAgrup !== idAgrup);
        this.mostrarSeleccionadas();
        llamarGestionMutuaExclusion();
    }
};

// =============================================
// FUNCIÓN PARA ESCAPAR HTML
// =============================================
function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>]/g, function (m) {
        if (m === '&') return '&amp;';
        if (m === '<') return '&lt;';
        if (m === '>') return '&gt;';
        return m;
    }).replace(/[\uD800-\uDBFF][\uDC00-\uDFFF]/g, function (c) {
        return c;
    });
}

// =============================================
// FUNCIONES GLOBALES
// =============================================
window.abrirModalAgrupacionesGlobal = function () {
    ModalManager.abrir('#modalAgrupaciones');
    ModalAgrupacionesCompartido.cargarEnModal();
};

window.abrirModalPersonasGlobal = function () {
    ModalManager.abrir('#modalPersonas');
    ModalPersonasCompartido.cargarEnModal();
};

window.eliminarAgrupacionSeleccionadaGlobal = function (idAgrup) {
    ModalAgrupacionesCompartido.eliminarSeleccionada(idAgrup);
};

window.eliminarPersonaSeleccionadaGlobal = function (idPersona) {
    ModalPersonasCompartido.eliminarSeleccionada(idPersona);
};

window.mostrarAgrupacionesSeleccionadasGlobal = function () {
    ModalAgrupacionesCompartido.mostrarSeleccionadas();
};

window.mostrarPersonasSeleccionadasGlobal = function () {
    ModalPersonasCompartido.mostrarSeleccionadas();
};

// Inicializar variables globales
window.agrupacionesSeleccionadasGlobal = [];
window.personasSeleccionadasGlobal = [];

// Cerrar modales haciendo clic fuera
document.addEventListener('click', (e) => {
    if (e.target.id === 'modalAgrupaciones') {
        ModalManager.cerrar('#modalAgrupaciones');
    }
    if (e.target.id === 'modalPersonas') {
        ModalManager.cerrar('#modalPersonas');
    }
});