// modules/prenomina/reproceso-nomina.js

(function () {
    'use strict';

    // ==================== VARIABLES PRIVADAS ====================
    let formularioProgresoAbierto = false;
    let currentProgress = {
        total: 0,
        procesados: 0,
        exitosos: 0,
        errores: 0,
        porcentaje: 0
    };
    let datosProcesar = [];
    let registrosCompletados = 0;
    let startTime = null;
    let resultadosDetalle = [];
    let stompClient = null;
    let esMiProceso = false;
    let finHandlerResolve = null;
    let procesandoFin = false;
    let alertaProgresoAjeno = false;
    let reprocesoBloqueado = false;

    // ==================== INICIALIZACIÓN ====================
    function init() {
        configurarEventos();
        inicializarTablaPegar();
    }

    function configurarEventos() {
        document.getElementById('reproceso-btnExcel')?.addEventListener('click', () => mostrarMetodo('excel'));
        document.getElementById('reproceso-btnPegar')?.addEventListener('click', () => mostrarMetodo('pegar'));
        document.getElementById('reproceso-btnProcesarExcel')?.addEventListener('click', procesarArchivoExcel);
        document.getElementById('reproceso-btnCancelarExcel')?.addEventListener('click', () => limpiarFormularioExcel());
        document.getElementById('reproceso-excelInput')?.addEventListener('change', manejarSeleccionArchivo);
        document.getElementById('reproceso-removeFile')?.addEventListener('click', eliminarArchivoSeleccionado);
        document.getElementById('reproceso-btnDescargarPlantilla')?.addEventListener('click', descargarPlantilla);
        document.getElementById('reproceso-btnProcesarPegar')?.addEventListener('click', procesarDatosPegados);
        document.getElementById('reproceso-btnCancelarPegar')?.addEventListener('click', () => mostrarMetodo('excel'));
        document.getElementById('reproceso-btnLimpiarTodo')?.addEventListener('click', limpiarTablaPegar);
        document.getElementById('reproceso-btnAgregarFila')?.addEventListener('click', () => agregarFilaTablaPegar());
        document.getElementById('reproceso-btnEliminarSeleccionadas')?.addEventListener('click', eliminarSeleccionadas);
        document.getElementById('reproceso-btnEliminarTodas')?.addEventListener('click', limpiarTablaPegar);
        document.getElementById('reproceso-selectAll')?.addEventListener('change', seleccionarTodasFilas);

        const tablaBody = document.getElementById('reproceso-pasteTableBody');
        if (tablaBody) {
            tablaBody.addEventListener('paste', manejarPegadoExcel);
        }

        document.getElementById('reproceso-closeModalDetalle')?.addEventListener('click', () => cerrarModal('reproceso-modalDetalle'));
        document.getElementById('reproceso-cerrarDetalle')?.addEventListener('click', () => cerrarModal('reproceso-modalDetalle'));
        document.getElementById('reproceso-closeModalError')?.addEventListener('click', () => cerrarModal('reproceso-modalError'));
        document.getElementById('reproceso-cerrarError')?.addEventListener('click', () => cerrarModal('reproceso-modalError'));
    }

    function mostrarMetodo(metodo) {
        const seccionExcel = document.getElementById('reproceso-metodoExcel');
        const seccionPegar = document.getElementById('reproceso-metodoCopypaste');
        const btnExcel = document.getElementById('reproceso-btnExcel');
        const btnPegar = document.getElementById('reproceso-btnPegar');

        if (metodo === 'excel') {
            seccionExcel.style.display = 'block';
            seccionPegar.style.display = 'none';
            btnExcel.classList.remove('btn-info');
            btnExcel.classList.add('btn-primary');
            btnPegar.classList.remove('btn-primary');
            btnPegar.classList.add('btn-info');
        } else {
            seccionExcel.style.display = 'none';
            seccionPegar.style.display = 'block';
            btnPegar.classList.remove('btn-info');
            btnPegar.classList.add('btn-primary');
            btnExcel.classList.remove('btn-primary');
            btnExcel.classList.add('btn-info');
        }
    }

    // ==================== FUNCIONES PARA EXCEL ====================
    function manejarSeleccionArchivo(event) {
        const file = event.target.files[0];
        if (!file) return;

        const extension = '.' + file.name.split('.').pop().toLowerCase();
        if (!['.xlsx', '.xls', '.csv'].includes(extension)) {
            mostrarErrorModal('Formato no permitido. Use .xlsx, .xls o .csv');
            eliminarArchivoSeleccionado();
            return;
        }

        const fileInfo = document.getElementById('reproceso-fileInfo');
        const fileDetails = document.getElementById('reproceso-fileDetails');
        const fileName = document.getElementById('reproceso-fileName');
        const fileSize = document.getElementById('reproceso-fileSize');

        fileInfo.style.display = 'none';
        fileDetails.style.display = 'flex';
        fileName.textContent = file.name;
        fileSize.textContent = `(${(file.size / 1024).toFixed(2)} KB)`;
    }

    function eliminarArchivoSeleccionado() {
        const fileInput = document.getElementById('reproceso-excelInput');
        const fileInfo = document.getElementById('reproceso-fileInfo');
        const fileDetails = document.getElementById('reproceso-fileDetails');

        fileInput.value = '';
        fileInfo.style.display = 'flex';
        fileDetails.style.display = 'none';
    }

    function limpiarFormularioExcel() {
        eliminarArchivoSeleccionado();
    }

    async function procesarArchivoExcel() {
        const fileInput = document.getElementById('reproceso-excelInput');
        const file = fileInput.files[0];

        if (!file) {
            mostrarErrorModal('Por favor seleccione un archivo');
            return;
        }

        mostrarLoading(true, 'Leyendo archivo Excel...');

        try {
            const data = await leerExcelConSheetJS(file);

            if (!data || data.length === 0) {
                throw new Error('El archivo no contiene datos');
            }

            const datosValidados = validarYConvertirDatos(data);

            if (datosValidados.length === 0) {
                throw new Error('No hay datos válidos para procesar');
            }

            datosProcesar = datosValidados;
            confirmarYProcesar(datosProcesar);

        } catch (error) {
            console.error('Error:', error);
            mostrarErrorModal(error.message || 'Error al procesar el archivo');
        } finally {
            mostrarLoading(false);
        }
    }

    function leerExcelConSheetJS(file) {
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

                    const datos = rows.slice(1).filter(row => {
                        return row[0] && row[0].toString().trim() !== '';
                    }).map(row => {
                        return row.map(cell => {
                            if (cell === undefined || cell === null || cell === '') {
                                return '';
                            }
                            if (typeof cell === 'number') {
                                return cell.toString();
                            }
                            return cell.toString();
                        });
                    });

                    resolve(datos);
                } catch (error) {
                    reject(error);
                }
            };

            reader.onerror = function () {
                reject(new Error('Error al leer el archivo'));
            };

            reader.readAsArrayBuffer(file);
        });
    }

    function validarYConvertirDatos(rows) {
        const datos = [];
        const errores = [];

        rows.forEach((row, index) => {
            let numeroEmpleado = row[0] ? row[0].toString().trim() : '';
            let fechaInicio = row[1] ? row[1].toString().trim() : '';
            let fechaFin = row[2] ? row[2].toString().trim() : '';

            if (!numeroEmpleado) {
                errores.push(`Fila ${index + 2}: Número de empleado requerido`);
            } else if (!fechaInicio) {
                errores.push(`Fila ${index + 2}: Fecha inicio requerida`);
            } else if (!fechaFin) {
                errores.push(`Fila ${index + 2}: Fecha fin requerida`);
            } else {
                datos.push({
                    usuarios: numeroEmpleado,
                    fechaInicio: fechaInicio,
                    fechaFin: fechaFin
                });
            }
        });
        return datos;
    }

    // ==================== FUNCIONES PARA COPIAR/PEGAR ====================
    function inicializarTablaPegar() {
        const tbody = document.getElementById('reproceso-pasteTableBody');
        if (tbody && tbody.children.length === 0) {
            agregarFilaTablaPegar();
        }
        actualizarContadorFilas();
    }

    function agregarFilaTablaPegar(datos = null) {
        const tbody = document.getElementById('reproceso-pasteTableBody');
        const nuevaFila = document.createElement('tr');

        const numeroEmpleado = datos && datos[0] ? datos[0] : '';
        const fechaInicio = datos && datos[1] ? datos[1] : '';
        const fechaFin = datos && datos[2] ? datos[2] : '';

        nuevaFila.innerHTML = `
            <td class="text-center">
                <input type="checkbox" class="cell-checkbox row-checkbox" onchange="window.reprocesoNomina.actualizarContadorSeleccionadas()">
            </td>
            <td><input type="text" class="cell-input" value="${escapeHtml(numeroEmpleado)}" placeholder="Ej: 830" required></td>
            <td><input type="date" class="cell-input" value="${escapeHtml(fechaInicio)}" required></td>
            <td><input type="date" class="cell-input" value="${escapeHtml(fechaFin)}" required></td>
        `;

        tbody.appendChild(nuevaFila);
        actualizarContadorFilas();
        return nuevaFila;
    }

    function manejarPegadoExcel(event) {
        event.preventDefault();

        const clipboardData = event.clipboardData || window.clipboardData;
        const pastedData = clipboardData.getData('text');
        const rows = pastedData.split(/\r?\n/);

        if (rows.length === 0 || (rows.length === 1 && rows[0].trim() === '')) {
            return;
        }

        const targetRow = event.target.closest('tr');
        const startRowIndex = targetRow ? Array.from(targetRow.parentNode.children).indexOf(targetRow) : 0;

        const tbody = document.getElementById('reproceso-pasteTableBody');
        const filasExistentes = Array.from(tbody.children);

        for (let i = filasExistentes.length - 1; i >= startRowIndex; i--) {
            if (filasExistentes[i] !== targetRow || startRowIndex === filasExistentes.length - 1) {
                filasExistentes[i].remove();
            }
        }

        rows.forEach(row => {
            if (row.trim() === '') return;

            let cells = row.split('\t');
            if (cells.length === 1) {
                cells = row.split(',');
            }

            if (cells.length >= 3) {
                agregarFilaTablaPegar([
                    cells[0].trim(),
                    cells[1].trim(),
                    cells[2].trim()
                ]);
            }
        });

        actualizarContadorFilas();
    }

    function eliminarSeleccionadas() {
        const checkboxes = document.querySelectorAll('#reproceso-pasteTableBody .row-checkbox:checked');
        if (checkboxes.length === 0) {
            mostrarErrorModal('No hay filas seleccionadas');
            return;
        }

        checkboxes.forEach(checkbox => {
            const fila = checkbox.closest('tr');
            if (fila && document.querySelectorAll('#reproceso-pasteTableBody tr').length > 1) {
                fila.remove();
            } else if (fila) {
                const inputs = fila.querySelectorAll('.cell-input');
                inputs.forEach(input => input.value = '');
                checkbox.checked = false;
            }
        });

        actualizarContadorFilas();
        document.getElementById('reproceso-selectAll').checked = false;
    }

    function limpiarTablaPegar() {
        const tbody = document.getElementById('reproceso-pasteTableBody');
        tbody.innerHTML = '';
        agregarFilaTablaPegar();
        actualizarContadorFilas();
        document.getElementById('reproceso-selectAll').checked = false;
    }

    function seleccionarTodasFilas(event) {
        const checkboxes = document.querySelectorAll('#reproceso-pasteTableBody .row-checkbox');
        checkboxes.forEach(checkbox => {
            checkbox.checked = event.target.checked;
        });
        actualizarContadorSeleccionadas();
    }

    function actualizarContadorFilas() {
        const tbody = document.getElementById('reproceso-pasteTableBody');
        const totalRows = tbody.children.length;
        document.getElementById('reproceso-totalRows').textContent = totalRows;
        actualizarContadorSeleccionadas();
    }

    window.actualizarContadorSeleccionadas = function () {
        const checkboxes = document.querySelectorAll('#reproceso-pasteTableBody .row-checkbox:checked');
        const selectedCount = checkboxes.length;
        const selectedCountSpan = document.getElementById('reproceso-selectedCount');
        if (selectedCountSpan) {
            selectedCountSpan.innerHTML = `<i class="fas fa-check-circle me-1"></i>${selectedCount} seleccionadas`;
        }
    };

    function procesarDatosPegados() {
        const tbody = document.getElementById('reproceso-pasteTableBody');
        const filas = tbody.children;
        const datos = [];

        for (let i = 0; i < filas.length; i++) {
            const fila = filas[i];
            const inputs = fila.querySelectorAll('.cell-input');
            if (inputs.length >= 3) {
                const numeroEmpleado = inputs[0].value.trim();
                let fechaInicio = inputs[1].value.trim();
                let fechaFin = inputs[2].value.trim();

                if (numeroEmpleado && fechaInicio && fechaFin) {
                    datos.push({
                        usuarios: numeroEmpleado,
                        fechaInicio: fechaInicio,
                        fechaFin: fechaFin
                    });
                }
            }
        }

        if (datos.length === 0) {
            mostrarErrorModal('No hay datos válidos para procesar');
            return;
        }

        datosProcesar = datos;
        confirmarYProcesar(datosProcesar);
    }

    function confirmarYProcesar(datos) {
        const totalRegistros = datos.length;

        Swal.fire({
            title: 'Confirmar reproceso',
            html: `<p style="text-align: center;">📊 Total registros a procesar: <strong>${totalRegistros}</strong></p>`,
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: 'Sí, procesar',
            cancelButtonText: 'Cancelar'
        }).then((result) => {
            if (result.isConfirmed) {
                iniciarReprocesoPorFilas(datos);
            }
        });
    }

    // ==================== ALERTA DE PROGRESO AJENO ====================

    function mostrarAlertaProgresoAjeno() {
        if (alertaProgresoAjeno) return;
        alertaProgresoAjeno = true;

        Swal.fire({
            title: '⚠️ Reproceso en Curso',
            html: `
                    <div style="text-align: center;">
                        <p>Otro usuario está ejecutando un reproceso.</p>
                        <p>No puedes iniciar uno nuevo hasta que termine.</p>
                        <div style="margin: 20px 0;">
                            <div style="display: flex; justify-content: space-between; margin-bottom: 8px;">
                                <span>Progreso:</span>
                                <strong id="progresoPorcentajeAjeno">0%</strong>
                            </div>
                            <div style="background: #e9ecef; border-radius: 10px; height: 20px; overflow: hidden;">
                                <div id="progresoBarraAjeno" style="width: 0%; height: 100%; background: linear-gradient(90deg, #007bff, #00f2fe);"></div>
                            </div>
                        </div>
                    </div>
                `,
            icon: 'warning',
            confirmButtonText: 'Entendido',
            confirmButtonColor: '#3085d6',
            background: '#fff',
            allowOutsideClick: false,
            didOpen: () => {
                const titleElement = document.querySelector('.swal2-title');
                if (titleElement) titleElement.style.color = '#333';

                // ✅ Guardar el total cuando se abre la alerta
                if (currentProgress.total > 0) {
                    actualizarAlertaProgresoAjeno(0, 0, currentProgress.total);
                }
            }
        }).then(() => {
            // ✅ SOLO AQUÍ se cierra el WebSocket
            if (stompClient && stompClient.connected) {
                stompClient.disconnect();
                stompClient = null;
            }
            alertaProgresoAjeno = false;
            reprocesoBloqueado = false;
            if (formularioProgresoAbierto) {
                cerrarModalProgreso();
            }
        });
    }
    function actualizarAlertaProgresoAjeno(porcentaje, procesados, total) {
        const porcentajeSpan = document.getElementById('progresoPorcentajeAjeno');
        const barraDiv = document.getElementById('progresoBarraAjeno');
        const textoP = document.getElementById('progresoTextoAjeno');
        if (porcentajeSpan) porcentajeSpan.textContent = `${Math.round(porcentaje)}%`;
        if (barraDiv) barraDiv.style.width = `${porcentaje}%`;
        if (textoP) textoP.textContent = `${procesados || 0} / ${total || 0} registros`;
    }

    function cerrarAlertaProgresoAjeno() {
        if (alertaProgresoAjeno) {
            Swal.close();
            alertaProgresoAjeno = false;
            reprocesoBloqueado = false;
        }
    }

    // ==================== PROCESO PRINCIPAL ====================
    async function iniciarReprocesoPorFilas(datos) {
        // Calcular total de registros
        let totalRegistros = 0;
        datos.forEach(registro => {
            const dias = calcularDiasEntreFechas(registro.fechaInicio, registro.fechaFin);
            totalRegistros += dias;
        });

        currentProgress = {
            total: totalRegistros,
            procesados: 0,
            exitosos: 0,
            errores: 0,
            porcentaje: 0
        };
        resultadosDetalle = [];
        startTime = Date.now();
        registrosCompletados = 0;

        try {
            await conectarWebSocket();

            // ✅ Esperar un momento para que llegue INICIO o ERROR
            await delay(500); // Solo 500ms para dar tiempo a que llegue el primer mensaje

            // ✅ Es mi proceso, procesar registros
            for (let i = 0; i < datos.length; i++) {
                if (reprocesoBloqueado) {
                    console.log('⚠️ Reproceso bloqueado, saliendo');
                    break;  // ✅ Salir del bucle
                }
                const registro = datos[i];
                await enviarYEsperarRegistro(registro, i + 1);
            }

        } catch (error) {
            console.error('Error:', error);
            mostrarErrorModal(error.message);
        }
    }

    function delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    function calcularDiasEntreFechas(fechaInicio, fechaFin) {
        const inicio = new Date(fechaInicio);
        const fin = new Date(fechaFin);
        const diffTime = Math.abs(fin - inicio);
        return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    }

    function enviarYEsperarRegistro(registro, numeroRegistro) {
        return new Promise((resolve, reject) => {
            if (!stompClient || !stompClient.connected) {
                reject(new Error('WebSocket no conectado'));
                return;
            }

            finHandlerResolve = resolve;

            const datosEnvio = {
                inicio: registro.fechaInicio,
                fin: registro.fechaFin,
                usuarios: [registro.usuarios.toString()]
            };

            console.log(`📝 Enviando registro ${numeroRegistro}/${datosProcesar.length}:`, datosEnvio);
            stompClient.send('/app/reproceso', {}, JSON.stringify(datosEnvio));
        });
    }

    // ==================== WEBSOCKET ====================
    function conectarWebSocket() {
        return new Promise((resolve, reject) => {
            const token = obtenerToken();
            if (!token) {
                reject(new Error('No se pudo obtener el token'));
                return;
            }

            if (stompClient && stompClient.connected) {
                resolve();
                return;
            }

            const baseUrl = `${window.location.protocol}//${window.location.hostname}:8082`;
            const url = `${baseUrl}/serviciosTeemRH/api/administracion/ws-procesamiento?token=${encodeURIComponent(token)}`;

            const socket = new SockJS(url);
            stompClient = Stomp.over(socket);

            const timeoutId = setTimeout(() => {
                reject(new Error('Timeout conectando al servidor'));
            }, 10000);

            stompClient.connect({},
                () => {
                    clearTimeout(timeoutId);
                    console.log('WebSocket conectado');

                    // Canal PRIVADO para INICIO, ERROR, FIN
                    stompClient.subscribe('/user/queue/personales', (message) => {
                        try {
                            const respuesta = JSON.parse(message.body);
                            console.log('📨 [PRIVADO]', respuesta);
                            procesarMensajePrivado(respuesta);
                        } catch (e) {
                            console.error('Error parseando mensaje privado:', e);
                        }
                    });

                    // Canal PÚBLICO para PROGRESO
                    stompClient.subscribe('/topic/reproceso', (message) => {
                        try {
                            const respuesta = JSON.parse(message.body);
                            console.log('📨 [PUBLICO]', respuesta);
                            procesarMensajePublico(respuesta);
                        } catch (e) {
                            console.error('Error parseando mensaje público:', e);
                        }
                    });

                    resolve();
                },
                (error) => {
                    clearTimeout(timeoutId);
                    reject(new Error(`Error de conexión: ${error}`));
                }
            );
        });
    }

    function procesarMensajePrivado(respuesta) {
        console.log('📨 [PRIVADO]', respuesta);

        switch (respuesta.estado) {
            case 'INICIO':
                console.log('🚀 INICIO - Mi proceso comenzó');
                esMiProceso = true;

                // Abrir modal
                if (!formularioProgresoAbierto) {
                    abrirModalProgreso();
                }

                if (respuesta.datos) {
                    currentProgress.total = respuesta.datos.totalRegistros || 0;
                    actualizarModalProgreso();
                }
                break;

            case 'FIN':
                console.log('🏁 FIN recibido por canal PRIVADO');
                manejarFin(respuesta.datos);
                break;

            case 'ERROR':
                if (respuesta.datos?.codigo === 3 ||
                    respuesta.datos?.mensaje?.includes('reproceso se encuentra activo')) {
                    reprocesoBloqueado = true;
                    if (!esMiProceso && !alertaProgresoAjeno) {
                        mostrarAlertaProgresoAjeno();
                    }

                    // ✅ Resolver la promesa para que no quede esperando
                    if (finHandlerResolve) {
                        finHandlerResolve();  // ← Esto evita el timeout
                        finHandlerResolve = null;
                    }

                    if (formularioProgresoAbierto) {
                        cerrarModalProgreso();
                    }
                    esMiProceso = false;
                }
                break;
        }
    }

    function esperarInicio(timeoutMs) {
        return new Promise((resolve) => {
            const inicioTimeout = setTimeout(() => {
                // ✅ No llegó INICIO → es proceso de otro usuario
                resolve(false);
            }, timeoutMs);

            window._esperarInicioResolve = (recibido) => {
                clearTimeout(inicioTimeout);
                resolve(recibido);
            };
        });
    }

    function procesarMensajePublico(respuesta) {
        console.log('📨 [PUBLICO]', respuesta);

        // Si hay alerta de progreso ajeno abierta, actualizarla
        if (alertaProgresoAjeno && respuesta.estado === 'PROGRESO') {
            actualizarAlertaProgresoAjeno(
                respuesta.datos?.porcentaje || 0,
                respuesta.datos?.procesados || 0,
                respuesta.datos?.totalRegistros || 0
            );
            return;
        }

        // Si llega FIN del proceso ajeno
        if (alertaProgresoAjeno && respuesta.estado === 'FIN') {
            cerrarAlertaProgresoAjeno();
            Swal.fire({
                title: '🎉 ¡Listo!',
                text: 'El reproceso ha finalizado. Ya puedes iniciar el tuyo.',
                icon: 'success',
                confirmButtonText: 'Aceptar',
                timer: 3000,
                timerProgressBar: true,
                showConfirmButton: true
            });
            return;
        }

        if (respuesta.estado === 'FIN') {
            console.log('🏁 FIN recibido por canal PÚBLICO');
            manejarFin(respuesta.datos);
            return;
        }

        if (!esMiProceso) {
            console.log('Ignorando PROGRESO público (no es mi proceso)');
            return;
        }

        if (respuesta.estado === 'PROGRESO' && respuesta.datos) {
            console.log('📈 Progreso actualizado:', respuesta.datos.porcentaje + '%');

            currentProgress.procesados = respuesta.datos.procesados || 0;
            currentProgress.exitosos = respuesta.datos.exitosos || 0;
            currentProgress.errores = respuesta.datos.errores || 0;
            currentProgress.porcentaje = respuesta.datos.porcentaje || 0;

            actualizarModalProgreso();

            if (respuesta.datos.ultimoRegistroProcesado) {
                const ultimo = respuesta.datos.ultimoRegistroProcesado;
                resultadosDetalle.push({
                    numeroEmpleado: ultimo.numeroEmpleado || 'N/A',
                    fecha: ultimo.fecha || 'N/A',
                    resultado: 'PROCESADO',
                    timestamp: ultimo.timestamp || new Date().toLocaleString()
                });
                actualizarTablaResultados();
            }
        }
    }

    function manejarFin(datos) {
        if (procesandoFin) {
            console.log('⚠️ FIN ya está siendo procesado, ignorando duplicado');
            return;
        }

        procesandoFin = true;
        console.log('🏁 Procesando FIN del reproceso');

        if (esMiProceso) {
            const resumen = datos?.resumen || {};
            currentProgress.exitosos = resumen.exitosos || currentProgress.exitosos;
            currentProgress.errores = resumen.errores || currentProgress.errores;
            currentProgress.total = resumen.totalRegistros || currentProgress.total;

            // ✅ Incrementar contador
            registrosCompletados++;

            // ✅ Solo finalizar cuando todos los registros han terminado
            if (registrosCompletados === datosProcesar.length) {
                cambiarIconoProgreso(true);
                finalizarProceso();
            }

            if (finHandlerResolve) {
                finHandlerResolve();
                finHandlerResolve = null;
            }
        } else {
            console.log('FIN de otro proceso - ignorando');
        }

        if (finHandlerResolve) {
            finHandlerResolve();
            finHandlerResolve = null;
        }

        esMiProceso = false;
        procesandoFin = false;
    }
    // ==================== MODAL DE PROGRESO ====================
    function abrirModalProgreso() {
        cerrarModalEspera();

        const modalContent = `
        <div class="modal-progreso-overlay" id="modalProgresoOverlay">
            <div class="modal-progreso-container">
                <div class="modal-progreso-header">
                    <h3><i class="fas fa-spinner fa-pulse" id="progresoIcon"></i> Reproceso en Progreso</h3>
                    <button class="modal-progreso-close" onclick="window.cerrarModalProgreso()">&times;</button>
                </div>
                <div class="modal-progreso-body">
                    <div class="progreso-stats">
                        <div class="stats-grid" style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-bottom: 20px;">
                            <div class="stat-card" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 10px; border-radius: 10px; text-align: center; color: white;">
                                <div class="stat-icon"><i class="fas fa-tasks" style="font-size: 20px;"></i></div>
                                <div class="stat-info">
                                    <span class="stat-label" style="display: block; font-size: 11px; opacity: 0.9;">Procesados</span>
                                    <span class="stat-value" id="progresoProcesados" style="font-size: 22px; font-weight: bold;">0</span>
                                    <span style="font-size: 11px;"> / <span id="progresoTotal">0</span></span>
                                </div>
                            </div>
                            <div class="stat-card" style="background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%); padding: 10px; border-radius: 10px; text-align: center; color: white;">
                                <div class="stat-icon"><i class="fas fa-check-circle" style="font-size: 20px;"></i></div>
                                <div class="stat-info">
                                    <span class="stat-label" style="display: block; font-size: 11px; opacity: 0.9;">Exitosos</span>
                                    <span class="stat-value" id="progresoExitosos" style="font-size: 22px; font-weight: bold;">0</span>
                                </div>
                            </div>
                            <div class="stat-card" style="background: linear-gradient(135deg, #eb3349 0%, #f45c43 100%); padding: 10px; border-radius: 10px; text-align: center; color: white;">
                                <div class="stat-icon"><i class="fas fa-exclamation-triangle" style="font-size: 20px;"></i></div>
                                <div class="stat-info">
                                    <span class="stat-label" style="display: block; font-size: 11px; opacity: 0.9;">Errores</span>
                                    <span class="stat-value" id="progresoErrores" style="font-size: 22px; font-weight: bold;">0</span>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="progress-bar-container">
                        <div class="progress-bar" id="progresoBarra" style="width: 0%"></div>
                    </div>
                    <div class="tabla-resultados-container">
                        <table class="table-resultados">
                            <thead>
                                <tr>
                                    <th>#</th>
                                    <th>Empleado</th>
                                    <th>Fechas</th>
                                    <th>Fecha y Hora</th>
                                    <th>Estado</th>
                                </tr>
                            </thead>
                            <tbody id="progresoResultadosBody"></tbody>
                        </table>
                    </div>
                </div>
                <div class="modal-progreso-footer">
                    <button class="btn-modal btn-modal-secondary" onclick="window.cerrarModalProgreso()">Cerrar</button>
                </div>
            </div>
        </div>
    `;

        if (!document.getElementById('modalProgresoStyles')) {
            const styles = document.createElement('style');
            styles.id = 'modalProgresoStyles';
            styles.textContent = `
                .modal-progreso-overlay {
                    position: fixed;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    background: rgba(0,0,0,0.6);
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    z-index: 10000;
                }
                .modal-progreso-container {
                    background: var(--light);
                    border-radius: 12px;
                    width: 90%;
                    max-width: 750px;
                    max-height: 85vh;
                    display: flex;
                    flex-direction: column;
                    box-shadow: 0 20px 40px rgba(0,0,0,0.2);
                }
                .modal-progreso-header {
                    padding: 18px 24px;
                    border-bottom: 2px solid #ff613c;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    background: linear-gradient(135deg, #231f20 0%, #3832ec 100%);
                    border-radius: 12px 12px 0 0;
                }
                .modal-progreso-header h3 {
                    margin: 0;
                    color: var(--light);
                    font-size: 1.25rem;
                    font-weight: 600;
                }
                .modal-progreso-header h3 i {
                    color: #ff613c;
                    margin-right: 10px;
                }
                .modal-progreso-close {
                    background: rgba(255,255,255,0.1);
                    border: none;
                    font-size: 24px;
                    cursor: pointer;
                    color: var(--light);
                    width: 32px;
                    height: 32px;
                    border-radius: 50%;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }
                .modal-progreso-close:hover {
                    background: #ff613c;
                }
                .modal-progreso-body {
                    padding: 24px;
                    flex: 1;
                    overflow-y: auto;
                    background: var(--light);
                }
                .progreso-stats {
                    margin-bottom: 20px;
                }
                .progress-bar-container {
                    background: var(--light);
                    border-radius: 10px;
                    height: 20px;
                    margin-bottom: 20px;
                    overflow: hidden;
                }
                .progress-bar {
                    background: linear-gradient(90deg, #ff613c 0%, #3832ec 100%);
                    height: 100%;
                    width: 0%;
                    transition: width 0.3s ease;
                    border-radius: 10px;
                }
                .tabla-resultados-container {
                    max-height: 300px;
                    overflow-y: auto;
                    border: 1px solid var(--light);
                    border-radius: 10px;
                    background: var(--light);
                }
                .table-resultados {
                    width: 100%;
                    border-collapse: collapse;
                    font-size: 13px;
                }
                .table-resultados th {
                    padding: 12px;
                    text-align: left;
                    background: #e9ecef !important; 
                    border-bottom: 2px solid #ff613c;
                    font-weight: 600;
                    color: #231f20;
                    position: sticky;
                    top: 0;
                    z-index: 10;
                }
                .table-resultados td {
                    padding: 10px 12px;
                    text-align: left;
                    border-bottom: 1px solid var(--light);
                    color: #231f20;
                    background: var(--light);
                }
                .table-resultados tr:hover td {
                    background: rgba(56, 50, 236, 0.05);
                }
                .badge-exitoso {
                    display: inline-block;
                    padding: 4px 8px;
                    border-radius: 12px;
                    font-size: 11px;
                    font-weight: 600;
                    background: rgba(40, 167, 69, 0.15);
                    color: #28a745;
                }
                .badge-error {
                    display: inline-block;
                    padding: 4px 8px;
                    border-radius: 12px;
                    font-size: 11px;
                    font-weight: 600;
                    background: rgba(220, 53, 69, 0.15);
                    color: #dc3545;
                }
                .modal-progreso-footer {
                    padding: 16px 24px;
                    border-top: 1px solid var(--light);
                    text-align: right;
                    background: var(--light);
                    border-radius: 0 0 12px 12px;
                }
                .btn-modal-secondary {
                    background: #6c757d;
                    color: white;
                    padding: 8px 20px;
                    border: none;
                    border-radius: 8px;
                    cursor: pointer;
                }
                .btn-modal-secondary:hover {
                    background: #5a6268;
                }
                #reproceso-pasteTableBody .cell-input {
                    background: var(--light);
                    color: #231f20;
                    border: 1px solid var(--light);
                    padding: 6px 8px;
                    border-radius: 4px;
                    width: 100%;
                }
                .cell-checkbox {
                    width: 18px;
                    height: 18px;
                    cursor: pointer;
                }
            `;
            document.head.appendChild(styles);
        }

        const existingModal = document.getElementById('modalProgresoOverlay');
        if (existingModal) {
            existingModal.remove();
        }

        document.body.insertAdjacentHTML('beforeend', modalContent);
        formularioProgresoAbierto = true;
    }

    function actualizarModalProgreso() {
        const porcentaje = currentProgress.total > 0
            ? (currentProgress.procesados / currentProgress.total) * 100
            : currentProgress.porcentaje;

        if (document.getElementById('modalProgresoOverlay')) {
            const barra = document.getElementById('progresoBarra');
            const procesadosElem = document.getElementById('progresoProcesados');
            const exitososElem = document.getElementById('progresoExitosos');
            const erroresElem = document.getElementById('progresoErrores');
            const totalElem = document.getElementById('progresoTotal');

            if (barra) barra.style.width = `${porcentaje}%`;
            if (procesadosElem) procesadosElem.textContent = currentProgress.procesados;
            if (exitososElem) exitososElem.textContent = currentProgress.exitosos;
            if (erroresElem) erroresElem.textContent = currentProgress.errores;
            if (totalElem) totalElem.textContent = currentProgress.total;
        }
    }

    function actualizarTablaResultados() {
        const tbody = document.getElementById('progresoResultadosBody');
        if (!tbody) return;

        tbody.innerHTML = '';

        resultadosDetalle.forEach((resultado, index) => {
            const row = document.createElement('tr');
            const esExitoso = resultado.resultado === 'EXITOSO' ||
                resultado.resultado === 'PROCESADO' ||
                resultado.resultado === 'Procesado';

            const estadoBadge = esExitoso
                ? '<span class="badge-exitoso">✅ Procesado</span>'
                : '<span class="badge-error">❌ Error</span>';

            const timestamp = resultado.timestamp || new Date().toLocaleString();

            row.innerHTML = `
                <td style="padding: 10px;"><strong>${index + 1}</strong></td>
                <td style="padding: 10px;">${escapeHtml(resultado.numeroEmpleado)}</td>
                <td style="padding: 10px; font-size: 11px;">${escapeHtml(resultado.fecha || 'N/A')}</td>
                <td style="padding: 10px; font-size: 11px;">${escapeHtml(timestamp)}</td>
                <td style="padding: 10px;">${estadoBadge}</td>
            `;
            tbody.appendChild(row);
        });

        const container = document.querySelector('.tabla-resultados-container');
        if (container) {
            container.scrollTop = container.scrollHeight;
        }
    }

    function cerrarModalProgreso() {
        const modal = document.getElementById('modalProgresoOverlay');
        if (modal) {
            modal.remove();
        }
        formularioProgresoAbierto = false;
    }

    window.cerrarModalProgreso = function () {
        if (stompClient && stompClient.connected) {
            stompClient.disconnect();
            stompClient = null;
        }
        cerrarModalProgreso();
    };

    // ==================== MODAL DE ESPERA (OTRO PROCESO ACTIVO) - YA NO SE USA ====================
    // Se mantiene por compatibilidad pero no se usa activamente
    function abrirModalEspera() {
        // Ya no se usa, se reemplaza por SweetAlert
    }

    function actualizarModalEspera() {
        // Ya no se usa
    }

    function cerrarModalEspera() {
        const modal = document.getElementById('modalEsperaOverlay');
        if (modal) {
            modal.remove();
        }
    }

    // ==================== FINALIZAR PROCESOS ====================
    function finalizarProceso() {
        const tiempoTotal = ((Date.now() - startTime) / 1000).toFixed(2);

        const empleadosUnicos = new Map();
        resultadosDetalle.forEach(r => {
            if (!empleadosUnicos.has(r.numeroEmpleado)) {
                empleadosUnicos.set(r.numeroEmpleado, { resultado: r.resultado });
            } else {
                const existente = empleadosUnicos.get(r.numeroEmpleado);
                if (r.resultado === 'ERROR' && existente.resultado !== 'ERROR') {
                    existente.resultado = 'ERROR';
                }
            }
        });

        const exitososEmpleados = Array.from(empleadosUnicos.values()).filter(r => r.resultado !== 'ERROR').length;
        const erroresEmpleados = Array.from(empleadosUnicos.values()).filter(r => r.resultado === 'ERROR').length;
        const totalEmpleados = datosProcesar.length;

        cambiarIconoProgreso(true);
        cerrarModalProgreso();

        let icono = 'success';
        let titulo = '¡Reproceso Completado!';

        if (erroresEmpleados > 0 && exitososEmpleados > 0) {
            icono = 'warning';
            titulo = 'Reproceso con Advertencias';
        } else if (erroresEmpleados === totalEmpleados && totalEmpleados > 0) {
            icono = 'error';
            titulo = 'Error en el Reproceso';
        }

        Swal.fire({
            title: titulo,
            html: `
                <div style="text-align: center;">
                    <div style="background: ${exitososEmpleados > 0 ? '#d4edda' : '#f8d7da'}; padding: 15px; border-radius: 8px;">
                        <p><strong>✅ Empleados exitosos:</strong> ${exitososEmpleados}</p>
                        <p><strong>❌ Empleados con error:</strong> ${erroresEmpleados}</p>
                        <p><strong>📊 Total empleados:</strong> ${totalEmpleados}</p>
                        <p><strong>⏱️ Tiempo total:</strong> ${tiempoTotal} segundos</p>
                    </div>
                </div>
            `,
            icon: icono,
            confirmButtonText: 'Cerrar'
        });

        // ✅ Cerrar conexión solo al final
        if (stompClient && stompClient.connected) {
            stompClient.disconnect();
            stompClient = null;
        }

        // ✅ Resetear contador
        registrosCompletados = 0;
    }

    function mostrarErrorReprocesoActivo(datos) {
        // Ya no se usa, reemplazado por mostrarAlertaProgresoAjeno
    }

    function cambiarIconoProgreso(completado) {
        const icono = document.getElementById('progresoIcon');
        if (icono) {
            if (completado) {
                icono.className = 'fas fa-check-circle';
                icono.style.color = '#28a745';
                icono.style.animation = 'none';
            } else {
                icono.className = 'fas fa-spinner fa-pulse';
                icono.style.color = '#ff613c';
            }
        }
    }

    // ==================== FUNCIONES UTILITARIAS ====================
    function obtenerToken() {
        let token = document.querySelector('meta[name="micro-token"]')?.content;
        if (token && token.startsWith('Bearer ')) {
            token = token.substring(7);
        }
        return token;
    }

    function mostrarLoading(mostrar, texto = 'Procesando...') {
        const loadingArea = document.getElementById('reproceso-loadingArea');
        const loadingText = document.getElementById('reproceso-loadingText');

        if (loadingArea) {
            loadingArea.style.display = mostrar ? 'flex' : 'none';
        }
        if (loadingText && texto) {
            loadingText.textContent = texto;
        }
    }

    function mostrarErrorModal(mensaje) {
        const errorContent = document.getElementById('reproceso-errorContent');
        if (errorContent) {
            errorContent.innerHTML = `<div class="alert alert-danger mb-0">${mensaje}</div>`;
        }
        const modal = document.getElementById('reproceso-modalError');
        if (modal) modal.style.display = 'flex';
    }

    function cerrarModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) modal.style.display = 'none';
    }

    function escapeHtml(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    function descargarPlantilla() {
        const headers = ['NUM_EMPLEADO', 'FECHA_INICIO', 'FECHA_FIN'];
        const ejemplos = [
            ['830', '01-01-2026', '15-01-2026'],
            ['1056', '01-01-2026', '15-01-2026']
        ];

        let contenido = headers.join(',') + '\n';
        ejemplos.forEach(ejemplo => {
            contenido += ejemplo.join(',') + '\n';
        });

        const blob = new Blob([contenido], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);

        link.href = url;
        link.setAttribute('download', `plantilla_registros_${new Date().toISOString().slice(0, 10)}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }

    window.volverAListaReproceso = function () {
        if (stompClient && stompClient.connected) {
            stompClient.disconnect();
            stompClient = null;
        }
        cerrarModalProgreso();
        cerrarModalEspera();
        cerrarAlertaProgresoAjeno();
    };

    window.reprocesoNomina = {
        init: init,
        actualizarContadorSeleccionadas: window.actualizarContadorSeleccionadas
    };

    window.initReprocesoNomina = function () {
        if (window.reprocesoNomina && window.reprocesoNomina.init) {
            window.reprocesoNomina.init();
        }
    };

})();