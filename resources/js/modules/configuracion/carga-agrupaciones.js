// =============================================
// CARGA MASIVA DE AGRUPACIONES
// =============================================

class CargaMasivaAgrupaciones {
    constructor() {
        this.apiUrl = '/api/agrupaciones';
        this.prefix = 'agrupaciones_';
        this.inputActual = null;
        this.erroresDescarga = null;
        this.init();
    }

    getElement(id) {
        return id.startsWith(this.prefix) ? document.getElementById(id) : document.getElementById(`${this.prefix}${id}`);
    }

    init() {
        this.initEventListeners();
        this.initFileUpload();
        this.initPasteTable();
        this.configurarAutocompletado();
        this.configurarEventos();
    }

    initEventListeners() {
        const pasteTableBody = this.getElement('pasteTableBody');
        document.addEventListener('paste', (e) => {
            if (pasteTableBody?.contains(document.activeElement)) this.handlePaste(e);
        });
        pasteTableBody?.addEventListener('keydown', (e) => e.key === 'Tab' && this.handleTableNavigation(e));
    }

    configurarEventos() {
        const elementos = [
            { id: 'agrupaciones_btnCancelar', fn: () => this.cancelarCarga() },
            { id: 'agrupaciones_btnDescargarPlantilla', fn: () => window.descargarPlantillaAgrupaciones() },
            { id: 'agrupaciones_btnProcesarArchivo', fn: () => this.procesarArchivo() },
            { id: 'agrupaciones_btnProcesarPegado', fn: () => this.procesarCargaPegada() },
            { id: 'agrupaciones_btnAgregarFila', fn: () => this.agregarFila() },
            { id: 'agrupaciones_btnEliminarSeleccionadas', fn: () => this.eliminarSeleccionadas() },
            { id: 'agrupaciones_btnEliminarTodas', fn: () => this.eliminarTodas() },
            { id: 'agrupaciones_btnLimpiarTodo', fn: () => this.limpiarTodo() },
            { id: 'agrupaciones_btnCancelarArchivo', fn: () => this.cancelarCarga() },
            { id: 'agrupaciones_btnCancelarPegado', fn: () => this.cancelarCarga() }
        ];

        elementos.forEach(({ id, fn }) => {
            const btn = document.getElementById(id);
            if (btn) btn.addEventListener('click', (e) => { e.preventDefault(); fn(); });
        });

        const modalSugerencias = document.getElementById('agrupacionesModalSugerencias');
        if (modalSugerencias) {
            modalSugerencias.querySelector('#agrupaciones_modalCloseBtn')?.addEventListener('click', () => this.cerrarModalSugerencias());
            modalSugerencias.querySelector('#agrupaciones_modalCancelarBtn')?.addEventListener('click', () => this.cerrarModalSugerencias());
            modalSugerencias.addEventListener('click', (e) => e.target === modalSugerencias && this.cerrarModalSugerencias());
        }

        const fileInput = document.getElementById('agrupaciones_excelFile');
        fileInput?.addEventListener('change', (e) => this.handleFileSelect(e));

        const removeFile = this.getElement('agrupaciones_removeFile');
        removeFile?.addEventListener('click', () => {
            if (fileInput) fileInput.value = '';
            [this.getElement('fileInfo'), this.getElement('fileDetails')].forEach(el => {
                if (el) el.style.display = el.id.includes('fileInfo') ? 'flex' : 'none';
            });
        });

        this.getElement('agrupaciones_selectAll')?.addEventListener('change', (e) => this.seleccionarTodas(e.target));

        const tabArchivo = document.getElementById('agrupaciones_tabArchivo');
        const tabPegado = document.getElementById('agrupaciones_tabPegado');
        const panelArchivo = document.getElementById('agrupaciones_panelArchivo');
        const panelPegado = document.getElementById('agrupaciones_panelPegado');

        if (tabArchivo && tabPegado) {
            const activar = (activo, inactivo, mostrar, ocultar) => {
                activo.className = 'btn btn-primary';
                inactivo.className = 'btn btn-secondary';
                if (mostrar) mostrar.style.display = 'block';
                if (ocultar) ocultar.style.display = 'none';
            };

            const newTabArchivo = tabArchivo.cloneNode(true);
            const newTabPegado = tabPegado.cloneNode(true);
            tabArchivo.parentNode.replaceChild(newTabArchivo, tabArchivo);
            tabPegado.parentNode.replaceChild(newTabPegado, tabPegado);

            newTabArchivo.addEventListener('click', () => activar(newTabArchivo, newTabPegado, panelArchivo, panelPegado));
            newTabPegado.addEventListener('click', () => activar(newTabPegado, newTabArchivo, panelPegado, panelArchivo));
            newTabArchivo.click();
        }
    }

    handleFileSelect(e) {
        const file = e.target.files[0];
        if (!file) return;
        if (file.size > 5 * 1024 * 1024) return this.showAlert('El archivo no puede ser mayor a 5MB', 'warning'), e.target.value = '';
        if (!['xlsx', 'xls'].includes(file.name.split('.').pop().toLowerCase())) return this.showAlert('Solo se permiten archivos .xlsx o .xls', 'warning'), e.target.value = '';

        const fileName = this.getElement('fileName');
        const fileSize = this.getElement('fileSize');
        const fileInfo = this.getElement('fileInfo');
        const fileDetails = this.getElement('fileDetails');

        if (fileName) fileName.textContent = file.name;
        if (fileSize) fileSize.textContent = this.formatFileSize(file.size);
        if (fileInfo) fileInfo.style.display = 'none';
        if (fileDetails) fileDetails.style.display = 'flex';
    }

    initFileUpload() {
        const fileInput = this.getElement('excelFile');
        if (!fileInput) return;
        fileInput.addEventListener('change', () => this.handleFileSelect({ target: fileInput }));
        this.getElement('removeFile')?.addEventListener('click', () => {
            fileInput.value = '';
            const fi = this.getElement('fileInfo');
            const fd = this.getElement('fileDetails');
            if (fi) fi.style.display = 'flex';
            if (fd) fd.style.display = 'none';
        });
    }

    async procesarArchivo() {
        const file = this.getElement('excelFile')?.files[0];
        if (!file) return this.showAlert('Por favor selecciona un archivo', 'warning');

        const formData = new FormData();
        formData.append('archivo', file);
        this.showLoading(true);

        try {
            const token = document.querySelector('meta[name="csrf-token"]')?.content || '';
            const uploadRes = await fetch(`${this.apiUrl}/carga-masiva`, {
                method: 'POST', headers: { 'X-CSRF-TOKEN': token }, body: formData
            });
            const uploadResult = await uploadRes.json();

            if (uploadResult.success && uploadResult.data?.length) {
                const saveRes = await fetch(`${this.apiUrl}/carga-masiva-guardar`, {
                    method: 'POST',
                    headers: { 'X-CSRF-TOKEN': token, 'Content-Type': 'application/json' },
                    body: JSON.stringify({ datos: uploadResult.data })
                });
                const saveResult = await saveRes.json();
                this.showLoading(false);
                this.mostrarResultadoCarga(saveResult);
                this.getElement('excelFile').value = '';
                const fi = this.getElement('fileInfo');
                const fd = this.getElement('fileDetails');
                if (fi) fi.style.display = 'flex';
                if (fd) fd.style.display = 'none';
            } else {
                this.showLoading(false);
                this.showAlert(uploadResult.message || 'No hay datos válidos para procesar', 'warning');
            }
        } catch (error) {
            this.showLoading(false);
            this.showAlert('Error de conexión', 'error');
        }
    }

    initPasteTable() {
        // ✅ Agregar una fila por defecto al iniciar
        const tbody = this.getElement('pasteTableBody');
        if (tbody && tbody.children.length === 0) {
            this.agregarFila();
        }
        this.updateRowCount();
        this.setupCheckboxListeners();
    }

    handlePaste(e) {
        e.preventDefault();
        const pastedText = (e.clipboardData || window.clipboardData).getData('text');
        if (!pastedText) return;

        const rows = pastedText.split('\n').filter(r => r.trim());
        if (!rows.length) return;

        Swal.fire({
            title: '¿Cómo deseas pegar los datos?',
            text: `Se encontraron ${rows.length} filas para pegar`,
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: 'Reemplazar',
            cancelButtonText: 'Agregar',
            showDenyButton: true,
            denyButtonText: 'Cancelar'
        }).then(result => {
            if (result.isConfirmed) {
                const tbody = this.getElement('pasteTableBody');
                if (tbody) tbody.innerHTML = '';
                this.agregarFilasPegadas(rows);
            } else if (result.dismiss === Swal.DismissReason.cancel) {
                this.agregarFilasPegadas(rows);
            }
        });
    }

    agregarFilasPegadas(rows) {
        const tbody = this.getElement('pasteTableBody');
        if (!tbody) return;

        rows.forEach(rowText => {
            const cells = rowText.includes('\t') ? rowText.split('\t') : rowText.split(',');
            if (cells.length >= 3) {
                const row = this.crearFilaVacia();
                const inputs = row.querySelectorAll('input');
                if (inputs.length >= 4) {
                    inputs[1].value = cells[0].trim();
                    inputs[2].value = cells[1].trim();
                    inputs[3].value = cells[2].trim();
                }
                tbody.appendChild(row);
            }
        });
        this.updateRowCount();
        this.setupCheckboxListeners();
    }

    crearFilaVacia() {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td class="text-center"><input type="checkbox" class="agrupaciones-row-checkbox"></td>
            <td><input type="text" class="cell-input agrupaciones-catalogo-input" data-catalogo="CATALOGO" placeholder="Ej: Agencia"></td>
            <td><input type="text" class="cell-input" placeholder="Ej: 001"></td>
            <td><input type="text" class="cell-input" placeholder="Ej: Agencia Centro"></td>
        `;
        return tr;
    }

    agregarFila() {
        const tbody = this.getElement('pasteTableBody');
        if (tbody) {
            tbody.appendChild(this.crearFilaVacia());
            this.updateRowCount();
            this.setupCheckboxListeners();
        }
    }

    eliminarSeleccionadas() {
        const checkboxes = document.querySelectorAll('.agrupaciones-row-checkbox:checked');
        if (!checkboxes.length) return this.showAlert('No hay filas seleccionadas', 'warning');

        Swal.fire({
            title: '¿Estás seguro?',
            text: `Se eliminarán ${checkboxes.length} fila(s)`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Sí, eliminar',
            cancelButtonText: 'Cancelar'
        }).then(result => {
            if (result.isConfirmed) {
                checkboxes.forEach(cb => cb.closest('tr').remove());
                this.updateRowCount();
                this.updateSelectedCount();
                this.setupCheckboxListeners();
                this.showAlert(`${checkboxes.length} fila(s) eliminadas`, 'success');
            }
        });
    }

    eliminarTodas() {
        const tbody = this.getElement('pasteTableBody');
        const rows = tbody?.children.length || 0;
        if (!rows) return this.showAlert('No hay filas para eliminar', 'warning');

        Swal.fire({
            title: '¿Estás seguro?',
            text: `Se eliminarán todas las ${rows} filas`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Sí, eliminar todas',
            cancelButtonText: 'Cancelar'
        }).then(result => {
            if (result.isConfirmed) {
                if (tbody) tbody.innerHTML = '';
                this.updateRowCount();
                this.updateSelectedCount();
                this.showAlert(`Todas las filas (${rows}) fueron eliminadas`, 'success');
            }
        });
    }

    limpiarTodo() {
        const tbody = this.getElement('pasteTableBody');
        const rows = tbody?.children.length || 0;
        if (!rows) return this.showAlert('No hay datos para limpiar', 'info');

        Swal.fire({
            title: '¿Limpiar toda la tabla?',
            text: 'Esta acción eliminará todos los datos',
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: 'Sí, limpiar',
            cancelButtonText: 'Cancelar'
        }).then(result => {
            if (result.isConfirmed) {
                if (tbody) tbody.innerHTML = '';
                this.updateRowCount();
                this.updateSelectedCount();
                this.showAlert('Tabla limpiada', 'success');
            }
        });
    }

    seleccionarTodas(checkbox) {
        document.querySelectorAll('.agrupaciones-row-checkbox').forEach(cb => cb.checked = checkbox.checked);
        this.updateSelectedCount();
    }

    setupCheckboxListeners() {
        document.querySelectorAll('.agrupaciones-row-checkbox').forEach(cb => {
            cb.removeEventListener('change', () => this.updateSelectedCount());
            cb.addEventListener('change', () => this.updateSelectedCount());
        });
    }

    updateSelectedCount() {
        const selected = document.querySelectorAll('.agrupaciones-row-checkbox:checked').length;
        const total = document.querySelectorAll('.agrupaciones-row-checkbox').length;
        const countEl = this.getElement('selectedCount');
        const selectAll = this.getElement('selectAll');

        if (countEl) countEl.innerHTML = `<i class="fas fa-check-circle me-1"></i>${selected} de ${total} seleccionadas`;
        if (selectAll) {
            selectAll.checked = total > 0 && selected === total;
            selectAll.indeterminate = selected > 0 && selected < total;
        }
    }

    updateRowCount() {
        const rows = document.querySelectorAll('#agrupacionesPasteTableBody tr').length;
        const totalRows = this.getElement('totalRows');
        if (totalRows) totalRows.textContent = rows;
    }

    handleTableNavigation(e) {
        const target = e.target;
        if (!target.classList.contains('cell-input')) return;
        e.preventDefault();

        const inputs = Array.from(document.querySelectorAll('.cell-input'));
        const idx = inputs.indexOf(target);
        if (e.shiftKey && idx > 0) inputs[idx - 1].focus();
        else if (!e.shiftKey && idx < inputs.length - 1) inputs[idx + 1].focus();
        inputs[Math.max(0, Math.min(idx, inputs.length - 1))]?.select();
    }

    async procesarCargaPegada() {
        const tbody = this.getElement('pasteTableBody');
        if (!tbody) return;

        const rows = tbody.querySelectorAll('tr');
        if (!rows.length) return this.showAlert('No hay datos para procesar', 'warning');

        const catalogosMap = new Map();
        rows.forEach(row => {
            const inputs = row.querySelectorAll('input');
            const catalogo = inputs[1]?.value?.trim();
            const clave = inputs[2]?.value?.trim();
            const nombre = inputs[3]?.value?.trim();

            if (!catalogo || !clave || !nombre) {
                row.style.backgroundColor = 'rgba(255,0,0,0.1)';
                return;
            }
            row.style.backgroundColor = '';
            if (!catalogosMap.has(catalogo)) catalogosMap.set(catalogo, { nombre: catalogo, elementos: [] });
            catalogosMap.get(catalogo).elementos.push({ clave, nombre });
        });

        if (!catalogosMap.size) return this.showAlert('No hay datos válidos para procesar', 'error');
        await this.procesarCatalogosPorLotes(Array.from(catalogosMap.values()));
    }

    configurarAutocompletado() {
        document.addEventListener('click', async (e) => {
            // ✅ Solo abrir modal si se hace clic en un input de catálogo, no en la tabla completa
            if (e.target.classList?.contains('agrupaciones-catalogo-input')) {
                e.stopPropagation();
                await this.mostrarModalSugerencias(e.target);
            }
        });
    }

    async mostrarModalSugerencias(input) {
        this.inputActual = input;
        let items = [];

        try {
            const token = document.querySelector('meta[name="csrf-token"]')?.content;
            const res = await fetch('/api/agrupaciones', {
                headers: { 'Accept': 'application/json', 'X-CSRF-TOKEN': token }
            });
            const result = await res.json();
            if (result.success && result.data) {
                items = result.data.map(cat => ({ id: cat.idAgrupNombre, nombre: cat.nombre }));
            }
        } catch (error) {
            console.error(error);
        }

        if (!items.length) {
            return this.showAlert('No hay catálogos disponibles', 'warning', 2000);
        }

        let modal = document.getElementById('agrupacionesModalSugerencias');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'agrupacionesModalSugerencias';
            modal.className = 'modal-custom';
            document.body.appendChild(modal);
        }

        modal.innerHTML = this.renderModalSugerencias(items);
        modal.style.display = 'flex';

        // ✅ AGREGAR EVENTOS AQUÍ, DESPUÉS DE INSERTAR EL MODAL
        const closeBtn = document.getElementById('agrupaciones_modalCloseBtn');
        const cancelBtn = document.getElementById('agrupaciones_modalCancelarBtn');

        if (closeBtn) {
            closeBtn.onclick = () => this.cerrarModalSugerencias();
        }
        if (cancelBtn) {
            cancelBtn.onclick = () => this.cerrarModalSugerencias();
        }

        // Cerrar al hacer clic fuera
        modal.onclick = (e) => {
            if (e.target === modal) this.cerrarModalSugerencias();
        };

        this.configurarBusquedaModal(items);
        this.reasignarEventosItems();
    }

    renderModalSugerencias(items) {
        return `
            <div class="modal-content-custom" style="width: 650px; max-width: 90%;">
                <div class="modal-header-custom">
                    <h3><i class="fas fa-list"></i> Seleccionar Catálogo</h3>
                    <button class="modal-close-custom" id="agrupaciones_modalCloseBtn"><i class="fas fa-times"></i></button>
                </div>
                <div class="modal-body-custom">
                    <input type="text" id="agrupacionesBuscarSugerencia" class="form-control" placeholder="Buscar catálogo..." autofocus>
                    <div id="agrupacionesListaSugerencias" style="max-height: 400px; overflow-y: auto; margin-top: 10px;">
                        ${items.map(item => `<div class="sugerencia-item" data-id="${item.id}" data-nombre="${this.escapeHtml(item.nombre)}" style="padding: 10px; cursor: pointer; border-bottom: 1px solid #eee;"><i class="fas fa-tag"></i> ${this.escapeHtml(item.nombre)}</div>`).join('')}
                    </div>
                </div>
                <div class="modal-footer-custom">
                    <button class="btn btn-secondary" id="agrupaciones_modalCancelarBtn"><i class="fas fa-times"></i> Cancelar</button>
                </div>
            </div>
        `;
    }

    configurarBusquedaModal(items) {
        const buscarInput = document.getElementById('agrupacionesBuscarSugerencia');
        if (!buscarInput) return;

        const newInput = buscarInput.cloneNode(true);
        buscarInput.parentNode.replaceChild(newInput, buscarInput);
        newInput.focus();

        newInput.addEventListener('input', (e) => {
            const busqueda = e.target.value.toLowerCase();
            const lista = document.getElementById('agrupacionesListaSugerencias');
            if (lista) {
                lista.innerHTML = items.filter(i => i.nombre.toLowerCase().includes(busqueda)).map(item => `
                    <div class="sugerencia-item" data-id="${item.id}" data-nombre="${this.escapeHtml(item.nombre)}" style="padding: 10px; cursor: pointer; border-bottom: 1px solid #eee;">
                        <i class="fas fa-tag"></i> ${this.escapeHtml(item.nombre)}
                    </div>
                `).join('');
                this.reasignarEventosItems();
            }
        });
    }

    reasignarEventosItems() {
        document.querySelectorAll('#agrupacionesListaSugerencias .sugerencia-item').forEach(el => {
            const newEl = el.cloneNode(true);
            el.parentNode.replaceChild(newEl, el);
            newEl.addEventListener('click', () => {
                if (this.inputActual) {
                    this.inputActual.value = newEl.getAttribute('data-nombre');
                    this.inputActual.dataset.idCatalogo = newEl.getAttribute('data-id');
                    this.cerrarModalSugerencias();
                }
            });
        });
    }

    cerrarModalSugerencias() {
        const modal = document.getElementById('agrupacionesModalSugerencias');
        if (modal) {
            modal.style.display = 'none';
            // Limpiar eventos para evitar duplicados
            modal.onclick = null;
        }
        this.inputActual = null;
    }

    escapeHtml(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    async procesarCatalogosPorLotes(catalogos, tamanoLote = 2) {
        this.showLoading(true);

        const total = catalogos.length;
        let exitosos = 0, fallidos = 0;
        const errores = [];

        let catalogosExistentes = [];
        try {
            const token = document.querySelector('meta[name="csrf-token"]')?.content || '';
            const res = await fetch('/api/agrupaciones', { headers: { 'X-CSRF-TOKEN': token, 'Accept': 'application/json' } });
            const result = await res.json();
            if (result.success) catalogosExistentes = result.data || [];
        } catch (error) { console.error(error); }

        const catalogoMap = new Map();
        catalogosExistentes.forEach(cat => catalogoMap.set(cat.nombre.toLowerCase(), cat.idAgrupNombre));

        const totalElementos = catalogos.reduce((s, c) => s + c.elementos.length, 0);

        Swal.fire({ title: 'Procesando catálogos...', html: this.generarHtmlProgreso(0, total, 0, totalElementos), showConfirmButton: false, allowOutsideClick: false });

        const token = document.querySelector('meta[name="csrf-token"]')?.content || '';
        let procesados = 0;

        for (let i = 0; i < catalogos.length; i += tamanoLote) {
            for (const catalogo of catalogos.slice(i, i + tamanoLote)) {
                try {
                    const idExistente = catalogoMap.get(catalogo.nombre.toLowerCase());
                    const url = idExistente ? `/api/agrupaciones/agrupacion` : `/api/agrupaciones`;
                    const body = idExistente ? { idAgrupNombre: idExistente, nombre: catalogo.nombre, lista: catalogo.elementos } : { idAgrupNombre: 0, nombre: catalogo.nombre, lista: catalogo.elementos };

                    const res = await fetch(url, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json', 'X-CSRF-TOKEN': token, 'Accept': 'application/json' },
                        body: JSON.stringify(body)
                    });
                    const result = await res.json();

                    if (result.success) {
                        exitosos += catalogo.elementos.length;
                        if (!idExistente && result.idAgrupNombre) catalogoMap.set(catalogo.nombre.toLowerCase(), result.idAgrupNombre);
                    } else {
                        fallidos += catalogo.elementos.length;
                        errores.push({ catalogo: catalogo.nombre, clave: catalogo.elementos.map(e => e.clave).join(', '), mensaje: this.extraerMensajeError(result) });
                    }
                } catch (error) {
                    fallidos += catalogo.elementos.length;
                    errores.push({ catalogo: catalogo.nombre, clave: catalogo.elementos.map(e => e.clave).join(', '), mensaje: 'Error de conexión' });
                }
                procesados++;
                Swal.update({ html: this.generarHtmlProgreso(procesados, total, exitosos, totalElementos, fallidos) });
            }
            await new Promise(r => setTimeout(r, 100));
        }

        Swal.close();
        this.showLoading(false);
        this.mostrarResultadoCarga({ exitosos, fallidos, errores, message: `Procesados ${exitosos} elementos exitosamente, ${fallidos} con errores` });
        if (!fallidos) {
            const tbody = this.getElement('pasteTableBody');
            if (tbody) tbody.innerHTML = '';
            this.updateRowCount();
        }
    }

    extraerMensajeError(result) {
        try {
            if (result.message?.includes('{')) {
                const parsed = JSON.parse(result.message);
                return parsed.errores?.[0] || parsed.mensaje || result.message;
            }
            return result.message || result.errores?.[0] || 'Error desconocido';
        } catch { return result.message || 'Error desconocido'; }
    }

    generarHtmlProgreso(procesados, totalCatalogos, exitosos, totalElementos, fallidos = 0) {
        const pctCat = Math.round((procesados / totalCatalogos) * 100);
        const pctElem = Math.round(((exitosos + fallidos) / totalElementos) * 100);
        return `
            <div style="margin:20px 0;text-align:left">
                <div><div style="display:flex;justify-content:space-between"><span><strong>Catálogos:</strong></span><span>${procesados}/${totalCatalogos} (${pctCat}%)</span></div>
                <div style="background:#f0f0f0;border-radius:4px;height:20px"><div style="width:${pctCat}%;background:#3498db;height:20px"></div></div></div>
                <div style="margin-top:15px"><div style="display:flex;justify-content:space-between"><span><strong>Elementos:</strong></span><span>${exitosos + fallidos}/${totalElementos} (${pctElem}%)</span></div>
                <div style="background:#f0f0f0;border-radius:4px;height:20px"><div style="width:${pctElem}%;background:#27ae60;height:20px"></div></div></div>
                ${exitosos + fallidos ? `<div style="margin-top:15px;padding:10px;background:#f8f9fa;border-radius:4px;display:flex;justify-content:space-between"><span style="color:#28a745">✅ Exitosos: ${exitosos}</span><span style="color:#dc3545">❌ Fallidos: ${fallidos}</span></div>` : ''}
            </div>`;
    }

    mostrarResultadoCarga(result) {
        const erroresHtml = result.errores?.length ? this.generarTablaErrores(result.errores) : '<p style="color:#28a745;text-align:center">✓ No se encontraron errores</p>';
        this.erroresDescarga = { errores: result.errores || [] };

        Swal.fire({
            title: 'Resultado de la Carga',
            html: `
                <div style="text-align:center;margin-bottom:20px"><i class="fas ${result.exitosos ? 'fa-check-circle' : 'fa-times-circle'}" style="font-size:48px;color:${result.exitosos ? '#28a745' : '#dc3545'}"></i>
                <h4 style="margin:10px 0">${result.message}</h4></div>
                <div style="display:flex;gap:15px;margin-bottom:20px">
                    <div style="flex:1;text-align:center;background:#d4edda;padding:15px;border-radius:8px"><div style="font-size:28px;font-weight:bold;color:#28a745">${result.exitosos || 0}</div><div>Exitosos</div></div>
                    <div style="flex:1;text-align:center;background:#f8d7da;padding:15px;border-radius:8px"><div style="font-size:28px;font-weight:bold;color:#dc3545">${result.fallidos || 0}</div><div>Fallidos</div></div>
                </div>
                ${erroresHtml}
            `,
            width: '800px',
            showCancelButton: result.fallidos > 0,
            confirmButtonText: result.fallidos > 0 ? '📥 Descargar Errores' : 'Aceptar',
            cancelButtonText: 'Cerrar'
        }).then(r => r.isConfirmed && result.fallidos > 0 && this.descargarErrores());
    }

    generarTablaErrores(errores) {
        if (!errores?.length) return '';
        return `
            <div style="margin-top:15px"><h6 style="text-align:left">Detalle de errores:</h6>
            <div style="max-height:250px;overflow:auto;border:1px solid #ddd;border-radius:6px">
                <table style="width:100%;border-collapse:collapse">
                    <thead style="background:#f8f9fa;position:sticky;top:0"><tr><th style="padding:10px">Catálogo</th><th style="padding:10px">Clave(s)</th><th style="padding:10px">Error</th></tr></thead>
                    <tbody>${errores.map(e => `<tr><td style="padding:10px">${this.escapeHtml(e.catalogo || '-')}</td><td style="padding:10px">${this.escapeHtml(e.clave || '-')}</td><td style="padding:10px"><span style="background:#f8d7da;color:#721c24;padding:4px 10px;border-radius:20px">${this.escapeHtml(e.mensaje)}</span></td></tr>`).join('')}</tbody>
                </table>
            </div></div>`;
    }

    descargarErrores() {
        if (!this.erroresDescarga?.errores?.length) return this.showAlert('No hay errores para descargar', 'info');
        const csv = [['Tipo', 'Catálogo', 'Clave(s)', 'Error']];
        this.erroresDescarga.errores.forEach(e => csv.push(['Error', `"${(e.catalogo || '').replace(/"/g, '""')}"`, `"${(e.clave || '').replace(/"/g, '""')}"`, `"${(e.mensaje || '').replace(/"/g, '""')}"`]));
        const blob = new Blob(["\uFEFF" + csv.map(r => r.join(',')).join('\n')], { type: 'text/csv;charset=utf-8' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = 'errores_carga_agrupaciones.csv';
        link.click();
        URL.revokeObjectURL(link.href);
        this.showAlert('Archivo descargado', 'success');
    }

    formatFileSize(bytes) {
        if (!bytes) return '0 Bytes';
        const k = 1024, sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    showLoading(show) {
        const el = document.getElementById('agrupaciones_loadingArea');
        if (el) el.style.display = show ? 'flex' : 'none';
    }

    showAlert(msg, type = 'info', timer = 3000) {
        Swal.fire({ title: { error: 'Error', success: 'Éxito', warning: 'Advertencia' }[type] || 'Información', text: msg, icon: type, timer: type === 'success' ? timer : undefined, showConfirmButton: type !== 'success' });
    }

    cancelarCarga() {
        Swal.fire({
            title: '¿Cancelar carga?',
            text: 'Se perderán los datos no guardados',
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: 'Sí, cancelar',
            cancelButtonText: 'Seguir editando'
        }).then(result => {
            if (result.isConfirmed) {
                const fileInput = this.getElement('excelFile');
                if (fileInput) {
                    fileInput.value = '';
                    const fi = this.getElement('fileInfo');
                    const fd = this.getElement('fileDetails');
                    if (fi) fi.style.display = 'flex';
                    if (fd) fd.style.display = 'none';
                }
                const tbody = this.getElement('pasteTableBody');
                if (tbody) tbody.innerHTML = '';
                this.updateRowCount();
                this.updateSelectedCount();
                window.goBackToReportsGrid?.();
            }
        });
    }
}

// ==================== FUNCIONES GLOBALES ====================

window.descargarPlantillaAgrupaciones = function () {
    // Crear datos de la plantilla
    const datos = [
        ['Catálogo', 'Clave', 'Nombre'],  // Encabezado
        ['Agencia', '001', 'Agencia Centro'],  // Ejemplo
        ['Departamento', '002', 'Ventas']       // Otro ejemplo
    ];

    // Crear hoja de cálculo
    const wsData = [datos];

    // Crear libro
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet(datos);

    // Ajustar ancho de columnas
    ws['!cols'] = [{ wch: 20 }, { wch: 15 }, { wch: 25 }];

    // Agregar hoja al libro
    XLSX.utils.book_append_sheet(wb, ws, 'Plantilla');

    // Descargar
    XLSX.writeFile(wb, 'plantilla_agrupaciones.xlsx');
};

window.agregarFilaAgrupacion = () => window.cargaMasivaAgrupaciones?.agregarFila();
window.eliminarSeleccionadasAgrupaciones = () => window.cargaMasivaAgrupaciones?.eliminarSeleccionadas();
window.eliminarTodasAgrupaciones = () => window.cargaMasivaAgrupaciones?.eliminarTodas();
window.seleccionarTodasAgrupaciones = (cb) => window.cargaMasivaAgrupaciones?.seleccionarTodas(cb);
window.limpiarTodoAgrupaciones = () => window.cargaMasivaAgrupaciones?.limpiarTodo();
window.procesarCargaPegadaAgrupaciones = () => window.cargaMasivaAgrupaciones?.procesarCargaPegada();
window.cancelarCargaAgrupaciones = () => window.cargaMasivaAgrupaciones?.cancelarCarga();
window.procesarArchivoAgrupaciones = () => window.cargaMasivaAgrupaciones?.procesarArchivo();
window.cerrarModalSugerenciasAgrupaciones = () => window.cargaMasivaAgrupaciones?.cerrarModalSugerencias();

window.initCargaAgrupaciones = () => {
    if (document.getElementById('agrupaciones_excelFile')) {
        delete window.cargaMasivaAgrupaciones;
        window.cargaMasivaAgrupaciones = new CargaMasivaAgrupaciones();
        return true;
    }
    setTimeout(() => window.initCargaAgrupaciones(), 200);
    return false;
};