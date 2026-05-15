// modules/reportes/reporte-tiempo-laborado.js

class ReporteTiempoLaborado {
    constructor() {
        // Singleton
        if (window.reporteTiempoInstance) {
            window.reporteTiempoInstance = null;
        }
        window.reporteTiempoInstance = this;

        this.usuariosSeleccionados = [];
        this.agrupacionesSeleccionadas = [];
        this.tipoBusquedaActual = '';
        this.fechas = [];
        this.datosExportacion = [];
        this.datosCompletosExportacion = [];
        this.agrupacionesSeleccionadasTemp = [];
        this.agrupacionesCache = [];
        // Variables de paginación
        this.paginaActual = 0;
        this.totalPaginas = 0;
        this.totalRegistros = 0;
        this.cargandoDatos = false;

        this.initElements();
        this.initEvents();
        this.setFechasDefault();
        this.cargarAgrupaciones();
    }

    initElements() {
        // Elementos principales
        this.fechaInicio = document.getElementById('reporteTiempo-date1');
        this.fechaFin = document.getElementById('reporteTiempo-date2');
        this.tipoBusqueda = document.getElementById('reporteTiempo-tipoBusqueda');
        this.btnConsultar = document.getElementById('reporteTiempo-btnBuscar');
        this.btnExportExcel = document.getElementById('reporteTiempo-btnExportar');
        this.loader = document.getElementById('reporteTiempo-loader');

        // Elementos de la tabla
        this.tablaCabecera = document.getElementById('reporteTiempo-cabecera');
        this.tablaCuerpo = document.getElementById('reporteTiempo-cuerpo');
        this.paginacionDiv = document.getElementById('reporteTiempo-paginacion');

        // Filtros dinámicos
        this.filtrosUsuarios = document.getElementById('reporteTiempo-filtrosUsuarios');
        this.filtrosAgrupaciones = document.getElementById('reporteTiempo-filtrosAgrupaciones');

        // Elementos de usuarios
        this.usuariosSeleccionadosDiv = document.getElementById('reporteTiempo-usuariosSeleccionadoDisplay');
        this.usuariosSelectedTags = document.getElementById('reporteTiempo-usuariosSelectedTags');
        this.btnAbrirModalUsuarios = document.getElementById('reporteTiempo-btnSeleccionarUsuarios');

        // Elementos de agrupaciones
        this.agrupacionesSeleccionadasDiv = document.getElementById('reporteTiempo-agrupacionesSeleccionadoDisplay');
        this.agrupacionesSelectedTags = document.getElementById('reporteTiempo-agrupacionesSelectedTags');
        this.btnAbrirModalAgrupaciones = document.getElementById('reporteTiempo-btnSeleccionarAgrupaciones');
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
                this.abrirModalUsuarios();
            });
        }

        if (this.btnAbrirModalAgrupaciones) {
            this.btnAbrirModalAgrupaciones.addEventListener('click', () => {
                this.abrirModalAgrupaciones();
            });
        }
    }

    mostrarFiltros() {
        const valor = this.tipoBusqueda?.value;

        if (this.filtrosUsuarios) this.filtrosUsuarios.style.display = 'none';
        if (this.filtrosAgrupaciones) this.filtrosAgrupaciones.style.display = 'none';

        if (valor === 'usuarios' && this.filtrosUsuarios) {
            this.filtrosUsuarios.style.display = 'block';
        } else if (valor === 'agrupaciones' && this.filtrosAgrupaciones) {
            this.filtrosAgrupaciones.style.display = 'block';
        }
    }

    setFechasDefault() {
        const hoy = new Date();
        const hace7Dias = new Date();
        hace7Dias.setDate(hoy.getDate() - 7);

        const formatDate = (date) => {
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const day = String(date.getDate()).padStart(2, '0');
            return `${year}-${month}-${day}`;
        };

        if (this.fechaInicio && !this.fechaInicio.value) {
            this.fechaInicio.value = formatDate(hace7Dias);
        }
        if (this.fechaFin && !this.fechaFin.value) {
            this.fechaFin.value = formatDate(hoy);
        }
    }

    // ========== CARGAR DATOS ==========
    async cargarDatos() {
        if (!this.validarFechas() || !this.validarBusqueda()) return;

        this.tipoBusquedaActual = this.tipoBusqueda.value;
        this.paginaActual = 0;

        if (this.loader) this.loader.style.display = 'flex';

        try {
            await this.cargarPaginaReporte(0);
        } catch (error) {
            console.error('Error:', error);
            Swal.fire('Error', 'Error de conexión', 'error');
            this.renderizarTablaVacia();
        } finally {
            if (this.loader) this.loader.style.display = 'none';
        }
    }

    async cargarPaginaReporte(page) {
        if (this.cargandoDatos) return;
        this.cargandoDatos = true;

        try {
            this.fechas = [];

            const params = new URLSearchParams();
            params.append('page', page);
            params.append('size', 5);
            params.append('inicio', this.fechaInicio.value);
            params.append('fin', this.fechaFin.value);

            if (this.tipoBusquedaActual === 'usuarios' && this.usuariosSeleccionados.length > 0) {
                params.append('idUsuarios', this.usuariosSeleccionados.map(u => u.id).join(','));
            } else if (this.tipoBusquedaActual === 'agrupaciones' && this.agrupacionesSeleccionadas.length > 0) {
                params.append('idAgrupaciones', this.agrupacionesSeleccionadas.map(a => a.id).join(','));
            }

            const url = `/reporteria/registroempleado/tiempolaborado?${params.toString()}`;
            const response = await fetch(url, {
                headers: {
                    'Accept': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content
                }
            });

            const result = await response.json();

            if (result.success && result.datos && result.datos.length > 0) {
                this.paginaActual = result.paginaActual || page;
                this.totalPaginas = result.totalPaginas || 1;
                this.totalRegistros = result.totalRegistros || result.datos.length;
                // Filtrar fechas fuera del rango seleccionado
                const fechaInicio = new Date(this.fechaInicio.value);
                const fechaFin = new Date(this.fechaFin.value);

                this.fechas = (result.fechas || []).filter(fecha => {
                    const fechaActual = new Date(fecha);
                    return fechaActual >= fechaInicio && fechaActual <= fechaFin;
                });
                this.datosExportacion = result.datos;

                this.renderizarTabla(result.datos);
                this.renderizarPaginacion();
            } else {
                this.renderizarTablaVacia();
                if (this.paginacionDiv) this.paginacionDiv.innerHTML = '';
                if (page === 0) {
                    Swal.fire('Sin resultados', 'No se encontraron registros', 'info');
                }
            }

        } catch (error) {
            console.error('Error:', error);
            this.renderizarTablaVacia();
            throw error;
        } finally {
            this.cargandoDatos = false;
        }
    }

    renderizarTabla(datos) {
        if (!this.tablaCabecera || !this.tablaCuerpo) return;

        // 1. Construir cabecera
        let headerHtml = '<tr><th>AGRUPACIÓN</th><th>NÚMERO EMPLEADO</th><th>NOMBRE</th>';

        const titulos = this.obtenerTitulos(this.fechas);
        titulos.forEach(titulo => {
            headerHtml += `<th>${this.escapeHtml(titulo)}</th>`;
        });
        headerHtml += '</tr>';
        this.tablaCabecera.innerHTML = headerHtml;

        // 2. Construir cuerpo
        if (!datos || datos.length === 0) {
            this.tablaCuerpo.innerHTML = '<tr><td colspan="10" class="text-center py-5">No hay datos para mostrar</td</tr>';
            return;
        }

        let bodyHtml = '';

        datos.forEach(empleado => {
            const agrupaciones = empleado.agrupaciones || [];
            const agrupacionText = agrupaciones.map(a => `${a.clave} - ${a.nombre}`).join(', ');
            const empleadoDatos = empleado.datos || {};

            bodyHtml += '<tr>';
            bodyHtml += `<td>${this.escapeHtml(agrupacionText)}</td>`;
            bodyHtml += `<td>${this.escapeHtml(empleado.numeroEmpleado || '--')}</td>`;
            bodyHtml += `<td>${this.escapeHtml(empleado.nombre || '--')}</td>`;

            this.fechas.forEach(fecha => {
                const diaData = empleadoDatos[fecha] || {};
                let displayValue = diaData.tiempoLaborado || '--:--:--';

                if (diaData.comentarios && !diaData.tiempoLaborado) {
                    displayValue = diaData.comentarios;
                }

                bodyHtml += `<td>${this.escapeHtml(displayValue)}</td>`;
            });

            bodyHtml += '</tr>';
        });

        this.tablaCuerpo.innerHTML = bodyHtml;
    }

    renderizarPaginacion() {
        if (!this.paginacionDiv) return;

        if (this.totalPaginas <= 1) {
            this.paginacionDiv.innerHTML = '';
            return;
        }

        let html = '<div class="d-flex justify-content-center gap-2 align-items-center flex-wrap">';

        // Botón Anterior
        html += `<button class="btn-paginacion" data-page="${this.paginaActual - 1}" ${this.paginaActual === 0 ? 'disabled' : ''}>
                <i class="fas fa-chevron-left"></i> Anterior
            </button>`;

        // Números de página
        for (let i = 0; i < this.totalPaginas; i++) {
            if (i === 0 || i === this.totalPaginas - 1 || (i >= this.paginaActual - 2 && i <= this.paginaActual + 2)) {
                if (i === this.paginaActual) {
                    html += `<button class="btn-paginacion active" data-page="${i}" style="background: #2c3e50; color: white; border-color: #2c3e50;">
                            ${i + 1}
                        </button>`;
                } else {
                    html += `<button class="btn-paginacion" data-page="${i}">
                            ${i + 1}
                        </button>`;
                }
            } else if (i === this.paginaActual - 3 || i === this.paginaActual + 3) {
                html += `<span class="mx-1">...</span>`;
            }
        }

        // Botón Siguiente
        html += `<button class="btn-paginacion" data-page="${this.paginaActual + 1}" ${this.paginaActual + 1 >= this.totalPaginas ? 'disabled' : ''}>
                Siguiente <i class="fas fa-chevron-right"></i>
            </button>`;

        html += '</div>';

        this.paginacionDiv.innerHTML = html;

        // Agregar eventos
        this.paginacionDiv.querySelectorAll('[data-page]').forEach(btn => {
            btn.addEventListener('click', async (e) => {
                const page = parseInt(btn.dataset.page);
                if (!isNaN(page) && page !== this.paginaActual && !this.cargandoDatos) {
                    if (this.loader) this.loader.style.display = 'flex';
                    await this.cargarPaginaReporte(page);
                    if (this.loader) this.loader.style.display = 'none';
                }
            });
        });
    }

    renderizarTablaVacia() {
        if (this.tablaCuerpo) {
            this.tablaCuerpo.innerHTML = '<tr><td colspan="10" class="text-center py-5">No hay datos para mostrar</td</tr>';
        }
        if (this.tablaCabecera && this.fechas.length > 0) {
            let headerHtml = '<tr><th>AGRUPACIÓN</th><th>NÚMERO EMPLEADO</th><th>NOMBRE</th>';
            const titulos = this.obtenerTitulos(this.fechas);
            titulos.forEach(titulo => {
                headerHtml += `<th>${this.escapeHtml(titulo)}</th>`;
            });
            headerHtml += '</tr>';
            this.tablaCabecera.innerHTML = headerHtml;
        }
    }

    async cargarTodosLosDatosParaExportar() {
        let todosLosDatos = [];
        let pagina = 0;
        let hayMas = true;

        while (hayMas) {
            const params = new URLSearchParams();
            params.append('page', pagina);
            params.append('inicio', this.fechaInicio.value);
            params.append('fin', this.fechaFin.value);

            if (this.tipoBusquedaActual === 'usuarios') {
                params.append('idUsuarios', this.usuariosSeleccionados.map(u => u.id).join(','));
            } else if (this.tipoBusquedaActual === 'agrupaciones') {
                params.append('idAgrupaciones', this.agrupacionesSeleccionadas.map(a => a.id).join(','));
            }

            const url = `/reporteria/registroempleado/tiempolaborado?${params.toString()}`;
            const response = await fetch(url, {
                headers: {
                    'Accept': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content
                }
            });

            const result = await response.json();

            if (result.success && result.datos && result.datos.length > 0) {
                todosLosDatos = [...todosLosDatos, ...result.datos];
                pagina++;
                hayMas = !result.esUltima; // Usas el campo "esUltima" que devuelve tu API
            } else {
                hayMas = false;
            }
        }

        this.datosCompletosExportacion = todosLosDatos;
    }

    obtenerTitulos(fechas) {
        const diasSemana = ['DOMINGO', 'LUNES', 'MARTES', 'MIÉRCOLES', 'JUEVES', 'VIERNES', 'SÁBADO'];
        return fechas.map(fecha => {
            const date = new Date(fecha + 'T12:00:00'); // <--- Fijar hora
            const diaSemana = diasSemana[date.getDay()];
            const dia = date.getDate().toString().padStart(2, '0');
            const mes = (date.getMonth() + 1).toString().padStart(2, '0');
            return `${diaSemana} ${dia}/${mes}`;
        });
    }

    // ========== MODAL DE USUARIOS ==========
    abrirModalUsuarios() {
        let modal = document.getElementById('reporteTiempo-modalUsuarios');
        if (!modal) return;

        modal.style.display = 'flex';
        this.cargarPaginaUsuarios(0);

        const closeBtn = document.getElementById('reporteTiempo-closeUsuariosModal');
        const cancelBtn = document.getElementById('reporteTiempo-cancelarUsuariosModal');
        const buscador = document.getElementById('reporteTiempo-buscadorUsuarios');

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

    async cargarAgrupaciones() {
        try {
            const response = await fetch('/api/agrupaciones/para_filtros', {
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content,
                    'Accept': 'application/json'
                }
            });
            const result = await response.json();

            let agrupaciones = [];
            if (Array.isArray(result)) {
                agrupaciones = result;
            } else if (result.success && Array.isArray(result.data)) {
                agrupaciones = result.data;
            }

            this.agrupacionesCache = agrupaciones;
            console.log('✅ Agrupaciones cargadas:', this.agrupacionesCache);
        } catch (error) {
            console.error('Error cargando agrupaciones:', error);
            this.agrupacionesCache = [];
        }
    }

    async cargarPaginaUsuarios(page, busqueda = '') {
        const container = document.getElementById('reporteTiempo-listaUsuarios');
        if (!container) return;

        container.innerHTML = '<tr><td colspan="3" class="text-center py-4"><div class="spinner-custom"></div>Cargando...</td</table>';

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

            let usuarios = [];
            let totalPaginas = 0;
            let paginaActual = 0;

            if (result.success) {
                usuarios = result.data || [];
                totalPaginas = result.pagination?.totalPaginas || result.totalPaginas || 1;
                paginaActual = result.pagination?.paginaActual || result.paginaActual || page;
            } else if (result.data) {
                usuarios = result.data;
                totalPaginas = result.totalPaginas || 1;
                paginaActual = result.paginaActual || page;
            }

            if (usuarios.length === 0) {
                container.innerHTML = '<tr><td colspan="3" class="text-center py-4">No se encontraron usuarios</td</tr>';
                return;
            }

            let html = '';
            usuarios.forEach(usuario => {
                const yaSeleccionado = this.usuariosSeleccionados.some(u => u.id == usuario.idPersona);
                html += `
                <tr>
                    <td style="padding: 10px;">${this.escapeHtml(usuario.usuario || usuario.numeroEmpleado || '')}</td>
                    <td style="padding: 10px;">${this.escapeHtml(usuario.nombre || '')}</td>
                    <td style="padding: 10px; text-align: center;">
                        ${!yaSeleccionado ?
                        `<button class="btn btn-sm btn-primary agregar-usuario" data-id="${usuario.idPersona}" data-numero="${usuario.usuario || usuario.numeroEmpleado}" data-nombre="${this.escapeHtml(usuario.nombre)}">Agregar</button>` :
                        '<span class="badge badge-success">Agregado</span>'}
                    </td>
                </tr>
            `;
            });

            html += `
                <tr>
                    <td colspan="3" class="text-center py-3">
                        <div class="d-flex justify-content-center gap-2">
                            <button class="btn-paginacion" data-page="${paginaActual - 1}" ${paginaActual === 0 ? 'disabled' : ''}>
                                <i class="fas fa-chevron-left"></i> Anterior
                            </button>
                            <span class="mx-3">Página ${paginaActual + 1} de ${totalPaginas}</span>
                            <button class="btn-paginacion" data-page="${paginaActual + 1}" ${paginaActual + 1 >= totalPaginas ? 'disabled' : ''}>
                                Siguiente <i class="fas fa-chevron-right"></i>
                            </button>
                        </div>
                    </td>
                </tr>
            `;

            container.innerHTML = html;

            container.querySelectorAll('.agregar-usuario').forEach(btn => {
                btn.addEventListener('click', () => {
                    const id = parseInt(btn.dataset.id);
                    const numero = btn.dataset.numero;
                    const nombre = btn.dataset.nombre;
                    this.agregarUsuario(id, numero, nombre);
                    const modal = document.getElementById('reporteTiempo-modalUsuarios');
                    if (modal) modal.style.display = 'none';
                });
            });

            container.querySelectorAll('.btn-paginacion[data-page]').forEach(btn => {
                btn.addEventListener('click', () => {
                    const newPage = parseInt(btn.dataset.page);
                    if (!isNaN(newPage)) {
                        this.cargarPaginaUsuarios(newPage, busqueda);
                    }
                });
            });

        } catch (error) {
            console.error('Error:', error);
            container.innerHTML = '<tr><td colspan="3" class="text-center py-4">Error de conexión</td</td>';
        }
    }

    agregarUsuario(id, numero, nombre) {
        if (!this.usuariosSeleccionados.some(u => u.id === id)) {
            this.usuariosSeleccionados.push({ id, numero, nombre });
            this.actualizarListaUsuarios();
        }
    }

    removerUsuario(index) {
        this.usuariosSeleccionados.splice(index, 1);
        this.actualizarListaUsuarios();
    }

    actualizarListaUsuarios() {
        if (!this.usuariosSelectedTags) return;

        if (this.usuariosSeleccionados.length === 0) {
            if (this.usuariosSeleccionadosDiv) {
                const placeholder = this.usuariosSeleccionadosDiv.querySelector('.placeholder-text');
                if (placeholder) placeholder.style.display = 'block';
            }
            this.usuariosSelectedTags.innerHTML = '';
            return;
        }

        if (this.usuariosSeleccionadosDiv) {
            const placeholder = this.usuariosSeleccionadosDiv.querySelector('.placeholder-text');
            if (placeholder) placeholder.style.display = 'none';
        }

        let html = '';
        this.usuariosSeleccionados.forEach((usuario, index) => {
            html += `
                <div class="tag-seleccionado">
                    <span><i class="fas fa-user"></i> ${this.escapeHtml(usuario.numero)} - ${this.escapeHtml(usuario.nombre)}</span>
                    <button class="btn-remover-agrupacion" data-index="${index}">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
            `;
        });
        this.usuariosSelectedTags.innerHTML = html;

        this.usuariosSelectedTags.querySelectorAll('.btn-remover-agrupacion').forEach(btn => {
            btn.addEventListener('click', () => {
                const index = parseInt(btn.dataset.index);
                this.removerUsuario(index);
            });
        });
    }

    async abrirModalAgrupaciones() {
        const modal = document.getElementById('reporteTiempo-modalAgrupaciones');
        if (!modal) return;

        if (!this.agrupacionesSeleccionadasTemp) {
            this.agrupacionesSeleccionadasTemp = [];
        }
        this.agrupacionesSeleccionadasTemp = [...this.agrupacionesSeleccionadas];

        const container = document.getElementById('reporteTiempo-listaAgrupaciones');
        if (container) {
            container.innerHTML = '<tr><td colspan="3" class="text-center py-4">Cargando...</td</tr>';
            modal.style.display = 'flex';

            if (!this.agrupacionesCache || this.agrupacionesCache.length === 0) {
                await this.cargarAgrupaciones();
            }

            this.renderizarListaAgrupacionesModal(this.agrupacionesCache);
        }

        this.agrupacionesSeleccionadasTemp = [...this.agrupacionesSeleccionadas];

        const closeBtn = document.getElementById('reporteTiempo-closeAgrupacionesModal');
        const cancelBtn = document.getElementById('reporteTiempo-cancelarAgrupaciones');
        const acceptBtn = document.getElementById('reporteTiempo-aceptarAgrupaciones');
        const searchInput = document.getElementById('reporteTiempo-buscadorAgrupaciones');
        const selectAllCheckbox = document.getElementById('reporteTiempo-selectAllAgrupaciones');

        const cerrarModal = () => modal.style.display = 'none';
        if (closeBtn) closeBtn.onclick = cerrarModal;
        if (cancelBtn) cancelBtn.onclick = cerrarModal;

        if (acceptBtn) {
            acceptBtn.onclick = () => {
                this.aceptarSeleccionAgrupaciones();
                cerrarModal();
            };
        }

        if (searchInput) {
            searchInput.value = '';
            searchInput.onkeyup = () => this.filtrarAgrupacionesModal(searchInput.value);
        }

        if (selectAllCheckbox) {
            selectAllCheckbox.checked = false;
            selectAllCheckbox.onchange = () => this.seleccionarTodasAgrupaciones(selectAllCheckbox.checked);
        }
    }

    renderizarListaAgrupacionesModal(agrupaciones) {
        const container = document.getElementById('reporteTiempo-listaAgrupaciones');
        if (!container) return;

        if (!this.agrupacionesSeleccionadasTemp) {
            this.agrupacionesSeleccionadasTemp = [];
        }

        let html = '';

        if (!agrupaciones || !Array.isArray(agrupaciones) || agrupaciones.length === 0) {
            container.innerHTML = '<tr><td colspan="3" class="text-center py-4">No hay agrupaciones disponibles</td</tr>';
            return;
        }

        for (let i = 0; i < agrupaciones.length; i++) {
            const catalogo = agrupaciones[i];

            if (!catalogo || !catalogo.lista || !Array.isArray(catalogo.lista)) {
                continue;
            }

            for (let j = 0; j < catalogo.lista.length; j++) {
                const item = catalogo.lista[j];

                if (!item) continue;

                const id = item.idAgrup;
                const clave = item.clave || '';
                const nombre = item.nombre || 'Sin nombre';

                if (!id) continue;

                const seleccionada = (this.agrupacionesSeleccionadas && Array.isArray(this.agrupacionesSeleccionadas))
                    ? this.agrupacionesSeleccionadas.some(a => a && a.id === id)
                    : false;

                html += `
            <tr>
                <td style="text-align:center">
                    <input type="checkbox" value="${id}" data-nombre="${this.escapeHtml(nombre)}" data-clave="${this.escapeHtml(clave)}" ${seleccionada ? 'checked' : ''} class="agrupacion-checkbox">
                </td>
                <td>${this.escapeHtml(clave)}</td>
                <td>${this.escapeHtml(nombre)}</td>
            </tr>
            `;
            }
        }

        if (!html) {
            container.innerHTML = '<tr><td colspan="3" class="text-center py-4">No hay agrupaciones disponibles</td</tr>';
            return;
        }

        container.innerHTML = html;

        const checkboxes = container.querySelectorAll('.agrupacion-checkbox');
        checkboxes.forEach((cb) => {
            cb.addEventListener('change', () => {
                const id = parseInt(cb.value);
                const nombre = cb.dataset.nombre;
                const clave = cb.dataset.clave;

                if (cb.checked) {
                    if (!this.agrupacionesSeleccionadasTemp.some(a => a && a.id === id)) {
                        this.agrupacionesSeleccionadasTemp.push({ id, nombre, clave });
                    }
                } else {
                    this.agrupacionesSeleccionadasTemp = this.agrupacionesSeleccionadasTemp.filter(a => a && a.id !== id);
                }
            });
        });
    }

    filtrarAgrupacionesModal(filtro) {
        if (!this.agrupacionesCache) return;

        if (!filtro) {
            this.renderizarListaAgrupacionesModal(this.agrupacionesCache);
            return;
        }

        const filtradas = [];
        this.agrupacionesCache.forEach(catalogo => {
            const itemsFiltrados = catalogo.lista.filter(item =>
                item.nombre?.toLowerCase().includes(filtro.toLowerCase()) ||
                item.clave?.toLowerCase().includes(filtro.toLowerCase())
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

    seleccionarTodasAgrupaciones(seleccionar) {
        if (!this.agrupacionesSeleccionadasTemp) {
            this.agrupacionesSeleccionadasTemp = [];
        }

        const checkboxes = document.querySelectorAll('#reporteTiempo-listaAgrupaciones .agrupacion-checkbox');

        checkboxes.forEach(cb => {
            cb.checked = seleccionar;
            const id = parseInt(cb.value);
            const nombre = cb.dataset.nombre;
            const clave = cb.dataset.clave;

            if (seleccionar) {
                if (!this.agrupacionesSeleccionadasTemp.some(a => a && a.id === id)) {
                    this.agrupacionesSeleccionadasTemp.push({ id, nombre, clave });
                }
            } else {
                this.agrupacionesSeleccionadasTemp = this.agrupacionesSeleccionadasTemp.filter(a => a && a.id !== id);
            }
        });
    }

    aceptarSeleccionAgrupaciones() {
        if (!this.agrupacionesSeleccionadasTemp) {
            this.agrupacionesSeleccionadasTemp = [];
        }

        if (this.agrupacionesSeleccionadasTemp && Array.isArray(this.agrupacionesSeleccionadasTemp)) {
            this.agrupacionesSeleccionadas = [...this.agrupacionesSeleccionadasTemp];
            this.actualizarListaAgrupaciones();
        } else {
            this.agrupacionesSeleccionadas = [];
        }
        this.agrupacionesSeleccionadasTemp = [];
    }

    removerAgrupacion(index) {
        this.agrupacionesSeleccionadas.splice(index, 1);
        this.actualizarListaAgrupaciones();
    }

    actualizarListaAgrupaciones() {
        if (!this.agrupacionesSelectedTags) return;

        if (this.agrupacionesSeleccionadas.length === 0) {
            if (this.agrupacionesSeleccionadasDiv) {
                const placeholder = this.agrupacionesSeleccionadasDiv.querySelector('.placeholder-text');
                if (placeholder) placeholder.style.display = 'block';
            }
            this.agrupacionesSelectedTags.innerHTML = '';
            return;
        }

        if (this.agrupacionesSeleccionadasDiv) {
            const placeholder = this.agrupacionesSeleccionadasDiv.querySelector('.placeholder-text');
            if (placeholder) placeholder.style.display = 'none';
        }

        let html = '';
        this.agrupacionesSeleccionadas.forEach((agrup, index) => {
            html += `
                <div class="tag-seleccionado">
                    <span><i class="fas fa-layer-group"></i> ${this.escapeHtml(agrup.nombre)}</span>
                    <button class="btn-remover-agrupacion" data-index="${index}">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
            `;
        });
        this.agrupacionesSelectedTags.innerHTML = html;

        this.agrupacionesSelectedTags.querySelectorAll('.btn-remover-agrupacion').forEach(btn => {
            btn.addEventListener('click', () => {
                const index = parseInt(btn.dataset.index);
                this.removerAgrupacion(index);
            });
        });
    }

    async exportarExcel() {
        if (!this.datosExportacion || this.datosExportacion.length === 0) {
            Swal.fire('Error', 'No hay datos para exportar', 'warning');
            return;
        }

        Swal.fire({
            icon: 'info',
            title: 'Preparando reporte...',
            html: 'Estamos generando tu archivo Excel, espera un momento.',
            allowOutsideClick: false,
            allowEscapeKey: false,
            didOpen: () => {
                Swal.showLoading();
                const loadingText = document.querySelector('.swal2-html-container');
                if (loadingText) {
                    loadingText.style.color = '#666';
                    loadingText.style.marginTop = '10px';
                }
            }
        });

        try {
            // Cargar TODOS los registros página por página
            let todosLosDatos = [];
            let pagina = 0;
            let hayMas = true;

            while (hayMas) {
                const params = new URLSearchParams();
                params.append('page', pagina);
                params.append('inicio', this.fechaInicio.value);
                params.append('fin', this.fechaFin.value);

                if (this.tipoBusquedaActual === 'usuarios' && this.usuariosSeleccionados.length > 0) {
                    params.append('idUsuarios', this.usuariosSeleccionados.map(u => u.id).join(','));
                } else if (this.tipoBusquedaActual === 'agrupaciones' && this.agrupacionesSeleccionadas.length > 0) {
                    params.append('idAgrupaciones', this.agrupacionesSeleccionadas.map(a => a.id).join(','));
                }

                const url = `/reporteria/registroempleado/tiempolaborado?${params.toString()}`;
                const response = await fetch(url, {
                    headers: {
                        'Accept': 'application/json',
                        'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content
                    }
                });

                const result = await response.json();

                if (result.success && result.datos && result.datos.length > 0) {
                    todosLosDatos = [...todosLosDatos, ...result.datos];
                    pagina++;
                    hayMas = !result.esUltima;
                } else {
                    hayMas = false;
                }
            }

            if (todosLosDatos.length === 0) {
                Swal.close();
                Swal.fire('Error', 'No hay datos para exportar', 'warning');
                return;
            }

            // Generar Excel con todos los datos
            const fechas = this.fechas;
            const titulos = this.obtenerTitulos(fechas);

            let html = `<!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <title>Reporte Tiempo Laborado</title>
            <style>
                th { background-color: #2c3e50; color: white; padding: 8px; border: 1px solid #ccc; }
                td { padding: 6px 8px; border: 1px solid #ccc; }
                table { border-collapse: collapse; width: 100%; }
            </style>
        </head>
        <body>
            <h2>Reporte Tiempo Laborado</h2>
            <p>Período: ${this.fechaInicio.value} al ${this.fechaFin.value}</p>
            <p>Total de registros: ${todosLosDatos.length}</p>
            <table border="1">
                <thead>
                    <tr>
                        <th>AGRUPACIÓN</th>
                        <th>NÚMERO EMPLEADO</th>
                        <th>NOMBRE</th>`;

            for (const titulo of titulos) {
                html += `<th>${titulo}</th>`;
            }
            html += `</thead><tbody>`;

            for (const empleado of todosLosDatos) {
                const agrupaciones = empleado.agrupaciones || [];
                const agrupacionText = agrupaciones.map(a => `${a.clave} - ${a.nombre}`).join(', ');
                const empleadoDatos = empleado.datos || {};

                html += '<tr>';
                html += `<td>${this.escapeHtml(agrupacionText)}</td>`;
                html += `<td>${this.escapeHtml(empleado.numeroEmpleado || '--')}</td>`;
                html += `<td>${this.escapeHtml(empleado.nombre || '--')}</td>`;

                for (const fecha of fechas) {
                    const diaData = empleadoDatos[fecha] || {};
                    let displayValue = diaData.tiempoLaborado || '--:--:--';

                    if (diaData.comentarios && !diaData.tiempoLaborado) {
                        displayValue = diaData.comentarios;
                    }

                    html += `<td>${this.escapeHtml(displayValue)}</td>`;
                }

                html += '</tr>';
            }

            html += `</tbody>
            </table>
            <p>Generado: ${new Date().toLocaleString()}</p>
        </body>
        </html>`;

            const blob = new Blob([html], { type: 'application/vnd.ms-excel' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `reporte_tiempo_laborado_${Date.now()}.xls`;
            a.click();
            URL.revokeObjectURL(url);

            Swal.close();

            // Mostrar Swal de éxito con botón visible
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
                    allowEscapeKey: false
                });
            }, 150);

        } catch (error) {
            console.error('Error:', error);
            Swal.close();
            Swal.fire('Error', error.message, 'error');
        }
    }

    // ========== VALIDACIONES ==========
    validarFechas() {
        if (!this.fechaInicio?.value || !this.fechaFin?.value) {
            Swal.fire('Error', 'Selecciona ambas fechas', 'warning');
            return false;
        }

        if (this.fechaInicio.value > this.fechaFin.value) {
            Swal.fire('Error', 'La fecha de inicio no puede ser mayor a la fecha de fin', 'warning');
            return false;
        }

        return true;
    }

    validarBusqueda() {
        const tipo = this.tipoBusqueda?.value;

        if (!tipo || tipo === '') {
            Swal.fire('Error', 'Selecciona un tipo de búsqueda', 'warning');
            return false;
        }

        if (tipo === 'usuarios' && this.usuariosSeleccionados.length === 0) {
            Swal.fire('Error', 'Selecciona al menos un usuario', 'warning');
            return false;
        }

        if (tipo === 'agrupaciones' && this.agrupacionesSeleccionadas.length === 0) {
            Swal.fire('Error', 'Selecciona al menos una agrupación', 'warning');
            return false;
        }

        return true;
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

// ========== INICIALIZACIÓN ==========
window.initReporteTiempoLaborado = () => {
    if (window.reporteTiempoInstance) {
        window.reporteTiempoInstance = null;
    }
    window.reporteTiempoInstance = new ReporteTiempoLaborado();
};