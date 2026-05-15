class CargaMasivaEmpleados {
    constructor() {
        this.catalogos = window.CatalogosManager;
        this.datosTabla = [];
        this.empleadosAgrupados = [];
        this.procesando = false;
        this.inputActual = null;
        this.archivoSeleccionado = null;
        this.catalogosCache = {};
        this.resultados = {
            exitosos: 0,
            errores: 0,
            detalle: []
        };

        this.camposCatalogo = [
            'genero', 'estadoCivil', 'razonSocial', 'registroPatronal',
            'puesto', 'turno', 'tipoNomina', 'tipoEmpleado',
            'vacaciones', 'formaPago', 'banco'
        ];

        this.camposRequeridos = [
            'nombre', 'apellidoPaterno', 'fechaNacimiento', 'curp',
            'razonSocial', 'puesto', 'salarioDiario', 'fechaIngreso'
        ];

        this.mappingCatalogo = {
            genero: 'GENERO',
            estadoCivil: 'ESTADOCIVIL',
            razonSocial: 'RAZONSOCIAL',
            registroPatronal: 'REGISTROPATRONAL',
            puesto: 'PUESTO',
            turno: 'TURNO',
            tipoNomina: 'TIPONOMINA',
            tipoEmpleado: 'TIPOEMPLEADO',
            vacaciones: 'VACACIONES',
            formaPago: 'FORMAPAGO',
            banco: 'BANCO'
        };
    }

    async init() {
        await this.catalogos.init();
        await this.cargarCatalogosCache();
        this.configurarEventos();
        this.configurarAutocompletado();
        this.configurarSelectAll();
        this.initFileUpload();
        this.actualizarContadorSeleccionados();
    }

    async cargarCatalogosCache() {
        const catalogosNecesarios = Object.values(this.mappingCatalogo);
        for (const catalogo of catalogosNecesarios) {
            if (!this.catalogosCache[catalogo]) {
                const items = await window.CatalogosManager.obtenerCatalogo(catalogo);
                if (items) {
                    this.catalogosCache[catalogo] = items;
                }
            }
        }
    }

    async buscarEnCatalogo(catalogo, valor) {
        if (!valor || !valor.trim()) return null;

        const items = this.catalogosCache[catalogo];
        if (!items) return null;

        let encontrado = items.find(item => item.nombre === valor.trim());
        if (encontrado) return encontrado;

        encontrado = items.find(item => item.nombre.toLowerCase() === valor.trim().toLowerCase());
        if (encontrado) return encontrado;

        const valorNormalizado = this.normalizarTexto(valor);
        encontrado = items.find(item => this.normalizarTexto(item.nombre) === valorNormalizado);

        return encontrado || null;
    }

    normalizarTexto(texto) {
        if (!texto) return '';
        return texto.toLowerCase()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .trim();
    }

    configurarEventos() {
        const tbody = document.getElementById('pasteTableBodyEmpleados');
        if (tbody) {
            tbody.addEventListener('paste', (e) => this.manejarPegado(e));
        }

        const fileInput = document.getElementById('excelEmpleados');
        if (fileInput) {
            fileInput.addEventListener('change', (e) => {
                const file = e.target.files[0];
                if (file) {
                    this.archivoSeleccionado = file;
                    this.actualizarInfoArchivo(file);
                }
            });
        }

        const removeFileBtn = document.getElementById('removeFileEmpleados');
        if (removeFileBtn) {
            removeFileBtn.addEventListener('click', () => this.limpiarArchivo());
        }

        const selectAll = document.getElementById('selectAllEmpleados');
        if (selectAll) {
            selectAll.addEventListener('change', (e) => this.seleccionarTodos(e.target.checked));
        }

        document.addEventListener('paste', (e) => {
            if (e.target.closest('.table-excel-container')) {
                this.manejarPegado(e);
            }
        });

        document.addEventListener('change', (e) => {
            if (e.target.classList?.contains('row-checkbox')) {
                this.actualizarContadorSeleccionados();
                this.actualizarSelectAllState();
            }
        });
    }

    configurarAutocompletado() {
        document.addEventListener('click', async (e) => {
            if (e.target.classList?.contains('catalogo-input')) {
                e.stopPropagation();
                await this.mostrarModalSugerencias(e.target);
            }
        });

        document.addEventListener('click', (e) => {
            const modal = document.getElementById('modalSugerencias');
            if (modal?.style.display === 'flex' &&
                !e.target.closest('.modal-content-custom') &&
                !e.target.classList?.contains('catalogo-input')) {
                this.cerrarModalSugerencias();
            }
        });
    }

    configurarSelectAll() {
        const selectAll = document.getElementById('selectAllEmpleados');
        if (selectAll) {
            selectAll.addEventListener('change', (e) => {
                const checkboxes = document.querySelectorAll('.row-checkbox');
                checkboxes.forEach(cb => cb.checked = e.target.checked);
                this.actualizarContadorSeleccionados();
            });
        }
    }

    actualizarSelectAllState() {
        const selectAll = document.getElementById('selectAllEmpleados');
        const checkboxes = document.querySelectorAll('.row-checkbox');
        if (selectAll && checkboxes.length) {
            const todosChecked = Array.from(checkboxes).every(cb => cb.checked);
            selectAll.checked = todosChecked;
        }
    }

    actualizarContadorSeleccionados() {
        const seleccionados = document.querySelectorAll('.row-checkbox:checked').length;
        const contador = document.getElementById('selectedCountEmpleados');
        if (contador) {
            contador.innerHTML = `<i class="fas fa-check-circle me-1"></i>${seleccionados} seleccionada${seleccionados !== 1 ? 's' : ''}`;
        }
    }

    async mostrarModalSugerencias(input) {
        const catalogo = input.getAttribute('data-catalogo');
        if (!catalogo) return;

        this.inputActual = input;

        let items = this.catalogosCache[catalogo];
        if (!items) {
            items = await window.CatalogosManager.obtenerCatalogo(catalogo);
            if (items) {
                this.catalogosCache[catalogo] = items;
            }
        }

        if (!items?.length) {
            this.mostrarNotificacion('warning', `No hay datos disponibles para ${catalogo}`, 2000);
            return;
        }

        let modal = document.getElementById('modalSugerencias');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'modalSugerencias';
            modal.className = 'modal-custom';
            document.body.appendChild(modal);
        }

        modal.innerHTML = this.renderModalContent(catalogo, items);
        modal.style.display = 'flex';
        modal.classList.add('show');

        this.configurarBusquedaModal(items);
        this.reasignarEventosItems();
    }

    renderModalContent(catalogo, items) {
        return `
        <div class="modal-content-custom">
            <div class="modal-header-custom">
                <h3><i class="fas fa-list" style="margin-right: 10px;"></i> Seleccionar ${catalogo}</h3>
                <button class="modal-close-custom" onclick="window.CargaMasivaEmpleados.cerrarModalSugerencias()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="modal-body-custom">
                <div style="margin-bottom: 20px;">
                    <div class="form-group">
                        <label><i class="fas fa-search"></i> Buscar</label>
                        <input type="text" id="buscarSugerencia" class="form-control" placeholder="Escribe para filtrar..." autofocus>
                    </div>
                </div>
                <div id="listaSugerencias" style="max-height: 400px; overflow-y: auto;">
                    ${items.map(item => `
                        <div class="sugerencia-item" data-id="${item.id}" data-nombre="${this.escapeHtml(item.nombre)}">
                            <i class="fas fa-tag"></i> ${this.escapeHtml(item.nombre)}
                        </div>
                    `).join('')}
                </div>
            </div>
            <div class="modal-footer-custom">
                <button type="button" class="btn btn-secondary" onclick="window.CargaMasivaEmpleados.cerrarModalSugerencias()">
                    <i class="fas fa-times"></i> Cancelar
                </button>
            </div>
        </div>`;
    }

    configurarBusquedaModal(items) {
        const buscarInput = document.getElementById('buscarSugerencia');
        if (!buscarInput) return;

        buscarInput.focus();
        const newBuscarInput = buscarInput.cloneNode(true);
        buscarInput.parentNode.replaceChild(newBuscarInput, buscarInput);

        newBuscarInput.addEventListener('input', (e) => {
            const busqueda = this.normalizarTexto(e.target.value);
            const itemsFiltrados = items.filter(item =>
                this.normalizarTexto(item.nombre).includes(busqueda)
            );

            const lista = document.getElementById('listaSugerencias');
            if (lista) {
                lista.innerHTML = itemsFiltrados.map(item => `
                    <div class="sugerencia-item" data-id="${item.id}" data-nombre="${this.escapeHtml(item.nombre)}">
                        <i class="fas fa-tag"></i> ${this.escapeHtml(item.nombre)}
                    </div>
                `).join('');
                this.reasignarEventosItems();
            }
        });
    }

    reasignarEventosItems() {
        document.querySelectorAll('.sugerencia-item').forEach(el => {
            const newEl = el.cloneNode(true);
            el.parentNode.replaceChild(newEl, el);

            newEl.addEventListener('click', async () => {
                const nombre = newEl.getAttribute('data-nombre');
                if (this.inputActual && nombre) {
                    this.inputActual.value = nombre;
                    const index = parseInt(this.inputActual.getAttribute('data-index'));
                    const field = this.inputActual.getAttribute('data-field');
                    if (this.datosTabla[index] && field) {
                        this.datosTabla[index][field] = nombre;
                    }
                    const catalogo = this.inputActual.getAttribute('data-catalogo');
                    await this.validarCeldaCatalogo(this.inputActual, catalogo, nombre);
                    this.cerrarModalSugerencias();
                }
            });
        });
    }

    cerrarModalSugerencias() {
        const modal = document.getElementById('modalSugerencias');
        if (modal) {
            modal.classList.remove('show');
            modal.style.display = 'none';
        }
        this.inputActual = null;
    }

    manejarPegado(event) {
        event.preventDefault();
        const texto = event.clipboardData.getData('text/plain');
        if (!texto?.trim()) return;

        const filas = texto.split(/\r?\n/).filter(f => f.trim());
        const datos = [];

        for (const fila of filas) {
            const celdas = fila.split(/\t/);
            if (celdas.length >= 24) {
                datos.push({
                    nombre: celdas[0]?.trim() || '',
                    apellidoPaterno: celdas[1]?.trim() || '',
                    apellidoMaterno: celdas[2]?.trim() || '',
                    fechaNacimiento: this.formatearFecha(celdas[3]?.trim()),
                    curp: celdas[4]?.trim() || '',
                    rfc: celdas[5]?.trim() || '',
                    nss: celdas[6]?.trim() || '',
                    correoPersonal: celdas[7]?.trim() || '',
                    telefono: celdas[8]?.trim() || '',
                    genero: celdas[9]?.trim() || '',
                    estadoCivil: celdas[10]?.trim() || '',
                    razonSocial: celdas[11]?.trim() || '',
                    registroPatronal: celdas[12]?.trim() || '',
                    puesto: celdas[13]?.trim() || '',
                    turno: celdas[14]?.trim() || '',
                    tipoNomina: celdas[15]?.trim() || '',
                    tipoEmpleado: celdas[16]?.trim() || '',
                    vacaciones: celdas[17]?.trim() || '',
                    salarioDiario: parseFloat(celdas[18]) || 0,
                    fechaIngreso: this.formatearFecha(celdas[19]?.trim()),
                    formaPago: celdas[20]?.trim() || '',
                    banco: celdas[21]?.trim() || '',
                    cuentaClabe: celdas[22]?.trim() || '',
                    numeroTarjeta: celdas[23]?.trim() || ''
                });
            }
        }

        if (datos.length) {
            this.datosTabla = datos;
            this.renderizarTabla();
            this.actualizarContadores();
            this.mostrarNotificacion('success', `Se cargaron ${datos.length} relaciones laborales`, 2000);
        } else {
            this.mostrarNotificacion('warning', 'No se pudieron procesar los datos. Verifica el formato.', 3000);
        }
    }

    formatearFecha(fecha) {
        if (!fecha) return '';
        if (fecha.includes('/')) {
            const [dia, mes, anio] = fecha.split('/');
            return `${anio}-${mes}-${dia}`;
        }
        return fecha;
    }

    renderizarTabla() {
        const tbody = document.getElementById('pasteTableBodyEmpleados');
        if (!tbody) return;

        tbody.innerHTML = this.datosTabla.map((fila, index) => this.renderizarFila(fila, index)).join('');
        this.agregarEventosInputs();
        this.actualizarContadores();
        this.actualizarContadorSeleccionados();
        this.agregarEventoPasteTabla();
        setTimeout(() => this.revalidarTodasCeldas(), 100);
    }

    async revalidarTodasCeldas() {
        const inputs = document.querySelectorAll('.catalogo-input');
        for (const input of inputs) {
            const catalogo = input.getAttribute('data-catalogo');
            const valor = input.value;
            if (valor && valor.trim()) {
                await this.validarCeldaCatalogo(input, catalogo, valor);
            }
        }
    }

    renderizarFila(fila, index) {
        return `
            <tr>
                <td class="text-center" style="position: sticky; left: 0; background: white;">
                    <input type="checkbox" class="cell-checkbox row-checkbox" data-index="${index}">
                </td>
                ${this.renderizarCampos(fila, index)}
            </tr>`;
    }

    renderizarCampos(fila, index) {
        const campos = [
            { type: 'text', field: 'nombre', value: fila.nombre },
            { type: 'text', field: 'apellidoPaterno', value: fila.apellidoPaterno },
            { type: 'text', field: 'apellidoMaterno', value: fila.apellidoMaterno },
            { type: 'date', field: 'fechaNacimiento', value: fila.fechaNacimiento },
            { type: 'text', field: 'curp', value: fila.curp },
            { type: 'text', field: 'rfc', value: fila.rfc },
            { type: 'text', field: 'nss', value: fila.nss },
            { type: 'email', field: 'correoPersonal', value: fila.correoPersonal },
            { type: 'tel', field: 'telefono', value: fila.telefono },
            { type: 'catalogo', field: 'genero', catalogo: 'GENERO', value: fila.genero },
            { type: 'catalogo', field: 'estadoCivil', catalogo: 'ESTADOCIVIL', value: fila.estadoCivil },
            { type: 'catalogo', field: 'razonSocial', catalogo: 'RAZONSOCIAL', value: fila.razonSocial },
            { type: 'catalogo', field: 'registroPatronal', catalogo: 'REGISTROPATRONAL', value: fila.registroPatronal },
            { type: 'catalogo', field: 'puesto', catalogo: 'PUESTO', value: fila.puesto },
            { type: 'catalogo', field: 'turno', catalogo: 'TURNO', value: fila.turno },
            { type: 'catalogo', field: 'tipoNomina', catalogo: 'TIPONOMINA', value: fila.tipoNomina },
            { type: 'catalogo', field: 'tipoEmpleado', catalogo: 'TIPOEMPLEADO', value: fila.tipoEmpleado },
            { type: 'catalogo', field: 'vacaciones', catalogo: 'VACACIONES', value: fila.vacaciones },
            { type: 'number', field: 'salarioDiario', value: fila.salarioDiario, step: '0.01' },
            { type: 'date', field: 'fechaIngreso', value: fila.fechaIngreso },
            { type: 'catalogo', field: 'formaPago', catalogo: 'FORMAPAGO', value: fila.formaPago },
            { type: 'text', field: 'banco', value: fila.banco },
            { type: 'text', field: 'cuentaClabe', value: fila.cuentaClabe },
            { type: 'text', field: 'numeroTarjeta', value: fila.numeroTarjeta }
        ];

        return campos.map(campo => {
            if (campo.type === 'catalogo') {
                return `<td class="catalogo-cell">
                    <input type="text" class="cell-input catalogo-input" 
                           data-catalogo="${campo.catalogo}" 
                           value="${this.escapeHtml(campo.value)}" 
                           data-field="${campo.field}" 
                           data-index="${index}">
                    <div class="autocomplete-suggestions" style="display: none;"></div>
                </td>`;
            } else if (campo.type === 'number') {
                return `<td><input type="number" class="cell-input" 
                           value="${campo.value}" 
                           data-field="${campo.field}" 
                           data-index="${index}" 
                           step="${campo.step}"></td>`;
            }
            return `<td><input type="${campo.type}" class="cell-input" 
                       value="${this.escapeHtml(campo.value)}" 
                       data-field="${campo.field}" 
                       data-index="${index}"></td>`;
        }).join('');
    }

    agregarEventoPasteTabla() {
        const containers = ['.table-excel-container', '#pasteTableBodyEmpleados'];
        containers.forEach(selector => {
            const element = document.querySelector(selector);
            if (element) {
                element.addEventListener('paste', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    this.manejarPegado(e);
                });
            }
        });
    }

    agregarEventosInputs() {
        document.querySelectorAll('.cell-input').forEach(input => {
            input.removeEventListener('change', this.handleInputChange);
            input.addEventListener('change', (e) => this.actualizarDato(e.target));
        });

        document.querySelectorAll('.catalogo-input').forEach(input => {
            input.removeEventListener('blur', this.handleBlur);
            input.addEventListener('blur', async (e) => {
                const catalogo = input.getAttribute('data-catalogo');
                const valor = input.value;
                if (valor && valor.trim()) {
                    await this.validarCeldaCatalogo(input, catalogo, valor);
                }
            });
        });
    }

    actualizarDato(input) {
        const index = parseInt(input.getAttribute('data-index'));
        const field = input.getAttribute('data-field');
        if (this.datosTabla[index] && field) {
            this.datosTabla[index][field] = input.value;
            this.actualizarContadores();
            if (input.classList?.contains('catalogo-input')) {
                const catalogo = input.getAttribute('data-catalogo');
                this.validarCeldaCatalogo(input, catalogo, input.value);
            }
        }
    }

    async validarCeldaCatalogo(input, catalogo, valor) {
        if (!valor?.trim()) {
            this.aplicarEstiloValidacion(input, 'warning');
            input.setAttribute('data-valido', 'false');
            return false;
        }

        const item = await this.buscarEnCatalogo(catalogo, valor);
        const existe = !!item;

        if (existe) {
            this.aplicarEstiloValidacion(input, 'success');
            input.setAttribute('data-valido', 'true');
            if (item && item.nombre !== valor) {
                input.value = item.nombre;
                const index = parseInt(input.getAttribute('data-index'));
                const field = input.getAttribute('data-field');
                if (this.datosTabla[index] && field) {
                    this.datosTabla[index][field] = item.nombre;
                }
            }
        } else {
            this.aplicarEstiloValidacion(input, 'danger');
            input.setAttribute('data-valido', 'false');
        }
        return existe;
    }

    aplicarEstiloValidacion(input, tipo) {
        const estilos = {
            success: { bg: '#d4edda', border: '#28a745', valido: 'true' },
            danger: { bg: '#f8d7da', border: '#dc3545', valido: 'false' },
            warning: { bg: '#fff3cd', border: '#ffc107', valido: 'false' }
        };
        const estilo = estilos[tipo];
        if (estilo) {
            input.style.backgroundColor = estilo.bg;
            input.style.borderColor = estilo.border;
            input.setAttribute('data-valido', estilo.valido);
        }
    }

    async validarTodo() {
        const errores = [];
        for (let i = 0; i < this.datosTabla.length; i++) {
            const fila = this.datosTabla[i];
            const erroresFila = [];

            for (const [campo, catalogo] of Object.entries(this.mappingCatalogo)) {
                const valor = fila[campo];
                if (valor?.trim()) {
                    const item = await this.buscarEnCatalogo(catalogo, valor);
                    if (!item) {
                        erroresFila.push(`${campo}: "${valor}" no existe en catálogo`);
                    }
                }
            }

            for (const campo of this.camposRequeridos) {
                if (!fila[campo]) {
                    erroresFila.push(`${this.formatearNombreCampo(campo)} es requerido`);
                }
            }

            if (erroresFila.length) {
                errores.push({ fila: i + 1, errores: erroresFila });
            }
        }

        if (errores.length) {
            this.mostrarErroresValidacion(errores);
            return false;
        }
        return true;
    }

    formatearNombreCampo(campo) {
        const nombres = {
            nombre: 'Nombre',
            apellidoPaterno: 'Apellido Paterno',
            fechaNacimiento: 'Fecha Nacimiento',
            curp: 'CURP',
            razonSocial: 'Razón Social',
            puesto: 'Puesto',
            salarioDiario: 'Salario Diario',
            fechaIngreso: 'Fecha Ingreso'
        };
        return nombres[campo] || campo;
    }

    mostrarErroresValidacion(errores) {
        const panel = document.getElementById('erroresValidacionPanel');
        const lista = document.getElementById('listaErroresValidacion');
        if (panel && lista) {
            lista.innerHTML = errores.map(err =>
                `<li><strong>Fila ${err.fila}:</strong> ${err.errores.join(', ')}</li>`
            ).join('');
            panel.style.display = 'block';
            panel.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    }

    mostrarErroresExcel(errores) {
        let modal = document.getElementById('modalErroresExcel');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'modalErroresExcel';
            modal.className = 'modal-custom';
            document.body.appendChild(modal);
        }

        // Extraer todos los campos únicos de los errores
        const camposSet = new Set();
        errores.forEach(err => {
            err.errores.forEach(e => {
                const match = e.match(/^([^:]+):/);
                if (match) {
                    camposSet.add(match[1]);
                }
            });
        });
        const campos = Array.from(camposSet);

        // Organizar errores por fila
        const erroresPorFila = {};
        errores.forEach(err => {
            erroresPorFila[err.fila] = {};
            err.errores.forEach(e => {
                const match = e.match(/^([^:]+): "([^"]+)" (.+)$/);
                if (match) {
                    erroresPorFila[err.fila][match[1]] = match[2];
                } else {
                    erroresPorFila[err.fila]['error'] = e;
                }
            });
        });

        const filas = Object.keys(erroresPorFila).sort((a, b) => a - b);

        modal.innerHTML = `
        <div class="modal-content-custom" style="max-width: 1100px !important;">
            <div class="modal-header-custom" style="background: linear-gradient(135deg, #dc3545, #c82333);">
                <h3><i class="fas fa-exclamation-triangle"></i> Errores en el archivo Excel</h3>
                <button class="modal-close-custom" onclick="document.getElementById('modalErroresExcel').style.display='none'">&times;</button>
            </div>
            <div class="modal-body-custom">
                <div class="alert alert-warning mb-3">
                    <i class="fas fa-info-circle"></i> No se puede guardar. Corrige los siguientes errores:
                </div>
                
                <div class="form-group mb-3">
                    <div class="input-with-icon">
                        <i class="fas fa-search"></i>
                        <input type="text" id="buscadorErroresExcel" class="form-control" placeholder="Buscar por fila..." autocomplete="off">
                    </div>
                </div>
                
                <div class="seleccion-info mb-3">
                    <span class="seleccion-badge" id="contadorErroresExcel">
                        <i class="fas fa-list"></i> ${filas.length} fila(s) con errores
                    </span>
                </div>
                
                <div class="table-responsive" style="max-height: 400px; overflow-y: auto;">
                    <table class="table" id="tablaErroresExcel" style="min-width: 600px;">
                        <thead>
                            <tr>
                                <th style="width: 60px;">Fila</th>
                                ${campos.map(campo => `<th>${campo}</th>`).join('')}
                            </tr>
                        </thead>
                        <tbody>
                            ${filas.map(fila => `
                                <tr data-fila="${fila}">
                                    <td class="text-center fw-bold">${fila}</td>
                                    ${campos.map(campo => {
            const valor = erroresPorFila[fila][campo];
            if (valor) {
                return `<td class="text-danger">❌ ${this.escapeHtml(valor)}</td>`;
            }
            return `<td class="text-success">✓</td>`;
        }).join('')}
                                </tr>
                            `).join('')}
                        </tbody>
                    </table>
                </div>
            </div>
            <div class="modal-footer-custom">
                <button class="btn btn-secondary" onclick="document.getElementById('modalErroresExcel').style.display='none'">
                    <i class="fas fa-times"></i> Cerrar
                </button>
            </div>
        </div>
    `;

        modal.style.display = 'flex';
        modal.classList.add('show');

        // Buscador
        setTimeout(() => {
            const buscador = document.getElementById('buscadorErroresExcel');
            if (buscador) {
                buscador.addEventListener('keyup', () => {
                    const termino = buscador.value.toLowerCase();
                    const rows = document.querySelectorAll('#tablaErroresExcel tbody tr');
                    let visibles = 0;
                    rows.forEach(row => {
                        const fila = row.getAttribute('data-fila');
                        if (fila && fila.includes(termino)) {
                            row.style.display = '';
                            visibles++;
                        } else {
                            row.style.display = 'none';
                        }
                    });
                    const contador = document.getElementById('contadorErroresExcel');
                    if (contador) {
                        contador.innerHTML = `<i class="fas fa-list"></i> ${visibles} fila(s) con errores`;
                    }
                });
            }
        }, 100);
    }

    agruparPorEmpleado() {
        const mapa = new Map();
        for (const fila of this.datosTabla) {
            const clave = `${fila.nombre}|${fila.apellidoPaterno}`;
            if (!mapa.has(clave)) {
                mapa.set(clave, {
                    nombre: fila.nombre,
                    apellidoPaterno: fila.apellidoPaterno,
                    apellidoMaterno: fila.apellidoMaterno,
                    fechaNacimiento: fila.fechaNacimiento,
                    curp: fila.curp,
                    rfc: fila.rfc,
                    nss: fila.nss,
                    correoPersonal: fila.correoPersonal,
                    telefono: fila.telefono,
                    genero: fila.genero,
                    estadoCivil: fila.estadoCivil,
                    relaciones: []
                });
            }
            mapa.get(clave).relaciones.push({
                razonSocial: fila.razonSocial,
                registroPatronal: fila.registroPatronal,
                puesto: fila.puesto,
                turno: fila.turno,
                tipoNomina: fila.tipoNomina,
                tipoEmpleado: fila.tipoEmpleado,
                vacaciones: fila.vacaciones,
                salarioDiario: fila.salarioDiario,
                fechaIngreso: fila.fechaIngreso,
                formaPago: fila.formaPago,
                banco: fila.banco,
                cuentaClabe: fila.cuentaClabe,
                numeroTarjeta: fila.numeroTarjeta
            });
        }
        this.empleadosAgrupados = Array.from(mapa.values());
        this.actualizarContadores();
        return this.empleadosAgrupados;
    }

    async construirPayload(empleado) {
        const usuario = await this.generarUsuario();
        const obtenerId = async (catalogo, nombre) => {
            if (!nombre) return null;
            const item = await this.buscarEnCatalogo(catalogo, nombre);
            return item ? item.id : null;
        };
        return {
            usuario, rol: 3,
            datosPersonales: {
                nombre: empleado.nombre,
                apellidoPaterno: empleado.apellidoPaterno,
                apellidoMaterno: empleado.apellidoMaterno || '',
                fechaNacimiento: empleado.fechaNacimiento,
                curp: empleado.curp,
                rfc: empleado.rfc || '',
                nss: empleado.nss || '',
                telefonoCelular: empleado.telefono || '',
                correoPersonal: empleado.correoPersonal || '',
                genero: await obtenerId('GENERO', empleado.genero),
                estadoCivil: await obtenerId('ESTADOCIVIL', empleado.estadoCivil)
            },
            datosEmpleado: { numeroEmpleado: '', correoEmpresa: '', turno: null, diasCambioPendiente: '0' },
            datosLaborales: await Promise.all(empleado.relaciones.map(async rel => ({
                fechaIngreso: rel.fechaIngreso,
                razonSocial: await obtenerId('RAZONSOCIAL', rel.razonSocial),
                registroPatronal: await obtenerId('REGISTROPATRONAL', rel.registroPatronal),
                puesto: await obtenerId('PUESTO', rel.puesto),
                turno: await obtenerId('TURNO', rel.turno),
                tipoNomina: await obtenerId('TIPONOMINA', rel.tipoNomina),
                tipoEmpleado: await obtenerId('TIPOEMPLEADO', rel.tipoEmpleado),
                vacaciones: await obtenerId('VACACIONES', rel.vacaciones),
                salarioDiario: parseFloat(rel.salarioDiario) || 0,
                telefonoTrabajo: '',
                formaPago: await obtenerId('FORMAPAGO', rel.formaPago),
                banco: await obtenerId('BANCO', rel.banco),
                cuentaClabe: rel.cuentaClabe || '',
                numeroTarjeta: rel.numeroTarjeta || '',
                prioridad: 1
            })))
        };
    }

    async generarUsuario() {
        const response = await fetch('/api/personas/usuarios', {
            headers: {
                'Accept': 'application/json',
                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content
            }
        });
        const result = await response.json();
        let maxNumero = 0;
        if (result.success && Array.isArray(result.data)) {
            result.data.forEach(usuario => {
                if (usuario.usuario?.startsWith('SYC-')) {
                    const numero = parseInt(usuario.usuario.replace('SYC-', ''));
                    if (!isNaN(numero) && numero > maxNumero) maxNumero = numero;
                }
            });
        }
        return `SYC-${(maxNumero + 1).toString().padStart(3, '0')}`;
    }

    async procesarCarga() {
        if (this.procesando) return;
        await this.revalidarTodasCeldas();
        const valido = await this.validarTodo();
        if (!valido) return;

        this.procesando = true;
        this.mostrarLoading(true);
        this.agruparPorEmpleado();
        this.resultados = { exitosos: 0, errores: 0, detalle: [] };

        for (const empleado of this.empleadosAgrupados) {
            try {
                const payload = await this.construirPayload(empleado);
                const response = await fetch('/api/configuracion/empleado/completo', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Accept': 'application/json',
                        'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content
                    },
                    body: JSON.stringify(payload)
                });
                const result = await response.json();
                const status = result.success ? 'exitoso' : 'error';
                this.resultados[status === 'exitoso' ? 'exitosos' : 'errores']++;
                this.resultados.detalle.push({
                    empleado: `${empleado.nombre} ${empleado.apellidoPaterno}`,
                    status,
                    message: result.message || (status === 'exitoso' ? 'Guardado exitosamente' : 'Error al guardar')
                });
            } catch (error) {
                this.resultados.errores++;
                this.resultados.detalle.push({
                    empleado: `${empleado.nombre} ${empleado.apellidoPaterno}`,
                    status: 'error',
                    message: error.message
                });
            }
        }

        this.mostrarResultados();
        this.procesando = false;
        this.mostrarLoading(false);
    }

    mostrarResultados() {
        const mensaje = [
            `Carga completada\n✅ Exitosos: ${this.resultados.exitosos}\n❌ Errores: ${this.resultados.errores}\n\nDetalle:`,
            ...this.resultados.detalle.map(d => `${d.status === 'exitoso' ? '✓' : '✗'} ${d.empleado}: ${d.message}`)
        ].join('\n');

        Swal.fire({
            icon: this.resultados.errores === 0 ? 'success' : 'warning',
            title: 'Carga Masiva Completada',
            html: `<pre style="text-align: left; max-height: 400px; overflow: auto;">${mensaje}</pre>`,
            confirmButtonText: 'Aceptar'
        });
    }

    actualizarContadores() {
        const totalRows = document.getElementById('totalRowsEmpleados');
        const totalEmpleados = document.getElementById('totalEmpleadosUnicos');
        if (totalRows) totalRows.textContent = this.datosTabla.length;
        const empleadosUnicos = new Set(this.datosTabla.map(f => `${f.nombre}|${f.apellidoPaterno}`));
        if (totalEmpleados) totalEmpleados.textContent = empleadosUnicos.size;
    }

    agregarFila() {
        const filaVacia = {
            nombre: '', apellidoPaterno: '', apellidoMaterno: '', fechaNacimiento: '', curp: '',
            rfc: '', nss: '', correoPersonal: '', telefono: '', genero: '', estadoCivil: '',
            razonSocial: '', registroPatronal: '', puesto: '', turno: '', tipoNomina: '',
            tipoEmpleado: '', vacaciones: '', salarioDiario: 0, fechaIngreso: '',
            formaPago: '', banco: '', cuentaClabe: '', numeroTarjeta: ''
        };
        this.datosTabla.push(filaVacia);
        this.renderizarTabla();
        this.mostrarNotificacion('success', 'Fila agregada correctamente', 1500);
    }

    eliminarSeleccionadas() {
        const indices = Array.from(document.querySelectorAll('.row-checkbox:checked'))
            .map(cb => parseInt(cb.getAttribute('data-index')))
            .sort((a, b) => b - a);
        if (indices.length === 0) {
            this.mostrarNotificacion('warning', 'No hay filas seleccionadas', 1500);
            return;
        }
        indices.forEach(i => this.datosTabla.splice(i, 1));
        this.renderizarTabla();
        this.mostrarNotificacion('success', `${indices.length} fila(s) eliminada(s)`, 1500);
    }

    eliminarTodas() {
        if (this.datosTabla.length === 0) {
            this.mostrarNotificacion('warning', 'No hay filas para eliminar', 1500);
            return;
        }
        Swal.fire({
            title: '¿Eliminar todas las filas?',
            text: `Se eliminarán ${this.datosTabla.length} fila(s). Esta acción no se puede deshacer.`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Sí, eliminar todas',
            cancelButtonText: 'Cancelar'
        }).then((result) => {
            if (result.isConfirmed) {
                this.datosTabla = [];
                this.renderizarTabla();
                this.mostrarNotificacion('success', 'Todas las filas fueron eliminadas', 1500);
            }
        });
    }

    limpiarTodo() {
        if (this.datosTabla.length === 0) {
            this.mostrarNotificacion('warning', 'No hay datos para limpiar', 1500);
            return;
        }
        Swal.fire({
            title: '¿Limpiar todo?',
            text: 'Se eliminarán todos los datos ingresados. Esta acción no se puede deshacer.',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Sí, limpiar todo',
            cancelButtonText: 'Cancelar'
        }).then((result) => {
            if (result.isConfirmed) {
                this.datosTabla = [];
                this.renderizarTabla();
                this.ocultarPanelErrores();
                this.mostrarNotificacion('success', 'Datos limpiados correctamente', 1500);
            }
        });
    }

    ocultarPanelErrores() {
        const panel = document.getElementById('erroresValidacionPanel');
        if (panel) panel.style.display = 'none';
    }

    limpiarArchivo() {
        const fileInput = document.getElementById('excelEmpleados');
        const fileDetails = document.getElementById('fileDetailsEmpleados');
        const fileInfo = document.getElementById('fileInfoEmpleados');
        if (fileInput) fileInput.value = '';
        if (fileDetails) fileDetails.style.display = 'none';
        if (fileInfo) fileInfo.style.display = 'flex';
        this.archivoSeleccionado = null;
        this.mostrarNotificacion('info', 'Archivo eliminado', 1500);
    }

    seleccionarTodos(seleccionado) {
        const checkboxes = document.querySelectorAll('.row-checkbox');
        checkboxes.forEach(cb => cb.checked = seleccionado);
        this.actualizarContadorSeleccionados();
    }

    async procesarArchivoExcel(file) {
        if (!file) return;

        this.mostrarLoading(true);
        const formData = new FormData();
        formData.append('archivo', file);

        try {
            const response = await fetch('/api/configuracion/empleado/carga-masiva/leer', {
                method: 'POST',
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content
                },
                body: formData
            });

            const result = await response.json();
            this.mostrarLoading(false);

            if (result.success && result.data) {
                const errores = [];

                for (let i = 0; i < result.data.length; i++) {
                    const fila = result.data[i];
                    const erroresFila = [];

                    for (const campo of this.camposRequeridos) {
                        if (!fila[campo]) {
                            erroresFila.push(`${this.formatearNombreCampo(campo)} es requerido`);
                        }
                    }

                    for (const [campo, catalogo] of Object.entries(this.mappingCatalogo)) {
                        const valor = fila[campo];
                        if (valor?.trim()) {
                            const item = await this.buscarEnCatalogo(catalogo, valor);
                            if (!item) {
                                erroresFila.push(`${campo}: "${valor}" no existe en ${catalogo}`);
                            }
                        }
                    }

                    if (erroresFila.length) {
                        errores.push({ fila: i + 1, errores: erroresFila });
                    }
                }

                if (errores.length > 0) {
                    this.mostrarErroresExcel(errores);
                    return;
                }

                this.datosTabla = result.data;
                await this.procesarCarga();
                this.limpiarArchivo();

            } else {
                this.mostrarNotificacion('error', result.message || 'Error al procesar archivo');
            }
        } catch (error) {
            this.mostrarLoading(false);
            this.mostrarNotificacion('error', 'Error de conexión');
        }
    }

    actualizarInfoArchivo(file) {
        const fileName = document.getElementById('fileNameEmpleados');
        const fileSize = document.getElementById('fileSizeEmpleados');
        const fileDetails = document.getElementById('fileDetailsEmpleados');
        const fileInfo = document.getElementById('fileInfoEmpleados');
        if (fileName) fileName.textContent = file.name;
        if (fileSize) fileSize.textContent = `${(file.size / 1024).toFixed(2)} KB`;
        if (fileDetails) fileDetails.style.display = 'flex';
        if (fileInfo) fileInfo.style.display = 'none';
    }

    mostrarLoading(mostrar) {
        const loading = document.getElementById('loadingAreaEmpleados');
        if (loading) loading.style.display = mostrar ? 'flex' : 'none';
    }

    mostrarNotificacion(icon, text, timer = 3000) {
        const titulos = { success: 'Éxito', error: 'Error', warning: 'Advertencia', info: 'Información' };
        Swal.fire({ icon, title: titulos[icon] || 'Notificación', text, timer, showConfirmButton: false, toast: true, position: 'top-end' });
    }

    escapeHtml(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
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

    initFileUpload() {
        const fileInput = document.getElementById('excelEmpleados');
        if (!fileInput) return;

        const fileInfo = document.getElementById('fileInfoEmpleados');
        const fileDetails = document.getElementById('fileDetailsEmpleados');
        const fileName = document.getElementById('fileNameEmpleados');
        const fileSize = document.getElementById('fileSizeEmpleados');
        const removeFile = document.getElementById('removeFileEmpleados');

        fileInput.addEventListener('change', (e) => {
            const file = e.target.files[0];
            if (file) {
                if (file.size > 5 * 1024 * 1024) {
                    Swal.fire({ icon: 'error', title: 'Error', text: 'El archivo no puede ser mayor a 5MB' });
                    fileInput.value = '';
                    return;
                }
                const extension = file.name.split('.').pop().toLowerCase();
                if (!['xlsx', 'xls'].includes(extension)) {
                    Swal.fire({ icon: 'error', title: 'Error', text: 'Solo se permiten archivos .xlsx o .xls' });
                    fileInput.value = '';
                    return;
                }
                this.archivoSeleccionado = file;
                if (fileName) fileName.textContent = file.name;
                if (fileSize) fileSize.textContent = this.formatFileSize(file.size);
                if (fileInfo) fileInfo.style.display = 'none';
                if (fileDetails) fileDetails.style.display = 'flex';
            }
        });

        if (removeFile) {
            removeFile.addEventListener('click', () => {
                fileInput.value = '';
                this.archivoSeleccionado = null;
                if (fileInfo) fileInfo.style.display = 'flex';
                if (fileDetails) fileDetails.style.display = 'none';
            });
        }
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
}

window.CargaMasivaEmpleados = new CargaMasivaEmpleados();

window.mostrarMetodoCargaEmpleados = function (metodo) {
    const metodoExcel = document.getElementById('metodoExcelEmpleados');
    const metodoCopypaste = document.getElementById('metodoCopypasteEmpleados');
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
};

window.agregarFilaEmpleado = () => window.CargaMasivaEmpleados.agregarFila();
window.eliminarSeleccionadasEmpleados = () => window.CargaMasivaEmpleados.eliminarSeleccionadas();
window.eliminarTodasEmpleados = () => window.CargaMasivaEmpleados.eliminarTodas();
window.limpiarTodoEmpleados = () => window.CargaMasivaEmpleados.limpiarTodo();
window.validarYProcesarCargaEmpleados = () => window.CargaMasivaEmpleados.procesarCarga();
window.cancelarCargaEmpleados = () => window.CargaMasivaEmpleados.cancelar();
window.validarCatalogosEnTabla = () => window.CargaMasivaEmpleados.validarTodo();
window.procesarArchivoEmpleados = () => {
    const fileInput = document.getElementById('excelEmpleados');
    if (fileInput?.files[0]) {
        window.CargaMasivaEmpleados.procesarArchivoExcel(fileInput.files[0]);
    } else {
        Swal.fire('Error', 'Selecciona un archivo Excel', 'error');
    }
};

window.volverACardsCargaMasiva = function () {
    if (typeof window.goBackToPersonaGrid === 'function') {
        window.goBackToPersonaGrid();
    }
};

window.procesarCargaPegadaEmpleados = () => window.CargaMasivaEmpleados.procesarCarga();
window.descargarPlantillaEmpleados = () => {
    window.location.href = 'api/configuracion/empleado/carga-masiva/empleados/plantilla';
};
window.volverAListaEmpleados = () => { window.goBackToConfigGrid(); };
window.initCargaMasivaEmpleados = function () { window.CargaMasivaEmpleados.init(); };