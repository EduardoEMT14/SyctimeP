// resources/js/modules/reportes/reporte-detallado-vertical.js

class ReporteDetalladoVertical {
    constructor() {
        // Singleton
        if (window.reporteVerticalInstance) {
            if (this.dataTable) {
                this.dataTable.destroy();
            }
        }
        window.reporteVerticalInstance = this;

        this.dataTable = null;
        this.usuariosSeleccionados = [];
        this.agrupacionesSeleccionadas = [];
        this.paginaActual = 0;
        this.totalPaginas = 0;
        this.totalRegistros = 0;
        this.tamanioPagina = 25;

        // Catálogos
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
        // Elementos principales
        this.fechaInicio = document.getElementById('fechaInicio');
        this.fechaFin = document.getElementById('fechaFin');
        this.tipoBusqueda = document.getElementById('tipoBusqueda');
        this.btnConsultar = document.getElementById('btnConsultar');
        this.btnLimpiar = document.getElementById('btnLimpiar');
        this.btnExportExcel = document.getElementById('exportVerticalExcel');
        this.btnExportPDF = document.getElementById('exportVerticalPDF');
        this.loader = document.getElementById('loader');
        this.tablaReporte = document.getElementById('tablaReporteVertical');
        this.resultadosInfo = document.getElementById('resultadosInfo');
        this.totalRegistrosInfo = document.getElementById('totalRegistrosInfo');

        // Filtros dinámicos
        this.filtrosUsuarios = document.getElementById('filtrosUsuarios');
        this.filtrosRazonSocial = document.getElementById('filtrosRazonSocialNomina');
        this.filtrosAgrupaciones = document.getElementById('filtrosAgrupaciones');

        // Elementos de usuarios
        this.usuariosSeleccionadosDiv = document.getElementById('usuariosSeleccionados');
        this.btnAbrirModalUsuarios = document.getElementById('btnAbrirModalUsuarios');

        // Elementos de razón social y nómina
        this.selectRazonSocial = document.getElementById('selectRazonSocial');
        this.selectTipoNomina = document.getElementById('selectTipoNomina');

        // Elementos de agrupaciones
        this.agrupacionesSeleccionadasDiv = document.getElementById('agrupacionesSeleccionadas');
        this.btnAbrirModalAgrupaciones = document.getElementById('btnAbrirModalAgrupaciones');
    }

    initEvents() {
        // Cambio en tipo de búsqueda
        if (this.tipoBusqueda) {
            this.tipoBusqueda.addEventListener('change', () => this.mostrarFiltros());
            this.mostrarFiltros();
        }

        // Botón consultar
        if (this.btnConsultar) {
            this.btnConsultar.addEventListener('click', (e) => {
                e.preventDefault();
                this.cargarDatosDataTable();
            });
        }

        // Botón limpiar
        if (this.btnLimpiar) {
            this.btnLimpiar.addEventListener('click', (e) => {
                e.preventDefault();
                this.limpiar();
            });
        }

        // Botones exportación
        if (this.btnExportExcel) {
            this.btnExportExcel.addEventListener('click', (e) => {
                e.preventDefault();
                this.exportarExcel();
            });
        }

        if (this.btnExportPDF) {
            this.btnExportPDF.addEventListener('click', (e) => {
                e.preventDefault();
                this.exportarPDF();
            });
        }

        // Modal de usuarios
        if (this.btnAbrirModalUsuarios) {
            this.btnAbrirModalUsuarios.addEventListener('click', () => {
                this.abrirModalBusquedaUsuarios();
            });
        }

        // Modal de agrupaciones
        if (this.btnAbrirModalAgrupaciones) {
            this.btnAbrirModalAgrupaciones.addEventListener('click', () => {
                this.abrirModalSeleccionAgrupaciones();
            });
        }
    }

    mostrarFiltros() {
        const valor = this.tipoBusqueda?.value;

        if (this.filtrosUsuarios) this.filtrosUsuarios.style.display = 'none';
        if (this.filtrosRazonSocial) this.filtrosRazonSocial.style.display = 'none';
        if (this.filtrosAgrupaciones) this.filtrosAgrupaciones.style.display = 'none';

        if (valor === 'usuarios' && this.filtrosUsuarios) {
            this.filtrosUsuarios.style.display = 'block';
        } else if (valor === 'razon_social_nomina' && this.filtrosRazonSocial) {
            this.filtrosRazonSocial.style.display = 'block';
        } else if (valor === 'agrupaciones' && this.filtrosAgrupaciones) {
            this.filtrosAgrupaciones.style.display = 'block';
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

    // ========== CATÁLOGOS ==========
    async cargarCatalogos() {
        console.log('🔄 Cargando catálogos vertical...');

        try {
            const response = await fetch('/api/reportes/vertical/catalogos', {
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

                console.log('✅ Catálogos verticales cargados correctamente');
            }
        } catch (error) {
            console.error('❌ Error cargando catálogos:', error);
        }
    }

    cargarSelectRazonesSociales() {
        if (!this.selectRazonSocial) return;

        this.selectRazonSocial.innerHTML = '<option value="">Seleccione una opción</option>';

        this.razonesSociales.forEach(razon => {
            const option = document.createElement('option');
            option.value = razon.id;
            option.textContent = razon.nombre;
            this.selectRazonSocial.appendChild(option);
        });
    }

    cargarSelectTiposNomina() {
        if (!this.selectTipoNomina) return;

        this.selectTipoNomina.innerHTML = '<option value="">Seleccione una opción</option>';

        this.tiposNomina.forEach(tipo => {
            const option = document.createElement('option');
            option.value = tipo.id;
            option.textContent = tipo.nombre;
            this.selectTipoNomina.appendChild(option);
        });
    }

    // ========== MODAL DE USUARIOS ==========
    abrirModalBusquedaUsuarios() {
        let modal = document.getElementById('modalBusquedaUsuariosVertical');

        modal.style.display = 'flex';
        this.cargarPaginaUsuarios(0);

        const closeBtn = document.getElementById('closeModalBusquedaUsuariosVertical');
        const cancelBtn = document.getElementById('cancelarBusquedaUsuariosVertical');
        const buscador = document.getElementById('buscadorUsuariosVertical');

        const cerrarModal = () => modal.style.display = 'none';
        if (closeBtn) closeBtn.onclick = cerrarModal;
        if (cancelBtn) cancelBtn.onclick = cerrarModal;

        if (buscador) {
            let timeout;
            buscador.onkeyup = () => {
                clearTimeout(timeout);
                timeout = setTimeout(() => {
                    this.cargarPaginaUsuarios(0, buscador.value);
                }, 500);
            };
        }

        modal.onclick = (e) => { if (e.target === modal) cerrarModal(); };
    }

    async cargarPaginaUsuarios(page, busqueda = '') {
        const container = document.getElementById('usuariosBusquedaListVertical');
        if (!container) return;

        container.innerHTML = '<tr><td colspan="4" class="text-center py-4"><div class="spinner-custom"></div>Cargando...</td</tr>';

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

            // La respuesta NO tiene success, viene directamente con data, paginaActual, totalPaginas
            let usuarios = result.data || [];
            let totalPaginas = result.totalPaginas || 1;
            let paginaActual = result.paginaActual || page;

            if (usuarios.length === 0) {
                container.innerHTML = '<tr><td colspan="4" class="text-center py-4">No se encontraron usuarios</td>';
                return;
            }

            let html = '';
            usuarios.forEach(usuario => {
                const nombreCompleto = `${usuario.nombre || ''}`.trim();
                html += `
            <tr>
                <td style="padding: 10px;">${this.escapeHtml(usuario.usuario)}</td>
                <td style="padding: 10px;">${this.escapeHtml(nombreCompleto)}</td>
                <td style="padding: 10px; text-align: center;">
                    <button class="btn-accion seleccionar" data-id="${usuario.idPersona}" data-usuario="${this.escapeHtml(usuario.usuario)}" data-nombre="${this.escapeHtml(nombreCompleto)}">
                        <i class="fas fa-check"></i>
                    </button>
                </td>
                `;
            });

            html += `
        <tr>
            <td colspan="4" class="text-center py-3">
                <div class="d-flex justify-content-center gap-2">
                    <button class="btn-paginacion" data-page="${paginaActual - 1}" ${paginaActual === 0 ? 'disabled' : ''}>
                        <i class="fas fa-chevron-left"></i> Anterior
                    </button>
                    <span class="mx-3">Página ${paginaActual + 1} de ${totalPaginas}</span>
                    <button class="btn-paginacion" data-page="${paginaActual + 1}" ${paginaActual + 1 >= totalPaginas ? 'disabled' : ''}>
                        Siguiente <i class="fas fa-chevron-right"></i>
                    </button>
                </div>
            </td>`;

            container.innerHTML = html;

            // Eventos para seleccionar
            container.querySelectorAll('.seleccionar').forEach(btn => {
                btn.addEventListener('click', () => {
                    const id = btn.dataset.id;
                    const usuario = btn.dataset.usuario;
                    const nombre = btn.dataset.nombre;
                    this.agregarUsuarioSeleccionado(id, usuario, nombre);
                });
            });

            // Eventos para paginación
            container.querySelectorAll('.btn-paginacion[data-page]').forEach(btn => {
                btn.addEventListener('click', () => {
                    const newPage = parseInt(btn.dataset.page);
                    if (!isNaN(newPage) && newPage >= 0 && newPage < totalPaginas) {
                        this.cargarPaginaUsuarios(newPage, busqueda);
                    }
                });
            });

        } catch (error) {
            console.error('Error:', error);
            container.innerHTML = '<tr><td colspan="4" class="text-center py-4">Error de conexión</td>';
        }
    }

    agregarUsuarioSeleccionado(id, usuario, nombre) {
        if (!this.usuariosSeleccionados.some(u => u.id == id)) {
            this.usuariosSeleccionados.push({ id, usuario, nombre });
            this.actualizarListaUsuarios();
        }

        const modal = document.getElementById('modalBusquedaUsuariosVertical');
        if (modal) modal.style.display = 'none';
    }

    removerUsuario(index) {
        this.usuariosSeleccionados.splice(index, 1);
        this.actualizarListaUsuarios();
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
                    <span class="placeholder-text"><i class="fas fa-user"></i> ${this.escapeHtml(usuario.usuario)} - ${this.escapeHtml(usuario.nombre)}</span>
                    <button class="btn-remover" data-index="${index}">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
            `;
        });
        this.usuariosSeleccionadosDiv.innerHTML = html;

        this.usuariosSeleccionadosDiv.querySelectorAll('.btn-remover').forEach(btn => {
            btn.addEventListener('click', () => {
                const index = parseInt(btn.dataset.index);
                this.removerUsuario(index);
            });
        });
    }

    // ========== MODAL DE AGRUPACIONES ==========
    async abrirModalSeleccionAgrupaciones() {
        const modal = document.getElementById('modalAgrupacionesOverlay');

        if (!modal) {
            console.error('Modal de agrupaciones no encontrado');
            return;
        }

        const container = document.getElementById('modalAgrupacionesList');
        if (container) {
            container.innerHTML = '<tr><td colspan="2" class="text-center py-4">Cargando...</td</tr>';
            modal.style.display = 'flex';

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
                    this.renderizarListaAgrupacionesModal(result);
                } else if (result.success && Array.isArray(result.data)) {
                    this.agrupacionesModalCache = result.data;
                    this.renderizarListaAgrupacionesModal(result.data);
                } else {
                    container.innerHTML = '<tr><td colspan="2" class="text-center py-4">Error al cargar</td</tr>';
                }
            } catch (error) {
                console.error('Error:', error);
                container.innerHTML = '<tr><td colspan="2" class="text-center py-4">Error de conexión</td</tr>';
            }
        }

        const closeBtn = modal.querySelector('.modal-agrupaciones-close');
        const cancelBtn = document.getElementById('modalAgrupacionesCancelBtn');
        const acceptBtn = document.getElementById('modalAgrupacionesAcceptBtn');
        const searchInput = document.getElementById('modalAgrupacionesSearchInput');
        const selectAllCheckbox = document.getElementById('modalAgrupacionesSelectAllCheckbox');

        const cerrarModal = () => modal.style.display = 'none';

        if (closeBtn) closeBtn.onclick = cerrarModal;
        if (cancelBtn) cancelBtn.onclick = cerrarModal;

        if (acceptBtn) {
            acceptBtn.onclick = () => {
                this.aceptarSeleccionAgrupacionesModal();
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

    renderizarListaAgrupacionesModal(agrupaciones) {
        const container = document.getElementById('modalAgrupacionesList');
        if (!container) return;

        let html = '';

        agrupaciones.forEach(catalogo => {
            if (catalogo.lista && catalogo.lista.length) {
                // Mostrar el nombre del catálogo como encabezado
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
                    const seleccionada = this.agrupacionesSeleccionadas.some(a => parseInt(a.id) === parseInt(id));

                    // Mostrar clave y nombre para mejor identificación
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
            html = '<tr><td colspan="2" class="text-center py-4">No se encontraron agrupaciones</td</tr>';
        }

        container.innerHTML = html;

        // Reasignar eventos a los checkboxes
        document.querySelectorAll('#modalAgrupacionesList .modal-agrupaciones-checkbox').forEach(cb => {
            cb.addEventListener('change', (e) => {
                e.stopPropagation();
                this.actualizarContadorSeleccionadas();
            });
        });

        // Permitir seleccionar toda la fila al hacer clic
        document.querySelectorAll('#modalAgrupacionesList .agrupacion-item').forEach(row => {
            row.addEventListener('click', (e) => {
                if (e.target.type !== 'checkbox') {
                    const checkbox = row.querySelector('.modal-agrupaciones-checkbox');
                    if (checkbox) {
                        checkbox.checked = !checkbox.checked;
                        this.actualizarContadorSeleccionadas();
                    }
                }
            });
        });
    }

    actualizarContadorSeleccionadas() {
        const checkboxes = document.querySelectorAll('#modalAgrupacionesList .modal-agrupaciones-checkbox');
        const selectAllCheckbox = document.getElementById('modalAgrupacionesSelectAllCheckbox');

        if (selectAllCheckbox) {
            const todosCheckeados = checkboxes.length > 0 && Array.from(checkboxes).every(cb => cb.checked);
            selectAllCheckbox.checked = todosCheckeados;
        }
    }

    seleccionarTodasAgrupaciones(seleccionar) {
        const checkboxes = document.querySelectorAll('#modalAgrupacionesList .modal-agrupaciones-checkbox');
        checkboxes.forEach(cb => {
            cb.checked = seleccionar;
        });
    }

    aceptarSeleccionAgrupacionesModal() {
        const checkboxes = document.querySelectorAll('#modalAgrupacionesList .modal-agrupaciones-checkbox');

        // 🔥 LIMPIAR selecciones anteriores y reconstruir con las nuevas (evita duplicados)
        this.agrupacionesSeleccionadas = [];

        checkboxes.forEach(cb => {
            if (cb.checked) {
                const id = cb.value;
                const nombre = cb.getAttribute('data-nombre') || '';
                const clave = cb.getAttribute('data-clave') || '';
                const catalogo = cb.getAttribute('data-catalogo') || '';

                // Verificar si ya existe (por si acaso)
                if (!this.agrupacionesSeleccionadas.some(a => parseInt(a.id) === parseInt(id))) {
                    this.agrupacionesSeleccionadas.push({
                        id: parseInt(id),
                        nombre: nombre,
                        clave: clave,
                        catalogoNombre: catalogo
                    });
                }
            }
        });

        this.actualizarListaAgrupaciones();
        console.log('✅ Agrupaciones seleccionadas:', this.agrupacionesSeleccionadas);
    }

    removerAgrupacion(index) {
        this.agrupacionesSeleccionadas.splice(index, 1);
        this.actualizarListaAgrupaciones();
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
                <span class="placeholder-text">
                    <i class="fas fa-layer-group"></i> 
                    ${agrupacion.catalogoNombre ? `[${this.escapeHtml(agrupacion.catalogoNombre)}] ` : ''}
                    ${this.escapeHtml(displayTexto)}
                </span>
                <button class="btn-remover-agrupacion" data-index="${index}">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;
        });
        this.agrupacionesSeleccionadasDiv.innerHTML = html;

        this.agrupacionesSeleccionadasDiv.querySelectorAll('.btn-remover-agrupacion').forEach(btn => {
            btn.addEventListener('click', () => {
                const index = parseInt(btn.dataset.index);
                this.removerAgrupacion(index);
            });
        });
    }

    filtrarAgrupacionesModal(filtro) {
        if (!this.agrupacionesModalCache) return;

        if (!filtro || filtro.trim() === '') {
            this.renderizarListaAgrupacionesModal(this.agrupacionesModalCache);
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

        this.renderizarListaAgrupacionesModal(filtradas);
    }

    // ========== DATATABLE ==========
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
            ordering: false,
            searching: true,
            processing: true,
            serverSide: false,
            pageLength: 25,
            lengthMenu: [[10, 25, 50, 100, -1], [10, 25, 50, 100, "Todos"]],
            order: [[6, 'asc']],
            scrollX: true,
            scrollY: '60vh',
            scrollCollapse: true,
            autoWidth: false,
            destroy: true,
            data: [],
            columns: [
                { data: 'razonSocial', title: 'RAZÓN SOCIAL', defaultContent: '--' },
                { data: 'puesto', title: 'PUESTO', defaultContent: '--' },
                { data: 'agrupacion1', title: 'AGRUPACIÓN 1', defaultContent: '--' },
                { data: 'agrupacion2', title: 'AGRUPACIÓN 2', defaultContent: '--' },
                { data: 'tipoNomina', title: 'TIPO NÓMINA', defaultContent: '--' },
                { data: 'numeroEmpleado', title: 'NÚM. EMPLEADO', defaultContent: '--' },
                { data: 'nombre', title: 'NOMBRE', defaultContent: '--' },
                { data: 'apellidoPaterno', title: 'APELLIDO PATERNO', defaultContent: '--' },
                { data: 'apellidoMaterno', title: 'APELLIDO MATERNO', defaultContent: '--' },
                { data: 'fecha', title: 'FECHA', defaultContent: '--' },
                {
                    data: 'entrada',
                    title: 'ENTRADA',
                    defaultContent: '--',
                    render: function (data, type, row) {
                        if (type === 'export') {
                            // Para exportación: solo el texto
                            return data || '--';
                        }
                        // Para visualización: HTML con color
                        const bgColor = row.colorEntrada || '#FFFFFF';
                        return `<span style="background-color: ${bgColor}; padding: 4px 8px; border-radius: 4px; display: inline-block;">${this.escapeHtml(data || '--')}</span>`;
                    }.bind(this)
                },
                {
                    data: 'comedor',
                    title: 'COMEDOR',
                    defaultContent: '--',
                    render: function (data, type, row) {
                        if (type === 'export') {
                            return data || '--';
                        }
                        const bgColor = row.colorComedor || '#FFFFFF';
                        return `<span style="background-color: ${bgColor}; padding: 4px 8px; border-radius: 4px; display: inline-block;">${this.escapeHtml(data || '--')}</span>`;
                    }.bind(this)
                },
                {
                    data: 'salida',
                    title: 'SALIDA',
                    defaultContent: '--',
                    render: function (data, type, row) {
                        if (type === 'export') {
                            return data || '--';
                        }
                        const bgColor = row.colorSalida || '#FFFFFF';
                        return `<span style="background-color: ${bgColor}; padding: 4px 8px; border-radius: 4px; display: inline-block;">${this.escapeHtml(data || '--')}</span>`;
                    }.bind(this)
                },
                {
                    data: 'estatus',
                    title: 'ESTATUS',
                    defaultContent: '',
                    render: function (data, type, row) {
                        const texto = (data && data.trim()) ? data : '';
                        if (type === 'export') {
                            return texto;
                        }
                        const bgColor = row.colorEstatus || '#FFFFFF';
                        let textColor = '#333';
                        if (bgColor === '#E31B1B') textColor = 'white';
                        if (bgColor === '#FFC107') textColor = '#333';
                        return `<span style="background-color: ${bgColor}; color: ${textColor}; padding: 4px 12px; border-radius: 20px; display: inline-block; font-size: 11px; font-weight: 500;">${this.escapeHtml(texto)}</span>`;
                    }.bind(this)
                }
            ]
        });
    }

    cargarDatosDataTable() {
        if (!this.validarFechas() || !this.validarBusqueda()) return;

        this.loader.style.display = 'block';

        const tipo = this.tipoBusqueda.value;
        let url = '';

        if (tipo === 'usuarios') {
            if (this.usuariosSeleccionados.length === 0) {
                Swal.fire('Error', 'Selecciona al menos un usuario', 'warning');
                this.loader.style.display = 'none';
                return;
            }
            // 🔥 TRAER TODOS LOS DATOS (size grande)
            const idsUsuarios = this.usuariosSeleccionados.map(u => u.id).join(',');
            url = `/api/reportes/vertical/usuarios?inicio=${this.fechaInicio.value}&fin=${this.fechaFin.value}&size=99999&page=0&usuarios=${idsUsuarios}`;
        }
        else if (tipo === 'razon_social_nomina') {
            if (!this.selectRazonSocial?.value) {
                Swal.fire('Error', 'Selecciona una razón social', 'warning');
                this.loader.style.display = 'none';
                return;
            }
            if (!this.selectTipoNomina?.value) {
                Swal.fire('Error', 'Selecciona un tipo de nómina', 'warning');
                this.loader.style.display = 'none';
                return;
            }
            url = `/api/reportes/vertical/razon-social-nomina?inicio=${this.fechaInicio.value}&fin=${this.fechaFin.value}&size=99999&page=0&idRazonSocial=${this.selectRazonSocial.value}&tipoNomina=${this.selectTipoNomina.value}`;
        }
        else if (tipo === 'agrupaciones') {
            if (this.agrupacionesSeleccionadas.length === 0) {
                Swal.fire('Error', 'Selecciona al menos una agrupación', 'warning');
                this.loader.style.display = 'none';
                return;
            }
            const idsAgrupaciones = this.agrupacionesSeleccionadas.map(a => a.id).join(',');
            url = `/api/reportes/vertical/agrupaciones?inicio=${this.fechaInicio.value}&fin=${this.fechaFin.value}&size=99999&page=0&agrupaciones=${idsAgrupaciones}`;
        }

        console.log('URL de petición:', url);

        fetch(url, {
            headers: {
                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content,
                'Accept': 'application/json'
            }
        })
            .then(response => response.json())
            .then(result => {
                this.loader.style.display = 'none';
                console.log('Respuesta:', result);

                let datos = result.datos || [];
                this.datosExportacion = datos;
                if (datos.length > 0) {
                    this.totalRegistros = datos.length;

                    if (this.resultadosInfo && this.totalRegistrosInfo) {
                        this.resultadosInfo.style.display = 'flex';
                        this.totalRegistrosInfo.textContent = this.totalRegistros;
                    }

                    this.dataTable.clear();
                    this.dataTable.rows.add(datos);
                    this.dataTable.draw();
                } else {
                    this.dataTable.clear();
                    this.dataTable.draw();
                    Swal.fire('Sin resultados', 'No se encontraron registros', 'info');
                    if (this.resultadosInfo) this.resultadosInfo.style.display = 'none';
                }
            })
            .catch(error => {
                console.error('Error:', error);
                this.loader.style.display = 'none';
                Swal.fire('Error', 'Error al consultar el reporte', 'error');
                this.dataTable.clear();
                this.dataTable.draw();
            });
    }

    // ========== VALIDACIONES ==========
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

        if (tipo === 'usuarios' && this.usuariosSeleccionados.length === 0) {
            Swal.fire('Error', 'Selecciona al menos un usuario', 'warning');
            return false;
        }

        if (tipo === 'razon_social_nomina') {
            if (!this.selectRazonSocial?.value) {
                Swal.fire('Error', 'Selecciona una razón social', 'warning');
                return false;
            }
            if (!this.selectTipoNomina?.value) {
                Swal.fire('Error', 'Selecciona un tipo de nómina', 'warning');
                return false;
            }
        }

        if (tipo === 'agrupaciones' && this.agrupacionesSeleccionadas.length === 0) {
            Swal.fire('Error', 'Selecciona al menos una agrupación', 'warning');
            return false;
        }

        return true;
    }

    async exportarExcel() {
        if (!this.datosExportacion || this.datosExportacion.length === 0) {
            Swal.fire('Error', 'No hay datos para exportar', 'warning');
            return;
        }

        Swal.fire({ title: 'Generando archivo...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });

        try {
            const todosLosDatos = this.datosExportacion;

            // Construir HTML con todos los datos (no solo la página actual)
            let html = `<!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <title>Reporte Vertical</title>
            <style>
                th { background-color: #FF613C; color: white; padding: 8px; border: 1px solid #ccc; }
                td { padding: 4px 8px; border: 1px solid #ccc; }
                table { border-collapse: collapse; }
            </style>
        </head>
        <body>
            <table>
                <thead>
                    <tr>
                        <th>RAZÓN SOCIAL</th><th>PUESTO</th><th>AGRUPACIÓN 1</th><th>AGRUPACIÓN 2</th>
                        <th>TIPO NÓMINA</th><th>NÚM. EMPLEADO</th><th>NOMBRE</th><th>APELLIDO PATERNO</th>
                        <th>APELLIDO MATERNO</th><th>FECHA</th><th>ENTRADA</th><th>COMEDOR</th><th>SALIDA</th><th>ESTATUS</th>
                    </tr>
                </thead>
                <tbody>`;

            for (const item of todosLosDatos) {
                html += '<tr>';
                html += `<td>${this.escapeHtml(item.razonSocial || '--')}<\/td>`;
                html += `<td>${this.escapeHtml(item.puesto || '--')}<\/td>`;
                html += `<td>${this.escapeHtml(item.agrupacion1 || '--')}<\/td>`;
                html += `<td>${this.escapeHtml(item.agrupacion2 || '--')}<\/td>`;
                html += `<td>${this.escapeHtml(item.tipoNomina || '--')}<\/td>`;
                html += `<td>${this.escapeHtml(item.numeroEmpleado || '--')}<\/td>`;
                html += `<td>${this.escapeHtml(item.nombre || '--')}<\/td>`;
                html += `<td>${this.escapeHtml(item.apellidoPaterno || '--')}<\/td>`;
                html += `<td>${this.escapeHtml(item.apellidoMaterno || '--')}<\/td>`;
                html += `<td>${this.escapeHtml(item.fecha || '--')}<\/td>`;

                // ENTRADA con color
                let entradaStyle = item.colorEntrada && item.colorEntrada !== '#FFFFFF'
                    ? ` style="background-color: ${item.colorEntrada};"` : '';
                html += `<td${entradaStyle}>${this.escapeHtml(item.entrada || '--')}<\/td>`;

                // COMEDOR con color
                let comedorStyle = item.colorComedor && item.colorComedor !== '#FFFFFF'
                    ? ` style="background-color: ${item.colorComedor};"` : '';
                html += `<td${comedorStyle}>${this.escapeHtml(item.comedor || '--')}<\/td>`;

                // SALIDA con color
                let salidaStyle = item.colorSalida && item.colorSalida !== '#FFFFFF'
                    ? ` style="background-color: ${item.colorSalida};"` : '';
                html += `<td${salidaStyle}>${this.escapeHtml(item.salida || '--')}<\/td>`;

                // ESTATUS con color
                let estatusStyle = '';
                let textColor = '';
                if (item.colorEstatus) {
                    textColor = (item.colorEstatus === '#E31B1B' || item.colorEstatus === '#dc3545') ? 'white' : '#333';
                    estatusStyle = ` style="background-color: ${item.colorEstatus}; color: ${textColor}; font-weight: bold;"`;
                }
                html += `<td${estatusStyle}>${this.escapeHtml(item.estatus || '')}<\/td>`;

                html += '</tr>';
            }

            html += `</tbody>
            </table>
            <p>Generado: ${new Date().toLocaleString()}</p>
        </body>
        </html>`;

            // Descargar como .xls
            const blob = new Blob([html], { type: 'application/vnd.ms-excel' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `reporte_vertical_${Date.now()}.xls`;
            a.click();
            URL.revokeObjectURL(url);

            // Destruir completamente cualquier Swal activo
            if (Swal.isVisible()) {
                Swal.close();
            }

            // Limpiar el DOM de posibles restos de Swal
            const existingModals = document.querySelectorAll('.swal2-container, .swal2-backdrop');
            existingModals.forEach(modal => modal.remove());

            // Mostrar nuevo Swal
            setTimeout(() => {
                Swal.fire({
                    icon: 'success',
                    title: '¡Archivo generado!',
                    html: `Se exportaron <strong>${todosLosDatos.length}</strong> registros correctamente`,
                    confirmButtonText: '✓ Cerrar',
                    confirmButtonColor: '#e64d2e',
                    showConfirmButton: true,
                    showCancelButton: false,
                    allowOutsideClick: false,
                    allowEscapeKey: false,
                    didOpen: () => {
                        // Forzar el foco en el botón
                        const confirmButton = Swal.getConfirmButton();
                        if (confirmButton) {
                            confirmButton.style.display = 'inline-flex';
                            confirmButton.style.visibility = 'visible';
                            confirmButton.focus();
                        }
                    }
                });
            }, 150);

        } catch (error) {
            console.error('Error:', error);
            Swal.close();
            Swal.fire('Error', error.message, 'error');
        }
    }

    // ========== LIMPIAR ==========
    limpiar() {
        this.setFechasDefault();

        if (this.tipoBusqueda) this.tipoBusqueda.value = '0';

        this.usuariosSeleccionados = [];
        this.agrupacionesSeleccionadas = [];

        this.actualizarListaUsuarios();
        this.actualizarListaAgrupaciones();

        if (this.selectRazonSocial) this.selectRazonSocial.value = '';
        if (this.selectTipoNomina) this.selectTipoNomina.value = '';

        this.mostrarFiltros();

        if (this.dataTable) {
            this.dataTable.clear();
            this.dataTable.draw();
        }

        if (this.resultadosInfo) this.resultadosInfo.style.display = 'none';

        Swal.fire('Limpio', 'Filtros restablecidos', 'success');
    }

    // ========== UTILERÍAS ==========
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

// ========== FUNCIONES GLOBALES ==========
window.initReporteVertical = () => {
    if (window.reporteVerticalInstance) {
        if (window.reporteVerticalInstance.dataTable) {
            window.reporteVerticalInstance.dataTable.destroy();
        }
        window.reporteVerticalInstance = null;
    }
    window.reporteVerticalInstance = new ReporteDetalladoVertical();
};