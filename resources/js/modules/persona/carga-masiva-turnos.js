// cambio-turno.js
(function () {
    'use strict';

    class CambioTurnoMasivo {
        constructor() {
            this.apiUrl = '/api';
            this.empleadosList = [];
            this.turnosList = [];
            this.empleadosPaginacion = {
                paginaActual: 0,
                totalPaginas: 0,
                totalRegistros: 0,
                busquedaActual: ''
            };
            this.resultados = {
                exitosos: 0,
                errores: 0,
                detalle: []
            };
            this.procesando = false;
            this.archivoSeleccionado = null;
            this.inputActual = null;
            this.currentMetodo = 'excel';
            this.inicializado = false;
            this.origen = null;
        }

        async init() {
            if (this.inicializado) {
                console.log('CambioTurnoMasivo ya inicializado');
                return;
            }

            console.log('Inicializando CambioTurnoMasivo...');
            await this.cargarCatalogos();
            this.initEventListeners();
            this.initFileUpload();
            this.initPasteTable();
            this.configurarAutocompletado();
            this.mostrarMetodo('excel');
            this.inicializado = true;
        }

        async cargarCatalogos() {
            try {
                // Cargar turnos - la respuesta es directamente el array
                const turnosResponse = await fetch(`${this.apiUrl}/turnos`, {
                    headers: { 'Accept': 'application/json' }
                });

                if (turnosResponse.ok) {
                    const turnosData = await turnosResponse.json();
                    // La respuesta es un array directamente, no tiene propiedad 'success'
                    if (Array.isArray(turnosData)) {
                        this.turnosList = turnosData;
                        console.log('Turnos cargados:', this.turnosList.length);
                    } else if (turnosData.success && turnosData.data) {
                        this.turnosList = turnosData.data;
                    } else {
                        this.turnosList = [];
                    }
                } else {
                    this.turnosList = [];
                }

                // Cargar empleados
                await this.cargarEmpleados();
            } catch (error) {
                console.error('Error cargando catálogos:', error);
                this.turnosList = [];
                this.empleadosList = [];
            }
        }

        async cargarEmpleados(busqueda = '', pagina = 0) {
            try {
                let url;
                if (busqueda && busqueda.trim() !== '') {
                    url = `${this.apiUrl}/personas/buscar/usuarios/por-nombre?page=${pagina}&size=20&nombre=${encodeURIComponent(busqueda)}`;
                } else {
                    url = `${this.apiUrl}/personas/buscar/usuarios?page=${pagina}&size=20&estado=1`;
                }

                const response = await fetch(url, {
                    headers: { 'Accept': 'application/json' }
                });
                const result = await response.json();

                if (result.success) {
                    this.empleadosList = result.data || [];
                    this.empleadosPaginacion = {
                        paginaActual: result.paginaActual || 0,
                        totalPaginas: result.totalPaginas || 0,
                        totalRegistros: result.totalRegistros || 0,
                        busquedaActual: busqueda
                    };
                    console.log('Empleados cargados:', this.empleadosList.length);
                    return true;
                }
                return false;
            } catch (error) {
                console.error('Error cargando empleados:', error);
                return false;
            }
        }

        async paginaAnteriorEmpleados() {
            if (this.empleadosPaginacion && this.empleadosPaginacion.paginaActual > 0) {
                const nuevaPagina = this.empleadosPaginacion.paginaActual - 1;
                await this.cargarEmpleados(this.empleadosPaginacion.busquedaActual || '', nuevaPagina);
                await this.recargarModalSugerenciasEmpleados();
            }
        }

        async paginaSiguienteEmpleados() {
            if (this.empleadosPaginacion && this.empleadosPaginacion.paginaActual + 1 < this.empleadosPaginacion.totalPaginas) {
                const nuevaPagina = this.empleadosPaginacion.paginaActual + 1;
                await this.cargarEmpleados(this.empleadosPaginacion.busquedaActual || '', nuevaPagina);
                await this.recargarModalSugerenciasEmpleados();
            }
        }

        async recargarModalSugerenciasEmpleados() {
            if (this.inputActual && this.inputActual.getAttribute('data-catalogo') === 'EMPLEADO') {
                const items = this.empleadosList.map(emp => ({
                    id: emp.numeroEmpleado || emp.id,
                    nombre: `${emp.numeroEmpleado} - ${emp.nombre}`,
                    numeroEmpleado: emp.numeroEmpleado
                }));

                const listaContainer = document.getElementById('listaSugerencias');
                if (listaContainer) {
                    listaContainer.innerHTML = this.renderListaSugerenciasEmpleados(items);
                    this.reasignarEventosItemsEmpleados();
                    this.agregarControlesPaginacion(listaContainer.parentElement);
                }
            }
        }

        renderListaSugerenciasEmpleados(items) {
            let html = items.map(item => `
                <div class="sugerencia-item" 
                     data-id="${item.id}" 
                     data-nombre="${this.escapeHtml(item.nombre)}"
                     data-numero="${item.numeroEmpleado}"
                     style="padding: 10px; cursor: pointer; border-bottom: 1px solid #eee;">
                    <i class="fas fa-user"></i> ${this.escapeHtml(item.nombre)}
                </div>
            `).join('');

            if (items.length === 0) {
                html = '<div class="text-center p-4 text-muted">No se encontraron empleados</div>';
            }

            return html;
        }

        renderListaSugerenciasTurnos(items) {
            if (!items || items.length === 0) {
                return '<div class="text-center p-4 text-muted">No se encontraron turnos</div>';
            }

            let html = items.map(item => {
                // Asegurar que item tiene la estructura correcta
                const nombre = item.nombre || item.name || 'Sin nombre';
                const id = item.idTurno || item.id;

                return `
            <div class="sugerencia-item" 
                 data-id="${id}" 
                 data-nombre="${this.escapeHtml(nombre)}"
                 style="padding: 10px; cursor: pointer; border-bottom: 1px solid #eee;">
                <i class="fas fa-clock"></i> ${this.escapeHtml(nombre)}
            </div>
        `;
            }).join('');

            return html;
        }

        agregarControlesPaginacion(container) {
            if (!this.empleadosPaginacion) return;

            const { paginaActual, totalPaginas } = this.empleadosPaginacion;

            const paginacionExistente = container.querySelector('.paginacion-container');
            if (paginacionExistente) {
                paginacionExistente.remove();
            }

            if (totalPaginas <= 1) return;

            const paginacionHtml = `
                <div class="paginacion-container" style="display: flex; justify-content: space-between; align-items: center; padding: 10px; border-top: 1px solid #eee; margin-top: 10px;">
                    <button class="btn-paginacion btn-prev" ${paginaActual === 0 ? 'disabled' : ''} 
                            style="padding: 5px 10px; border: 1px solid #ddd; background: white; border-radius: 4px; cursor: ${paginaActual === 0 ? 'not-allowed' : 'pointer'}; opacity: ${paginaActual === 0 ? '0.5' : '1'};">
                        <i class="fas fa-chevron-left"></i> Anterior
                    </button>
                    <span>Página ${paginaActual + 1} de ${totalPaginas}</span>
                    <button class="btn-paginacion btn-next" ${paginaActual + 1 >= totalPaginas ? 'disabled' : ''}
                            style="padding: 5px 10px; border: 1px solid #ddd; background: white; border-radius: 4px; cursor: ${paginaActual + 1 >= totalPaginas ? 'not-allowed' : 'pointer'}; opacity: ${paginaActual + 1 >= totalPaginas ? '0.5' : '1'};">
                        Siguiente <i class="fas fa-chevron-right"></i>
                    </button>
                </div>
            `;

            container.insertAdjacentHTML('beforeend', paginacionHtml);

            const btnPrev = container.querySelector('.btn-prev');
            const btnNext = container.querySelector('.btn-next');

            if (btnPrev && !btnPrev.disabled) {
                btnPrev.onclick = async (e) => {
                    e.stopPropagation();
                    await this.paginaAnteriorEmpleados();
                };
            }

            if (btnNext && !btnNext.disabled) {
                btnNext.onclick = async (e) => {
                    e.stopPropagation();
                    await this.paginaSiguienteEmpleados();
                };
            }
        }

        configurarAutocompletado() {
            document.addEventListener('click', async (e) => {
                if (e.target.classList?.contains('catalogo-input')) {
                    e.stopPropagation();
                    await this.mostrarModalSugerencias(e.target);
                }
            });
        }

        async mostrarModalSugerencias(input) {
            const catalogo = input.getAttribute('data-catalogo');
            if (!catalogo) return;

            this.inputActual = input;

            if (catalogo === 'EMPLEADO') {
                const items = this.empleadosList.map(emp => ({
                    id: emp.numeroEmpleado || emp.id,
                    nombre: `${emp.numeroEmpleado} - ${emp.nombre}`,
                    numeroEmpleado: emp.numeroEmpleado
                }));

                if (!items.length) {
                    this.mostrarNotificacion('warning', 'No hay empleados disponibles', 2000);
                    return;
                }

                let modal = document.getElementById('modalSugerenciasEmpleado');
                if (!modal) {
                    modal = document.createElement('div');
                    modal.id = 'modalSugerenciasEmpleado';
                    modal.className = 'modal-custom';
                    document.body.appendChild(modal);
                }

                modal.innerHTML = this.renderModalContentEmpleado(items);
                modal.style.display = 'flex';
                modal.classList.add('show');

                this.configurarBusquedaModalEmpleados();
                const listaContainer = document.getElementById('listaSugerencias');
                if (listaContainer && this.empleadosPaginacion && this.empleadosPaginacion.totalPaginas > 1) {
                    this.agregarControlesPaginacion(listaContainer.parentElement);
                }
                this.reasignarEventosItemsEmpleados();

            } else if (catalogo === 'TURNO') {
                if (!this.turnosList || this.turnosList.length === 0) {
                    this.mostrarNotificacion('warning', 'No hay turnos disponibles', 2000);
                    return;
                }

                const items = this.turnosList.map(t => ({
                    id: t.idTurno || t.id,
                    nombre: t.nombre || t.name || 'Turno sin nombre'
                }));

                if (!items.length) {
                    this.mostrarNotificacion('warning', 'No hay turnos disponibles', 2000);
                    return;
                }


                let modal = document.getElementById('modalSugerenciasTurno');
                if (!modal) {
                    modal = document.createElement('div');
                    modal.id = 'modalSugerenciasTurno';
                    modal.className = 'modal-custom';
                    document.body.appendChild(modal);
                }

                modal.innerHTML = this.renderModalContentTurno(items);
                modal.style.display = 'flex';
                modal.classList.add('show');

                this.configurarBusquedaModalTurnos(items);
                this.reasignarEventosItemsTurnos();
            }
        }

        renderModalContentEmpleado(items) {
            return `
            <div class="modal-content-custom" style="width: 550px;">
                <div class="modal-header-custom">
                    <h3>
                        <i class="fas fa-list"></i>
                        Seleccionar Empleado
                    </h3>
                    <button class="modal-close-custom" id="closeSugerenciasModalBtn">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body-custom">
                    <div class="form-group mb-3">
                        <input type="text" id="buscarSugerencia" class="form-control" 
                               placeholder="Buscar por nombre o número de empleado..." 
                               autofocus>
                    </div>
                    <div id="listaSugerencias" style="max-height: 350px; overflow-y: auto;">
                        ${this.renderListaSugerenciasEmpleados(items)}
                    </div>
                </div>
                <div class="modal-footer-custom">
                    <button class="btn btn-secondary" id="cancelarSugerenciasBtn">
                        <i class="fas fa-times"></i> Cancelar
                    </button>
                </div>
            </div>`;
        }

        renderModalContentTurno(items) {
            return `
            <div class="modal-content-custom" style="width: 550px;">
                <div class="modal-header-custom">
                    <h3>
                        <i class="fas fa-list"></i>
                        Seleccionar Turno
                    </h3>
                    <button class="modal-close-custom" id="closeSugerenciasModalBtnTurno">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body-custom">
                    <div class="form-group mb-3">
                        <input type="text" id="buscarSugerenciaTurno" class="form-control" 
                               placeholder="Buscar turno..." 
                               autofocus>
                    </div>
                    <div id="listaSugerenciasTurno" style="max-height: 350px; overflow-y: auto;">
                        ${this.renderListaSugerenciasTurnos(items)}
                    </div>
                </div>
                <div class="modal-footer-custom">
                    <button class="btn btn-secondary" id="cancelarSugerenciasBtnTurno">
                        <i class="fas fa-times"></i> Cancelar
                    </button>
                </div>
            </div>`;
        }

        configurarBusquedaModalEmpleados() {
            const buscarInput = document.getElementById('buscarSugerencia');
            if (!buscarInput) return;

            buscarInput.focus();
            const newBuscarInput = buscarInput.cloneNode(true);
            buscarInput.parentNode.replaceChild(newBuscarInput, buscarInput);

            let timeoutId;
            newBuscarInput.addEventListener('input', async (e) => {
                clearTimeout(timeoutId);
                timeoutId = setTimeout(async () => {
                    const busqueda = e.target.value;
                    await this.cargarEmpleados(busqueda, 0);
                    await this.recargarModalSugerenciasEmpleados();
                }, 300);
            });

            const closeBtn = document.getElementById('closeSugerenciasModalBtn');
            const cancelBtn = document.getElementById('cancelarSugerenciasBtn');
            if (closeBtn) closeBtn.onclick = () => this.cerrarModalSugerencias();
            if (cancelBtn) cancelBtn.onclick = () => this.cerrarModalSugerencias();
        }

        configurarBusquedaModalTurnos(items) {
            const buscarInput = document.getElementById('buscarSugerenciaTurno');
            if (!buscarInput) return;

            buscarInput.focus();
            const newBuscarInput = buscarInput.cloneNode(true);
            buscarInput.parentNode.replaceChild(newBuscarInput, buscarInput);

            newBuscarInput.addEventListener('input', (e) => {
                const busqueda = e.target.value.toLowerCase();
                const itemsFiltrados = items.filter(item =>
                    item.nombre.toLowerCase().includes(busqueda)
                );

                const lista = document.getElementById('listaSugerenciasTurno');
                if (lista) {
                    lista.innerHTML = this.renderListaSugerenciasTurnos(itemsFiltrados);
                    this.reasignarEventosItemsTurnos();
                }
            });

            const closeBtn = document.getElementById('closeSugerenciasModalBtnTurno');
            const cancelBtn = document.getElementById('cancelarSugerenciasBtnTurno');
            if (closeBtn) closeBtn.onclick = () => this.cerrarModalSugerenciasTurno();
            if (cancelBtn) cancelBtn.onclick = () => this.cerrarModalSugerenciasTurno();
        }

        reasignarEventosItemsEmpleados() {
            document.querySelectorAll('#listaSugerencias .sugerencia-item').forEach(el => {
                const newEl = el.cloneNode(true);
                el.parentNode.replaceChild(newEl, el);

                newEl.addEventListener('click', () => {
                    const numeroEmpleado = newEl.getAttribute('data-numero');
                    const nombre = newEl.getAttribute('data-nombre');

                    if (this.inputActual && numeroEmpleado) {
                        this.inputActual.value = numeroEmpleado;
                        this.inputActual.dataset.numeroEmpleado = numeroEmpleado;
                        this.cerrarModalSugerencias();
                    }
                });
            });
        }

        reasignarEventosItemsTurnos() {
            document.querySelectorAll('#listaSugerenciasTurno .sugerencia-item').forEach(el => {
                const newEl = el.cloneNode(true);
                el.parentNode.replaceChild(newEl, el);

                newEl.addEventListener('click', () => {
                    const nombre = newEl.getAttribute('data-nombre');

                    if (this.inputActual && nombre) {
                        this.inputActual.value = nombre;
                        this.inputActual.dataset.nombreTurno = nombre;
                        this.cerrarModalSugerenciasTurno();
                    }
                });
            });
        }

        cerrarModalSugerencias() {
            const modal = document.getElementById('modalSugerenciasEmpleado');
            if (modal) {
                modal.style.display = 'none';
            }
            this.inputActual = null;
        }

        cerrarModalSugerenciasTurno() {
            const modal = document.getElementById('modalSugerenciasTurno');
            if (modal) {
                modal.style.display = 'none';
            }
            this.inputActual = null;
        }

        initPasteTable() {
            const tbody = document.getElementById('pasteTableBodyTurnos');
            if (tbody && tbody.children.length === 0) {
                tbody.appendChild(this.crearFilaVacia());
            }
            this.actualizarContadorFilas();
            this.actualizarEventosFila();
        }

        initEventListeners() {
            const btnExcel = document.getElementById('btnExcel');
            const btnPegar = document.getElementById('btnPegar');
            const btnAgregarFila = document.getElementById('btnAgregarFila');
            const btnEliminarSeleccionadas = document.getElementById('btnEliminarSeleccionadas');
            const btnEliminarTodas = document.getElementById('btnEliminarTodas');
            const btnCancelarPegado = document.getElementById('btnCancelarPegado');
            const btnLimpiar = document.getElementById('btnLimpiar');
            const btnProcesarPegado = document.getElementById('btnProcesarPegado');
            const btnCancelarExcel = document.getElementById('btnCancelarExcel');
            const btnProcesarExcel = document.getElementById('btnProcesarExcel');
            const btnDescargarPlantilla = document.getElementById('btnDescargarPlantilla');
            const selectAll = document.getElementById('selectAllTurnos');
            const closeModalConfirmar = document.getElementById('closeModalConfirmar');
            const cancelarConfirmar = document.getElementById('cancelarConfirmar');
            const aceptarConfirmar = document.getElementById('aceptarConfirmar');
            const closeModalResultados = document.getElementById('closeModalResultados');
            const cerrarResultados = document.getElementById('cerrarResultados');

            if (btnExcel) btnExcel.onclick = () => this.mostrarMetodo('excel');
            if (btnPegar) btnPegar.onclick = () => this.mostrarMetodo('copypaste');
            if (btnAgregarFila) btnAgregarFila.onclick = () => this.agregarFila();
            if (btnEliminarSeleccionadas) btnEliminarSeleccionadas.onclick = () => this.eliminarSeleccionadas();
            if (btnEliminarTodas) btnEliminarTodas.onclick = () => this.eliminarTodas();
            if (btnCancelarPegado) btnCancelarPegado.onclick = () => this.cancelar();
            if (btnLimpiar) btnLimpiar.onclick = () => this.limpiarTodo();
            if (btnProcesarPegado) btnProcesarPegado.onclick = () => this.mostrarConfirmacion('tabla');
            if (btnCancelarExcel) btnCancelarExcel.onclick = () => this.cancelar();
            if (btnProcesarExcel) btnProcesarExcel.onclick = () => this.mostrarConfirmacion('excel');
            if (btnDescargarPlantilla) btnDescargarPlantilla.onclick = () => this.descargarPlantilla();
            if (selectAll) selectAll.onclick = (e) => this.seleccionarTodas(e.target);
            if (closeModalConfirmar) closeModalConfirmar.onclick = () => this.cerrarModalConfirmacion();
            if (cancelarConfirmar) cancelarConfirmar.onclick = () => this.cerrarModalConfirmacion();
            if (aceptarConfirmar) aceptarConfirmar.onclick = () => this.ejecutarCambio();
            if (closeModalResultados) closeModalResultados.onclick = () => this.cerrarModalResultados();
            if (cerrarResultados) cerrarResultados.onclick = () => this.cerrarModalResultados();

            document.addEventListener('paste', (e) => {
                const activeElement = document.activeElement;
                const pasteTable = document.getElementById('pasteTableBodyTurnos');
                if (pasteTable && pasteTable.contains(activeElement)) {
                    this.handlePaste(e);
                }
            });
        }

        handlePaste(event) {
            event.preventDefault();
            const texto = event.clipboardData.getData('text/plain');
            if (!texto?.trim()) return;

            const filas = texto.split(/\r?\n/).filter(f => f.trim());
            const tbody = document.getElementById('pasteTableBodyTurnos');

            tbody.innerHTML = '';

            filas.forEach((fila) => {
                const celdas = fila.split(/\t/);
                const tr = this.crearFilaVacia();

                const inputs = tr.querySelectorAll('input');
                if (inputs[1]) inputs[1].value = celdas[0]?.trim() || '';
                if (inputs[2]) inputs[2].value = celdas[1]?.trim() || '';

                tbody.appendChild(tr);
            });

            this.actualizarContadorFilas();
            this.actualizarEventosFila();
        }

        cancelar() {
            Swal.fire({
                title: '¿Cancelar?',
                text: 'Los datos no guardados se perderán',
                icon: 'warning',
                showCancelButton: true,
                confirmButtonText: 'Sí, cancelar',
                cancelButtonText: 'No, continuar'
            }).then((result) => {
                if (result.isConfirmed && typeof window.volverACardsCargaMasiva === 'function') {
                    window.volverACardsCargaMasiva();  // ← Nombre más claro
                }
            });
        }

        crearFilaVacia() {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td class="text-center" style="width: 40px;">
                    <input type="checkbox" class="cell-checkbox row-checkbox">
                </td>
                <td class="empleado-cell">
                    <input type="text" class="cell-input catalogo-input" 
                           data-catalogo="EMPLEADO"
                           data-field="numeroEmpleado"
                           placeholder="Buscar empleado...">
                    <div class="autocomplete-suggestions" style="display: none;"></div>
                </td>
                <td class="turno-cell">
                    <input type="text" class="cell-input catalogo-input" 
                           data-catalogo="TURNO"
                           data-field="nombreTurno"
                           placeholder="Buscar turno...">
                    <div class="autocomplete-suggestions" style="display: none;"></div>
                </td>
            `;
            return tr;
        }

        actualizarEventosFila() {
            document.querySelectorAll('#pasteTableBodyTurnos .row-checkbox').forEach(cb => {
                cb.onchange = () => this.actualizarSeleccionadas();
            });
        }

        actualizarSeleccionadas() {
            const selected = document.querySelectorAll('#pasteTableBodyTurnos .row-checkbox:checked').length;
            const total = document.querySelectorAll('#pasteTableBodyTurnos .row-checkbox').length;
            const countElement = document.getElementById('selectedCount');
            if (countElement) {
                countElement.innerHTML = `<i class="fas fa-check-circle me-1"></i>${selected} de ${total} seleccionadas`;
            }
            const selectAll = document.getElementById('selectAllTurnos');
            if (selectAll) {
                selectAll.checked = total > 0 && selected === total;
            }
        }

        actualizarContadorFilas() {
            const rows = document.querySelectorAll('#pasteTableBodyTurnos tr').length;
            const totalRows = document.getElementById('totalRowsTurnos');
            if (totalRows) totalRows.textContent = rows;
        }

        agregarFila() {
            const tbody = document.getElementById('pasteTableBodyTurnos');
            tbody.appendChild(this.crearFilaVacia());
            this.actualizarContadorFilas();
            this.actualizarEventosFila();
            this.actualizarSeleccionadas();
        }

        eliminarSeleccionadas() {
            const checkboxes = document.querySelectorAll('#pasteTableBodyTurnos .row-checkbox:checked');
            if (checkboxes.length === 0) {
                this.mostrarAlerta('No hay filas seleccionadas', 'warning');
                return;
            }

            if (confirm(`¿Eliminar ${checkboxes.length} fila(s)?`)) {
                checkboxes.forEach(cb => cb.closest('tr').remove());
                this.actualizarContadorFilas();
                this.actualizarSeleccionadas();
                if (document.querySelectorAll('#pasteTableBodyTurnos tr').length === 0) {
                    document.getElementById('pasteTableBodyTurnos').appendChild(this.crearFilaVacia());
                }
                this.mostrarAlerta(`${checkboxes.length} fila(s) eliminadas`, 'success');
            }
        }

        eliminarTodas() {
            const tbody = document.getElementById('pasteTableBodyTurnos');
            const rows = tbody.children.length;
            if (rows === 0) {
                this.mostrarAlerta('No hay filas para eliminar', 'warning');
                return;
            }

            if (confirm(`¿Eliminar todas las ${rows} filas?`)) {
                tbody.innerHTML = '';
                tbody.appendChild(this.crearFilaVacia());
                this.actualizarContadorFilas();
                this.actualizarSeleccionadas();
                this.mostrarAlerta('Todas las filas eliminadas', 'success');
            }
        }

        limpiarTodo() {
            const tbody = document.getElementById('pasteTableBodyTurnos');
            if (tbody.children.length === 0) {
                this.mostrarAlerta('No hay datos para limpiar', 'info');
                return;
            }

            if (confirm('¿Limpiar toda la tabla? Esta acción eliminará todos los datos')) {
                tbody.innerHTML = '';
                tbody.appendChild(this.crearFilaVacia());
                this.actualizarContadorFilas();
                this.actualizarSeleccionadas();
                this.mostrarAlerta('Tabla limpiada', 'success');
            }
        }

        seleccionarTodas(checkbox) {
            document.querySelectorAll('#pasteTableBodyTurnos .row-checkbox').forEach(cb => cb.checked = checkbox.checked);
            this.actualizarSeleccionadas();
        }

        mostrarMetodo(metodo) {
            this.currentMetodo = metodo;
            const metodoExcel = document.getElementById('metodoExcel');
            const metodoCopypaste = document.getElementById('metodoCopypaste');
            const btnExcel = document.getElementById('btnExcel');
            const btnPegar = document.getElementById('btnPegar');

            if (metodo === 'excel') {
                if (metodoExcel) metodoExcel.style.display = 'block';
                if (metodoCopypaste) metodoCopypaste.style.display = 'none';
                if (btnExcel) btnExcel.className = 'btn btn-primary';
                if (btnPegar) btnPegar.className = 'btn btn-info';
            } else {
                if (metodoExcel) metodoExcel.style.display = 'none';
                if (metodoCopypaste) metodoCopypaste.style.display = 'block';
                if (btnExcel) btnExcel.className = 'btn btn-info';
                if (btnPegar) btnPegar.className = 'btn btn-primary';
            }
        }

        mostrarConfirmacion(origen) {
            let totalRegistros = 0;

            if (origen === 'tabla') {
                const filas = document.querySelectorAll('#pasteTableBodyTurnos tr');
                totalRegistros = filas.length;

                let tieneDatos = false;
                filas.forEach(fila => {
                    const inputs = fila.querySelectorAll('input');
                    if (inputs[1]?.value?.trim() && inputs[2]?.value?.trim()) {
                        tieneDatos = true;
                    }
                });

                if (!tieneDatos) {
                    this.mostrarAlerta('No hay datos válidos para procesar', 'warning');
                    return;
                }
            } else {
                if (!this.archivoSeleccionado) {
                    this.mostrarAlerta('Primero selecciona un archivo', 'warning');
                    return;
                }
                totalRegistros = 1;
            }

            this.origen = origen;
            const confirmarTotal = document.getElementById('confirmarTotalRegistros');
            if (confirmarTotal) confirmarTotal.textContent = totalRegistros;
            const modal = document.getElementById('modalConfirmarTurno');
            if (modal) modal.style.display = 'flex';
        }

        cerrarModalConfirmacion() {
            const modal = document.getElementById('modalConfirmarTurno');
            if (modal) modal.style.display = 'none';
        }

        async ejecutarCambio() {
            this.cerrarModalConfirmacion();

            if (this.origen === 'tabla') {
                await this.procesarCambioTabla();
            } else {
                await this.procesarCambioArchivo();
            }
        }

        async procesarCambioTabla() {
            if (this.procesando) return;

            this.procesando = true;
            this.mostrarLoading(true);
            this.resultados = { exitosos: 0, errores: 0, detalle: [] };

            const filas = document.querySelectorAll('#pasteTableBodyTurnos tr');
            const cambios = [];

            filas.forEach((fila) => {
                const inputs = fila.querySelectorAll('input');
                const numeroEmpleado = inputs[1]?.value?.trim();
                const nombreTurno = inputs[2]?.value?.trim();

                if (numeroEmpleado && nombreTurno) {
                    cambios.push({
                        numeroEmpleado: numeroEmpleado,
                        nombreTurnoNuevo: nombreTurno
                    });
                }
            });

            const token = document.querySelector('input[name="_token"]')?.value || '';

            for (const cambio of cambios) {
                try {
                    const response = await fetch(`${this.apiUrl}/turnos/cambio_turno`, {
                        method: 'PATCH',
                        headers: {
                            'Content-Type': 'application/json',
                            'X-CSRF-TOKEN': token,
                            'Accept': 'application/json'
                        },
                        body: JSON.stringify({
                            numeroEmpleado: cambio.numeroEmpleado,
                            nombreTurnoNuevo: cambio.nombreTurnoNuevo
                        })
                    });

                    const result = await response.json();
                    console.log('Respuesta:', result);

                    // CORREGIDO: Verificar si fue exitoso basado en el resultado
                    // Si el mensaje contiene "exitoso", "asigno", "cambio" o el código es 200
                    const mensaje = result.message || result.resultado || '';
                    const esExitoso = response.ok && (
                        mensaje.includes('asigno') ||
                        mensaje.includes('cambio') ||
                        mensaje.includes('exitoso') ||
                        result.idUsuario
                    );

                    if (esExitoso) {
                        this.resultados.exitosos++;
                        this.resultados.detalle.push({
                            empleado: cambio.numeroEmpleado,
                            nuevoTurno: cambio.nombreTurnoNuevo,
                            status: 'exitoso',
                            message: mensaje || 'Turno actualizado correctamente'
                        });
                    } else {
                        this.resultados.errores++;
                        this.resultados.detalle.push({
                            empleado: cambio.numeroEmpleado,
                            nuevoTurno: cambio.nombreTurnoNuevo,
                            status: 'error',
                            message: mensaje || 'Error al cambiar el turno'
                        });
                    }
                } catch (error) {
                    this.resultados.errores++;
                    this.resultados.detalle.push({
                        empleado: cambio.numeroEmpleado,
                        nuevoTurno: cambio.nombreTurnoNuevo,
                        status: 'error',
                        message: error.message || 'Error de conexión'
                    });
                }

                // Actualizar el loader con el progreso
                this.actualizarProgreso(this.resultados.exitosos + this.resultados.errores, cambios.length);
            }

            this.mostrarResultados();
            this.procesando = false;
            this.mostrarLoading(false);
        }

        async procesarCambioArchivo() {
            if (!this.archivoSeleccionado) return;

            this.mostrarLoading(true);
            const formData = new FormData();
            formData.append('archivo', this.archivoSeleccionado);

            try {
                const token = document.querySelector('input[name="_token"]')?.value || '';

                const response = await fetch(`${this.apiUrl}/turnos/cambio_turno/leer`, {
                    method: 'POST',
                    headers: { 'X-CSRF-TOKEN': token },
                    body: formData
                });

                const result = await response.json();

                if (result.success && result.data) {
                    this.resultados = { exitosos: 0, errores: 0, detalle: [] };
                    const total = result.data.length;

                    for (let i = 0; i < result.data.length; i++) {
                        const cambio = result.data[i];

                        try {
                            const cambioResponse = await fetch(`${this.apiUrl}/turnos/cambio_turno`, {
                                method: 'PATCH',
                                headers: {
                                    'Content-Type': 'application/json',
                                    'X-CSRF-TOKEN': token,
                                    'Accept': 'application/json'
                                },
                                body: JSON.stringify({
                                    numeroEmpleado: cambio.numeroEmpleado,
                                    nombreTurnoNuevo: cambio.nombreTurnoNuevo
                                })
                            });

                            const cambioResult = await cambioResponse.json();
                            const mensaje = cambioResult.message || cambioResult.resultado || '';
                            const esExitoso = cambioResponse.ok && (
                                mensaje.includes('asigno') ||
                                mensaje.includes('cambio') ||
                                mensaje.includes('exitoso') ||
                                cambioResult.idUsuario
                            );

                            if (esExitoso) {
                                this.resultados.exitosos++;
                                this.resultados.detalle.push({
                                    empleado: cambio.numeroEmpleado,
                                    nuevoTurno: cambio.nombreTurnoNuevo,
                                    status: 'exitoso',
                                    message: mensaje || 'Turno actualizado correctamente'
                                });
                            } else {
                                this.resultados.errores++;
                                this.resultados.detalle.push({
                                    empleado: cambio.numeroEmpleado,
                                    nuevoTurno: cambio.nombreTurnoNuevo,
                                    status: 'error',
                                    message: mensaje || 'Error al cambiar el turno'
                                });
                            }
                        } catch (error) {
                            this.resultados.errores++;
                            this.resultados.detalle.push({
                                empleado: cambio.numeroEmpleado,
                                nuevoTurno: cambio.nombreTurnoNuevo,
                                status: 'error',
                                message: error.message
                            });
                        }

                        this.actualizarProgreso(i + 1, total);
                    }

                    this.mostrarResultados();
                    this.limpiarArchivo();
                } else {
                    this.mostrarAlerta(result.message || 'Error al procesar archivo', 'error');
                }
            } catch (error) {
                console.error('Error:', error);
                this.mostrarAlerta('Error de conexión', 'error');
            }

            this.mostrarLoading(false);
        }

        mostrarResultados() {
            const { exitosos, errores, detalle } = this.resultados;

            const tbody = document.getElementById('resultadosTablaBody');
            if (tbody) {
                if (detalle.length === 0) {
                    tbody.innerHTML = '<tr><td colspan="5" class="text-center">No se procesaron registros</td></tr>';
                } else {
                    tbody.innerHTML = detalle.map((d, index) => `
                <tr style="border-bottom: 1px solid #f0f0f0;">
                    <td class="text-center" style="width: 50px;">${index + 1}</td>
                    <td style="width: 120px;">${this.escapeHtml(d.empleado)}</td>
                    <td>${this.escapeHtml(d.nuevoTurno)}</td>
                    <td class="text-center" style="width: 100px;">
                        <span style="display: inline-block; padding: 4px 10px; border-radius: 20px; font-size: 11px; font-weight: 500; ${d.status === 'exitoso' ? 'background: #d4edda; color: #155724;' : 'background: #f8d7da; color: #721c24;'}">
                            ${d.status === 'exitoso' ? '✓ Éxito' : '✗ Error'}
                        </span>
                    </td>
                    <td style="color: ${d.status === 'exitoso' ? '#28a745' : '#dc3545'};">${this.escapeHtml(d.message)}</td>
                </tr>
            `).join('');
                }
            }

            const modal = document.getElementById('modalResultadosTurnos');
            if (modal) modal.style.display = 'flex';
        }
        cerrarModalResultados() {
            const modal = document.getElementById('modalResultadosTurnos');
            if (modal) modal.style.display = 'none';

            // Limpiar tabla
            const tbody = document.getElementById('pasteTableBodyTurnos');
            if (tbody) {
                tbody.innerHTML = '';
                tbody.appendChild(this.crearFilaVacia());
                this.actualizarContadorFilas();
                this.actualizarSeleccionadas();
            }

            // Limpiar archivo
            this.limpiarArchivo();

            // Resetear resultados
            this.resultados = {
                exitosos: 0,
                errores: 0,
                detalle: []
            };
        }

        initFileUpload() {
            const fileInput = document.getElementById('excelTurnos');
            if (!fileInput) return;

            const fileInfo = document.getElementById('fileInfo');
            const fileDetails = document.getElementById('fileDetails');
            const fileName = document.getElementById('fileName');
            const fileSize = document.getElementById('fileSize');
            const removeFile = document.getElementById('removeFile');

            fileInput.onchange = (e) => {
                const file = e.target.files[0];
                if (file) {
                    if (file.size > 5 * 1024 * 1024) {
                        this.mostrarAlerta('El archivo no puede ser mayor a 5MB', 'error');
                        fileInput.value = '';
                        return;
                    }
                    const extension = file.name.split('.').pop().toLowerCase();
                    if (!['xlsx', 'xls', 'csv'].includes(extension)) {
                        this.mostrarAlerta('Solo .xlsx, .xls o .csv', 'error');
                        fileInput.value = '';
                        return;
                    }
                    this.archivoSeleccionado = file;
                    if (fileName) fileName.textContent = file.name;
                    if (fileSize) fileSize.textContent = this.formatearTamaño(file.size);
                    if (fileInfo) fileInfo.style.display = 'none';
                    if (fileDetails) fileDetails.style.display = 'flex';
                }
            };

            if (removeFile) {
                removeFile.onclick = () => {
                    fileInput.value = '';
                    this.archivoSeleccionado = null;
                    if (fileInfo) fileInfo.style.display = 'flex';
                    if (fileDetails) fileDetails.style.display = 'none';
                };
            }
        }

        limpiarArchivo() {
            this.archivoSeleccionado = null;
            const fileInput = document.getElementById('excelTurnos');
            if (fileInput) fileInput.value = '';
            const fileInfo = document.getElementById('fileInfo');
            const fileDetails = document.getElementById('fileDetails');
            if (fileInfo) fileInfo.style.display = 'flex';
            if (fileDetails) fileDetails.style.display = 'none';
        }

        cancelar() {
            Swal.fire({
                title: '¿Cancelar?',
                text: 'Los datos no guardados se perderán',
                icon: 'warning',
                showCancelButton: true,
                confirmButtonText: 'Sí, cancelar',
                cancelButtonText: 'No, continuar'
            }).then((result) => {
                if (result.isConfirmed && typeof window.volverACardsCargaMasiva === 'function') {
                    window.volverACardsCargaMasiva();  // ← Nombre más claro
                }
            });
        }

        descargarPlantilla() {
            window.location.href = '/TeemRH/api/turnos/cambio_turno/plantilla';
        }

        formatearTamaño(bytes) {
            if (bytes === 0) return '0 Bytes';
            const k = 1024;
            const sizes = ['Bytes', 'KB', 'MB', 'GB'];
            const i = Math.floor(Math.log(bytes) / Math.log(k));
            return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
        }

        mostrarLoading(show) {
            const loadingArea = document.getElementById('loadingArea');
            if (loadingArea) {
                loadingArea.style.display = show ? 'flex' : 'none';
                if (show) {
                    // Resetear barra de progreso
                    const progressBar = document.querySelector('#loadingArea .progress-bar');
                    if (progressBar) progressBar.style.width = '0%';
                    const loadingText = document.querySelector('#loadingArea .loading-text');
                    if (loadingText) loadingText.innerHTML = 'Procesando cambios de turno, por favor espere...';
                }
            }
        }

        actualizarProgreso(procesados, total) {
            const porcentaje = (procesados / total) * 100;
            const progressBar = document.querySelector('#loadingArea .progress-bar');
            if (progressBar) progressBar.style.width = `${porcentaje}%`;

            const loadingText = document.querySelector('#loadingArea .loading-text');
            if (loadingText) {
                loadingText.innerHTML = `<i class="fas fa-spinner fa-spin me-2"></i> Procesando... ${procesados} de ${total} registros (${Math.round(porcentaje)}%)`;
            }
        }
        mostrarAlerta(message, type = 'info') {
            Swal.fire({
                title: type === 'error' ? 'Error' : type === 'success' ? 'Éxito' : type === 'warning' ? 'Advertencia' : 'Información',
                text: message,
                icon: type,
                timer: type === 'success' ? 3000 : undefined,
                showConfirmButton: type !== 'success'
            });
        }

        mostrarNotificacion(icon, text, timer = 3000) {
            Swal.fire({
                icon,
                title: icon === 'success' ? 'Éxito' : icon === 'error' ? 'Error' : 'Advertencia',
                text,
                timer,
                showConfirmButton: false,
                toast: true,
                position: 'top-end'
            });
        }

        escapeHtml(text) {
            if (!text) return '';
            const div = document.createElement('div');
            div.textContent = text;
            return div.innerHTML;
        }
    }

    // ==================== EXPORTAR API PÚBLICA ====================
    const instanciaCambioTurno = new CambioTurnoMasivo();

    window.cambioTurno = {
        init: () => instanciaCambioTurno.init(),
        limpiar: () => instanciaCambioTurno.limpiarTodo(),
        cancelar: () => instanciaCambioTurno.cancelar()
    };

    window.initCargaCambioTurno = function () {
        console.log("initCargaCambioTurno called from card system");
        if (window.cambioTurno && window.cambioTurno.init) {
            window.cambioTurno.init();
        }
    };

})();