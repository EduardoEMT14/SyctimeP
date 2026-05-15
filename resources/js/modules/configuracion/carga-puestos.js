class CargaMasivaPuestos {
    constructor() {
        this.apiUrl = '/api';
        this.puestosList = [];
        this.agrupacionesList = [];
        this.datosTabla = [];
        this.resultados = {
            exitosos: 0,
            errores: 0,
            detalle: []
        };
        this.procesando = false;
        this.archivoSeleccionado = null;
        this.currentRow = null;
        this.currentAgrupacionContainer = null;
        this.inputActual = null;
        this.init();
    }

    async init() {
        await this.cargarCatalogos();
        this.initEventListeners();
        this.initFileUpload();
        this.initPasteTable();
        this.inicializarModales();
        this.configurarAutocompletado();

        if (typeof window.mostrarMetodoCargaPuestos === 'function') {
            window.mostrarMetodoCargaPuestos('excel');
        }
    }
    async cargarCatalogos() {
        try {
            // Cargar puestos
            const puestosResponse = await fetch(`${this.apiUrl}/puestos?size=10000`, {
                headers: { 'Accept': 'application/json' }
            });
            const puestosResult = await puestosResponse.json();
            if (puestosResult.success) {
                this.puestosList = puestosResult.data;
            }

            // Cargar agrupaciones
            const agrupacionesResponse = await fetch(`${this.apiUrl}/agrupaciones/para_filtros`, {
                headers: { 'Accept': 'application/json' }
            });
            const agrupacionesResult = await agrupacionesResponse.json();

            this.agrupacionesList = [];

            // 🔥 CORRECCIÓN: La respuesta viene con wrapper success y data
            let datosAgrupaciones = [];
            if (agrupacionesResult.success && Array.isArray(agrupacionesResult.data)) {
                datosAgrupaciones = agrupacionesResult.data;
            } else if (Array.isArray(agrupacionesResult)) {
                datosAgrupaciones = agrupacionesResult;
            }

            datosAgrupaciones.forEach(catalogo => {
                if (catalogo.lista && Array.isArray(catalogo.lista)) {
                    catalogo.lista.forEach(item => {
                        this.agrupacionesList.push({
                            id: item.idAgrup,
                            clave: item.clave,
                            nombre: item.nombre,
                            catalogoNombre: catalogo.nombre
                        });
                    });
                }
            });

            console.log(`✅ Puestos: ${this.puestosList.length}, Agrupaciones: ${this.agrupacionesList.length}`);

        } catch (error) {
            console.error('Error cargando catálogos:', error);
            this.puestosList = [];
            this.agrupacionesList = [];
        }
    }

    // ==================== MODAL DE SUGERENCIAS ====================

    configurarAutocompletado() {
        document.addEventListener('click', async (e) => {
            if (e.target.classList?.contains('catalogo-input-puesto')) {
                e.stopPropagation();
                await this.mostrarModalSugerencias(e.target);
            }
        });
    }

    async mostrarModalSugerencias(input) {
        const field = input.getAttribute('data-field');
        if (!field) return;

        this.inputActual = input;

        let items = [];
        let titulo = '';

        if (field === 'puestoJefe') {
            items = this.puestosList.map(p => ({ id: p.idPuesto, nombre: p.nombre }));
            titulo = 'Puesto Jefe';
        } else if (field === 'agrupaciones') {
            items = this.agrupacionesList.map(a => ({
                id: a.id,
                nombre: `${a.catalogoNombre ? a.catalogoNombre + ' - ' : ''}${a.clave ? a.clave + ' - ' : ''}${a.nombre}`
            }));
            titulo = 'Agrupación';
        }

        if (!items.length) {
            this.mostrarNotificacion('warning', `No hay datos disponibles para ${titulo}`, 2000);
            return;
        }

        let modal = document.getElementById('modalSugerenciasPuestos');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'modalSugerenciasPuestos';
            modal.className = 'modal-custom';
            document.body.appendChild(modal);
        }

        modal.innerHTML = this.renderModalContent(titulo, items);
        modal.style.display = 'flex';
        modal.classList.add('show');

        this.configurarBusquedaModal(items);
        this.reasignarEventosItems();
    }

    renderModalContent(titulo, items) {
        return `
                <div class="modal-content-custom" style="width: 500px;">
                    <div class="modal-header-custom">
                        <h3>
                            <i class="fas fa-list"></i>
                            Seleccionar ${titulo}
                        </h3>
                        <button class="modal-close-custom" onclick="window.cerrarModalSugerenciasPuestos()">
                                <i class="fas fa-times"></i>
                            </button>
                        </div>
                        <div class="modal-body-custom">
                            <div class="form-group mb-3">
                                <input type="text" id="buscarSugerenciaPuesto" class="form-control" placeholder="Buscar..." autofocus>
                            </div>
                            <div id="listaSugerenciasPuesto" style="max-height: 400px; overflow-y: auto;">
                                ${items.map(item => `
                                    <div class="sugerencia-item-puesto" 
                                        data-id="${item.id}" 
                                        data-nombre="${this.escapeHtml(item.nombre)}"
                                        style="padding: 10px; cursor: pointer; border-bottom: 1px solid #eee;">
                                        <i class="fas fa-tag"></i> ${this.escapeHtml(item.nombre)}
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                        <div class="modal-footer-custom">
                            <button class="btn btn-secondary" onclick="window.cerrarModalSugerenciasPuestos()">
                                <i class="fas fa-times"></i> Cancelar
                            </button>
                        </div>
                    </div>
                `;
    }

    configurarBusquedaModal(items) {
        const buscarInput = document.getElementById('buscarSugerenciaPuesto');
        if (!buscarInput) return;

        buscarInput.focus();
        const newBuscarInput = buscarInput.cloneNode(true);
        buscarInput.parentNode.replaceChild(newBuscarInput, buscarInput);

        newBuscarInput.addEventListener('input', (e) => {
            const busqueda = e.target.value.toLowerCase();
            const itemsFiltrados = items.filter(item =>
                item.nombre.toLowerCase().includes(busqueda)
            );

            const lista = document.getElementById('listaSugerenciasPuesto');
            if (lista) {
                lista.innerHTML = itemsFiltrados.map(item => `
                    <div class="sugerencia-item-puesto" 
                         data-id="${item.id}" 
                         data-nombre="${this.escapeHtml(item.nombre)}"
                         style="padding: 10px; cursor: pointer; border-bottom: 1px solid #eee;">
                        <i class="fas fa-tag"></i> ${this.escapeHtml(item.nombre)}
                    </div>
                `).join('');
                this.reasignarEventosItems();
            }
        });
    }

    reasignarEventosItems() {
        document.querySelectorAll('.sugerencia-item-puesto').forEach(el => {
            const newEl = el.cloneNode(true);
            el.parentNode.replaceChild(newEl, el);

            newEl.addEventListener('click', async () => {
                const nombre = newEl.getAttribute('data-nombre');
                const id = newEl.getAttribute('data-id');

                if (this.inputActual && nombre) {
                    const field = this.inputActual.getAttribute('data-field');

                    // Para agrupaciones
                    if (field === 'agrupaciones') {
                        const container = this.inputActual.closest('.agrupaciones-container-puesto');
                        if (container) {
                            const tagsContainer = container.querySelector('.agrupaciones-tags-puesto');
                            const tag = this.crearTag(nombre, id);
                            tagsContainer.appendChild(tag);
                            this.inputActual.value = '';
                        }
                    }

                    // Para puesto jefe
                    if (field === 'puestoJefe') {
                        this.inputActual.value = nombre;
                        this.inputActual.dataset.idPuesto = id;
                    }

                    this.cerrarModalSugerencias();
                }
            });
        });
    }

    crearTag(nombre, id) {
        const tag = document.createElement('span');
        tag.className = 'tag-puesto badge bg-primary me-1';
        tag.dataset.id = id;
        tag.style.cssText = 'display: inline-flex; align-items: center; gap: 5px; padding: 4px 8px; border-radius: 4px; font-size: 12px; margin: 2px;';
        tag.innerHTML = `${nombre} <i class="fas fa-times" style="cursor: pointer; margin-left: 5px;"></i>`;

        const closeIcon = tag.querySelector('i');
        closeIcon.addEventListener('click', (e) => {
            e.stopPropagation();
            tag.remove();
        });

        return tag;
    }

    cerrarModalSugerencias() {
        const modal = document.getElementById('modalSugerenciasPuestos');
        if (modal) {
            modal.style.display = 'none';
        }
        this.inputActual = null;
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

    // ==================== VALIDACIÓN Y PROCESAMIENTO ====================

    async validarTodo() {
        const errores = [];
        const filas = document.querySelectorAll('#pasteTableBodyPuestos tr');

        // Recopilar puestos a crear para validar dependencias
        const puestosACrear = [];
        filas.forEach(fila => {
            const inputs = fila.querySelectorAll('input');
            const clave = inputs[1]?.value?.trim();
            const nombre = inputs[2]?.value?.trim();
            if (clave && nombre) {
                puestosACrear.push({ clave, nombre });
            }
        });

        for (let i = 0; i < filas.length; i++) {
            const fila = filas[i];
            const erroresFila = [];

            const inputs = fila.querySelectorAll('input');
            const clave = inputs[1]?.value?.trim();
            const nombre = inputs[2]?.value?.trim();
            const puestoJefe = inputs[3]?.value?.trim();
            const tags = fila.querySelectorAll('.tag-puesto');

            // Validaciones básicas
            if (!clave) erroresFila.push('Clave es requerida');
            if (!nombre) erroresFila.push('Nombre es requerido');

            // Validar clave duplicada en el sistema
            if (clave && this.puestosList.some(p => p.clave === clave)) {
                erroresFila.push(`Clave "${clave}" ya existe en el sistema`);
            }

            // Validar puesto jefe (solo si se proporcionó)
            if (puestoJefe && puestoJefe.trim() !== '' && puestoJefe !== 'Escribe el nombre del puesto jefe...') {
                const existeEnBase = this.puestosList.some(p => p.nombre === puestoJefe || p.clave === puestoJefe);
                const existeEnCarga = puestosACrear.some(p => p.nombre === puestoJefe);

                if (!existeEnBase && !existeEnCarga) {
                    erroresFila.push(`Puesto jefe "${puestoJefe}" no existe en el sistema ni en la carga actual`);
                }
            }

            // Validar agrupaciones (solo si se proporcionaron)
            if (tags.length === 0) {
                // Las agrupaciones son opcionales, solo mostrar advertencia
                console.log(`Fila ${i + 1}: Sin agrupaciones (válido)`);
            } else {
                // Validar que las agrupaciones existan en el catálogo
                for (const tag of tags) {
                    const agrupId = tag.dataset.id;
                    const existeAgrup = this.agrupacionesList.some(a =>
                        a.id == agrupId ||
                        a.clave === agrupId ||
                        a.nombre === agrupId
                    );
                    if (!existeAgrup) {
                        erroresFila.push(`Agrupación con ID "${agrupId}" no existe en el catálogo`);
                    }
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

    mostrarErroresValidacion(errores) {
        let html = `
        <div style="max-height: 350px; overflow-y: auto;">
            <table style="width: 100%; border-collapse: collapse; font-size: 12px;">
                <thead>
                    <tr style="background: #f8f9fa; position: sticky; top: 0;">
                        <th style="padding: 10px 12px; text-align: center; width: 60px; font-weight: 500;">Fila</th>
                        <th style="padding: 10px 12px; text-align: left; font-weight: 500;">Errores</th>
                    </tr>
                </thead>
                <tbody>
                    ${errores.map(err => `
                        <tr style="border-bottom: 1px solid #f0f0f0;">
                            <td style="padding: 10px 12px; text-align: center; font-weight: 500;">${err.fila}</td>
                            <td style="padding: 10px 12px;">
                                ${err.errores.map(e => `<span style="display: inline-block; background: #f8d7da; color: #721c24; padding: 4px 10px; border-radius: 16px; font-size: 11px; margin: 2px;">${this.escapeHtml(e)}</span>`).join('')}
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;

        Swal.fire({
            icon: 'error',
            title: 'Errores de validación',
            html: html,
            width: '600px',
            confirmButtonText: 'Aceptar',
            confirmButtonColor: '#dc3545'
        });
    }

    async procesarCarga() {
        if (this.procesando) return;

        const valido = await this.validarTodo();
        if (!valido) return;

        this.procesando = true;
        this.showLoading(true);
        this.resultados = { exitosos: 0, errores: 0, detalle: [] };

        const filas = document.querySelectorAll('#pasteTableBodyPuestos tr');
        const puestos = [];

        filas.forEach((fila, index) => {
            const inputs = fila.querySelectorAll('input');
            const clave = inputs[1]?.value?.trim();
            const nombre = inputs[2]?.value?.trim();
            const puestoJefe = inputs[3]?.value?.trim();
            const tags = fila.querySelectorAll('.tag-puesto');

            // Solo procesar si tiene al menos clave y nombre
            if (clave && nombre) {
                puestos.push({
                    clave: clave,
                    nombre: nombre,
                    puestoJefe: puestoJefe && puestoJefe !== 'Escribe el nombre del puesto jefe...' ? puestoJefe : null,
                    agrupaciones: Array.from(tags).map(tag => tag.dataset.id).filter(id => id)
                });
            }
        });

        if (puestos.length === 0) {
            this.showAlert('No hay datos válidos para procesar', 'warning');
            this.procesando = false;
            this.showLoading(false);
            return;
        }

        const token = document.querySelector('input[name="_token"]')?.value || '';

        for (const puesto of puestos) {
            try {
                // ========== PASO 1: Guardar el puesto ==========
                let idJefe = null;

                // Buscar el ID del jefe si se proporcionó
                if (puesto.puestoJefe && puesto.puestoJefe.trim() !== '') {
                    const jefeEnBase = this.puestosList.find(p =>
                        p.nombre === puesto.puestoJefe || p.clave === puesto.puestoJefe
                    );
                    if (jefeEnBase) {
                        idJefe = jefeEnBase.idPuesto;
                    } else {
                        // Si el jefe no existe, lo guardamos como null (sin jefe)
                        console.warn(`Puesto jefe "${puesto.puestoJefe}" no encontrado, se guardará sin jefe`);
                    }
                }

                // Datos del puesto a guardar
                const datosPuesto = {
                    clave: puesto.clave,
                    nombre: puesto.nombre
                };

                // Solo agregar idJefe si tiene valor
                if (idJefe) {
                    datosPuesto.idJefe = idJefe;
                }

                console.log('📝 Guardando puesto:', datosPuesto);

                const response = await fetch(`${this.apiUrl}/puestos/guardar`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-CSRF-TOKEN': token,
                        'Accept': 'application/json'
                    },
                    body: JSON.stringify(datosPuesto)
                });

                const result = await response.json();

                if (result.success && result.idPuesto) {
                    const idPuesto = result.idPuesto;

                    // ========== PASO 2: Asignar agrupaciones ==========
                    if (puesto.agrupaciones && puesto.agrupaciones.length > 0) {
                        console.log(`📦 Asignando ${puesto.agrupaciones.length} agrupaciones al puesto ${idPuesto}`);

                        for (const agrup of puesto.agrupaciones) {
                            const agrupEncontrada = this.agrupacionesList.find(a =>
                                a.id == agrup ||
                                a.clave === agrup ||
                                a.nombre === agrup
                            );

                            if (agrupEncontrada) {
                                const idAgrup = Number(agrupEncontrada.id || agrupEncontrada.clave);

                                // 🔥 Enviar CADA agrupación individualmente en el formato que espera el backend
                                const bodyAsignar = {
                                    idPuesto: Number(idPuesto),
                                    idAgrup: idAgrup
                                };

                                console.log(`📤 Asignando agrupación ${idAgrup} al puesto ${idPuesto}:`, bodyAsignar);

                                const agrupacionesResponse = await fetch(`${this.apiUrl}/puestos/agrupaciones/asignar`, {
                                    method: 'POST',
                                    headers: {
                                        'Content-Type': 'application/json',
                                        'X-CSRF-TOKEN': token,
                                        'Accept': 'application/json'
                                    },
                                    body: JSON.stringify(bodyAsignar)
                                });

                                const agrupacionesResult = await agrupacionesResponse.json();
                                console.log('📥 Respuesta:', agrupacionesResult);

                                if (!agrupacionesResult.success) {
                                    console.error(`❌ Error asignando agrupación ${idAgrup}:`, agrupacionesResult.message);
                                }
                            }
                        }
                    }

                    this.resultados.exitosos++;
                    this.resultados.detalle.push({
                        puesto: `${puesto.clave} - ${puesto.nombre}`,
                        status: 'exitoso',
                        message: 'Guardado correctamente',
                        idPuesto: idPuesto,
                        tieneJefe: !!idJefe,
                        tieneAgrupaciones: puesto.agrupaciones?.length > 0
                    });
                } else {
                    throw new Error(result.message || 'Error al guardar el puesto');
                }
            } catch (error) {
                console.error('Error procesando puesto:', error);
                this.resultados.errores++;
                this.resultados.detalle.push({
                    puesto: `${puesto.clave} - ${puesto.nombre}`,
                    status: 'error',
                    message: error.message || 'Error al procesar'
                });
            }
        }

        this.mostrarResultados();
        this.procesando = false;
        this.showLoading(false);
    }

    mostrarResultados() {
        const { exitosos, errores, detalle } = this.resultados;

        let detalleHtml = '';
        if (detalle.length > 0) {
            detalleHtml = `
            <div style="max-height: 300px; overflow-y: auto; margin-top: 20px; border-top: 1px solid #e9ecef; padding-top: 15px;">
                <table style="width: 100%; border-collapse: collapse; font-size: 12px;">
                    <thead>
                        <tr style="background: #f8f9fa; position: sticky; top: 0;">
                            <th style="padding: 8px 12px; text-align: left; font-weight: 500; color: #495057;">Puesto</th>
                            <th style="padding: 8px 12px; text-align: center; font-weight: 500; color: #495057; width: 80px;">Estado</th>
                            <th style="padding: 8px 12px; text-align: left; font-weight: 500; color: #495057;">Mensaje</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${detalle.map(d => `
                            <tr style="border-bottom: 1px solid #f0f0f0;">
                                <td style="padding: 8px 12px; font-family: monospace; font-size: 11px;">${this.escapeHtml(d.puesto)}</td>
                                <td style="padding: 8px 12px; text-align: center;">
                                    <span style="display: inline-block; padding: 2px 8px; border-radius: 20px; font-size: 11px; font-weight: 500; ${d.status === 'exitoso' ? 'background: #d4edda; color: #155724;' : 'background: #f8d7da; color: #721c24;'}">
                                        ${d.status === 'exitoso' ? '✓ Éxito' : '✗ Error'}
                                    </span>
                                </td>
                                <td style="padding: 8px 12px; font-size: 11px; color: ${d.status === 'exitoso' ? '#28a745' : '#dc3545'};">${this.escapeHtml(d.message)}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
        }

        Swal.fire({
            icon: errores === 0 ? 'success' : 'warning',
            title: 'Carga Masiva Completada',
            html: `
            <div style="text-align: center;">
                <div style="display: flex; gap: 20px; justify-content: center; margin: 10px 0 20px;">
                    <div style="background: #d4edda; padding: 12px 20px; border-radius: 12px;">
                        <div style="font-size: 28px; font-weight: 600; color: #28a745;">${exitosos}</div>
                        <div style="font-size: 12px; color: #155724;">Exitosos</div>
                    </div>
                    <div style="background: #f8d7da; padding: 12px 20px; border-radius: 12px;">
                        <div style="font-size: 28px; font-weight: 600; color: #dc3545;">${errores}</div>
                        <div style="font-size: 12px; color: #721c24;">Fallidos</div>
                    </div>
                </div>
                ${detalleHtml}
            </div>
        `,
            width: '550px',
            confirmButtonText: 'Aceptar',
            confirmButtonColor: errores === 0 ? '#28a745' : '#dc3545',
            customClass: {
                popup: 'swal2-popup-custom'
            }
        });
    }

    async procesarArchivo() {
        if (!this.archivoSeleccionado) {
            this.showAlert('Primero selecciona un archivo Excel', 'warning');
            return;
        }

        this.showLoading(true);
        const formData = new FormData();
        formData.append('archivo', this.archivoSeleccionado);

        try {
            const token = document.querySelector('input[name="_token"]')?.value || '';

            const response = await fetch(`${this.apiUrl}/puestos/carga-masiva/leer`, {
                method: 'POST',
                headers: { 'X-CSRF-TOKEN': token },
                body: formData
            });

            const result = await response.json();
            this.showLoading(false);

            // 🔥 NUEVO: Mostrar errores del backend si existen
            if (result.errores && result.errores.length > 0) {
                this.mostrarErroresBackend(result);
                return;
            }

            if (result.success && result.data && result.data.length > 0) {
                await this.procesarDatosDirectos(result.data);
            } else if (result.success && (!result.data || result.data.length === 0)) {
                this.showAlert('No hay datos válidos para procesar', 'warning');
            } else {
                this.showAlert(result.message || 'Error al procesar archivo', 'error');
            }
        } catch (error) {
            this.showLoading(false);
            console.error('Error:', error);
            this.showAlert('Error de conexión', 'error');
        }
    }

    mostrarErroresBackend(result) {
        const { errores, total_errores, total_validos, filas_omitidas } = result;

        // Calcular estadísticas de tipos de error
        const tiposError = {};
        errores.forEach(err => {
            err.errores.forEach(error => {
                let tipo = 'Otro error';
                if (error.includes('Clave')) tipo = 'Clave requerida';
                else if (error.includes('Nombre')) tipo = 'Nombre requerido';
                else if (error.includes('Puesto jefe')) tipo = 'Puesto jefe no existe';
                else if (error.includes('Agrupación')) tipo = 'Agrupación no existe';
                tiposError[tipo] = (tiposError[tipo] || 0) + 1;
            });
        });

        let html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
        <!-- Resumen -->
        <div style="background: #f8f9fa; padding: 15px; border-radius: 8px; margin-bottom: 20px;">
            <div style="display: flex; gap: 20px; justify-content: center; flex-wrap: wrap;">
                <div style="text-align: center;">
                    <div style="font-size: 28px; font-weight: 600; color: #dc3545;">${total_errores || 0}</div>
                    <div style="font-size: 12px; color: #721c24;">Filas con error</div>
                </div>
                <div style="text-align: center;">
                    <div style="font-size: 28px; font-weight: 600; color: #28a745;">${total_validos || 0}</div>
                    <div style="font-size: 12px; color: #155724;">Filas válidas</div>
                </div>
                <div style="text-align: center;">
                    <div style="font-size: 28px; font-weight: 600; color: #ffc107;">${filas_omitidas || 0}</div>
                    <div style="font-size: 12px; color: #856404;">Filas omitidas</div>
                </div>
            </div>
            
            <!-- Tipos de error -->
            ${Object.keys(tiposError).length > 0 ? `
            <div style="border-top: 1px solid #dee2e6; padding-top: 12px; margin-top: 15px;">
                <strong style="font-size: 13px; color: #495057;">📊 Tipos de error:</strong>
                <div style="margin-top: 8px;">
                    ${Object.entries(tiposError).map(([tipo, count]) => `
                        <span style="display: inline-block; background: #e9ecef; padding: 4px 10px; border-radius: 20px; font-size: 11px; margin: 3px;">
                            ${tipo}: ${count}
                        </span>
                    `).join('')}
                </div>
            </div>
            ` : ''}
        </div>
        
        <!-- Tabla de errores detallada -->
        <div style="max-height: 400px; overflow-y: auto;">
            <table style="width: 100%; border-collapse: collapse; font-size: 12px;">
                <thead>
                    <tr style="background: #f8f9fa; position: sticky; top: 0;">
                        <th style="padding: 10px 12px; text-align: center; width: 60px;">Fila</th>
                        <th style="padding: 10px 12px; text-align: left;">Clave</th>
                        <th style="padding: 10px 12px; text-align: left;">Nombre</th>
                        <th style="padding: 10px 12px; text-align: left;">Errores</th>
                    </tr>
                </thead>
                <tbody>
                    ${errores.map(err => `
                        <tr style="border-bottom: 1px solid #f0f0f0;">
                            <td style="padding: 10px 12px; text-align: center; font-weight: 500; background: #fff3cd;">${err.fila}</td>
                            <td style="padding: 10px 12px; font-family: monospace; font-size: 11px;">${this.escapeHtml(err.clave || '-')}</td>
                            <td style="padding: 10px 12px;">${this.escapeHtml(err.nombre || '-')}</td>
                            <td style="padding: 10px 12px;">
                                ${err.errores.map(e => {
            let icono = '';
            if (e.includes('Puesto jefe')) icono = '👔 ';
            else if (e.includes('Agrupación')) icono = '🏷️ ';
            else icono = '⚠️ ';
            return `<span style="display: inline-block; background: #f8d7da; color: #721c24; padding: 4px 10px; border-radius: 16px; font-size: 11px; margin: 2px;">${icono}${this.escapeHtml(e)}</span>`;
        }).join('')}
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    </div>
    `;

        // 🔥 IMPORTANTE: Aquí falta el Swal.fire() que muestra el modal
        Swal.fire({
            icon: 'error',
            title: `📋 Errores en el archivo (${errores.length} filas con error)`,
            html: html,
            width: '900px',
            confirmButtonText: 'Entendido',
            showCancelButton: false,
        });
    }

    async procesarDatosDirectos(datos) {
        this.procesando = true;
        this.showLoading(true);
        this.resultados = { exitosos: 0, errores: 0, detalle: [] };

        const token = document.querySelector('input[name="_token"]')?.value || '';

        for (const puesto of datos) {
            try {
                // ========== PASO 1: Guardar el puesto ==========
                let idJefe = null;

                if (puesto.puestoJefe && puesto.puestoJefe.trim() !== '') {
                    const jefeEnBase = this.puestosList.find(p =>
                        p.nombre === puesto.puestoJefe || p.clave === puesto.puestoJefe
                    );
                    if (jefeEnBase) {
                        idJefe = jefeEnBase.idPuesto;
                    }
                }

                const datosPuesto = {
                    clave: puesto.clave,
                    nombre: puesto.nombre
                };

                if (idJefe) {
                    datosPuesto.idJefe = idJefe;
                }

                console.log('📝 Guardando puesto:', datosPuesto);

                const response = await fetch(`${this.apiUrl}/puestos/guardar`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-CSRF-TOKEN': token,
                        'Accept': 'application/json'
                    },
                    body: JSON.stringify(datosPuesto)
                });

                const result = await response.json();

                if (result.success && result.idPuesto) {
                    const idPuesto = result.idPuesto;
                    console.log(`✅ Puesto guardado con ID: ${idPuesto}`);

                    // ========== PASO 2: Asignar agrupaciones ==========
                    // ========== PASO 2: Asignar agrupaciones ==========
                    if (puesto.agrupaciones && puesto.agrupaciones.length > 0) {
                        console.log(`📦 Asignando ${puesto.agrupaciones.length} agrupaciones al puesto ${idPuesto}`);

                        // Obtener los IDs reales de las agrupaciones como números
                        const agrupacionesArray = [];
                        for (const agrup of puesto.agrupaciones) {
                            const agrupEncontrada = this.agrupacionesList.find(a =>
                                a.id == agrup ||
                                a.clave === agrup ||
                                a.nombre === agrup
                            );

                            if (agrupEncontrada) {
                                // Asegurar que sea número, no string
                                const idAgrup = Number(agrupEncontrada.id || agrupEncontrada.clave);
                                agrupacionesArray.push({ idAgrup: idAgrup });
                                console.log(`  - Agrupación encontrada: ${agrup} -> ID: ${idAgrup} (${typeof idAgrup})`);
                            } else {
                                console.warn(`⚠️ Agrupación "${agrup}" no encontrada`);
                            }
                        }

                        if (agrupacionesArray.length > 0) {
                            // Construir el objeto EXACTAMENTE como en Swagger
                            const bodyAsignar = {
                                puesto: {
                                    idPuesto: Number(idPuesto)  // Asegurar que sea número
                                },
                                agrupaciones: agrupacionesArray
                            };

                            console.log('📤 Body a enviar:', JSON.stringify(bodyAsignar, null, 2));

                            const agrupacionesResponse = await fetch(`${this.apiUrl}/puestos/agrupaciones/asignar`, {
                                method: 'POST',
                                headers: {
                                    'Content-Type': 'application/json',
                                    'X-CSRF-TOKEN': token,
                                    'Accept': 'application/json'
                                },
                                body: JSON.stringify(bodyAsignar)
                            });

                            const agrupacionesResult = await agrupacionesResponse.json();
                            console.log('📥 Respuesta:', agrupacionesResult);

                            if (agrupacionesResult.success) {
                                console.log(`✅ ${agrupacionesArray.length} agrupaciones asignadas`);
                            } else {
                                console.error('❌ Error:', agrupacionesResult.message);
                            }
                        }
                    }

                    this.resultados.exitosos++;
                    this.resultados.detalle.push({
                        puesto: `${puesto.clave} - ${puesto.nombre}`,
                        status: 'exitoso',
                        message: `Guardado correctamente. ${puesto.agrupaciones?.length || 0} agrupaciones procesadas.`,
                        idPuesto: idPuesto
                    });
                } else {
                    throw new Error(result.message || 'Error al guardar el puesto');
                }
            } catch (error) {
                this.resultados.errores++;
                this.resultados.detalle.push({
                    puesto: `${puesto.clave} - ${puesto.nombre}`,
                    status: 'error',
                    message: error.message
                });
            }
        }

        this.mostrarResultados();
        this.procesando = false;
        this.showLoading(false);
        this.limpiarArchivo();
    }

    limpiarArchivo() {
        this.archivoSeleccionado = null;
        const fileInput = document.getElementById('excelPuestos');
        if (fileInput) fileInput.value = '';
        const fileInfo = document.getElementById('fileInfoPuestos');
        const fileDetails = document.getElementById('fileDetailsPuestos');
        if (fileInfo) fileInfo.style.display = 'flex';
        if (fileDetails) fileDetails.style.display = 'none';
    }

    cargarDatosEnTabla(datos) {
        const tbody = document.getElementById('pasteTableBodyPuestos');
        tbody.innerHTML = '';

        datos.forEach(puesto => {
            const tr = this.crearFilaVacia();
            const inputs = tr.querySelectorAll('input');
            inputs[0].value = puesto.clave || '';
            inputs[1].value = puesto.nombre || '';
            inputs[2].value = puesto.puestoJefe || '';

            if (puesto.agrupaciones) {
                const tagsContainer = tr.querySelector('.agrupaciones-tags-puesto');
                const agrupacionesList = puesto.agrupaciones.split(',').map(a => a.trim());
                agrupacionesList.forEach(agrup => {
                    const agrupExistente = this.agrupacionesList.find(a => a.clave === agrup || a.nombre === agrup);
                    const id = agrupExistente?.id || agrupExistente?.clave || agrup;
                    const tag = this.crearTag(agrup, id);
                    tagsContainer.appendChild(tag);
                });
            }

            tbody.appendChild(tr);
        });

        this.updateRowCount();
        this.setupRowEvents();
    }

    mostrarErroresExcel(errores) {
        let html = `
        <div style="max-height: 350px; overflow-y: auto;">
            <table style="width: 100%; border-collapse: collapse; font-size: 12px;">
                <thead>
                    <tr style="background: #f8f9fa; position: sticky; top: 0;">
                        <th style="padding: 10px 12px; text-align: center; width: 60px;">Fila</th>
                        <th style="padding: 10px 12px; text-align: left;">Error</th>
                    </tr>
                </thead>
                <tbody>
                    ${errores.map(err => `
                        <tr style="border-bottom: 1px solid #f0f0f0;">
                            <td style="padding: 10px 12px; text-align: center; font-weight: 500;">${err.fila}</td>
                            <td style="padding: 10px 12px;">
                                ${err.errores.map(e => `<span style="display: inline-block; background: #f8d7da; color: #721c24; padding: 4px 10px; border-radius: 16px; font-size: 11px; margin: 2px;">${this.escapeHtml(e)}</span>`).join('')}
                            </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;

        Swal.fire({
            icon: 'error',
            title: 'Errores en el archivo',
            html: html,
            width: '600px',
            confirmButtonText: 'Aceptar',
            confirmButtonColor: '#dc3545'
        });
    }

    // ==================== MÉTODOS DE TABLA ====================

    initFileUpload() {
        const waitForElement = setInterval(() => {
            const fileInput = document.getElementById('excelPuestos');
            if (fileInput) {
                clearInterval(waitForElement);
                const fileInput = document.getElementById('excelPuestos');
                if (!fileInput) return;

                const fileInfo = document.getElementById('fileInfoPuestos');
                const fileDetails = document.getElementById('fileDetailsPuestos');
                const fileName = document.getElementById('fileNamePuestos');
                const fileSize = document.getElementById('fileSizePuestos');
                const removeFile = document.getElementById('removeFilePuestos');

                fileInput.addEventListener('change', (e) => {
                    const file = e.target.files[0];
                    if (file) {
                        if (file.size > 5 * 1024 * 1024) {
                            this.showAlert('El archivo no puede ser mayor a 5MB', 'error');
                            fileInput.value = '';
                            return;
                        }
                        const extension = file.name.split('.').pop().toLowerCase();
                        if (!['xlsx', 'xls'].includes(extension)) {
                            this.showAlert('Solo .xlsx o .xls', 'error');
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
        }, 100);
    }

    initPasteTable() {
        const tbody = document.getElementById('pasteTableBodyPuestos');
        if (tbody && tbody.children.length === 0) {
            tbody.appendChild(this.crearFilaVacia());
        }
        this.updateRowCount();
        this.setupRowEvents();
    }

    initEventListeners() {
        document.addEventListener('paste', (e) => {
            const activeElement = document.activeElement;
            const pasteTable = document.getElementById('pasteTableBodyPuestos');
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
        const tbody = document.getElementById('pasteTableBodyPuestos');

        tbody.innerHTML = '';

        const erroresGlobales = [];

        filas.forEach((fila, index) => {
            const celdas = fila.split(/\t/);
            const tr = this.crearFilaVacia();

            const inputs = tr.querySelectorAll('input');
            if (inputs[1]) inputs[1].value = celdas[0]?.trim() || '';
            if (inputs[2]) inputs[2].value = celdas[1]?.trim() || '';
            if (inputs[3]) inputs[3].value = celdas[2]?.trim() || '';

            const agrupacionesTexto = celdas[3]?.trim() || '';

            if (agrupacionesTexto) {
                const agrupaciones = agrupacionesTexto.split(',').map(a => a.trim());
                const tagsContainer = tr.querySelector('.agrupaciones-tags-puesto');
                const agrupacionesInvalidas = [];

                agrupaciones.forEach(agrup => {
                    const existe = this.agrupacionesList.some(a =>
                        a.nombre === agrup || a.clave === agrup
                    );

                    if (existe) {
                        const tag = this.crearTag(agrup, agrup);
                        tagsContainer.appendChild(tag);
                    } else {
                        agrupacionesInvalidas.push(agrup);
                    }
                });

                if (agrupacionesInvalidas.length > 0) {
                    erroresGlobales.push({
                        fila: index + 1,
                        agrupaciones: agrupacionesInvalidas,
                        mensaje: `Las siguientes agrupaciones no existen: ${agrupacionesInvalidas.join(', ')}`
                    });
                }
            }

            tbody.appendChild(tr);
        });

        this.updateRowCount();
        this.setupRowEvents();

        if (erroresGlobales.length > 0) {
            let erroresHtml = '<div class="table-responsive"><table class="table table-bordered"><thead><tr><th>Fila</th><th>Error</th></tr></thead><tbody>';
            erroresGlobales.forEach(err => {
                erroresHtml += `<tr><td class="text-center">${err.fila}</td><td class="text-danger">${err.mensaje}</td></tr>`;
            });
            erroresHtml += '</tbody></table></div>';

            Swal.fire({
                icon: 'warning',
                title: 'Agrupaciones no encontradas',
                html: erroresHtml,
                confirmButtonText: 'Aceptar'
            });
        }
    }

    crearFilaVacia() {
        const tr = document.createElement('tr');
        tr.innerHTML = `
                        <td style="text-align: center; width: 40px;">
                            <input type="checkbox" class="cell-checkbox row-checkbox-puesto">
                        </td>
                        <td><input type="text" class="cell-input" placeholder="Clave..." required></td>
                        <td><input type="text" class="cell-input" placeholder="Nombre..." required></td>
                        <td class="catalogo-cell">
                            <input type="text" class="cell-input catalogo-input-puesto" 
                                data-field="puestoJefe"
                                placeholder="Escribe el nombre del puesto jefe...">
                            <div class="autocomplete-suggestions" style="display: none;"></div>
                        </td>
                        <td class="catalogo-cell">
                            <div class="agrupaciones-container-puesto">
                                <div class="agrupaciones-tags-puesto" style="display: flex; flex-wrap: wrap; gap: 5px; margin-bottom: 5px;"></div>
                                <input type="text" class="cell-input catalogo-input-puesto" 
                                    data-field="agrupaciones"
                                    placeholder="Buscar agrupación...">
                                <div class="autocomplete-suggestions" style="display: none;"></div>
                            </div>
                        </td>
                    `;
        return tr;
    }

    setupRowEvents() {
        document.querySelectorAll('.row-checkbox-puesto').forEach(cb => {
            cb.removeEventListener('change', () => this.updateSelectedCount());
            cb.addEventListener('change', () => this.updateSelectedCount());
        });
    }

    updateSelectedCount() {
        const selected = document.querySelectorAll('.row-checkbox-puesto:checked').length;
        const total = document.querySelectorAll('.row-checkbox-puesto').length;
        const countElement = document.getElementById('selectedCountPuestos');
        if (countElement) {
            countElement.innerHTML = `<i class="fas fa-check-circle me-1"></i>${selected} de ${total} seleccionadas`;
        }
        const selectAll = document.getElementById('selectAllPuestos');
        if (selectAll) {
            selectAll.checked = total > 0 && selected === total;
        }
    }

    updateRowCount() {
        const rows = document.querySelectorAll('#pasteTableBodyPuestos tr').length;
        const totalRows = document.getElementById('totalRowsPuestos');
        if (totalRows) totalRows.textContent = rows;
    }

    agregarFila() {
        const tbody = document.getElementById('pasteTableBodyPuestos');
        tbody.appendChild(this.crearFilaVacia());
        this.updateRowCount();
        this.setupRowEvents();
    }

    eliminarSeleccionadas() {
        const checkboxes = document.querySelectorAll('.row-checkbox-puesto:checked');
        if (checkboxes.length === 0) {
            this.showAlert('No hay filas seleccionadas', 'warning');
            return;
        }
        Swal.fire({
            title: '¿Estás seguro?',
            text: `Se eliminarán ${checkboxes.length} fila(s)`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Sí, eliminar',
            cancelButtonText: 'Cancelar'
        }).then((result) => {
            if (result.isConfirmed) {
                checkboxes.forEach(cb => cb.closest('tr').remove());
                this.updateRowCount();
                this.updateSelectedCount();
                if (document.querySelectorAll('#pasteTableBodyPuestos tr').length === 0) {
                    document.getElementById('pasteTableBodyPuestos').appendChild(this.crearFilaVacia());
                }
                this.showAlert(`${checkboxes.length} fila(s) eliminadas`, 'success');
            }
        });
    }

    eliminarTodas() {
        const tbody = document.getElementById('pasteTableBodyPuestos');
        const rows = tbody.children.length;
        if (rows === 0) {
            this.showAlert('No hay filas para eliminar', 'warning');
            return;
        }
        Swal.fire({
            title: '¿Estás seguro?',
            text: `Se eliminarán todas las ${rows} filas`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Sí, eliminar todas',
            cancelButtonText: 'Cancelar'
        }).then((result) => {
            if (result.isConfirmed) {
                tbody.innerHTML = '';
                tbody.appendChild(this.crearFilaVacia());
                this.updateRowCount();
                this.updateSelectedCount();
                this.showAlert(`Todas las filas eliminadas`, 'success');
            }
        });
    }

    limpiarTodo() {
        const tbody = document.getElementById('pasteTableBodyPuestos');
        if (tbody.children.length === 0) {
            this.showAlert('No hay datos para limpiar', 'info');
            return;
        }
        Swal.fire({
            title: '¿Limpiar toda la tabla?',
            text: 'Esta acción eliminará todos los datos',
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: 'Sí, limpiar',
            cancelButtonText: 'Cancelar'
        }).then((result) => {
            if (result.isConfirmed) {
                tbody.innerHTML = '';
                tbody.appendChild(this.crearFilaVacia());
                this.updateRowCount();
                this.updateSelectedCount();
                this.showAlert('Tabla limpiada', 'success');
            }
        });
    }

    seleccionarTodas(checkbox) {
        document.querySelectorAll('.row-checkbox-puesto').forEach(cb => cb.checked = checkbox.checked);
        this.updateSelectedCount();
    }

    async procesarCargaPegada() {
        await this.procesarCarga();
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    showLoading(show) {
        const loadingArea = document.getElementById('loadingAreaPuestos');
        if (loadingArea) loadingArea.style.display = show ? 'flex' : 'none';
    }

    showAlert(message, type = 'info') {
        Swal.fire({
            title: type === 'error' ? 'Error' : type === 'success' ? 'Éxito' : type === 'warning' ? 'Advertencia' : 'Información',
            text: message,
            icon: type,
            timer: type === 'success' ? 3000 : undefined,
            showConfirmButton: type !== 'success'
        });
    }

    cancelarCarga() {
        Swal.fire({
            title: '¿Cancelar carga?',
            text: 'Se perderán los datos no guardados',
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: 'Sí, cancelar',
            cancelButtonText: 'Seguir editando'
        }).then((result) => {
            if (result.isConfirmed) {
                const fileInput = document.getElementById('excelPuestos');
                if (fileInput) fileInput.value = '';
                this.archivoSeleccionado = null;
                const tbody = document.getElementById('pasteTableBodyPuestos');
                if (tbody) {
                    tbody.innerHTML = '';
                    tbody.appendChild(this.crearFilaVacia());
                }
                if (typeof window.goBackToReportsGrid === 'function') {
                    window.goBackToReportsGrid();
                }
            }
        });
    }

    // ==================== MODALES ANTIGUOS ====================
    inicializarModales() {
        if (!document.getElementById('modalPuestoJefe')) {
            const modalHTML = `
                <div class="modal-custom" id="modalPuestoJefe" style="display: none;">
                    <div class="modal-content-custom">
                        <div class="modal-header-custom">
                            <h3>Seleccionar puesto jefe</h3>
                            <button class="modal-close-custom" onclick="window.cerrarModalPuestoJefe()">&times;</button>
                        </div>
                        <div class="modal-body-custom">
                            <input type="text" id="buscarPuestoInput" class="form-control" placeholder="Buscar...">
                            <div id="puestosListContainer"></div>
                        </div>
                    </div>
                </div>
            `;
            document.body.insertAdjacentHTML('beforeend', modalHTML);
        }

        if (!document.getElementById('modalAgrupacionesPuesto')) {
            const modalHTML = `
                <div class="modal-custom" id="modalAgrupacionesPuesto" style="display: none;">
                    <div class="modal-content-custom">
                        <div class="modal-header-custom">
                            <h3>Seleccionar agrupaciones</h3>
                            <button class="modal-close-custom" onclick="window.cerrarModalAgrupacionesPuestos()">&times;</button>
                        </div>
                        <div class="modal-body-custom">
                            <input type="text" id="buscarAgrupacionInputPuesto" class="form-control" placeholder="Buscar...">
                            <div id="agrupacionesListContainerPuesto"></div>
                        </div>
                    </div>
                </div>
            `;
            document.body.insertAdjacentHTML('beforeend', modalHTML);
        }
    }

    abrirModalPuesto(btn) {
        const input = btn.previousElementSibling;
        const puestosFiltrados = this.puestosList;
        let html = '<div class="list-group">';
        puestosFiltrados.forEach(p => {
            html += `<button class="list-group-item list-group-item-action" data-nombre="${p.nombre}" data-id="${p.idPuesto}">${p.clave} - ${p.nombre}</button>`;
        });
        html += '</div>';
        document.getElementById('puestosListContainer').innerHTML = html;

        document.querySelectorAll('#puestosListContainer button').forEach(btn => {
            btn.onclick = () => {
                input.value = btn.dataset.nombre;
                this.cerrarModalPuestoJefe();
            };
        });

        document.getElementById('modalPuestoJefe').style.display = 'flex';
    }

    cerrarModalPuestoJefe() {
        document.getElementById('modalPuestoJefe').style.display = 'none';
    }

    abrirModalAgrupacion(btn) {
        const container = btn.closest('.agrupaciones-container-puesto');
        const tagsContainer = container.querySelector('.agrupaciones-tags-puesto');
        const input = btn.previousElementSibling;

        const seleccionadas = new Set();
        tagsContainer.querySelectorAll('.tag-puesto').forEach(tag => seleccionadas.add(tag.dataset.id));

        let html = '<div class="list-group">';
        this.agrupacionesList.forEach(agrup => {
            if (!seleccionadas.has(agrup.clave || agrup.id)) {
                html += `<button class="list-group-item list-group-item-action" data-id="${agrup.clave || agrup.id}" data-nombre="${agrup.nombre}">${agrup.nombre}</button>`;
            }
        });
        html += '</div>';
        document.getElementById('agrupacionesListContainerPuesto').innerHTML = html;

        document.querySelectorAll('#agrupacionesListContainerPuesto button').forEach(btn => {
            btn.onclick = () => {
                const id = btn.dataset.id;
                const nombre = btn.dataset.nombre;
                const tag = this.crearTag(nombre, id);
                tagsContainer.appendChild(tag);
                input.value = '';
                this.cerrarModalAgrupaciones();
            };
        });

        document.getElementById('modalAgrupacionesPuesto').style.display = 'flex';
    }

    cerrarModalAgrupaciones() {
        document.getElementById('modalAgrupacionesPuesto').style.display = 'none';
    }
}

// ==================== FUNCIONES GLOBALES ====================
window.cerrarModalPuestoJefe = () => window.cargaPuestos?.cerrarModalPuestoJefe();
window.cerrarModalAgrupacionesPuestos = () => window.cargaPuestos?.cerrarModalAgrupaciones();
window.cerrarModalSugerenciasPuestos = () => window.cargaPuestos?.cerrarModalSugerencias();

window.mostrarMetodoCargaPuestos = function (metodo) {
    const metodoExcel = document.getElementById('metodoExcelPuestos');
    const metodoCopypaste = document.getElementById('metodoCopypastePuestos');
    const btnExcel = document.getElementById('btnExcelPuestos');
    const btnPegar = document.getElementById('btnPegarPuestos');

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

window.initCargaPuestos = function () {
    // Esperar a que el DOM esté listo
    setTimeout(() => {
        if (document.getElementById('excelPuestos')) {
            // Destruir instancia anterior si existe
            if (window.cargaPuestos) {
                delete window.cargaPuestos;
            }
            window.cargaPuestos = new CargaMasivaPuestos();
        }
    }, 200);
    return true;
};

window.descargarPlantillaPuestos = () => {
    const datos = [
        ['Clave_Puesto', 'Nombre_Puesto', 'Nombre_Puesto_Jefe', 'Clave_Agrupaciones (Separado por comas)'],
        ['E01 ARHS', 'AYUDANTE ARHS', 'COORDINADOR PMAN', 'PGEN1']
    ];

    const ws = XLSX.utils.aoa_to_sheet(datos);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Plantilla');

    // Ajustar ancho de columnas
    ws['!cols'] = [
        { wch: 15 },  // Clave_Puesto
        { wch: 25 },  // Nombre_Puesto
        { wch: 25 },  // Nombre_Puesto_Jefe
        { wch: 35 }   // Clave_Agrupaciones
    ];

    XLSX.writeFile(wb, 'plantilla_puestos.xlsx');
};

window.agregarFilaPuesto = () => window.cargaPuestos?.agregarFila();
window.eliminarSeleccionadasPuestos = () => window.cargaPuestos?.eliminarSeleccionadas();
window.eliminarTodasPuestos = () => window.cargaPuestos?.eliminarTodas();
window.seleccionarTodasPuestos = (checkbox) => window.cargaPuestos?.seleccionarTodas(checkbox);
window.limpiarTodoPuestos = () => window.cargaPuestos?.limpiarTodo();
window.procesarCargaPegadaPuestos = () => window.cargaPuestos?.procesarCargaPegada();
window.cancelarCargaPuestos = () => window.cargaPuestos?.cancelarCarga();
window.procesarArchivoPuestos = () => window.cargaPuestos?.procesarArchivo();

window.cargaPuestos = null;

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => window.initCargaPuestos());
} else {
    window.initCargaPuestos();
}