// horarios-carga.js - Carga Masiva de Horarios (sin esPoliticaEspecial)
(function () {
    'use strict';

    class CargaMasivaHorarios {
        constructor() {
            this.apiUrl = '/api/horarios';
            this.resultados = {
                exitosos: 0,
                errores: 0,
                detalle: []
            };
            this.procesando = false;
            this.archivoSeleccionado = null;
            this.datosTabla = [];
        }

        async init() {
            console.log('Inicializando carga masiva de horarios...');
            this.asignarEventos();
            this.initPasteTable();
            this.initPasteFromExcel();
            this.registrarToggleComida();
            console.log('✅ Listo');
        }

        registrarToggleComida() {
            const self = this;
            window.toggleComidaFields = function (selectElement, rowId) {
                const tieneComida = selectElement.value === '1';
                const fila = selectElement.closest('tr');
                const comidaFields = fila.querySelectorAll('.comida-field');

                comidaFields.forEach(field => {
                    field.disabled = !tieneComida;
                    if (!tieneComida) {
                        field.value = '';
                    }
                });
            };
        }

        asignarEventos() {
            const btnExcel = document.getElementById('horarios-carga-btnExcel');
            const btnPegar = document.getElementById('horarios-carga-btnPegar');

            if (btnExcel) btnExcel.onclick = () => this.mostrarMetodo('excel');
            if (btnPegar) btnPegar.onclick = () => this.mostrarMetodo('copypaste');

            const btnAgregar = document.getElementById('horarios-carga-btnAgregarFila');
            const btnEliminarSel = document.getElementById('horarios-carga-btnEliminarSeleccionadas');
            const btnEliminarTodas = document.getElementById('horarios-carga-btnEliminarTodas');
            const btnLimpiar = document.getElementById('horarios-carga-btnLimpiarTodo');
            const btnProcesar = document.getElementById('horarios-carga-btnProcesarPegar');
            const btnProcesarExcel = document.getElementById('horarios-carga-btnProcesarExcel');
            const btnDescargar = document.getElementById('horarios-carga-btnDescargarPlantilla');
            const selectAll = document.getElementById('horarios-carga-selectAll');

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

            const fileInput = document.getElementById('horarios-carga-excelInput');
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
                        if (extension !== 'csv') {
                            this.mostrarAlerta('Solo se aceptan archivos .csv', 'error');
                            fileInput.value = '';
                            return;
                        }
                        this.archivoSeleccionado = file;
                        const fileName = document.getElementById('horarios-carga-fileName');
                        const fileSize = document.getElementById('horarios-carga-fileSize');
                        const fileInfo = document.getElementById('horarios-carga-fileInfo');
                        const fileDetails = document.getElementById('horarios-carga-fileDetails');
                        if (fileName) fileName.textContent = file.name;
                        if (fileSize) fileSize.textContent = this.formatearTamaño(file.size);
                        if (fileInfo) fileInfo.style.display = 'none';
                        if (fileDetails) fileDetails.style.display = 'flex';
                    }
                };
            }

            const removeFile = document.getElementById('horarios-carga-removeFile');
            if (removeFile) {
                removeFile.onclick = () => {
                    const fileInput = document.getElementById('horarios-carga-excelInput');
                    if (fileInput) fileInput.value = '';
                    this.archivoSeleccionado = null;
                    const fileInfo = document.getElementById('horarios-carga-fileInfo');
                    const fileDetails = document.getElementById('horarios-carga-fileDetails');
                    if (fileInfo) fileInfo.style.display = 'flex';
                    if (fileDetails) fileDetails.style.display = 'none';
                };
            }
        }

        mostrarMetodo(metodo) {
            const metodoExcel = document.getElementById('horarios-carga-metodoExcel');
            const metodoCopypaste = document.getElementById('horarios-carga-metodoCopypaste');
            const btnExcel = document.getElementById('horarios-carga-btnExcel');
            const btnPegar = document.getElementById('horarios-carga-btnPegar');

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

        // ========== TABLA ==========
        initPasteTable() {
            const tbody = document.getElementById('horarios-carga-pasteTableBody');
            if (tbody) {
                tbody.innerHTML = '';
                tbody.appendChild(this.crearFilaVacia());
            }
            this.actualizarContadorFilas();
            this.actualizarEventosFila();
        }

        crearFilaVacia(datos = null) {
            const tr = document.createElement('tr');
            const rowId = 'row_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);

            const tieneTolerancia = datos ? (datos.tieneTolerancia == 1) : false;
            const tieneTiempoExtra = datos ? (datos.tieneTiempoExtra == 1) : false;
            const tieneComida = datos ? (datos.tieneHoraComida == 1) : false;

            tr.innerHTML = `
                <td class="text-center">
                    <input type="checkbox" class="cell-checkbox row-checkbox">
                </td>
                <td><input type="text" class="cell-input form-control form-control-sm" placeholder="Ej: Horario Matutino" value="${this.escapeHtml(datos?.nombre || '')}"></td>
                <td><input type="time" class="cell-input form-control form-control-sm" value="${datos?.horaEntrada || ''}"></td>
                <td><input type="time" class="cell-input form-control form-control-sm" value="${datos?.horaSalida || ''}"></td>
                <td>
                    <select class="cell-select form-select form-select-sm tolerancia-select" data-row="${rowId}">
                        <option value="0" ${!tieneTolerancia ? 'selected' : ''}>No</option>
                        <option value="1" ${tieneTolerancia ? 'selected' : ''}>Sí</option>
                    </select>
                </td>
                <td>
                    <input type="number" class="cell-input form-control form-control-sm tiempo-tolerancia" 
                           placeholder="Minutos" value="${datos?.tiempoTolerancia || ''}" 
                           ${!tieneTolerancia ? 'disabled' : ''}>
                </td>
                <td>
                    <select class="cell-select form-select form-select-sm tiempoextra-select" data-row="${rowId}">
                        <option value="0" ${!tieneTiempoExtra ? 'selected' : ''}>No</option>
                        <option value="1" ${tieneTiempoExtra ? 'selected' : ''}>Sí</option>
                    </select>
                </td>
                <td>
                    <input type="number" class="cell-input form-control form-control-sm tiempo-redondeo" 
                           placeholder="Minutos" value="${datos?.tiempoRedondeo || ''}" 
                           ${!tieneTiempoExtra ? 'disabled' : ''}>
                </td>
                <td>
                    <select class="cell-select form-select form-select-sm tiene-comida-select" data-row="${rowId}">
                        <option value="0" ${!tieneComida ? 'selected' : ''}>No</option>
                        <option value="1" ${tieneComida ? 'selected' : ''}>Sí</option>
                    </select>
                </td>
                <td><input type="time" class="cell-input form-control form-control-sm comida-field inicio-comida" value="${datos?.inicioComida || ''}" ${!tieneComida ? 'disabled' : ''}></td>
                <td><input type="time" class="cell-input form-control form-control-sm comida-field fin-comida" value="${datos?.finComida || ''}" ${!tieneComida ? 'disabled' : ''}></td>
                <td><input type="number" class="cell-input form-control form-control-sm comida-field tiempo-comida" placeholder="Minutos" value="${datos?.tiempoComida || ''}" ${!tieneComida ? 'disabled' : ''}></td>
            `;

            // Agregar eventos para tolerancia
            const toleranciaSelect = tr.querySelector('.tolerancia-select');
            const tiempoTolerancia = tr.querySelector('.tiempo-tolerancia');
            if (toleranciaSelect && tiempoTolerancia) {
                toleranciaSelect.addEventListener('change', function () {
                    tiempoTolerancia.disabled = this.value !== '1';
                    if (this.value !== '1') tiempoTolerancia.value = '';
                });
            }

            // Agregar eventos para tiempo extra / redondeo
            const tiempoExtraSelect = tr.querySelector('.tiempoextra-select');
            const tiempoRedondeo = tr.querySelector('.tiempo-redondeo');
            if (tiempoExtraSelect && tiempoRedondeo) {
                tiempoExtraSelect.addEventListener('change', function () {
                    tiempoRedondeo.disabled = this.value !== '1';
                    if (this.value !== '1') tiempoRedondeo.value = '';
                });
            }

            // Agregar eventos para comida
            const comidaSelect = tr.querySelector('.tiene-comida-select');
            const comidaFields = tr.querySelectorAll('.comida-field');
            if (comidaSelect && comidaFields.length) {
                comidaSelect.addEventListener('change', function () {
                    const enabled = this.value === '1';
                    comidaFields.forEach(field => {
                        field.disabled = !enabled;
                        if (!enabled) field.value = '';
                    });
                });
            }

            return tr;
        }

        // ========== PEGADO MASIVO DESDE EXCEL ==========
        initPasteFromExcel() {
            const pasteTableBody = document.getElementById('horarios-carga-pasteTableBody');
            if (!pasteTableBody) return;

            // Crear un textarea oculto para capturar el pegado
            let hiddenTextarea = document.getElementById('hiddenPasteArea');
            if (!hiddenTextarea) {
                hiddenTextarea = document.createElement('textarea');
                hiddenTextarea.id = 'hiddenPasteArea';
                hiddenTextarea.style.position = 'fixed';
                hiddenTextarea.style.top = '-1000px';
                hiddenTextarea.style.left = '-1000px';
                hiddenTextarea.style.height = '0';
                hiddenTextarea.style.width = '0';
                hiddenTextarea.style.opacity = '0';
                document.body.appendChild(hiddenTextarea);
            }

            // Al hacer clic en la tabla, enfocar el textarea oculto
            pasteTableBody.addEventListener('click', () => {
                hiddenTextarea.focus();
            });

            // Capturar pegado
            hiddenTextarea.addEventListener('paste', (e) => {
                e.preventDefault();
                const pastedData = e.clipboardData.getData('text');
                const rows = pastedData.split(/\r?\n/);

                if (rows.length === 0) return;

                // Limpiar tabla actual
                pasteTableBody.innerHTML = '';

                // Procesar cada fila
                rows.forEach((row, index) => {
                    if (!row.trim()) return;

                    // Separar por tabs (desde Excel) o comas
                    let cells = row.split(/\t|,/);
                    cells = cells.map(cell => cell.trim());

                    // cells[0] = nombre, cells[1] = horaEntrada, cells[2] = horaSalida, etc.
                    // (sin checkbox porque el pegado no incluye el checkbox)
                    if (cells.length >= 3) {
                        const datos = {
                            nombre: cells[0] || '',
                            horaEntrada: cells[1] || '',
                            horaSalida: cells[2] || '',
                            tieneTolerancia: cells[3]?.toLowerCase() === 'sí' || cells[3] === '1' || cells[3]?.toLowerCase() === 'si' ? 1 : 0,
                            tiempoTolerancia: cells[4] ? parseInt(cells[4]) : null,
                            tieneTiempoExtra: cells[5]?.toLowerCase() === 'sí' || cells[5] === '1' || cells[5]?.toLowerCase() === 'si' ? 1 : 0,
                            tiempoRedondeo: cells[6] ? parseInt(cells[6]) : null,
                            tieneHoraComida: cells[7]?.toLowerCase() === 'sí' || cells[7] === '1' || cells[7]?.toLowerCase() === 'si' ? 1 : 0,
                            inicioComida: cells[8] || null,
                            finComida: cells[9] || null,
                            tiempoComida: cells[10] ? parseInt(cells[10]) : null
                        };

                        pasteTableBody.appendChild(this.crearFilaVacia(datos));
                    }
                });

                // Si no se agregó nada, agregar una fila vacía
                if (pasteTableBody.children.length === 0) {
                    pasteTableBody.appendChild(this.crearFilaVacia());
                }

                this.actualizarContadorFilas();
                this.actualizarEventosFila();
                this.actualizarSeleccionadas();
            });
        }

        actualizarEventosFila() {
            document.querySelectorAll('#horarios-carga-pasteTableBody .row-checkbox').forEach(cb => {
                cb.onchange = () => this.actualizarSeleccionadas();
            });
        }

        actualizarSeleccionadas() {
            const selected = document.querySelectorAll('#horarios-carga-pasteTableBody .row-checkbox:checked').length;
            const total = document.querySelectorAll('#horarios-carga-pasteTableBody .row-checkbox').length;
            const countElement = document.getElementById('horarios-carga-selectedCount');
            if (countElement) {
                countElement.innerHTML = `<i class="fas fa-check-circle me-1"></i> ${selected} de ${total} seleccionadas`;
            }
            const selectAll = document.getElementById('horarios-carga-selectAll');
            if (selectAll) {
                selectAll.checked = total > 0 && selected === total;
            }
        }

        actualizarContadorFilas() {
            const rows = document.querySelectorAll('#horarios-carga-pasteTableBody tr').length;
            const totalRows = document.getElementById('horarios-carga-totalRows');
            if (totalRows) totalRows.textContent = rows;
        }

        agregarFila() {
            const tbody = document.getElementById('horarios-carga-pasteTableBody');
            tbody.appendChild(this.crearFilaVacia());
            this.actualizarContadorFilas();
            this.actualizarEventosFila();
            this.actualizarSeleccionadas();
        }

        eliminarSeleccionadas() {
            const checkboxes = document.querySelectorAll('#horarios-carga-pasteTableBody .row-checkbox:checked');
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
                    if (document.querySelectorAll('#horarios-carga-pasteTableBody tr').length === 0) {
                        document.getElementById('horarios-carga-pasteTableBody').appendChild(this.crearFilaVacia());
                    }
                    this.mostrarAlerta(`${checkboxes.length} fila(s) eliminadas`, 'success');
                }
            });
        }

        eliminarTodas() {
            const tbody = document.getElementById('horarios-carga-pasteTableBody');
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
            const tbody = document.getElementById('horarios-carga-pasteTableBody');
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
            document.querySelectorAll('#horarios-carga-pasteTableBody .row-checkbox').forEach(cb => cb.checked = checkbox.checked);
            this.actualizarSeleccionadas();
        }

        // ========== LEER CSV ==========
        leerCSV(file) {
            return new Promise((resolve, reject) => {
                const reader = new FileReader();

                reader.onload = function (e) {
                    try {
                        const content = e.target.result;
                        const lines = content.split(/\r?\n/);

                        if (lines.length < 2) {
                            reject(new Error('El archivo está vacío'));
                            return;
                        }

                        const headers = lines[0].split(',').map(h => h.trim().toLowerCase());

                        const colMap = {
                            nombre: headers.findIndex(h => h.includes('nombre')),
                            horaentrada: headers.findIndex(h => h.includes('horaentrada') || h.includes('hora_entrada')),
                            horasalida: headers.findIndex(h => h.includes('horasalida') || h.includes('hora_salida')),
                            tienetolerancia: headers.findIndex(h => h.includes('tienetolerancia') || h.includes('tiene_tolerancia')),
                            tiempotolerancia: headers.findIndex(h => h.includes('tiempotolerancia') || h.includes('tiempo_tolerancia')),
                            tienetiempoextra: headers.findIndex(h => h.includes('tienetiempoextra') || h.includes('tiene_tiempo_extra')),
                            tiemporedondeo: headers.findIndex(h => h.includes('tiemporedondeo') || h.includes('tiempo_redondeo')),
                            tienehoracomida: headers.findIndex(h => h.includes('tienehoracomida') || h.includes('tiene_hora_comida')),
                            iniciocomida: headers.findIndex(h => h.includes('iniciocomida') || h.includes('inicio_comida')),
                            fincomida: headers.findIndex(h => h.includes('fincomida') || h.includes('fin_comida')),
                            tiempocomida: headers.findIndex(h => h.includes('tiempocomida') || h.includes('tiempo_comida'))
                        };

                        if (colMap.nombre === -1) reject(new Error('No se encontró la columna Nombre'));
                        if (colMap.horaentrada === -1) reject(new Error('No se encontró la columna Hora Entrada'));
                        if (colMap.horasalida === -1) reject(new Error('No se encontró la columna Hora Salida'));

                        const toBoolean = (value) => {
                            if (value === undefined || value === null || value === '') return 0;
                            const strValue = String(value).trim().toLowerCase();
                            if (strValue === '1' || strValue === 'true' || strValue === 'sí' ||
                                strValue === 'si' || strValue === 's' || strValue === 'yes' || strValue === 'y') {
                                return 1;
                            }
                            return 0;
                        };

                        const datos = [];
                        for (let i = 1; i < lines.length; i++) {
                            if (!lines[i].trim()) continue;

                            const values = lines[i].split(',').map(v => v.trim());
                            if (values.length < 3) continue;

                            const horario = {
                                nombre: values[colMap.nombre],
                                horaEntrada: values[colMap.horaentrada],
                                horaSalida: values[colMap.horasalida],
                                tieneTolerancia: colMap.tienetolerancia !== -1 ? toBoolean(values[colMap.tienetolerancia]) : 0,
                                tiempoTolerancia: colMap.tiempotolerancia !== -1 ? (parseInt(values[colMap.tiempotolerancia]) || null) : null,
                                tieneTiempoExtra: colMap.tienetiempoextra !== -1 ? toBoolean(values[colMap.tienetiempoextra]) : 0,
                                tiempoRedondeo: colMap.tiemporedondeo !== -1 ? (parseInt(values[colMap.tiemporedondeo]) || null) : null,
                                tieneHoraComida: colMap.tienehoracomida !== -1 ? toBoolean(values[colMap.tienehoracomida]) : 0,
                                inicioComida: colMap.iniciocomida !== -1 ? (values[colMap.iniciocomida] || null) : null,
                                finComida: colMap.fincomida !== -1 ? (values[colMap.fincomida] || null) : null,
                                tiempoComida: colMap.tiempocomida !== -1 ? (parseInt(values[colMap.tiempocomida]) || null) : null
                            };

                            if (horario.nombre && horario.horaEntrada && horario.horaSalida) {
                                datos.push(horario);
                            }
                        }

                        if (datos.length === 0) reject(new Error('No se encontraron datos válidos'));
                        resolve(datos);
                    } catch (error) {
                        reject(error);
                    }
                };

                reader.onerror = () => reject(new Error('Error al leer el archivo'));
                reader.readAsText(file, 'UTF-8');
            });
        }

        // ========== PROCESAR ARCHIVO CSV ==========
        async procesarArchivo() {
            if (!this.archivoSeleccionado) {
                this.mostrarAlerta('Primero selecciona un archivo CSV', 'warning');
                return;
            }

            if (this.procesando) return;

            this.procesando = true;
            this.mostrarLoading(true);
            this.resultados = { exitosos: 0, errores: 0, detalle: [] };

            try {
                const horarios = await this.leerCSV(this.archivoSeleccionado);
                const total = horarios.length;
                const token = document.querySelector('meta[name="csrf-token"]')?.content;

                for (let i = 0; i < horarios.length; i++) {
                    const horario = horarios[i];

                    try {
                        const response = await fetch(this.apiUrl, {
                            method: 'POST',
                            headers: {
                                'Content-Type': 'application/json',
                                'Accept': 'application/json',
                                'X-CSRF-TOKEN': token
                            },
                            body: JSON.stringify({
                                idPoliticaHorario: 0,
                                ...horario
                            })
                        });

                        const result = await response.json();

                        if (response.ok && result.success === true) {
                            this.resultados.exitosos++;
                            this.resultados.detalle.push({
                                nombre: horario.nombre,
                                horaEntrada: horario.horaEntrada,
                                horaSalida: horario.horaSalida,
                                status: 'exitoso',
                                message: result.message || 'Horario guardado correctamente'
                            });
                        } else {
                            this.resultados.errores++;
                            let errorMsg = result.message || 'Error al procesar';
                            if (result.details && result.details.length > 0) {
                                errorMsg = result.details.join(', ');
                            }
                            this.resultados.detalle.push({
                                nombre: horario.nombre,
                                horaEntrada: horario.horaEntrada,
                                horaSalida: horario.horaSalida,
                                status: 'error',
                                message: errorMsg
                            });
                        }
                    } catch (error) {
                        this.resultados.errores++;
                        this.resultados.detalle.push({
                            nombre: horario.nombre,
                            horaEntrada: horario.horaEntrada,
                            horaSalida: horario.horaSalida,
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

            const filas = document.querySelectorAll('#horarios-carga-pasteTableBody tr');
            const horarios = [];

            for (const fila of filas) {
                const inputs = Array.from(fila.querySelectorAll('input, select'));

                if (inputs.length < 12) continue;

                const nombre = inputs[1]?.value?.trim();
                const horaEntrada = inputs[2]?.value?.trim();
                const horaSalida = inputs[3]?.value?.trim();

                if (!nombre || !horaEntrada || !horaSalida) continue;

                const tieneTolerancia = inputs[4]?.value === '1';
                const tieneTiempoExtra = inputs[6]?.value === '1';
                const tieneComida = inputs[8]?.value === '1';

                // Convertir minutos a formato de tiempo (igual que HorarioUtils.minutesToTimeString)
                const minutesToTimeString = (minutes) => {
                    if (!minutes || minutes === 0) return '00:00:00';
                    const hours = Math.floor(minutes / 60);
                    const mins = minutes % 60;
                    return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:00`;
                };

                const horario = {
                    idPoliticaHorario: 0,
                    nombre: nombre,
                    horaEntrada: horaEntrada,
                    horaSalida: horaSalida,
                    tieneTolerancia: tieneTolerancia,
                    tiempoTolerancia: minutesToTimeString(parseInt(inputs[5]?.value) || 0),
                    tieneTiempoExtra: tieneTiempoExtra,
                    tiempoRedondeo: minutesToTimeString(parseInt(inputs[7]?.value) || 0),
                    esPoliticaEspecial: false,
                    tieneHoraComida: tieneComida,
                    inicioComida: tieneComida ? (inputs[9]?.value || null) : null,
                    finComida: tieneComida ? (inputs[10]?.value || null) : null,
                    tiempoComida: tieneComida ? minutesToTimeString(parseInt(inputs[11]?.value) || 0) : '00:00:00'
                };

                console.log('Enviando horario (mismo formato que individual):', horario);
                horarios.push(horario);
            }

            if (horarios.length === 0) {
                this.mostrarAlerta('No hay datos para procesar', 'warning');
                return;
            }

            this.procesando = true;
            this.mostrarLoading(true);
            this.resultados = { exitosos: 0, errores: 0, detalle: [] };

            const total = horarios.length;
            const token = document.querySelector('meta[name="csrf-token"]')?.content;

            for (let i = 0; i < horarios.length; i++) {
                const horario = horarios[i];

                try {
                    const response = await fetch(this.apiUrl, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'Accept': 'application/json',
                            'X-CSRF-TOKEN': token
                        },
                        body: JSON.stringify(horario)
                    });

                    const result = await response.json();

                    if (response.ok && result.success === true) {
                        this.resultados.exitosos++;
                        this.resultados.detalle.push({
                            nombre: horario.nombre,
                            horaEntrada: horario.horaEntrada,
                            horaSalida: horario.horaSalida,
                            status: 'exitoso',
                            message: result.message || 'Horario guardado correctamente'
                        });
                    } else {
                        this.resultados.errores++;
                        let errorMsg = result.message || 'Error al procesar';
                        if (result.details && result.details.length > 0) {
                            errorMsg = result.details.join(', ');
                        }
                        this.resultados.detalle.push({
                            nombre: horario.nombre,
                            horaEntrada: horario.horaEntrada,
                            horaSalida: horario.horaSalida,
                            status: 'error',
                            message: errorMsg
                        });
                    }
                } catch (error) {
                    this.resultados.errores++;
                    this.resultados.detalle.push({
                        nombre: horario.nombre,
                        horaEntrada: horario.horaEntrada,
                        horaSalida: horario.horaSalida,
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

        mostrarResultados() {
            const total = this.resultados.exitosos + this.resultados.errores;
            const porcentajeExito = total > 0 ? (this.resultados.exitosos / total * 100).toFixed(1) : 0;
            const porcentajeError = total > 0 ? (this.resultados.errores / total * 100).toFixed(1) : 0;

            let html = `
                <style>
                    .resultados-container { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; }
                    .stats-cards { display: flex; gap: 15px; margin-bottom: 25px; }
                    .stat-card { flex: 1; padding: 15px 20px; border-radius: 12px; text-align: center; box-shadow: 0 2px 8px rgba(0,0,0,0.08); }
                    .stat-card.success { background: linear-gradient(135deg, #d4edda 0%, #c3e6cb 100%); border-left: 4px solid #28a745; }
                    .stat-card.error { background: linear-gradient(135deg, #f8d7da 0%, #f5c6cb 100%); border-left: 4px solid #dc3545; }
                    .stat-card.total { background: linear-gradient(135deg, #e7f1ff 0%, #d6e4f5 100%); border-left: 4px solid #007bff; }
                    .stat-number { font-size: 32px; font-weight: bold; margin-bottom: 5px; }
                    .stat-label { font-size: 14px; color: #555; font-weight: 500; }
                    .progress-bar-container { background: #e9ecef; border-radius: 10px; height: 10px; overflow: hidden; margin: 20px 0; }
                    .progress-bar-success { background: #28a745; width: ${porcentajeExito}%; height: 100%; float: left; transition: width 0.3s ease; }
                    .progress-bar-error { background: #dc3545; width: ${porcentajeError}%; height: 100%; float: left; transition: width 0.3s ease; }
                    .legend { display: flex; justify-content: center; gap: 20px; margin: 15px 0; font-size: 12px; }
                    .legend-item { display: flex; align-items: center; gap: 6px; }
                    .legend-color { width: 12px; height: 12px; border-radius: 3px; }
                    .legend-color.success { background: #28a745; }
                    .legend-color.error { background: #dc3545; }
                    .resultados-tabla { max-height: 450px; overflow-y: auto; border-radius: 10px; border: 1px solid #e9ecef; margin-top: 20px; }
                    .resultados-tabla table { width: 100%; border-collapse: collapse; font-size: 13px; }
                    .resultados-tabla th { background: #f8f9fa; padding: 12px 10px; text-align: left; font-weight: 600; color: #495057; position: sticky; top: 0; border-bottom: 2px solid #dee2e6; }
                    .resultados-tabla td { padding: 10px; border-bottom: 1px solid #f0f0f0; }
                    .resultados-tabla tr:hover { background: #f8f9fa; }
                    .badge { display: inline-flex; align-items: center; gap: 5px; padding: 4px 12px; border-radius: 20px; font-size: 11px; font-weight: 600; }
                    .badge-success { background: #d4edda; color: #155724; }
                    .badge-error { background: #f8d7da; color: #721c24; }
                    .mensaje-exito { color: #28a745; font-size: 12px; max-width: 250px; word-wrap: break-word; }
                    .mensaje-error { color: #dc3545; font-size: 12px; max-width: 250px; word-wrap: break-word; }
                    .footer-note { text-align: center; padding: 12px; background: #f8f9fa; border-radius: 8px; margin-top: 15px; font-size: 12px; color: #6c757d; }
                </style>

                <div class="resultados-container">
                    <div class="stats-cards">
                        <div class="stat-card success">
                            <div class="stat-number">${this.resultados.exitosos}</div>
                            <div class="stat-label">✓ Horarios Exitosos</div>
                        </div>
                        <div class="stat-card error">
                            <div class="stat-number">${this.resultados.errores}</div>
                            <div class="stat-label">✗ Horarios con Error</div>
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
                                    <th>Nombre Horario</th>
                                    <th>Hora Entrada</th>
                                    <th>Hora Salida</th>
                                    <th style="width: 90px;">Estado</th>
                                    <th>Mensaje</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${this.resultados.detalle.map((d, index) => `
                                    <tr>
                                        <td style="text-align: center;">${index + 1}</td>
                                        <td><strong>${this.escapeHtml(d.nombre)}</strong></td>
                                        <td>${this.escapeHtml(d.horaEntrada)}</td>
                                        <td>${this.escapeHtml(d.horaSalida)}</td>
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
                    'Algunos horarios no pudieron ser procesados. Revise los mensajes de error para más detalles.' :
                    'Todos los horarios fueron procesados exitosamente.'}
                    </div>
                </div>
            `;

            Swal.fire({
                title: '<span style="font-size: 24px;">📊 Reporte de Carga Masiva de Horarios</span>',
                html: html,
                width: 'auto',
                showConfirmButton: true,
                showCloseButton: true,
                confirmButtonText: '<i class="fas fa-check-circle"></i> Finalizar',
                confirmButtonColor: '#3085d6',
                backdrop: true,
                allowOutsideClick: false,
                grow: 'row',  // 🔥 Esto hace que crezca horizontalmente
                customClass: {
                    popup: 'swal2-popup-horarios'
                },
                willClose: () => {
                    const tbody = document.getElementById('horarios-carga-pasteTableBody');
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
            const headers = [
                'nombre', 'horaEntrada', 'horaSalida',
                'tieneTolerancia', 'tiempoTolerancia',
                'tieneTiempoExtra', 'tiempoRedondeo',
                'tieneHoraComida', 'inicioComida', 'finComida', 'tiempoComida'
            ];

            const ejemplos = [
                ['Horario Matutino', '08:00', '17:00', 'Sí', '15', 'Sí', '10', 'Sí', '13:00', '14:00', '60'],
                ['Horario Vespertino', '14:00', '22:00', 'No', '', 'No', '', 'No', '', '', ''],
                ['Horario Nocturno', '22:00', '06:00', 'Sí', '10', 'No', '5', 'Sí', '01:00', '02:00', '60']
            ];

            let contenido = headers.join(',') + '\n';
            ejemplos.forEach(ejemplo => {
                contenido += ejemplo.join(',') + '\n';
            });

            const blob = new Blob(["\uFEFF" + contenido], { type: 'text/csv;charset=utf-8;' });
            const link = document.createElement('a');
            const url = URL.createObjectURL(blob);
            const fecha = new Date().toISOString().slice(0, 10);

            link.href = url;
            link.setAttribute('download', `plantilla_horarios_${fecha}.csv`);
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);
        }

        limpiarArchivo() {
            this.archivoSeleccionado = null;
            const fileInput = document.getElementById('horarios-carga-excelInput');
            if (fileInput) fileInput.value = '';
            const fileInfo = document.getElementById('horarios-carga-fileInfo');
            const fileDetails = document.getElementById('horarios-carga-fileDetails');
            if (fileInfo) fileInfo.style.display = 'flex';
            if (fileDetails) fileDetails.style.display = 'none';
        }

        actualizarProgreso(procesados, total) {
            const porcentaje = (procesados / total) * 100;
            const progressBar = document.getElementById('horarios-carga-progressBar');
            if (progressBar) progressBar.style.width = `${porcentaje}%`;
            const loadingText = document.getElementById('horarios-carga-loadingText');
            if (loadingText) {
                loadingText.innerHTML = `Procesando... ${procesados} de ${total} (${Math.round(porcentaje)}%)`;
            }
        }

        mostrarLoading(show) {
            const loadingArea = document.getElementById('horarios-carga-loadingArea');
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

    const instanciaHorariosCarga = new CargaMasivaHorarios();

    window.horariosCarga = {
        init: () => instanciaHorariosCarga.init()
    };

    window.initCargaMasivaHorarios = function () {
        console.log("initCargaMasivaHorarios called");
        if (window.horariosCarga && window.horariosCarga.init) {
            window.horariosCarga.init();
        }
    };
})();