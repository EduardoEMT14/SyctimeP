// registros-carga.js - Versión COMPLETA para Registros de Asistencia
(function () {
    'use strict';

    class CargaMasivaRegistros {
        constructor() {
            this.apiUrl = '/api';
            this.resultados = {
                exitosos: 0,
                errores: 0,
                detalle: []
            };
            this.procesando = false;
            this.archivoSeleccionado = null;
        }

        async init() {
            console.log('Inicializando carga masiva de registros...');
            this.asignarEventos();
            this.initPasteTable();
            console.log('✅ Listo');
        }

        asignarEventos() {
            const btnExcel = document.getElementById('registros-btnExcel');
            const btnPegar = document.getElementById('registros-btnPegar');

            if (btnExcel) btnExcel.onclick = () => this.mostrarMetodo('excel');
            if (btnPegar) btnPegar.onclick = () => this.mostrarMetodo('copypaste');

            const btnAgregar = document.getElementById('registros-btnAgregarFila');
            const btnEliminarSel = document.getElementById('registros-btnEliminarSeleccionadas');
            const btnEliminarTodas = document.getElementById('registros-btnEliminarTodas');
            const btnLimpiar = document.getElementById('registros-btnLimpiarTodo');
            const btnProcesar = document.getElementById('registros-btnProcesarPegar');
            const btnProcesarExcel = document.getElementById('registros-btnProcesarExcel');
            const btnDescargar = document.getElementById('registros-btnDescargarPlantilla');
            const selectAll = document.getElementById('registros-selectAll');

            if (btnAgregar) btnAgregar.onclick = () => this.agregarFila();
            if (btnEliminarSel) btnEliminarSel.onclick = () => this.eliminarSeleccionadas();
            if (btnEliminarTodas) btnEliminarTodas.onclick = () => this.eliminarTodas();
            if (btnLimpiar) btnLimpiar.onclick = () => this.limpiarTodo();
            if (btnProcesar) btnProcesar.onclick = () => this.procesarCarga();
            if (btnProcesarExcel) btnProcesarExcel.onclick = () => this.procesarArchivo();
            if (btnDescargar) btnDescargar.onclick = (e) => {
                e.preventDefault();
                this.descargarPlantilla();
            };
            if (selectAll) selectAll.onclick = (e) => this.seleccionarTodas(e.target);

            // Botones de cancelar
            const btnCancelarExcel = document.getElementById('registros-btnCancelarExcel');
            const btnCancelarPegar = document.getElementById('registros-btnCancelarPegar');
            if (btnCancelarExcel) btnCancelarExcel.onclick = () => this.cancelarCarga();
            if (btnCancelarPegar) btnCancelarPegar.onclick = () => this.cancelarCarga();

            // Input file
            const fileInput = document.getElementById('registros-excelInput');
            if (fileInput) {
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
                        const fileName = document.getElementById('registros-fileName');
                        const fileSize = document.getElementById('registros-fileSize');
                        const fileInfo = document.getElementById('registros-fileInfo');
                        const fileDetails = document.getElementById('registros-fileDetails');
                        if (fileName) fileName.textContent = file.name;
                        if (fileSize) fileSize.textContent = this.formatearTamaño(file.size);
                        if (fileInfo) fileInfo.style.display = 'none';
                        if (fileDetails) fileDetails.style.display = 'flex';
                    }
                };
            }

            // Botón remover archivo
            const removeFile = document.getElementById('registros-removeFile');
            if (removeFile) {
                removeFile.onclick = () => {
                    const fileInput = document.getElementById('registros-excelInput');
                    if (fileInput) fileInput.value = '';
                    this.archivoSeleccionado = null;
                    const fileInfo = document.getElementById('registros-fileInfo');
                    const fileDetails = document.getElementById('registros-fileDetails');
                    if (fileInfo) fileInfo.style.display = 'flex';
                    if (fileDetails) fileDetails.style.display = 'none';
                };
            }
        }

        mostrarMetodo(metodo) {
            const metodoExcel = document.getElementById('registros-metodoExcel');
            const metodoCopypaste = document.getElementById('registros-metodoCopypaste');
            const btnExcel = document.getElementById('registros-btnExcel');
            const btnPegar = document.getElementById('registros-btnPegar');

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

        cancelarCarga() {
            Swal.fire({
                title: '¿Cancelar carga?',
                text: 'Se perderán los datos no guardados',
                icon: 'question',
                showCancelButton: true,
                confirmButtonColor: '#d33',
                cancelButtonColor: '#3085d6',
                confirmButtonText: 'Sí, cancelar',
                cancelButtonText: 'Seguir editando'
            }).then((result) => {
                if (result.isConfirmed) {
                    this.limpiarArchivo();
                    this.limpiarTodo();
                    if (typeof window.goBackToPrenominaGrid === 'function') {
                        window.goBackToPrenominaGrid();
                    }
                }
            });
        }

        // ========== TABLA ==========
        initPasteTable() {
            const tbody = document.getElementById('registros-pasteTableBody');
            if (tbody && tbody.children.length === 0) {
                tbody.appendChild(this.crearFilaVacia());
            }
            this.actualizarContadorFilas();
            this.actualizarEventosFila();

            // Evento para pegar datos
            const tableContainer = document.querySelector('#registros-metodoCopypaste .table-responsive');
            if (tableContainer) {
                tableContainer.addEventListener('paste', (e) => this.handlePaste(e));
            }
        }

        handlePaste(event) {
            event.preventDefault();
            const texto = event.clipboardData.getData('text/plain');
            if (!texto?.trim()) return;

            const filas = texto.split(/\r?\n/).filter(f => f.trim());
            const tbody = document.getElementById('registros-pasteTableBody');

            // Si hay una fila vacía y es la única, la removemos
            if (tbody.children.length === 1 && this.esFilaVacia(tbody.children[0])) {
                tbody.innerHTML = '';
            }

            filas.forEach((fila) => {
                const celdas = fila.split(/\t/);
                if (celdas.length >= 3) {
                    const tr = this.crearFilaVacia();
                    const inputs = tr.querySelectorAll('input');
                    if (inputs[0]) inputs[0].value = celdas[0]?.trim() || '';
                    if (inputs[1]) inputs[1].value = celdas[1]?.trim() || '';
                    if (inputs[2]) inputs[2].value = celdas[2]?.trim() || '';
                    tbody.appendChild(tr);
                }
            });

            if (tbody.children.length === 0) {
                tbody.appendChild(this.crearFilaVacia());
            }

            this.actualizarContadorFilas();
            this.actualizarEventosFila();
            this.actualizarSeleccionadas();
        }

        esFilaVacia(tr) {
            const inputs = tr.querySelectorAll('input');
            for (let i = 0; i < inputs.length; i++) {
                if (inputs[i].value && inputs[i].value.trim() !== '') {
                    return false;
                }
            }
            return true;
        }

        crearFilaVacia() {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td class="text-center" style="width: 40px;">
                    <input type="checkbox" class="cell-checkbox row-checkbox">
                </td>
                <td><input type="text" class="cell-input"></td>
                <td><input type="date" class="cell-input"></td>
                <td><input type="time" class="cell-input"></td>
            `;
            return tr;
        }

        actualizarEventosFila() {
            document.querySelectorAll('#registros-pasteTableBody .row-checkbox').forEach(cb => {
                cb.onchange = () => this.actualizarSeleccionadas();
            });
        }

        actualizarSeleccionadas() {
            const selected = document.querySelectorAll('#registros-pasteTableBody .row-checkbox:checked').length;
            const total = document.querySelectorAll('#registros-pasteTableBody .row-checkbox').length;
            const countElement = document.getElementById('registros-selectedCount');
            if (countElement) {
                countElement.innerHTML = `<i class="fas fa-check-circle me-1"></i>${selected} de ${total} seleccionadas`;
            }
            const selectAll = document.getElementById('registros-selectAll');
            if (selectAll) {
                selectAll.checked = total > 0 && selected === total;
            }
        }

        actualizarContadorFilas() {
            const rows = document.querySelectorAll('#registros-pasteTableBody tr').length;
            const totalRows = document.getElementById('registros-totalRows');
            if (totalRows) totalRows.textContent = rows;
        }

        agregarFila() {
            const tbody = document.getElementById('registros-pasteTableBody');
            tbody.appendChild(this.crearFilaVacia());
            this.actualizarContadorFilas();
            this.actualizarEventosFila();
            this.actualizarSeleccionadas();
        }

        eliminarSeleccionadas() {
            const checkboxes = document.querySelectorAll('#registros-pasteTableBody .row-checkbox:checked');
            if (checkboxes.length === 0) {
                this.mostrarAlerta('No hay filas seleccionadas', 'warning');
                return;
            }

            Swal.fire({
                title: '¿Eliminar filas?',
                text: `¿Eliminar ${checkboxes.length} fila(s)?`,
                icon: 'question',
                showCancelButton: true,
                confirmButtonColor: '#d33',
                confirmButtonText: 'Sí, eliminar',
                cancelButtonText: 'Cancelar'
            }).then((result) => {
                if (result.isConfirmed) {
                    checkboxes.forEach(cb => cb.closest('tr').remove());
                    this.actualizarContadorFilas();
                    this.actualizarSeleccionadas();
                    if (document.querySelectorAll('#registros-pasteTableBody tr').length === 0) {
                        document.getElementById('registros-pasteTableBody').appendChild(this.crearFilaVacia());
                    }
                    this.mostrarAlerta(`${checkboxes.length} fila(s) eliminadas`, 'success');
                }
            });
        }

        eliminarTodas() {
            const tbody = document.getElementById('registros-pasteTableBody');
            const rows = tbody.children.length;
            if (rows === 0) {
                this.mostrarAlerta('No hay filas para eliminar', 'warning');
                return;
            }

            Swal.fire({
                title: '¿Eliminar todas?',
                text: `¿Eliminar todas las ${rows} filas?`,
                icon: 'question',
                showCancelButton: true,
                confirmButtonColor: '#d33',
                confirmButtonText: 'Sí, eliminar todas',
                cancelButtonText: 'Cancelar'
            }).then((result) => {
                if (result.isConfirmed) {
                    tbody.innerHTML = '';
                    tbody.appendChild(this.crearFilaVacia());
                    this.actualizarContadorFilas();
                    this.actualizarSeleccionadas();
                    this.mostrarAlerta('Todas las filas eliminadas', 'success');
                }
            });
        }

        limpiarTodo() {
            const tbody = document.getElementById('registros-pasteTableBody');
            if (tbody.children.length === 0) {
                this.mostrarAlerta('No hay datos para limpiar', 'info');
                return;
            }

            Swal.fire({
                title: '¿Limpiar tabla?',
                text: 'Esta acción eliminará todos los datos de la tabla',
                icon: 'warning',
                showCancelButton: true,
                confirmButtonColor: '#d33',
                confirmButtonText: 'Sí, limpiar',
                cancelButtonText: 'Cancelar'
            }).then((result) => {
                if (result.isConfirmed) {
                    tbody.innerHTML = '';
                    tbody.appendChild(this.crearFilaVacia());
                    this.actualizarContadorFilas();
                    this.actualizarSeleccionadas();
                    this.mostrarAlerta('Tabla limpiada', 'success');
                }
            });
        }

        seleccionarTodas(checkbox) {
            document.querySelectorAll('#registros-pasteTableBody .row-checkbox').forEach(cb => cb.checked = checkbox.checked);
            this.actualizarSeleccionadas();
        }

        // ========== FORMATEAR FECHA ==========
        formatearFecha(fecha) {
            if (!fecha) return '';
            if (fecha.match(/^\d{4}-\d{2}-\d{2}$/)) {
                const partes = fecha.split('-');
                return `${partes[2]}/${partes[1]}/${partes[0]}`;
            }
            try {
                const date = new Date(fecha);
                if (!isNaN(date.getTime())) {
                    const dia = date.getDate().toString().padStart(2, '0');
                    const mes = (date.getMonth() + 1).toString().padStart(2, '0');
                    const anio = date.getFullYear();
                    return `${dia}/${mes}/${anio}`;
                }
            } catch (e) {
                return fecha;
            }
            return fecha;
        }

        // ========== LEER EXCEL CON SHEETJS ==========
        leerExcelConSheetJS(file) {
            return new Promise((resolve, reject) => {
                const reader = new FileReader();

                reader.onload = function (e) {
                    try {
                        const data = new Uint8Array(e.target.result);
                        const workbook = XLSX.read(data, {
                            type: 'array',
                            cellDates: false,
                            cellText: true,
                            cellNF: true,
                            raw: true
                        });

                        const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
                        const rows = XLSX.utils.sheet_to_json(firstSheet, {
                            header: 1,
                            defval: "",
                            raw: true,
                            blankrows: false
                        });

                        if (!rows || rows.length < 2) {
                            reject(new Error('El archivo está vacío'));
                            return;
                        }

                        const headers = rows[0];

                        let idxNumero = -1, idxFecha = -1, idxHora = -1;

                        headers.forEach((header, idx) => {
                            const h = String(header || '').toUpperCase().trim();
                            if (h.includes('NUM') || h.includes('EMPLEADO')) idxNumero = idx;
                            if (h.includes('FECHA') || h.includes('DATE')) idxFecha = idx;
                            if (h.includes('HORA') || h.includes('TIME')) idxHora = idx;
                        });

                        if (idxNumero === -1) reject(new Error('No se encontró la columna Número de Empleado'));
                        if (idxFecha === -1) reject(new Error('No se encontró la columna Fecha'));
                        if (idxHora === -1) reject(new Error('No se encontró la columna Hora'));

                        const datos = [];
                        for (let i = 1; i < rows.length; i++) {
                            const row = rows[i];
                            if (!row || row.length === 0) continue;

                            const numeroEmpleado = row[idxNumero];
                            const fecha = row[idxFecha];
                            const hora = row[idxHora];

                            if (!numeroEmpleado || !fecha || !hora) continue;

                            datos.push({
                                numeroEmpleado: String(numeroEmpleado).trim(),
                                fecha: String(fecha).trim(),
                                hora: String(hora).trim()
                            });
                        }

                        if (datos.length === 0) reject(new Error('No se encontraron datos válidos'));
                        resolve(datos);
                    } catch (error) {
                        reject(error);
                    }
                };

                reader.onerror = () => reject(new Error('Error al leer el archivo'));
                reader.readAsArrayBuffer(file);
            });
        }

        // ========== PROCESAR ARCHIVO EXCEL ==========
        async procesarArchivo() {
            if (!this.archivoSeleccionado) {
                this.mostrarAlerta('Primero selecciona un archivo Excel', 'warning');
                return;
            }

            if (this.procesando) return;

            this.procesando = true;
            this.mostrarLoading(true);
            this.resultados = { exitosos: 0, errores: 0, detalle: [] };

            try {
                const registros = await this.leerExcelConSheetJS(this.archivoSeleccionado);
                const total = registros.length;
                const token = document.querySelector('input[name="_token"]')?.value || '';

                for (let i = 0; i < registros.length; i++) {
                    const registro = registros[i];

                    try {
                        // Enviar TODO como texto, sin convertir nada
                        const payload = {
                            numero_empleado: registro.numeroEmpleado,  // Texto plano
                            fecha: registro.fecha,                     // Texto plano
                            hora: registro.hora                        // Texto plano
                        };

                        console.log(`Enviando registro ${i + 1}:`, payload);

                        const response = await fetch(`/api/prenomina/preregistros/masivo`, {
                            method: 'POST',
                            headers: {
                                'Content-Type': 'application/json',
                                'X-CSRF-TOKEN': token,
                                'Accept': 'application/json'
                            },
                            body: JSON.stringify(payload)
                        });

                        const result = await response.json();

                        if (response.ok && result.success) {
                            this.resultados.exitosos++;
                            this.resultados.detalle.push({
                                empleado: registro.numeroEmpleado,
                                fecha: registro.fecha,
                                hora: registro.hora,
                                status: 'exitoso',
                                message: result.message || 'Registro creado correctamente'
                            });
                        } else {
                            this.resultados.errores++;
                            this.resultados.detalle.push({
                                empleado: registro.numeroEmpleado,
                                fecha: registro.fecha,
                                hora: registro.hora,
                                status: 'error',
                                message: result.message || result.mensaje || 'Error al procesar'
                            });
                        }
                    } catch (error) {
                        this.resultados.errores++;
                        this.resultados.detalle.push({
                            empleado: registro.numeroEmpleado,
                            fecha: registro.fecha,
                            hora: registro.hora,
                            status: 'error',
                            message: error.message || 'Error de conexión'
                        });
                    }

                    this.actualizarProgreso(i + 1, total);
                }

                this.mostrarResultados();

            } catch (error) {
                this.mostrarAlerta('Error al leer archivo: ' + error.message, 'error');
            } finally {
                this.procesando = false;
                this.mostrarLoading(false);
                this.limpiarArchivo();
            }
        }

        // ========== PROCESAR CARGA DE TABLA ==========
        async procesarCarga() {
            if (this.procesando) return;

            const filas = document.querySelectorAll('#registros-pasteTableBody tr');
            const registros = [];

            filas.forEach((fila) => {
                const inputs = fila.querySelectorAll('input');
                const numeroEmpleado = inputs[1]?.value?.trim();
                const fecha = inputs[2]?.value?.trim();
                const hora = inputs[3]?.value?.trim();

                if (numeroEmpleado && fecha && hora) {
                    registros.push({
                        numeroEmpleado: numeroEmpleado,
                        fecha: fecha,
                        hora: hora
                    });
                }
            });

            if (registros.length === 0) {
                this.mostrarAlerta('No hay datos para procesar', 'warning');
                return;
            }

            this.procesando = true;
            this.mostrarLoading(true);
            this.resultados = { exitosos: 0, errores: 0, detalle: [] };

            const total = registros.length;
            const token = document.querySelector('input[name="_token"]')?.value || '';

            for (let i = 0; i < registros.length; i++) {
                const registro = registros[i];

                try {
                    // Enviar TODO como texto, sin convertir nada
                    const payload = {
                        numero_empleado: registro.numeroEmpleado,
                        fecha: registro.fecha,
                        hora: registro.hora
                    };

                    const response = await fetch(`/api/prenomina/preregistros/masivo`, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'X-CSRF-TOKEN': token,
                            'Accept': 'application/json'
                        },
                        body: JSON.stringify(payload)
                    });

                    const result = await response.json();

                    if (response.ok && result.success) {
                        this.resultados.exitosos++;
                        this.resultados.detalle.push({
                            empleado: registro.numeroEmpleado,
                            fecha: registro.fecha,
                            hora: registro.hora,
                            status: 'exitoso',
                            message: result.message || 'Registro creado correctamente'
                        });
                    } else {
                        this.resultados.errores++;
                        this.resultados.detalle.push({
                            empleado: registro.numeroEmpleado,
                            fecha: registro.fecha,
                            hora: registro.hora,
                            status: 'error',
                            message: result.message || result.mensaje || 'Error al procesar'
                        });
                    }
                } catch (error) {
                    this.resultados.errores++;
                    this.resultados.detalle.push({
                        empleado: registro.numeroEmpleado,
                        fecha: registro.fecha,
                        hora: registro.hora,
                        status: 'error',
                        message: error.message || 'Error de conexión'
                    });
                }

                this.actualizarProgreso(i + 1, total);
            }

            this.mostrarResultados();
            this.procesando = false;
            this.mostrarLoading(false);
        }
        // ========== MOSTRAR RESULTADOS ==========
        mostrarResultados() {
            const total = this.resultados.exitosos + this.resultados.errores;
            const porcentajeExito = total > 0 ? (this.resultados.exitosos / total * 100).toFixed(1) : 0;
            const porcentajeError = total > 0 ? (this.resultados.errores / total * 100).toFixed(1) : 0;

            let html = `
                <style>
                    .resultados-container {
                        font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                    }
                    .stats-cards {
                        display: flex;
                        gap: 15px;
                        margin-bottom: 25px;
                    }
                    .stat-card {
                        flex: 1;
                        padding: 15px 20px;
                        border-radius: 12px;
                        text-align: center;
                        box-shadow: 0 2px 8px rgba(0,0,0,0.08);
                    }
                    .stat-card.success {
                        background: linear-gradient(135deg, #d4edda 0%, #c3e6cb 100%);
                        border-left: 4px solid #28a745;
                    }
                    .stat-card.error {
                        background: linear-gradient(135deg, #f8d7da 0%, #f5c6cb 100%);
                        border-left: 4px solid #dc3545;
                    }
                    .stat-card.total {
                        background: linear-gradient(135deg, #e7f1ff 0%, #d6e4f5 100%);
                        border-left: 4px solid #007bff;
                    }
                    .stat-number {
                        font-size: 32px;
                        font-weight: bold;
                        margin-bottom: 5px;
                    }
                    .stat-label {
                        font-size: 14px;
                        color: #555;
                        font-weight: 500;
                    }
                    .progress-bar-container {
                        background: #e9ecef;
                        border-radius: 10px;
                        height: 10px;
                        overflow: hidden;
                        margin: 20px 0;
                    }
                    .progress-bar-success {
                        background: #28a745;
                        width: ${porcentajeExito}%;
                        height: 100%;
                        float: left;
                        transition: width 0.3s ease;
                    }
                    .progress-bar-error {
                        background: #dc3545;
                        width: ${porcentajeError}%;
                        height: 100%;
                        float: left;
                        transition: width 0.3s ease;
                    }
                    .legend {
                        display: flex;
                        justify-content: center;
                        gap: 20px;
                        margin: 15px 0;
                        font-size: 12px;
                    }
                    .legend-item {
                        display: flex;
                        align-items: center;
                        gap: 6px;
                    }
                    .legend-color {
                        width: 12px;
                        height: 12px;
                        border-radius: 3px;
                    }
                    .legend-color.success { background: #28a745; }
                    .legend-color.error { background: #dc3545; }
                    .resultados-tabla {
                        max-height: 450px;
                        overflow-y: auto;
                        border-radius: 10px;
                        border: 1px solid #e9ecef;
                        margin-top: 20px;
                    }
                    .resultados-tabla table {
                        width: 100%;
                        border-collapse: collapse;
                        font-size: 13px;
                    }
                    .resultados-tabla th {
                        background: #f8f9fa;
                        padding: 12px 10px;
                        text-align: left;
                        font-weight: 600;
                        color: #495057;
                        position: sticky;
                        top: 0;
                        border-bottom: 2px solid #dee2e6;
                    }
                    .resultados-tabla td {
                        padding: 10px;
                        border-bottom: 1px solid #f0f0f0;
                    }
                    .resultados-tabla tr:hover {
                        background: #f8f9fa;
                    }
                    .badge {
                        display: inline-flex;
                        align-items: center;
                        gap: 5px;
                        padding: 4px 12px;
                        border-radius: 20px;
                        font-size: 11px;
                        font-weight: 600;
                    }
                    .badge-success {
                        background: #d4edda;
                        color: #155724;
                    }
                    .badge-error {
                        background: #f8d7da;
                        color: #721c24;
                    }
                    .mensaje-exito {
                        color: #28a745;
                        font-size: 12px;
                        max-width: 250px;
                        word-wrap: break-word;
                    }
                    .mensaje-error {
                        color: #dc3545;
                        font-size: 12px;
                        max-width: 250px;
                        word-wrap: break-word;
                    }
                    .footer-note {
                        text-align: center;
                        padding: 12px;
                        background: #f8f9fa;
                        border-radius: 8px;
                        margin-top: 15px;
                        font-size: 12px;
                        color: #6c757d;
                    }
                </style>

                <div class="resultados-container">
                    <div class="stats-cards">
                        <div class="stat-card success">
                            <div class="stat-number">${this.resultados.exitosos}</div>
                            <div class="stat-label">✓ Registros Exitosos</div>
                        </div>
                        <div class="stat-card error">
                            <div class="stat-number">${this.resultados.errores}</div>
                            <div class="stat-label">✗ Registros con Error</div>
                        </div>
                        <div class="stat-card total">
                            <div class="stat-number">${total}</div>
                            <div class="stat-label">📋 Total Procesados</div>
                        </div>
                    </div>

                    <div class="progress-bar-container">
                        <div class="progress-bar-success"></div>
                        <div class="progress-bar-error"></div>
                    </div>

                    <div class="legend">
                        <div class="legend-item">
                            <div class="legend-color success"></div>
                            <span>${porcentajeExito}% Éxito</span>
                        </div>
                        <div class="legend-item">
                            <div class="legend-color error"></div>
                            <span>${porcentajeError}% Error</span>
                        </div>
                    </div>

                    <div class="resultados-tabla">
                        <table>
                            <thead>
                                <tr>
                                    <th style="width: 45px;">#</th>
                                    <th>Empleado</th>
                                    <th>Fecha</th>
                                    <th>Hora</th>
                                    <th style="width: 90px;">Estado</th>
                                    <th>Mensaje</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${this.resultados.detalle.map((d, index) => `
                                    <tr>
                                        <td style="text-align: center;">${index + 1}</td>
                                        <td><strong>${this.escapeHtml(d.empleado)}</strong></td>
                                        <td>${this.escapeHtml(d.fecha)}</td>
                                        <td>${this.escapeHtml(d.hora)}</td>
                                        <td>
                                            <span class="badge ${d.status === 'exitoso' ? 'badge-success' : 'badge-error'}">
                                                ${d.status === 'exitoso' ? '✓ Éxito' : '✗ Error'}
                                            </span>
                                        </td>
                                        <td class="${d.status === 'exitoso' ? 'mensaje-exito' : 'mensaje-error'}">
                                            ${this.escapeHtml(d.message)}
                                        </td>
                                    </tr>
                                `).join('')}
                            </tbody>
                        </table>
                    </div>

                    <div class="footer-note">
                        <i class="fas fa-info-circle"></i> 
                        ${this.resultados.errores > 0 ?
                    'Algunos registros no pudieron ser procesados. Revise los mensajes de error para más detalles.' :
                    'Todos los registros fueron procesados exitosamente.'}
                    </div>
                </div>
            `;

            Swal.fire({
                title: '<span style="font-size: 24px;">📊 Reporte de Carga Masiva de Registros</span>',
                html: html,
                width: '1100px',
                showConfirmButton: true,
                showCloseButton: true,
                confirmButtonText: '<i class="fas fa-check-circle"></i> Finalizar',
                confirmButtonColor: '#3085d6',
                backdrop: true,
                allowOutsideClick: false,
                willClose: () => {
                    const tbody = document.getElementById('registros-pasteTableBody');
                    if (tbody) {
                        tbody.innerHTML = '';
                        tbody.appendChild(this.crearFilaVacia());
                        this.actualizarContadorFilas();
                        this.actualizarSeleccionadas();
                    }
                    this.limpiarArchivo();
                    this.resultados = { exitosos: 0, errores: 0, detalle: [] };
                }
            });
        }

        // ========== UTILIDADES ==========
        descargarPlantilla() {
            // Headers y datos de ejemplo
            const headers = ['NUM_EMPLEADO', 'FECHA', 'HORA'];
            const ejemplos = [
                ['830', '01-01-2026', '08:00']
            ];

            // Construir contenido CSV
            let contenido = headers.join(',') + '\n';
            ejemplos.forEach(ejemplo => {
                contenido += ejemplo.join(',') + '\n';
            });

            // Crear y descargar archivo
            const blob = new Blob([contenido], { type: 'text/csv;charset=utf-8;' });
            const link = document.createElement('a');
            const url = URL.createObjectURL(blob);
            const fecha = new Date().toISOString().slice(0, 10);

            link.href = url;
            link.setAttribute('download', `plantilla_registros_${fecha}.csv`);
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
        }

        limpiarArchivo() {
            this.archivoSeleccionado = null;
            const fileInput = document.getElementById('registros-excelInput');
            if (fileInput) fileInput.value = '';
            const fileInfo = document.getElementById('registros-fileInfo');
            const fileDetails = document.getElementById('registros-fileDetails');
            if (fileInfo) fileInfo.style.display = 'flex';
            if (fileDetails) fileDetails.style.display = 'none';
        }

        actualizarProgreso(procesados, total) {
            const porcentaje = (procesados / total) * 100;
            const progressBar = document.getElementById('registros-progressBar');
            if (progressBar) progressBar.style.width = `${porcentaje}%`;
            const loadingText = document.getElementById('registros-loadingText');
            if (loadingText) {
                loadingText.innerHTML = `Procesando... ${procesados} de ${total} (${Math.round(porcentaje)}%)`;
            }
        }

        mostrarLoading(show) {
            const loadingArea = document.getElementById('registros-loadingArea');
            if (loadingArea) loadingArea.style.display = show ? 'flex' : 'none';
        }

        mostrarAlerta(message, type = 'info') {
            Swal.fire({
                title: type === 'error' ? 'Error' : type === 'success' ? 'Éxito' : 'Información',
                text: message,
                icon: type,
                timer: type === 'success' ? 3000 : undefined,
                showConfirmButton: type !== 'success'
            });
        }

        formatearTamaño(bytes) {
            if (bytes === 0) return '0 Bytes';
            const k = 1024;
            const sizes = ['Bytes', 'KB', 'MB', 'GB'];
            const i = Math.floor(Math.log(bytes) / Math.log(k));
            return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
        }

        escapeHtml(text) {
            if (!text) return '';
            const div = document.createElement('div');
            div.textContent = text;
            return div.innerHTML;
        }
    }

    const instanciaRegistrosCarga = new CargaMasivaRegistros();

    window.registrosCarga = {
        init: () => instanciaRegistrosCarga.init()
    };

    window.initRegistrosCarga = function () {
        console.log("initRegistrosCarga called");
        if (window.registrosCarga && window.registrosCarga.init) {
            window.registrosCarga.init();
        }
    };

})();