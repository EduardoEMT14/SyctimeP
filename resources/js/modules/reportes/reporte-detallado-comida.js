// resources/js/modules/reportes/reporte-detallado-comida.js

class ReporteDetalladoComida {
    constructor() {
        if (window.reporteComidaInstance) {
            if (this.dataTable) {
                this.dataTable.destroy();
            }
        }
        window.reporteComidaInstance = this;

        this.dataTable = null;
        this.usuariosSeleccionados = [];
        this.agrupacionesSeleccionadas = [];
        this.usuariosSeleccionadosCombinada = [];
        this.agrupacionesSeleccionadasCombinada = [];
        this.paginaActual = 0;
        this.totalPaginas = 0;
        this.totalRegistros = 0;
        this.tamanioPagina = 25;
        this.datosExportacion = [];

        this.razonesSociales = [];
        this.tiposNomina = [];
        this.agrupaciones = [];
        this.agrupacionesModalCache = [];

        this.initElements();
        this.initEvents();
        this.cargarCatalogos();
        this.setFechasDefault();
        this.inicializarDataTable();
    }

    initElements() {
        this.fechaInicio = document.getElementById('fechaInicio');
        this.fechaFin = document.getElementById('fechaFin');
        this.tipoBusqueda = document.getElementById('tipoBusqueda');
        this.btnConsultar = document.getElementById('btnConsultar');
        this.btnExportExcel = document.getElementById('exportComidaExcel');
        this.loader = document.getElementById('loaderRow');
        this.tablaReporte = document.getElementById('tablaReporteComida');
        this.resultadosInfo = document.getElementById('resultadosInfo');
        this.totalRegistrosInfo = document.getElementById('totalRegistrosInfo');

        this.filtrosUsuarios = document.getElementById('filtrosUsuarios');
        this.filtrosRazonSocial = document.getElementById('filtrosRazonSocial');
        this.filtrosNomina = document.getElementById('filtrosNomina');
        this.filtrosAgrupaciones = document.getElementById('filtrosAgrupaciones');
        this.filtrosCombinados = document.getElementById('filtrosCombinados');

        this.usuariosSeleccionadosDiv = document.getElementById('usuariosSeleccionados');
        this.btnAbrirModalUsuarios = document.getElementById('btnAbrirModalUsuarios');

        this.usuariosSeleccionadosCombinadaDiv = document.getElementById('usuariosSeleccionadosCombinada');
        this.btnAbrirModalUsuariosCombinada = document.getElementById('btnAbrirModalUsuariosCombinada');

        this.selectRazonSocial = document.getElementById('selectRazonSocial');
        this.selectRazonSocialCombinada = document.getElementById('selectRazonSocialCombinada');

        this.selectTipoNomina = document.getElementById('selectTipoNomina');
        this.selectTipoNominaCombinada = document.getElementById('selectTipoNominaCombinada');

        this.agrupacionesSeleccionadasDiv = document.getElementById('agrupacionesSeleccionadas');
        this.btnAbrirModalAgrupaciones = document.getElementById('btnAbrirModalAgrupaciones');

        this.agrupacionesSeleccionadasCombinadaDiv = document.getElementById('agrupacionesSeleccionadasCombinada');
        this.btnAbrirModalAgrupacionesCombinada = document.getElementById('btnAbrirModalAgrupacionesCombinada');
    }

    initEvents() {
        if (this.tipoBusqueda) {
            this.tipoBusqueda.addEventListener('change', () => this.mostrarFiltros());
            this.mostrarFiltros();
        }

        if (this.btnConsultar) {
            this.btnConsultar.addEventListener('click', (e) => {
                e.preventDefault();
                this.cargarDatos();
            });
        }

        if (this.btnExportExcel) {
            this.btnExportExcel.addEventListener('click', (e) => {
                e.preventDefault();
                this.exportarExcel();
            });
        }

        if (this.btnAbrirModalUsuarios) {
            this.btnAbrirModalUsuarios.addEventListener('click', () => {
                this.abrirModalBusquedaUsuarios('simple');
            });
        }

        if (this.btnAbrirModalUsuariosCombinada) {
            this.btnAbrirModalUsuariosCombinada.addEventListener('click', () => {
                this.abrirModalBusquedaUsuarios('combinada');
            });
        }

        if (this.btnAbrirModalAgrupaciones) {
            this.btnAbrirModalAgrupaciones.addEventListener('click', () => {
                this.abrirModalSeleccionAgrupaciones('simple');
            });
        }

        if (this.btnAbrirModalAgrupacionesCombinada) {
            this.btnAbrirModalAgrupacionesCombinada.addEventListener('click', () => {
                this.abrirModalSeleccionAgrupaciones('combinada');
            });
        }
    }

    mostrarFiltros() {
        const valor = this.tipoBusqueda?.value;

        if (this.filtrosUsuarios) this.filtrosUsuarios.style.display = 'none';
        if (this.filtrosRazonSocial) this.filtrosRazonSocial.style.display = 'none';
        if (this.filtrosNomina) this.filtrosNomina.style.display = 'none';
        if (this.filtrosAgrupaciones) this.filtrosAgrupaciones.style.display = 'none';
        if (this.filtrosCombinados) this.filtrosCombinados.style.display = 'none';

        switch (valor) {
            case 'usuarios':
                if (this.filtrosUsuarios) this.filtrosUsuarios.style.display = 'block';
                break;
            case 'razon_social':
                if (this.filtrosRazonSocial) this.filtrosRazonSocial.style.display = 'block';
                break;
            case 'nomina':
                if (this.filtrosNomina) this.filtrosNomina.style.display = 'block';
                break;
            case 'agrupaciones':
                if (this.filtrosAgrupaciones) this.filtrosAgrupaciones.style.display = 'block';
                break;
            case 'combinada':
                if (this.filtrosCombinados) this.filtrosCombinados.style.display = 'block';
                break;
        }
    }

    setFechasDefault() {
        const hoy = new Date();
        const hace7Dias = new Date();
        hace7Dias.setDate(hoy.getDate() - 7);

        if (this.fechaInicio && !this.fechaInicio.value) {
            this.fechaInicio.value = hace7Dias.toISOString().split('T')[0];
        }
        if (this.fechaFin && !this.fechaFin.value) {
            this.fechaFin.value = hoy.toISOString().split('T')[0];
        }
    }

    async cargarCatalogos() {
        console.log('🔄 Cargando catálogos comida...');

        try {
            const response = await fetch('/api/reportes/comida/catalogos', {
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content,
                    'Accept': 'application/json'
                }
            });

            const result = await response.json();

            if (result.success) {
                this.razonesSociales = result.data.razones_sociales || [];
                this.tiposNomina = result.data.tipos_nomina || [];
                this.agrupaciones = result.data.agrupaciones || [];

                this.cargarSelectRazonesSociales();
                this.cargarSelectTiposNomina();

                console.log('✅ Catálogos comida cargados correctamente');
            }
        } catch (error) {
            console.error('❌ Error cargando catálogos:', error);
        }
    }

    cargarSelectRazonesSociales() {
        if (this.selectRazonSocial) {
            this.selectRazonSocial.innerHTML = '<option value="">Seleccione una opción</option>';
            this.razonesSociales.forEach(razon => {
                const option = document.createElement('option');
                option.value = razon.id;
                option.textContent = razon.nombre;
                this.selectRazonSocial.appendChild(option);
            });
        }

        if (this.selectRazonSocialCombinada) {
            this.selectRazonSocialCombinada.innerHTML = '<option value="">Todas</option>';
            this.razonesSociales.forEach(razon => {
                const option = document.createElement('option');
                option.value = razon.id;
                option.textContent = razon.nombre;
                this.selectRazonSocialCombinada.appendChild(option);
            });
        }
    }

    cargarSelectTiposNomina() {
        if (this.selectTipoNomina) {
            this.selectTipoNomina.innerHTML = '<option value="">Seleccione una opción</option>';
            this.tiposNomina.forEach(tipo => {
                const option = document.createElement('option');
                option.value = tipo.id;
                option.textContent = tipo.nombre;
                this.selectTipoNomina.appendChild(option);
            });
        }

        if (this.selectTipoNominaCombinada) {
            this.selectTipoNominaCombinada.innerHTML = '<option value="">Todos</option>';
            this.tiposNomina.forEach(tipo => {
                const option = document.createElement('option');
                option.value = tipo.id;
                option.textContent = tipo.nombre;
                this.selectTipoNominaCombinada.appendChild(option);
            });
        }
    }

    abrirModalBusquedaUsuarios(tipo) {
        const modal = document.getElementById('modalBusquedaUsuariosComida');
        if (!modal) return;

        modal.style.display = 'flex';
        this.cargarPaginaUsuarios(0, '', tipo);

        const closeBtn = document.getElementById('closeModalBusquedaUsuariosComida');
        const cancelBtn = document.getElementById('cancelarBusquedaUsuariosComida');
        const buscador = document.getElementById('buscadorUsuariosComida');

        const cerrarModal = () => modal.style.display = 'none';
        if (closeBtn) closeBtn.onclick = cerrarModal;
        if (cancelBtn) cancelBtn.onclick = cerrarModal;

        if (buscador) {
            let timeout;
            const newBuscador = buscador.cloneNode(true);
            buscador.parentNode.replaceChild(newBuscador, buscador);
            newBuscador.onkeyup = () => {
                clearTimeout(timeout);
                timeout = setTimeout(() => {
                    this.cargarPaginaUsuarios(0, newBuscador.value, tipo);
                }, 500);
            };
        }

        modal.onclick = (e) => { if (e.target === modal) cerrarModal(); };
    }

    async cargarPaginaUsuarios(page, busqueda = '', tipo) {
        const container = document.getElementById('usuariosBusquedaListComida');
        if (!container) return;

        container.innerHTML = '<tr><td colspan="3" class="text-center py-4"><div class="spinner-custom"></div>Cargando...</td></tr>';

        try {
            let url;
            if (busqueda && busqueda.trim() !== '') {
                url = `/api/personas/buscar/usuarios/por-nombre?page=${page}&size=10&estado=1&nombre=${encodeURIComponent(busqueda)}`;
            } else {
                url = `/api/personas/buscar/usuarios?page=${page}&size=10&estado=1`;
            }

            const response = await fetch(url, {
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content,
                    'Accept': 'application/json'
                }
            });
            const result = await response.json();

            let usuarios = result.data || [];
            let totalPaginas = result.totalPaginas || 1;
            let paginaActual = result.paginaActual || page;

            if (usuarios.length === 0) {
                container.innerHTML = '<tr><td colspan="3" class="text-center py-4">No se encontraron usuarios</td></tr>';
                return;
            }

            let html = '';
            usuarios.forEach(usuario => {
                const nombreCompleto = `${usuario.nombre || ''} ${usuario.apellidoPaterno || ''} ${usuario.apellidoMaterno || ''}`.trim();
                html += `
                <tr>
                    <td style="padding: 10px;">${this.escapeHtml(usuario.usuario)}</td>
                    <td style="padding: 10px;">${this.escapeHtml(nombreCompleto)}</td>
                    <td style="padding: 10px; text-align: center;">
                        <button class="btn-accion seleccionar-usuario" data-id="${usuario.idPersona}" data-usuario="${this.escapeHtml(usuario.usuario)}" data-nombre="${this.escapeHtml(nombreCompleto)}" data-tipo="${tipo}">
                            <i class="fas fa-check"></i>
                        </button>
                    </td>
                </tr>
                `;
            });

            html += `
            <tr>
                <td colspan="3" class="text-center py-3">
                    <div class="d-flex justify-content-center gap-2">
                        <button class="btn-paginacion" data-page="${paginaActual - 1}" data-busqueda="${busqueda}" data-tipo="${tipo}" ${paginaActual === 0 ? 'disabled' : ''}>
                            <i class="fas fa-chevron-left"></i> Anterior
                        </button>
                        <span class="mx-3">Página ${paginaActual + 1} de ${totalPaginas}</span>
                        <button class="btn-paginacion" data-page="${paginaActual + 1}" data-busqueda="${busqueda}" data-tipo="${tipo}" ${paginaActual + 1 >= totalPaginas ? 'disabled' : ''}>
                            Siguiente <i class="fas fa-chevron-right"></i>
                        </button>
                    </div>
                </td>
            </tr>`;

            container.innerHTML = html;

            container.querySelectorAll('.seleccionar-usuario').forEach(btn => {
                btn.addEventListener('click', () => {
                    const id = btn.dataset.id;
                    const usuario = btn.dataset.usuario;
                    const nombre = btn.dataset.nombre;
                    const tipoSeleccion = btn.dataset.tipo;
                    this.agregarUsuarioSeleccionado(id, usuario, nombre, tipoSeleccion);
                    const modal = document.getElementById('modalBusquedaUsuariosComida');
                    if (modal) modal.style.display = 'none';
                });
            });

            container.querySelectorAll('.btn-paginacion[data-page]').forEach(btn => {
                btn.addEventListener('click', () => {
                    const newPage = parseInt(btn.dataset.page);
                    const busquedaActual = btn.dataset.busqueda || '';
                    const tipoActual = btn.dataset.tipo;
                    if (!isNaN(newPage) && newPage >= 0 && newPage < totalPaginas) {
                        this.cargarPaginaUsuarios(newPage, busquedaActual, tipoActual);
                    }
                });
            });

        } catch (error) {
            console.error('Error:', error);
            container.innerHTML = '<tr><td colspan="3" class="text-center py-4">Error de conexión</td></tr>';
        }
    }

    agregarUsuarioSeleccionado(id, usuario, nombre, tipo) {
        const nuevoUsuario = { id, usuario, nombre };

        if (tipo === 'simple') {
            if (!this.usuariosSeleccionados.some(u => u.id == id)) {
                this.usuariosSeleccionados.push(nuevoUsuario);
                this.actualizarListaUsuarios();
            }
        } else if (tipo === 'combinada') {
            if (!this.usuariosSeleccionadosCombinada.some(u => u.id == id)) {
                this.usuariosSeleccionadosCombinada.push(nuevoUsuario);
                this.actualizarListaUsuariosCombinada();
            }
        }
    }

    removerUsuario(index, tipo) {
        if (tipo === 'simple') {
            this.usuariosSeleccionados.splice(index, 1);
            this.actualizarListaUsuarios();
        } else if (tipo === 'combinada') {
            this.usuariosSeleccionadosCombinada.splice(index, 1);
            this.actualizarListaUsuariosCombinada();
        }
    }

    actualizarListaUsuarios() {
        if (!this.usuariosSeleccionadosDiv) return;

        if (this.usuariosSeleccionados.length === 0) {
            this.usuariosSeleccionadosDiv.innerHTML = '<span class="placeholder-text">Ningún usuario seleccionado</span>';
            return;
        }

        let html = '';
        this.usuariosSeleccionados.forEach((usuario, index) => {
            html += `
                <div class="tag-seleccionado">
                    <span><i class="fas fa-user"></i> ${this.escapeHtml(usuario.usuario)} - ${this.escapeHtml(usuario.nombre)}</span>
                    <button class="btn-remover" data-index="${index}" data-tipo="simple">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
            `;
        });
        this.usuariosSeleccionadosDiv.innerHTML = html;

        this.usuariosSeleccionadosDiv.querySelectorAll('.btn-remover').forEach(btn => {
            btn.addEventListener('click', () => {
                const index = parseInt(btn.dataset.index);
                const tipo = btn.dataset.tipo;
                this.removerUsuario(index, tipo);
            });
        });
    }

    actualizarListaUsuariosCombinada() {
        if (!this.usuariosSeleccionadosCombinadaDiv) return;

        if (this.usuariosSeleccionadosCombinada.length === 0) {
            this.usuariosSeleccionadosCombinadaDiv.innerHTML = '<span class="placeholder-text">Ningún usuario seleccionado</span>';
            return;
        }

        let html = '';
        this.usuariosSeleccionadosCombinada.forEach((usuario, index) => {
            html += `
                <div class="tag-seleccionado">
                    <span><i class="fas fa-user"></i> ${this.escapeHtml(usuario.usuario)} - ${this.escapeHtml(usuario.nombre)}</span>
                    <button class="btn-remover-combinada" data-index="${index}">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
            `;
        });
        this.usuariosSeleccionadosCombinadaDiv.innerHTML = html;

        this.usuariosSeleccionadosCombinadaDiv.querySelectorAll('.btn-remover-combinada').forEach(btn => {
            btn.addEventListener('click', () => {
                const index = parseInt(btn.dataset.index);
                this.removerUsuario(index, 'combinada');
            });
        });
    }

    async abrirModalSeleccionAgrupaciones(tipo) {
        const modal = document.getElementById('modalAgrupacionesOverlayComida');
        if (!modal) return;

        const container = document.getElementById('modalAgrupacionesListComida');
        if (container) {
            container.innerHTML = '<tr><td colspan="2" class="text-center py-4">Cargando...</td></tr>';
            modal.style.display = 'flex';
            modal.dataset.tipo = tipo;

            try {
                const response = await fetch('/api/agrupaciones/para_filtros', {
                    headers: {
                        'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content,
                        'Accept': 'application/json'
                    }
                });
                const result = await response.json();

                if (Array.isArray(result)) {
                    this.agrupacionesModalCache = result;
                    this.renderizarListaAgrupacionesModal(result, tipo);
                } else if (result.success && Array.isArray(result.data)) {
                    this.agrupacionesModalCache = result.data;
                    this.renderizarListaAgrupacionesModal(result.data, tipo);
                } else {
                    container.innerHTML = '<tr><td colspan="2" class="text-center py-4">Error al cargar</td></tr>';
                }
            } catch (error) {
                console.error('Error:', error);
                container.innerHTML = '<tr><td colspan="2" class="text-center py-4">Error de conexión</td></tr>';
            }
        }

        const closeBtn = modal.querySelector('.modal-agrupaciones-close');
        const cancelBtn = document.getElementById('modalAgrupacionesCancelBtnComida');
        const acceptBtn = document.getElementById('modalAgrupacionesAcceptBtnComida');
        const searchInput = document.getElementById('modalAgrupacionesSearchInputComida');
        const selectAllCheckbox = document.getElementById('modalAgrupacionesSelectAllCheckboxComida');

        const cerrarModal = () => modal.style.display = 'none';

        if (closeBtn) closeBtn.onclick = cerrarModal;
        if (cancelBtn) cancelBtn.onclick = cerrarModal;

        if (acceptBtn) {
            acceptBtn.onclick = () => {
                this.aceptarSeleccionAgrupacionesModal(tipo);
                cerrarModal();
            };
        }

        if (searchInput) {
            const newSearch = searchInput.cloneNode(true);
            searchInput.parentNode.replaceChild(newSearch, searchInput);
            newSearch.addEventListener('input', (e) => {
                this.filtrarAgrupacionesModal(e.target.value);
            });
        }

        if (selectAllCheckbox) {
            selectAllCheckbox.onchange = () => this.seleccionarTodasAgrupaciones(selectAllCheckbox.checked);
        }
    }

    renderizarListaAgrupacionesModal(agrupaciones, tipo) {
        const container = document.getElementById('modalAgrupacionesListComida');
        if (!container) return;

        let html = '';

        agrupaciones.forEach(catalogo => {
            if (catalogo.lista && catalogo.lista.length) {
                html += `
                <tr class="catalogo-header">
                    <td colspan="2" style="background-color: #f0f0f0; font-weight: bold; padding: 8px;">
                        <i class="fas fa-folder"></i> ${this.escapeHtml(catalogo.nombre)}
                    </td>
                </tr>
                `;

                catalogo.lista.forEach(item => {
                    const id = item.idAgrup;
                    const nombre = item.nombre || '';
                    const clave = item.clave || '';

                    let seleccionada = false;
                    if (tipo === 'simple') {
                        seleccionada = this.agrupacionesSeleccionadas.some(a => parseInt(a.id) === parseInt(id));
                    } else {
                        seleccionada = this.agrupacionesSeleccionadasCombinada.some(a => parseInt(a.id) === parseInt(id));
                    }

                    const displayTexto = clave ? `${clave} - ${nombre}` : nombre;

                    html += `
                    <tr class="agrupacion-item" data-id="${id}">
                        <td style="text-align:center; width: 50px;">
                            <input type="checkbox" 
                                   value="${id}" 
                                   data-id="${id}"
                                   data-nombre="${this.escapeHtml(displayTexto)}"
                                   data-clave="${this.escapeHtml(clave)}"
                                   data-catalogo="${this.escapeHtml(catalogo.nombre)}"
                                   ${seleccionada ? 'checked' : ''} 
                                   class="modal-agrupaciones-checkbox">
                        </td>
                        <td>
                            <strong>${this.escapeHtml(clave)}</strong><br>
                            <small>${this.escapeHtml(nombre)}</small>
                        </td>
                    </tr>
                    `;
                });
            }
        });

        if (!html) {
            html = '<tr><td colspan="2" class="text-center py-4">No se encontraron agrupaciones</td></tr>';
        }

        container.innerHTML = html;
        this.actualizarContadorSeleccionadas();
    }

    actualizarContadorSeleccionadas() {
        const checkboxes = document.querySelectorAll('#modalAgrupacionesListComida .modal-agrupaciones-checkbox');
        const selectAllCheckbox = document.getElementById('modalAgrupacionesSelectAllCheckboxComida');

        if (selectAllCheckbox) {
            const todosCheckeados = checkboxes.length > 0 && Array.from(checkboxes).every(cb => cb.checked);
            selectAllCheckbox.checked = todosCheckeados;
        }
    }

    seleccionarTodasAgrupaciones(seleccionar) {
        const checkboxes = document.querySelectorAll('#modalAgrupacionesListComida .modal-agrupaciones-checkbox');
        checkboxes.forEach(cb => {
            cb.checked = seleccionar;
        });
    }

    aceptarSeleccionAgrupacionesModal(tipo) {
        const checkboxes = document.querySelectorAll('#modalAgrupacionesListComida .modal-agrupaciones-checkbox');
        const nuevasSeleccionadas = [];

        checkboxes.forEach(cb => {
            if (cb.checked) {
                const id = cb.value;
                const nombre = cb.getAttribute('data-nombre') || '';
                const clave = cb.getAttribute('data-clave') || '';
                const catalogo = cb.getAttribute('data-catalogo') || '';

                if (!nuevasSeleccionadas.some(a => parseInt(a.id) === parseInt(id))) {
                    nuevasSeleccionadas.push({
                        id: parseInt(id),
                        nombre: nombre,
                        clave: clave,
                        catalogoNombre: catalogo
                    });
                }
            }
        });

        if (tipo === 'simple') {
            this.agrupacionesSeleccionadas = nuevasSeleccionadas;
            this.actualizarListaAgrupaciones();
        } else {
            this.agrupacionesSeleccionadasCombinada = nuevasSeleccionadas;
            this.actualizarListaAgrupacionesCombinada();
        }

        console.log(`✅ Agrupaciones seleccionadas (${tipo}):`, nuevasSeleccionadas);
    }

    removerAgrupacion(index, tipo) {
        if (tipo === 'simple') {
            this.agrupacionesSeleccionadas.splice(index, 1);
            this.actualizarListaAgrupaciones();
        } else {
            this.agrupacionesSeleccionadasCombinada.splice(index, 1);
            this.actualizarListaAgrupacionesCombinada();
        }
    }

    actualizarListaAgrupaciones() {
        if (!this.agrupacionesSeleccionadasDiv) return;

        if (this.agrupacionesSeleccionadas.length === 0) {
            this.agrupacionesSeleccionadasDiv.innerHTML = '<span class="placeholder-text">Ninguna agrupación seleccionada</span>';
            return;
        }

        let html = '';
        this.agrupacionesSeleccionadas.forEach((agrupacion, index) => {
            const displayTexto = agrupacion.clave ?
                `${agrupacion.clave} - ${agrupacion.nombre}` :
                agrupacion.nombre;

            html += `
            <div class="tag-seleccionado">
                <span>
                    <i class="fas fa-layer-group"></i> 
                    ${agrupacion.catalogoNombre ? `[${this.escapeHtml(agrupacion.catalogoNombre)}] ` : ''}
                    ${this.escapeHtml(displayTexto)}
                </span>
                <button class="btn-remover-agrupacion" data-index="${index}" data-tipo="simple">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            `;
        });
        this.agrupacionesSeleccionadasDiv.innerHTML = html;

        this.agrupacionesSeleccionadasDiv.querySelectorAll('.btn-remover-agrupacion').forEach(btn => {
            btn.addEventListener('click', () => {
                const index = parseInt(btn.dataset.index);
                const tipo = btn.dataset.tipo;
                this.removerAgrupacion(index, tipo);
            });
        });
    }

    actualizarListaAgrupacionesCombinada() {
        if (!this.agrupacionesSeleccionadasCombinadaDiv) return;

        if (this.agrupacionesSeleccionadasCombinada.length === 0) {
            this.agrupacionesSeleccionadasCombinadaDiv.innerHTML = '<span class="placeholder-text">Ninguna agrupación seleccionada</span>';
            return;
        }

        let html = '';
        this.agrupacionesSeleccionadasCombinada.forEach((agrupacion, index) => {
            const displayTexto = agrupacion.clave ?
                `${agrupacion.clave} - ${agrupacion.nombre}` :
                agrupacion.nombre;

            html += `
            <div class="tag-seleccionado">
                <span>
                    <i class="fas fa-layer-group"></i> 
                    ${agrupacion.catalogoNombre ? `[${this.escapeHtml(agrupacion.catalogoNombre)}] ` : ''}
                    ${this.escapeHtml(displayTexto)}
                </span>
                <button class="btn-remover-agrupacion-combinada" data-index="${index}">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            `;
        });
        this.agrupacionesSeleccionadasCombinadaDiv.innerHTML = html;

        this.agrupacionesSeleccionadasCombinadaDiv.querySelectorAll('.btn-remover-agrupacion-combinada').forEach(btn => {
            btn.addEventListener('click', () => {
                const index = parseInt(btn.dataset.index);
                this.removerAgrupacion(index, 'combinada');
            });
        });
    }

    filtrarAgrupacionesModal(filtro) {
        if (!this.agrupacionesModalCache) return;

        if (!filtro || filtro.trim() === '') {
            const tipo = document.getElementById('modalAgrupacionesOverlayComida')?.dataset.tipo || 'simple';
            this.renderizarListaAgrupacionesModal(this.agrupacionesModalCache, tipo);
            return;
        }

        const busqueda = filtro.toLowerCase();
        const filtradas = [];

        this.agrupacionesModalCache.forEach(catalogo => {
            const itemsFiltrados = catalogo.lista.filter(item =>
                item.nombre?.toLowerCase().includes(busqueda) ||
                item.clave?.toLowerCase().includes(busqueda)
            );

            if (itemsFiltrados.length > 0) {
                filtradas.push({
                    ...catalogo,
                    lista: itemsFiltrados
                });
            }
        });

        const tipo = document.getElementById('modalAgrupacionesOverlayComida')?.dataset.tipo || 'simple';
        this.renderizarListaAgrupacionesModal(filtradas, tipo);
    }

    inicializarDataTable() {
        if (!this.tablaReporte) return;

        if (this.dataTable) {
            this.dataTable.destroy();
        }

        this.dataTable = $(this.tablaReporte).DataTable({
            language: {
                url: '/js/datatables/es-ES.json',
                processing: 'Procesando...',
                search: 'Buscar:',
                lengthMenu: 'Mostrar _MENU_ registros',
                info: 'Mostrando _START_ a _END_ de _TOTAL_ registros',
                infoEmpty: 'Mostrando 0 a 0 de 0 registros',
                infoFiltered: '(filtrado de _MAX_ registros totales)',
                zeroRecords: 'No se encontraron registros',
                paginate: {
                    first: 'Primero',
                    last: 'Último',
                    next: 'Siguiente',
                    previous: 'Anterior'
                }
            },
            serverSide: true,
            processing: true,
            ajax: (data, callback, settings) => {
                const tipo = this.tipoBusqueda?.value;
                let url = '';
                let params = new URLSearchParams();

                const page = Math.floor(data.start / data.length);
                const size = 50;

                params.append('inicio', this.fechaInicio.value);
                params.append('fin', this.fechaFin.value);
                params.append('page', page);
                params.append('size', size);

                switch (tipo) {
                    case 'usuarios':
                        if (this.usuariosSeleccionados.length === 0) {
                            callback({ data: [], recordsTotal: 0, recordsFiltered: 0 });
                            return;
                        }
                        const idsUsuarios = this.usuariosSeleccionados.map(u => u.id).join(',');
                        url = `/api/reportes/comida/por-usuarios`;
                        params.append('usuarios', idsUsuarios);
                        break;

                    case 'razon_social':
                        if (!this.selectRazonSocial?.value) {
                            callback({ data: [], recordsTotal: 0, recordsFiltered: 0 });
                            return;
                        }
                        url = `/api/reportes/comida/por-razon-social`;
                        params.append('razonSocial', this.selectRazonSocial.value);
                        break;

                    case 'agrupaciones':
                        if (this.agrupacionesSeleccionadas.length === 0) {
                            callback({ data: [], recordsTotal: 0, recordsFiltered: 0 });
                            return;
                        }
                        const idsAgrupaciones = this.agrupacionesSeleccionadas.map(a => a.id).join(',');
                        url = `/api/reportes/comida/por-agrupaciones`;
                        params.append('agrupaciones', idsAgrupaciones);
                        break;

                    default:
                        callback({ data: [], recordsTotal: 0, recordsFiltered: 0 });
                        return;
                }

                fetch(`${url}?${params.toString()}`, {
                    headers: {
                        'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content,
                        'Accept': 'application/json'
                    }
                })
                    .then(response => response.json())
                    .then(result => {
                        const responseData = {
                            data: result.datos || [],
                            recordsTotal: result.totalRegistros || 0,
                            recordsFiltered: result.totalRegistros || 0
                        };

                        this.paginaActual = result.paginaActual || 0;
                        this.totalPaginas = result.totalPaginas || 1;
                        this.totalRegistros = result.totalRegistros || 0;

                        callback(responseData);
                    })
                    .catch(error => {
                        console.error('Error:', error);
                        callback({ data: [], recordsTotal: 0, recordsFiltered: 0 });
                    });
            },
            columns: [
                { data: 'razonSocial', title: 'RAZÓN SOCIAL', defaultContent: '--' },
                { data: 'puesto', title: 'PUESTO', defaultContent: '--' },
                {
                    data: 'agrupaciones',
                    title: 'AGRUPACIÓN 1',
                    defaultContent: '--',
                    render: function (data, type, row) {
                        if (!data || !Array.isArray(data)) return '--';
                        return this.escapeHtml(data[0]?.nombre || '--');
                    }.bind(this)
                },
                {
                    data: 'agrupaciones',
                    title: 'AGRUPACIÓN 2',
                    defaultContent: '--',
                    render: function (data, type, row) {
                        if (!data || !Array.isArray(data)) return '--';
                        return this.escapeHtml(data[1]?.nombre || '--');
                    }.bind(this)
                },
                { data: 'tipoNomina', title: 'TIPO NÓMINA', defaultContent: '--' },
                { data: 'numeroEmpleado', title: 'NÚM. EMPLEADO', defaultContent: '--' },
                { data: 'turno', title: 'TURNO', defaultContent: '--' },
                { data: 'horario', title: 'HORARIO', defaultContent: '--' },
                { data: 'nombre', title: 'NOMBRE', defaultContent: '--' },
                { data: 'fecha', title: 'FECHA', defaultContent: '--' },
                {
                    data: 'inicioComida',
                    title: 'ENTRADA POLÍTICA',
                    defaultContent: '--',
                    render: function (data, type, row) {
                        return this.formatearHora(data);
                    }.bind(this)
                },
                {
                    data: 'entrada',
                    title: 'INICIO COMIDA',
                    defaultContent: '--',
                    render: function (data, type, row) {
                        return this.formatearHora(data);
                    }.bind(this)
                },
                {
                    data: 'finComida',
                    title: 'SALIDA POLÍTICA',
                    defaultContent: '--',
                    render: function (data, type, row) {
                        return this.formatearHora(data);
                    }.bind(this)
                },
                {
                    data: 'salida',
                    title: 'FIN COMIDA',
                    defaultContent: '--',
                    render: function (data, type, row) {
                        return this.formatearHora(data);
                    }.bind(this)
                },
                {
                    data: 'tiempoComidaPolitica',
                    title: 'TIEMPO COMIDA POLÍTICA',
                    defaultContent: '--',
                    render: function (data, type, row) {
                        return this.formatearHora(data);
                    }.bind(this)
                },
                {
                    data: 'tiempoComida',
                    title: 'TIEMPO COMIDA',
                    defaultContent: '--',
                    render: function (data, type, row) {
                        return this.formatearHora(data);
                    }.bind(this)
                },
                {
                    data: 'diferencia',
                    title: 'DIFERENCIA',
                    defaultContent: '--',
                    render: function (data, type, row) {
                        return this.formatearHora(data);
                    }.bind(this)
                },
                {
                    data: 'estatus',
                    title: 'ESTATUS',
                    defaultContent: 'SIN REGISTRO',
                    render: function (data, type, row) {
                        const texto = (data && data.trim()) ? data : 'SIN REGISTRO';
                        if (type === 'export') return texto;

                        // Usar el color que viene del API
                        const bgColor = row.colorEstatus || row.color || '';

                        // Solo aplicar color si viene del API y no es blanco
                        if (bgColor && bgColor !== '#FFFFFF' && bgColor !== '') {
                            let textColor = '#333';
                            if (bgColor === '#F8D7DA') textColor = '#721c24';
                            else if (bgColor === '#FFF3CD') textColor = '#856404';
                            else if (bgColor === '#D4EDDA') textColor = '#155724';

                            return `<span style="background-color: ${bgColor}; color: ${textColor}; padding: 4px 12px; border-radius: 20px; display: inline-block; font-size: 11px; font-weight: 500;">${this.escapeHtml(texto)}</span>`;
                        }

                        // Sin color, solo texto
                        return `<span style="padding: 4px 12px; border-radius: 20px; display: inline-block; font-size: 11px; font-weight: 500; background-color: #f0f0f0;">${this.escapeHtml(texto)}</span>`;
                    }.bind(this)
                }
            ],
            lengthMenu: [[50], [50]],
            pageLength: 50,
            scrollX: true,
            scrollY: '60vh',
            scrollCollapse: true,
            autoWidth: false,
            destroy: true
        });
    }

    // Método para cargar TODOS los datos para exportación
    async cargarTodosLosDatosParaExportar(urlBase, paramsBase) {
        try {
            this.datosExportacion = [];
            let pagina = 0;
            let totalPaginas = 1;

            while (pagina < totalPaginas) {
                const params = new URLSearchParams(paramsBase);
                params.set('page', pagina);
                params.set('size', 50); // Máximo que permite el API

                const response = await fetch(`${urlBase}?${params.toString()}`, {
                    headers: { 'Accept': 'application/json' }
                });
                const result = await response.json();

                if (result.datos && result.datos.length > 0) {
                    this.datosExportacion = [...this.datosExportacion, ...result.datos];
                }

                totalPaginas = result.totalPaginas || 1;
                pagina++;
            }

            console.log(`✅ Exportación: ${this.datosExportacion.length} registros cargados`);
            this.datosExportacionCargados = true;

        } catch (error) {
            console.error('Error cargando datos para exportación:', error);
        }
    }

    // Modificar el botón Consultar para resetear DataTable
    async cargarDatos() {
        if (!this.validarFechas() || !this.validarBusqueda()) return;

        // Resetear datos de exportación
        this.datosExportacion = [];
        this.datosExportacionCargados = false;

        // Recargar DataTable
        if (this.dataTable) {
            this.dataTable.ajax.reload();
        }
    }

    formatearHora(hora) {
        if (!hora) return '--';
        // Si ya viene en formato HH:MM:SS
        if (typeof hora === 'string' && hora.match(/^\d{2}:\d{2}:\d{2}/)) {
            return hora.substring(0, 8);
        }
        // Si viene con milisegundos tipo "14:23:14.0000000"
        if (typeof hora === 'string' && hora.includes('.')) {
            return hora.split('.')[0];
        }
        return hora;
    }

    async exportarExcel() {
        if (!this.validarFechas()) return;

        const tipo = this.tipoBusqueda?.value;
        if (!tipo || tipo === '0') {
            Swal.fire('Error', 'Selecciona un tipo de búsqueda', 'warning');
            return;
        }

        if (tipo === 'usuarios' && this.usuariosSeleccionados.length === 0) {
            Swal.fire('Error', 'Selecciona al menos un usuario', 'warning');
            return;
        }
        if (tipo === 'razon_social' && !this.selectRazonSocial?.value) {
            Swal.fire('Error', 'Selecciona una razón social', 'warning');
            return;
        }
        if (tipo === 'agrupaciones' && this.agrupacionesSeleccionadas.length === 0) {
            Swal.fire('Error', 'Selecciona al menos una agrupación', 'warning');
            return;
        }

        Swal.fire({
            icon: 'info',
            title: 'Exportando reporte...',
            text: 'Cargando registros, espere un momento',
            allowOutsideClick: false,
            didOpen: () => {
                Swal.showLoading();
            }
        });

        try {
            let url = '';
            let params = new URLSearchParams();

            params.append('inicio', this.fechaInicio.value);
            params.append('fin', this.fechaFin.value);

            switch (tipo) {
                case 'usuarios':
                    const idsUsuarios = this.usuariosSeleccionados.map(u => u.id).join(',');
                    url = `/api/reportes/comida/por-usuarios`;
                    params.append('usuarios', idsUsuarios);
                    break;
                case 'razon_social':
                    url = `/api/reportes/comida/por-razon-social`;
                    params.append('razonSocial', this.selectRazonSocial.value);
                    break;
                case 'agrupaciones':
                    const idsAgrupaciones = this.agrupacionesSeleccionadas.map(a => a.id).join(',');
                    url = `/api/reportes/comida/por-agrupaciones`;
                    params.append('agrupaciones', idsAgrupaciones);
                    break;
            }

            let todosLosDatos = [];
            let pagina = 0;
            let totalPaginas = 1;

            while (pagina < totalPaginas) {
                params.set('page', pagina);
                params.set('size', 50);

                const response = await fetch(`${url}?${params.toString()}`, {
                    headers: {
                        'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content,
                        'Accept': 'application/json'
                    }
                });

                const result = await response.json();

                if (result.datos && result.datos.length > 0) {
                    todosLosDatos = [...todosLosDatos, ...result.datos];
                }

                totalPaginas = result.totalPaginas || 1;
                pagina++;
            }

            if (todosLosDatos.length === 0) {
                Swal.fire('Error', 'No hay datos para exportar', 'warning');
                return;
            }

            // ESCRIBIR BIEN EL HTML
            let html = `<!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <title>Reporte Horario de Comida</title>
            <style>
                th { background-color: #2E75B6; color: white; padding: 8px; border: 1px solid #ccc; }
                td { padding: 6px 8px; border: 1px solid #ccc; }
                table { border-collapse: collapse; width: 100%; }
            </style>
        </head>
        <body>
            <table>
                <thead>
                    <tr>
                        <th>RAZÓN SOCIAL</th>
                        <th>PUESTO</th>
                        <th>AGRUPACIÓN 1</th>
                        <th>AGRUPACIÓN 2</th>
                        <th>TIPO NÓMINA</th>
                        <th>NÚM. EMPLEADO</th>
                        <th>TURNO</th>
                        <th>HORARIO</th>
                        <th>NOMBRE</th>
                        <th>FECHA</th>
                        <th>ENTRADA POLÍTICA</th>
                        <th>INICIO COMIDA</th>
                        <th>SALIDA POLÍTICA</th>
                        <th>FIN COMIDA</th>
                        <th>TIEMPO COMIDA POLÍTICA</th>
                        <th>TIEMPO COMIDA</th>
                        <th>DIFERENCIA</th>
                        <th>ESTATUS</th>
                    </tr>
                </thead>
                <tbody>`;

            for (const item of todosLosDatos) {
                const agrupacion1 = item.agrupaciones?.[0]?.nombre || '--';
                const agrupacion2 = item.agrupaciones?.[1]?.nombre || '--';

                let fecha = item.fecha || '--';
                if (fecha && fecha.includes('-')) fecha = fecha.replace(/-/g, '/');

                const colorEstatus = item.colorEstatus || item.color || '';
                const tieneColor = colorEstatus && colorEstatus !== '#FFFFFF' && colorEstatus !== '';

                html += `<tr>`;
                html += `<td>${this.escapeHtml(item.razonSocial || '--')}</td>`;
                html += `<td>${this.escapeHtml(item.puesto || '--')}</td>`;
                html += `<td>${this.escapeHtml(agrupacion1)}</td>`;
                html += `<td>${this.escapeHtml(agrupacion2)}</td>`;
                html += `<td>${this.escapeHtml(item.tipoNomina || '--')}</td>`;
                html += `<td>${this.escapeHtml(item.numeroEmpleado || '--')}</td>`;
                html += `<td>${this.escapeHtml(item.turno || '--')}</td>`;
                html += `<td>${this.escapeHtml(item.horario || '--')}</td>`;
                html += `<td>${this.escapeHtml(item.nombre || '--')}</td>`;
                html += `<td>${this.escapeHtml(fecha)}</td>`;
                html += `<td>${this.formatearHora(item.inicioComida)}</td>`;
                html += `<td>${this.formatearHora(item.entrada)}</td>`;
                html += `<td>${this.formatearHora(item.finComida)}</td>`;
                html += `<td>${this.formatearHora(item.salida)}</td>`;
                html += `<td>${this.formatearHora(item.tiempoComidaPolitica)}</td>`;
                html += `<td>${this.formatearHora(item.tiempoComida)}</td>`;
                html += `<td>${this.formatearHora(item.diferencia)}</td>`;

                if (tieneColor) {
                    html += `<td style="background-color: ${colorEstatus};">${this.escapeHtml(item.estatus || 'SIN REGISTRO')}</td>`;
                } else {
                    html += `<td>${this.escapeHtml(item.estatus || 'SIN REGISTRO')}</td>`;
                }

                html += `</tr>`;
            }

            html += `</tbody>
            </table>
            <p>Generado: ${new Date().toLocaleString()}</p>
        </body>
        </html>`;

            const blob = new Blob([html], { type: 'application/vnd.ms-excel' });
            const urlBlob = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = urlBlob;
            a.download = `reporte_comida_${Date.now()}.xls`;
            a.click();
            URL.revokeObjectURL(urlBlob);

            Swal.fire({
                icon: 'success',
                title: '¡Exportación completada!',
                html: `Se exportaron <strong>${todosLosDatos.length}</strong> registros correctamente`,
                confirmButtonColor: '#e64d2e',
                confirmButtonText: 'Aceptar',
                timerProgressBar: true
            });

        } catch (error) {
            console.error('Error:', error);
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'Ocurrió un error al exportar los datos',
                confirmButtonColor: '#e64d2e'
            });
        }
    }

    validarFechas() {
        if (!this.fechaInicio.value || !this.fechaFin.value) {
            Swal.fire('Error', 'Selecciona ambas fechas', 'warning');
            return false;
        }

        const fechaInicio = new Date(this.fechaInicio.value);
        const fechaFin = new Date(this.fechaFin.value);
        const diff = Math.ceil((fechaFin - fechaInicio) / (1000 * 60 * 60 * 24)) + 1;

        if (diff > 100) {
            Swal.fire('Error', 'El rango no puede ser mayor a 100 días', 'warning');
            return false;
        }

        return true;
    }

    validarBusqueda() {
        const tipo = this.tipoBusqueda?.value;

        if (!tipo || tipo === '0') {
            Swal.fire('Error', 'Selecciona un tipo de búsqueda', 'warning');
            return false;
        }

        return true;
    }

    mostrarLoader(mostrar) {
        if (this.loader) {
            this.loader.style.display = mostrar ? 'table-row' : 'none';
        }
    }

    escapeHtml(text) {
        if (!text) return '';
        const map = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };
        return text.toString().replace(/[&<>"']/g, m => map[m]);
    }
}

window.initReporteComida = () => {
    if (window.reporteComidaInstance) {
        if (window.reporteComidaInstance.dataTable) {
            window.reporteComidaInstance.dataTable.destroy();
        }
        window.reporteComidaInstance = null;
    }
    window.reporteComidaInstance = new ReporteDetalladoComida();
};