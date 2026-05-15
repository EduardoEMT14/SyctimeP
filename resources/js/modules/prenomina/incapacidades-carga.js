// incapacidades-carga.js - Versión COMPLETA con validaciones mejoradas
(function () {
    'use strict';

    class CargaMasivaIncapacidades {
        constructor() {
            this.apiUrl = '/api';
            this.resultados = {
                exitosos: 0,
                errores: 0,
                detalle: []
            };
            this.procesando = false;
            this.archivoSeleccionado = null;
            this.tiposIncapacidad = [];
            this.currentProgress = {
                total: 0,
                procesados: 0
            };
        }

        async init() {
            console.log('Inicializando carga masiva de incapacidades...');
            this.asignarEventos();
            this.initPasteTable();
            console.log('✅ Listo');
        }

        asignarEventos() {
            const btnExcel = document.getElementById('incapacidades-btnExcel');
            const btnPegar = document.getElementById('incapacidades-btnPegar');

            if (btnExcel) btnExcel.onclick = () => this.mostrarMetodo('excel');
            if (btnPegar) btnPegar.onclick = () => this.mostrarMetodo('copypaste');

            const btnAgregar = document.getElementById('incapacidades-btnAgregarFila');
            const btnEliminarSel = document.getElementById('incapacidades-btnEliminarSeleccionadas');
            const btnEliminarTodas = document.getElementById('incapacidades-btnEliminarTodas');
            const btnLimpiar = document.getElementById('incapacidades-btnLimpiarTodo');
            const btnProcesar = document.getElementById('incapacidades-btnProcesarPegar');
            const btnProcesarExcel = document.getElementById('incapacidades-btnProcesarExcel');
            const btnDescargar = document.getElementById('incapacidades-btnDescargarPlantilla');
            const selectAll = document.getElementById('incapacidades-selectAll');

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

            const btnCancelarExcel = document.getElementById('incapacidades-btnCancelarExcel');
            const btnCancelarPegar = document.getElementById('incapacidades-btnCancelarPegar');
            if (btnCancelarExcel) btnCancelarExcel.onclick = () => this.cancelarCarga();
            if (btnCancelarPegar) btnCancelarPegar.onclick = () => this.cancelarCarga();

            const fileInput = document.getElementById('incapacidades-excelInput');
            if (fileInput) {
                fileInput.onchange = (e) => this.manejarSeleccionArchivo(e);
            }

            const removeFile = document.getElementById('incapacidades-removeFile');
            if (removeFile) {
                removeFile.onclick = () => this.eliminarArchivoSeleccionado();
            }
        }

        manejarSeleccionArchivo(event) {
            const file = event.target.files[0];
            if (!file) return;

            const extension = '.' + file.name.split('.').pop().toLowerCase();
            if (!['.xlsx', '.xls', '.csv'].includes(extension)) {
                this.mostrarAlerta('Formato no permitido. Use .xlsx, .xls o .csv', 'error');
                this.eliminarArchivoSeleccionado();
                return;
            }

            if (file.size > 5 * 1024 * 1024) {
                this.mostrarAlerta('El archivo no puede ser mayor a 5MB', 'error');
                this.eliminarArchivoSeleccionado();
                return;
            }

            this.archivoSeleccionado = file;
            const fileInfo = document.getElementById('incapacidades-fileInfo');
            const fileDetails = document.getElementById('incapacidades-fileDetails');
            const fileName = document.getElementById('incapacidades-fileName');
            const fileSize = document.getElementById('incapacidades-fileSize');

            if (fileInfo) fileInfo.style.display = 'none';
            if (fileDetails) fileDetails.style.display = 'flex';
            if (fileName) fileName.textContent = file.name;
            if (fileSize) fileSize.textContent = this.formatearTamaño(file.size);
        }

        eliminarArchivoSeleccionado() {
            const fileInput = document.getElementById('incapacidades-excelInput');
            const fileInfo = document.getElementById('incapacidades-fileInfo');
            const fileDetails = document.getElementById('incapacidades-fileDetails');

            if (fileInput) fileInput.value = '';
            this.archivoSeleccionado = null;
            if (fileInfo) fileInfo.style.display = 'flex';
            if (fileDetails) fileDetails.style.display = 'none';
        }

        mostrarMetodo(metodo) {
            const metodoExcel = document.getElementById('incapacidades-metodoExcel');
            const metodoCopypaste = document.getElementById('incapacidades-metodoCopypaste');
            const btnExcel = document.getElementById('incapacidades-btnExcel');
            const btnPegar = document.getElementById('incapacidades-btnPegar');

            if (metodo === 'excel') {
                if (metodoExcel) metodoExcel.style.display = 'block';
                if (metodoCopypaste) metodoCopypaste.style.display = 'none';
                if (btnExcel) {
                    btnExcel.classList.remove('btn-info');
                    btnExcel.classList.add('btn-primary');
                }
                if (btnPegar) {
                    btnPegar.classList.remove('btn-primary');
                    btnPegar.classList.add('btn-info');
                }
            } else {
                if (metodoExcel) metodoExcel.style.display = 'none';
                if (metodoCopypaste) metodoCopypaste.style.display = 'block';
                if (btnExcel) {
                    btnExcel.classList.remove('btn-primary');
                    btnExcel.classList.add('btn-info');
                }
                if (btnPegar) {
                    btnPegar.classList.remove('btn-info');
                    btnPegar.classList.add('btn-primary');
                }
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

        // ========== LECTURA DE EXCEL MEJORADA (desde reproceso.js) ==========
        async leerExcelConSheetJS(file) {
            return new Promise((resolve, reject) => {
                const reader = new FileReader();

                reader.onload = (e) => {
                    try {
                        const data = new Uint8Array(e.target.result);

                        // Configuración para NO convertir automáticamente y mantener formato original
                        const workbook = XLSX.read(data, {
                            type: 'array',
                            cellDates: false,      // No convertir a fechas
                            cellText: true,        // Mantener como texto
                            cellNF: true,          // Mantener formato numérico original
                            raw: true              // Leer datos crudos
                        });

                        const firstSheet = workbook.Sheets[workbook.SheetNames[0]];

                        // Leer con opciones para mantener formato original
                        const rows = XLSX.utils.sheet_to_json(firstSheet, {
                            header: 1,
                            defval: "",
                            raw: true,              // Mantener valores crudos
                            blankrows: false
                        });

                        if (!rows || rows.length < 2) {
                            reject(new Error('El archivo está vacío o no tiene datos'));
                            return;
                        }

                        // Obtener encabezados (primera fila)
                        const headers = rows[0].map(h => h?.toString().trim().toUpperCase() || '');

                        // Mapear índices de columnas esperadas
                        const columnMap = {
                            folio: this.encontrarIndiceColumna(headers, ['FOLIO', 'FOLIO_INCAPACIDAD', 'NUM_FOLIO', 'FOLIO INCAPACIDAD']),
                            numEmpleado: this.encontrarIndiceColumna(headers, ['NUMERO_EMPLEADO', 'NUM_EMPLEADO', 'EMPLEADO', 'NUMEMPLEADO', 'ID_PERSONA']),
                            fechaDesde: this.encontrarIndiceColumna(headers, ['FECHA_DESDE', 'FECHA DESDE', 'FECHADESDE', 'FECHA_INICIO']),
                            fechaHasta: this.encontrarIndiceColumna(headers, ['FECHA_HASTA', 'FECHA HASTA', 'FECHAHASTA', 'FECHA_FIN']),
                            claveTipo: this.encontrarIndiceColumna(headers, ['CLAVE_TIPO_INCAPACIDAD', 'CLAVE_TIPO', 'CLAVEINCAPACIDAD', 'CLAVE_INCAPACIDAD']),
                            tipo: this.encontrarIndiceColumna(headers, ['TIPO_INCAPACIDAD', 'TIPO INCAPACIDAD', 'INCAPACIDAD', 'TIPO']),
                            dias: this.encontrarIndiceColumna(headers, ['DIAS', 'DÍAS', 'NUM_DIAS', 'NUMDIAS'])
                        };

                        // Validar columnas requeridas
                        const requiredFields = ['folio', 'numEmpleado', 'fechaDesde', 'fechaHasta', 'claveTipo', 'tipo'];
                        const missingFields = requiredFields.filter(field => columnMap[field] === -1);

                        if (missingFields.length > 0) {
                            reject(new Error(`Faltan columnas requeridas: ${missingFields.join(', ')}. Columnas encontradas: ${headers.join(', ')}`));
                            return;
                        }

                        // Procesar datos manteniendo formato original
                        const datos = [];
                        const errores = [];

                        for (let i = 1; i < rows.length; i++) {
                            const row = rows[i];

                            // Verificar si la fila está vacía
                            const isEmpty = row.every(cell => !cell || cell.toString().trim() === '');
                            if (isEmpty) continue;

                            const folio = this.obtenerCeldaComoString(row, columnMap.folio);
                            const numEmpleado = this.obtenerCeldaComoString(row, columnMap.numEmpleado);
                            const fechaDesdeRaw = this.obtenerCeldaComoString(row, columnMap.fechaDesde);
                            const fechaHastaRaw = this.obtenerCeldaComoString(row, columnMap.fechaHasta);
                            const claveTipo = this.obtenerCeldaComoString(row, columnMap.claveTipo);
                            const tipo = this.obtenerCeldaComoString(row, columnMap.tipo);
                            const diasRaw = this.obtenerCeldaComoString(row, columnMap.dias);

                            // Validaciones
                            const fechaDesde = this.convertirFecha(fechaDesdeRaw);
                            const fechaHasta = this.convertirFecha(fechaHastaRaw);
                            const dias = this.convertirDias(diasRaw);

                            if (!folio) {
                                errores.push(`Fila ${i + 1}: Folio requerido`);
                            } else if (!numEmpleado) {
                                errores.push(`Fila ${i + 1}: Número de empleado requerido`);
                            } else if (!fechaDesde) {
                                errores.push(`Fila ${i + 1}: Fecha desde inválida: "${fechaDesdeRaw}"`);
                            } else if (!fechaHasta) {
                                errores.push(`Fila ${i + 1}: Fecha hasta inválida: "${fechaHastaRaw}"`);
                            } else if (!claveTipo) {
                                errores.push(`Fila ${i + 1}: Clave de tipo requerida`);
                            } else if (!tipo) {
                                errores.push(`Fila ${i + 1}: Tipo de incapacidad requerido`);
                            } else {
                                datos.push({
                                    folio: folio,
                                    numeroEmpleado: numEmpleado,
                                    fechaDesde: fechaDesde,
                                    fechaHasta: fechaHasta,
                                    claveTipo: claveTipo,
                                    tipo: tipo,
                                    dias: dias || null
                                });
                            }
                        }

                        if (errores.length > 0) {
                            reject(new Error(`Errores de validación:\n${errores.slice(0, 10).join('\n')}${errores.length > 10 ? `\n... y ${errores.length - 10} más` : ''}`));
                            return;
                        }

                        if (datos.length === 0) {
                            reject(new Error('No hay datos válidos para procesar'));
                            return;
                        }

                        resolve(datos);
                    } catch (error) {
                        reject(error);
                    }
                };

                reader.onerror = () => {
                    reject(new Error('Error al leer el archivo'));
                };

                reader.readAsArrayBuffer(file);
            });
        }

        encontrarIndiceColumna(headers, posiblesNombres) {
            for (const nombre of posiblesNombres) {
                const index = headers.findIndex(h => h === nombre);
                if (index !== -1) return index;
            }
            return -1;
        }

        obtenerCeldaComoString(row, index) {
            if (index === -1 || index >= row.length) return '';
            const cell = row[index];
            if (cell === undefined || cell === null) return '';

            // Si es un número, convertir a string manteniendo formato
            if (typeof cell === 'number') {
                // Para números, mostrar sin decimales si es entero
                if (Number.isInteger(cell)) {
                    return cell.toString();
                }
                return cell.toString();
            }

            return cell.toString().trim();
        }

        convertirFecha(fecha) {
            if (!fecha) return null;

            const fechaStr = fecha.toString().trim();

            // Formato YYYY-MM-DD
            if (/^\d{4}-\d{2}-\d{2}$/.test(fechaStr)) {
                return fechaStr;
            }

            // Formato DD/MM/YYYY
            if (/^\d{2}\/\d{2}\/\d{4}$/.test(fechaStr)) {
                const partes = fechaStr.split('/');
                return `${partes[2]}-${partes[1]}-${partes[0]}`;
            }

            // Formato DD-MM-YYYY
            if (/^\d{2}-\d{2}-\d{4}$/.test(fechaStr)) {
                const partes = fechaStr.split('-');
                return `${partes[2]}-${partes[1]}-${partes[0]}`;
            }

            // Formato MM/DD/YYYY
            if (/^\d{1,2}\/\d{1,2}\/\d{4}$/.test(fechaStr)) {
                const partes = fechaStr.split('/');
                return `${partes[2]}-${partes[0].padStart(2, '0')}-${partes[1].padStart(2, '0')}`;
            }

            // Intentar con Date
            const date = new Date(fechaStr);
            if (!isNaN(date.getTime())) {
                const year = date.getFullYear();
                const month = String(date.getMonth() + 1).padStart(2, '0');
                const day = String(date.getDate()).padStart(2, '0');
                return `${year}-${month}-${day}`;
            }

            return null;
        }

        convertirDias(dias) {
            if (!dias) return null;
            const num = parseInt(dias.toString().trim());
            return isNaN(num) ? null : num;
        }

        // ========== TABLA ==========
        initPasteTable() {
            const tbody = document.getElementById('incapacidades-pasteTableBody');
            if (tbody && tbody.children.length === 0) {
                tbody.appendChild(this.crearFilaVacia());
            }
            this.actualizarContadorFilas();
            this.actualizarEventosFila();

            const tableContainer = document.querySelector('#incapacidades-metodoCopypaste .table-responsive');
            if (tableContainer) {
                tableContainer.addEventListener('paste', (e) => this.handlePaste(e));
            }
        }

        handlePaste(event) {
            event.preventDefault();
            const texto = event.clipboardData.getData('text/plain');
            if (!texto?.trim()) return;

            const filas = texto.split(/\r?\n/).filter(f => f.trim());
            const tbody = document.getElementById('incapacidades-pasteTableBody');

            if (tbody.children.length === 1 && this.esFilaVacia(tbody.children[0])) {
                tbody.innerHTML = '';
            }

            filas.forEach((fila) => {
                const celdas = fila.split(/\t/);
                if (celdas.length >= 7) {
                    const tr = this.crearFilaVacia();
                    const inputs = tr.querySelectorAll('input');
                    if (inputs[0]) inputs[0].value = celdas[0]?.trim() || '';      // Folio
                    if (inputs[1]) inputs[1].value = celdas[1]?.trim() || '';      // Empleado
                    if (inputs[2]) inputs[2].value = this.convertirFechaExcel(celdas[2]?.trim()) || '';  // Fecha Desde
                    if (inputs[3]) inputs[3].value = this.convertirFechaExcel(celdas[3]?.trim()) || '';  // Fecha Hasta
                    if (inputs[4]) inputs[4].value = celdas[4]?.trim() || '';      // Clave Tipo
                    if (inputs[5]) inputs[5].value = celdas[5]?.trim() || '';      // Tipo
                    if (inputs[6]) inputs[6].value = celdas[6]?.trim() || '';      // Días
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

        convertirFechaExcel(fecha) {
            if (!fecha) return '';

            // Si es número serial de Excel (ej: 44927)
            if (/^\d+$/.test(fecha) && parseInt(fecha) > 40000) {
                const fechaDate = this.serialToDate(parseInt(fecha));
                if (fechaDate) {
                    return fechaDate.toISOString().split('T')[0];
                }
            }

            return this.convertirFecha(fecha) || fecha;
        }

        serialToDate(serial) {
            // Excel usa 1/1/1900 como base, pero tiene un bug que considera 1900 como año bisiesto
            const utc_days = serial - 25569; // 25569 = días desde 1/1/1900 a 1/1/1970
            const utc_value = utc_days * 86400;
            const date_info = new Date(utc_value * 1000);

            // Ajuste por el bug de Excel (1900 no fue bisiesto)
            if (serial > 60) {
                return new Date(date_info.getTime() + (24 * 60 * 60 * 1000));
            }
            return date_info;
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
                <td><input type="text" class="cell-input" placeholder="Folio"></td>
                <td><input type="text" class="cell-input" placeholder="Número Empleado"></td>
                <td><input type="date" class="cell-input" placeholder="Fecha Desde"></td>
                <td><input type="date" class="cell-input" placeholder="Fecha Hasta"></td>
                <td><input type="text" class="cell-input" placeholder="Clave Tipo"></td>
                <td><input type="text" class="cell-input" placeholder="Tipo Incapacidad"></td>
                <td><input type="text" class="cell-input" placeholder="Días"></td>
            `;
            return tr;
        }

        actualizarEventosFila() {
            document.querySelectorAll('#incapacidades-pasteTableBody .row-checkbox').forEach(cb => {
                cb.onchange = () => this.actualizarSeleccionadas();
            });
        }

        actualizarSeleccionadas() {
            const selected = document.querySelectorAll('#incapacidades-pasteTableBody .row-checkbox:checked').length;
            const total = document.querySelectorAll('#incapacidades-pasteTableBody .row-checkbox').length;
            const countElement = document.getElementById('incapacidades-selectedCount');
            if (countElement) {
                countElement.innerHTML = `<i class="fas fa-check-circle me-1"></i>${selected} de ${total} seleccionadas`;
            }
            const selectAll = document.getElementById('incapacidades-selectAll');
            if (selectAll) {
                selectAll.checked = total > 0 && selected === total;
            }
        }

        actualizarContadorFilas() {
            const rows = document.querySelectorAll('#incapacidades-pasteTableBody tr').length;
            const totalRows = document.getElementById('incapacidades-totalRows');
            if (totalRows) totalRows.textContent = rows;
        }

        agregarFila() {
            const tbody = document.getElementById('incapacidades-pasteTableBody');
            tbody.appendChild(this.crearFilaVacia());
            this.actualizarContadorFilas();
            this.actualizarEventosFila();
            this.actualizarSeleccionadas();
        }

        eliminarSeleccionadas() {
            const checkboxes = document.querySelectorAll('#incapacidades-pasteTableBody .row-checkbox:checked');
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
                    if (document.querySelectorAll('#incapacidades-pasteTableBody tr').length === 0) {
                        document.getElementById('incapacidades-pasteTableBody').appendChild(this.crearFilaVacia());
                    }
                    this.mostrarAlerta(`${checkboxes.length} fila(s) eliminadas`, 'success');
                }
            });
        }

        eliminarTodas() {
            const tbody = document.getElementById('incapacidades-pasteTableBody');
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
            const tbody = document.getElementById('incapacidades-pasteTableBody');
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
            document.querySelectorAll('#incapacidades-pasteTableBody .row-checkbox').forEach(cb => cb.checked = checkbox.checked);
            this.actualizarSeleccionadas();
        }

        // ========== VALIDAR DATOS DE TABLA ==========
        validarDatosTabla(filas) {
            const datos = [];
            const errores = [];

            for (let i = 0; i < filas.length; i++) {
                const fila = filas[i];
                const inputs = fila.querySelectorAll('input');

                const folio = inputs[1]?.value?.trim();
                const numeroEmpleado = inputs[2]?.value?.trim();
                const fechaDesdeRaw = inputs[3]?.value?.trim();
                const fechaHastaRaw = inputs[4]?.value?.trim();
                const claveTipo = inputs[5]?.value?.trim();
                const tipo = inputs[6]?.value?.trim();
                const diasRaw = inputs[7]?.value?.trim();

                const fechaDesde = this.convertirFecha(fechaDesdeRaw);
                const fechaHasta = this.convertirFecha(fechaHastaRaw);
                const dias = this.convertirDias(diasRaw);

                if (!folio) {
                    errores.push(`Fila ${i + 1}: Folio requerido`);
                } else if (!numeroEmpleado) {
                    errores.push(`Fila ${i + 1}: Número de empleado requerido`);
                } else if (!fechaDesde) {
                    errores.push(`Fila ${i + 1}: Fecha desde inválida: "${fechaDesdeRaw}"`);
                } else if (!fechaHasta) {
                    errores.push(`Fila ${i + 1}: Fecha hasta inválida: "${fechaHastaRaw}"`);
                } else if (!claveTipo) {
                    errores.push(`Fila ${i + 1}: Clave de tipo requerida`);
                } else if (!tipo) {
                    errores.push(`Fila ${i + 1}: Tipo de incapacidad requerido`);
                } else {
                    datos.push({
                        folio: folio,
                        numeroEmpleado: numeroEmpleado,
                        fechaDesde: fechaDesde,
                        fechaHasta: fechaHasta,
                        claveTipo: claveTipo,
                        tipo: tipo,
                        dias: dias || null
                    });
                }
            }

            return { datos, errores };
        }

        // ========== PROCESAR EXCEL ==========
        async procesarArchivo() {
            if (!this.archivoSeleccionado) {
                this.mostrarAlerta('Por favor seleccione un archivo', 'warning');
                return;
            }

            if (this.procesando) return;

            this.procesando = true;
            this.mostrarLoading(true);
            this.resultados = { exitosos: 0, errores: 0, detalle: [] };

            try {
                const incapacidades = await this.leerExcelConSheetJS(this.archivoSeleccionado);
                await this.procesarRegistros(incapacidades);
            } catch (error) {
                console.error('Error:', error);
                this.mostrarAlerta(error.message || 'Error al procesar el archivo', 'error');
            } finally {
                this.procesando = false;
                this.mostrarLoading(false);
                this.limpiarArchivo();
            }
        }

        // ========== PROCESAR CARGA DE TABLA ==========
        async procesarCarga() {
            if (this.procesando) return;

            const filas = document.querySelectorAll('#incapacidades-pasteTableBody tr');
            const { datos, errores } = this.validarDatosTabla(filas);

            if (errores.length > 0) {
                this.mostrarAlerta(`Errores de validación:\n${errores.slice(0, 5).join('\n')}${errores.length > 5 ? `\n... y ${errores.length - 5} más` : ''}`, 'error');
                return;
            }

            if (datos.length === 0) {
                this.mostrarAlerta('No hay datos válidos para procesar', 'warning');
                return;
            }

            await this.procesarRegistros(datos);
        }

        // ========== PROCESAR REGISTROS (COMÚN PARA EXCEL Y TABLA) ==========
        async procesarRegistros(registros) {
            this.procesando = true;
            this.mostrarLoading(true);
            this.resultados = { exitosos: 0, errores: 0, detalle: [] };
            this.currentProgress = { total: registros.length, procesados: 0 };

            const token = document.querySelector('input[name="_token"]')?.value || '';

            for (let i = 0; i < registros.length; i++) {
                const incapacidad = registros[i];

                try {
                    const response = await fetch(`${this.apiUrl}/incapacidades/masivo`, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'X-CSRF-TOKEN': token,
                            'Accept': 'application/json'
                        },
                        body: JSON.stringify({
                            folio: incapacidad.folio,
                            numEmpleado: incapacidad.numeroEmpleado,
                            fechaDesde: incapacidad.fechaDesde,
                            fechaHasta: incapacidad.fechaHasta,
                            claveIncapacidad: incapacidad.claveTipo,
                            incapacidad: incapacidad.tipo,
                            dias: incapacidad.dias
                        })
                    });

                    const result = await response.json();

                    if (response.ok && result.success) {
                        this.resultados.exitosos++;
                        this.resultados.detalle.push({
                            folio: incapacidad.folio,
                            empleado: incapacidad.numeroEmpleado,
                            fechaDesde: this.formatearFecha(incapacidad.fechaDesde),
                            fechaHasta: this.formatearFecha(incapacidad.fechaHasta),
                            claveTipo: incapacidad.claveTipo,
                            tipo: incapacidad.tipo,
                            dias: incapacidad.dias,
                            status: 'exitoso',
                            message: result.message || 'Incapacidad creada correctamente'
                        });
                    } else {
                        this.resultados.errores++;
                        this.resultados.detalle.push({
                            folio: incapacidad.folio,
                            empleado: incapacidad.numeroEmpleado,
                            fechaDesde: this.formatearFecha(incapacidad.fechaDesde),
                            fechaHasta: this.formatearFecha(incapacidad.fechaHasta),
                            claveTipo: incapacidad.claveTipo,
                            tipo: incapacidad.tipo,
                            dias: incapacidad.dias,
                            status: 'error',
                            message: result.message || result.mensaje || 'Error al procesar'
                        });
                    }
                } catch (error) {
                    this.resultados.errores++;
                    this.resultados.detalle.push({
                        folio: incapacidad.folio,
                        empleado: incapacidad.numeroEmpleado,
                        fechaDesde: this.formatearFecha(incapacidad.fechaDesde),
                        fechaHasta: this.formatearFecha(incapacidad.fechaHasta),
                        claveTipo: incapacidad.claveTipo,
                        tipo: incapacidad.tipo,
                        dias: incapacidad.dias,
                        status: 'error',
                        message: error.message || 'Error de conexión'
                    });
                }

                this.currentProgress.procesados = i + 1;
                this.actualizarProgreso(this.currentProgress.procesados, this.currentProgress.total);
            }

            this.mostrarResultados();
            this.procesando = false;
            this.mostrarLoading(false);
        }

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
                                    <th>Folio</th>
                                    <th>Empleado</th>
                                    <th>Fecha Desde</th>
                                    <th>Fecha Hasta</th>
                                    <th>Clave Tipo</th>
                                    <th style="width: 70px;">Días</th>
                                    <th style="width: 90px;">Estado</th>
                                    <th>Mensaje</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${this.resultados.detalle.map((d, index) => `
                                    <tr>
                                        <td style="text-align: center;">${index + 1}</td>
                                        <td><strong>${this.escapeHtml(d.folio)}</strong></td>
                                        <td>${this.escapeHtml(d.empleado)}</td>
                                        <td>${this.escapeHtml(d.fechaDesde)}</td>
                                        <td>${this.escapeHtml(d.fechaHasta)}</td>
                                        <td>${this.escapeHtml(d.claveTipo)}</td>
                                        <td style="text-align: center;">${this.escapeHtml(d.dias)}</td>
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
                title: '<span style="font-size: 24px;">📊 Reporte de Carga Masiva de Incapacidades</span>',
                html: html,
                width: '1400px',
                showConfirmButton: true,
                showCloseButton: true,
                confirmButtonText: '<i class="fas fa-check-circle"></i> Finalizar',
                confirmButtonColor: '#3085d6',
                backdrop: true,
                allowOutsideClick: false,
                willClose: () => {
                    const tbody = document.getElementById('incapacidades-pasteTableBody');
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
            const headers = ['FOLIO', 'NUMERO_EMPLEADO', 'FECHA_DESDE', 'FECHA_HASTA', 'CLAVE_TIPO_INCAPACIDAD', 'TIPO_INCAPACIDAD', 'DIAS'];
            const ejemplos = [
                ['INC001', '830', '01-01-2026', '15-01-2026', 'ENF', 'Enfermedad General', '15']
            ];

            // Construir contenido CSV
            let contenido = headers.join(',') + '\n';
            ejemplos.forEach(ejemplo => {
                contenido += ejemplo.join(',') + '\n';
            });

            // Crear y descargar archivo
            const blob = new Blob(["\uFEFF" + contenido], { type: 'text/csv;charset=utf-8;' });
            const link = document.createElement('a');
            const url = URL.createObjectURL(blob);
            const fecha = new Date().toISOString().slice(0, 10);

            link.href = url;
            link.setAttribute('download', `plantilla_incapacidades_${fecha}.csv`);
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            URL.revokeObjectURL(url);

            this.mostrarAlerta('Plantilla CSV descargada correctamente', 'success');
        }

        limpiarArchivo() {
            this.archivoSeleccionado = null;
            const fileInput = document.getElementById('incapacidades-excelInput');
            if (fileInput) fileInput.value = '';
            const fileInfo = document.getElementById('incapacidades-fileInfo');
            const fileDetails = document.getElementById('incapacidades-fileDetails');
            if (fileInfo) fileInfo.style.display = 'flex';
            if (fileDetails) fileDetails.style.display = 'none';
        }

        actualizarProgreso(procesados, total) {
            const porcentaje = (procesados / total) * 100;
            const progressBar = document.getElementById('incapacidades-progressBar');
            if (progressBar) progressBar.style.width = `${porcentaje}%`;
            const loadingText = document.getElementById('incapacidades-loadingText');
            if (loadingText) {
                loadingText.innerHTML = `Procesando... ${procesados} de ${total} (${Math.round(porcentaje)}%)`;
            }
        }

        mostrarLoading(show) {
            const loadingArea = document.getElementById('incapacidades-loadingArea');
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

    const instanciaIncapacidadesCarga = new CargaMasivaIncapacidades();

    window.incapacidadesCarga = {
        init: () => instanciaIncapacidadesCarga.init()
    };

    window.initIncapacidadesCarga = function () {
        console.log("initIncapacidadesCarga called");
        if (window.incapacidadesCarga && window.incapacidadesCarga.init) {
            window.incapacidadesCarga.init();
        }
    };

})();