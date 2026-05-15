// modules/prenomina/reproceso.js

(function () {
    'use strict';

    // ==================== VARIABBLES PRIVADAS ====================
    let empleadosSeleccionados = [];
    let puestosSeleccionados = [];
    let agrupacionesSeleccionadas = [];
    let hayErrorActivo = false;
    let paginaActual = 0;
    let totalPaginas = 1;
    let busquedaActual = '';
    let tablaEmpleadosReproceso = null;
    let tipoSeleccionActual = 'empleados';
    let stompClient = null;
    let formularioProgresoAbierto = false;
    let esMiProceso = false;
    let procesandoFin = false;
    let alertaProgresoAjeno = null;
    let currentProgress = {
        total: 0,
        procesados: 0,
        exitosos: 0,
        errores: 0,
        porcentaje: 0,
        totalEmpleados: 0
    };

    // ==================== NUEVAS VARIABLES PARA DETECTOR ====================
    let ultimoMensajeRecibido = Date.now();
    let detectorInterval = null;
    let alertaReconexionVisible = false;

    // ==================== FUNCIONES PRIVADAS ====================

    function limpiarTablaResultados() {
        const tbody = document.getElementById('resultadosTbody');
        if (tbody) {
            tbody.innerHTML = '';
        }
    }

    function mostrarLoading(mostrar) {
        const loading = document.getElementById('reprocesoLoading');
        if (loading) loading.style.display = mostrar ? 'flex' : 'none';
    }

    function escapeHtml(text) {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // ==================== FUNCIONES UI ====================

    function actualizarTotalesIniciales(datos) {
        const titleSpan = document.getElementById('selectedPrenominaTitle');
        if (titleSpan) {
            titleSpan.innerHTML = `
                <i class="fas fa-chart-line"></i> 
                Reprocesando: ${datos.totalEmpleados || 0} empleados | 
                ${datos.totalRegistros || 0} registros
            `;
        }

        const totalCount = document.getElementById('totalCount');
        if (totalCount) {
            totalCount.textContent = datos.totalRegistros || 0;
        }

        const periodoInfo = document.getElementById('periodoInfo');
        if (periodoInfo) {
            periodoInfo.innerHTML = `
                <i class="fas fa-calendar-alt"></i> 
                Período: ${datos.fechaInicio || ''} al ${datos.fechaFin || ''}
            `;
        }
    }

    function actualizarBarraProgreso(porcentaje) {
        const progressBar = document.getElementById('progressBar');
        const progressText = document.getElementById('progressText');

        if (progressBar) {
            progressBar.style.width = `${porcentaje}%`;
            progressBar.setAttribute('aria-valuenow', porcentaje);

            if (porcentaje >= 100) {
                progressBar.style.backgroundColor = '#28a745';
            } else if (porcentaje >= 75) {
                progressBar.style.backgroundColor = '#17a2b8';
            } else if (porcentaje >= 50) {
                progressBar.style.backgroundColor = '#ffc107';
            } else {
                progressBar.style.backgroundColor = '#007bff';
            }
        }

        if (progressText) {
            progressText.textContent = `${Math.round(porcentaje)}%`;
        }
    }

    function actualizarContadores() {
        const procesadosCount = document.getElementById('procesadosCount');
        if (procesadosCount) {
            procesadosCount.textContent = currentProgress.procesados || 0;
        }

        const exitososCount = document.getElementById('exitososCount');
        if (exitososCount) {
            exitososCount.textContent = currentProgress.exitosos || 0;
        }

        const erroresCount = document.getElementById('erroresCount');
        if (erroresCount) {
            erroresCount.textContent = currentProgress.errores || 0;
        }

        const tasaExito = currentProgress.procesados > 0
            ? ((currentProgress.exitosos / currentProgress.procesados) * 100).toFixed(1)
            : 0;

        const tasaExitoElement = document.getElementById('tasaExito');
        if (tasaExitoElement) {
            tasaExitoElement.textContent = `${tasaExito}%`;

            if (tasaExito >= 95) {
                tasaExitoElement.style.color = '#28a745';
            } else if (tasaExito >= 80) {
                tasaExitoElement.style.color = '#ffc107';
            } else {
                tasaExitoElement.style.color = '#dc3545';
            }
        }
    }

    function actualizarUltimoRegistro(registro) {
        const ultimoRegistroDiv = document.getElementById('ultimoRegistro');
        if (ultimoRegistroDiv && registro) {
            ultimoRegistroDiv.innerHTML = `
                <div style="display: flex; align-items: center; gap: 10px;">
                    <i class="fas fa-user-check" style="color: #28a745;"></i>
                    <span>
                        <strong>${escapeHtml(registro.nombreEmpleado || '')}</strong> 
                        (${escapeHtml(registro.numeroEmpleado || '')}) - 
                        Fecha: ${registro.fecha || ''}
                        <br><small>${registro.timestamp || ''}</small>
                    </span>
                </div>
            `;
        }
    }

    function mostrarResumenFinal(datos) {
        const resumen = datos?.resumen || {};
        const total = resumen.totalRegistros || currentProgress.total;
        const exitosos = resumen.exitosos || currentProgress.exitosos;
        const errores = resumen.errores || currentProgress.errores;
        const tasaExito = total > 0 ? ((exitosos / total) * 100).toFixed(1) : 0;

        Swal.fire({
            title: '¡Reproceso Completado!',
            html: `
                <div style="text-align: left;">
                    <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 15px; margin-bottom: 20px;">
                        <div style="background: #d4edda; padding: 10px; border-radius: 8px; text-align: center;">
                            <div style="font-size: 28px; font-weight: bold; color: #155724;">✅ ${exitosos}</div>
                            <div style="font-size: 12px; color: #155724;">Registros Exitosos</div>
                        </div>
                        <div style="background: #f8d7da; padding: 10px; border-radius: 8px; text-align: center;">
                            <div style="font-size: 28px; font-weight: bold; color: #721c24;">❌ ${errores}</div>
                            <div style="font-size: 12px; color: #721c24;">Registros con Error</div>
                        </div>
                    </div>
                    <div style="background: #e7f3ff; padding: 10px; border-radius: 8px; text-align: center; margin-bottom: 15px;">
                        <div style="font-size: 24px; font-weight: bold; color: #004085;">📊 ${tasaExito}%</div>
                        <div style="font-size: 12px; color: #004085;">Tasa de Éxito</div>
                    </div>
                    <hr style="margin: 15px 0;">
                    <p><strong>📝 Resumen General:</strong></p>
                    <ul style="margin: 0; padding-left: 20px;">
                        <li>Total registros: ${total}</li>
                        <li>Procesados: ${resumen.procesados || total}</li>
                        <li>Fecha final: ${resumen.timestamp || new Date().toLocaleString()}</li>
                    </ul>
                </div>
            `,
            icon: 'success',
            confirmButtonText: 'Aceptar',
            allowOutsideClick: false,
            allowEscapeKey: false
        }).then(() => {
            formularioProgresoAbierto = false;
            esMiProceso = false;

            if (detectorInterval) clearInterval(detectorInterval);
            detectorInterval = null;

            if (stompClient && stompClient.connected) {
                stompClient.disconnect();
            }

            stompClient = null;
            restaurarVistaPrincipal();
        });
    }

    // ==================== FUNCIONES PARA CAMBIAR ENTRE VISTAS ====================

    function abrirTemplateProgreso() {
        console.log('📂 Abriendo template de progreso');

        const template = document.getElementById('templateProgresoReproceso');
        const detailContent = document.getElementById('prenominaDetailContent');

        if (template && detailContent && !formularioProgresoAbierto) {
            formularioProgresoAbierto = true;
            detailContent.innerHTML = template.innerHTML;

            currentProgress = {
                total: 0,
                procesados: 0,
                exitosos: 0,
                errores: 0,
                porcentaje: 0,
                totalEmpleados: 0
            };

            const prenominaGrid = document.getElementById('prenomina-cards');
            const prenominaContent = document.getElementById('prenominaContent');

            if (prenominaGrid) prenominaGrid.style.display = 'none';
            if (prenominaContent) prenominaContent.style.display = 'block';

            actualizarBarraProgreso(0);
            actualizarContadores();
            limpiarTablaResultados();

            const progresoActions = document.getElementById('progresoActions');
            if (progresoActions) progresoActions.style.display = 'none';

            console.log('✅ Template de progreso abierto correctamente');
        }
        configurarEventosProgreso();
    }

    function configurarEventos() {
        console.log('Configurando eventos de Reproceso');

        setTimeout(() => {
            const hoy = new Date();
            const hace30Dias = new Date();
            hace30Dias.setDate(hoy.getDate() - 30);

            const fechaDesde = document.getElementById('FechaDesde');
            const fechaHasta = document.getElementById('FechaHasta');

            if (fechaDesde && !fechaDesde.value) fechaDesde.value = hace30Dias.toISOString().split('T')[0];
            if (fechaHasta && !fechaHasta.value) fechaHasta.value = hoy.toISOString().split('T')[0];

            const busquedaSelect = document.getElementById('Busqueda');
            if (busquedaSelect) {
                const newSelect = busquedaSelect.cloneNode(true);
                busquedaSelect.parentNode.replaceChild(newSelect, busquedaSelect);
                newSelect.addEventListener('change', cambiarTipoBusqueda);
                cambiarTipoBusqueda();
            }

            const btnLimpiar = document.getElementById('bt_all_FF');
            if (btnLimpiar) {
                const newBtn = btnLimpiar.cloneNode(true);
                btnLimpiar.parentNode.replaceChild(newBtn, btnLimpiar);
                newBtn.addEventListener('click', limpiarSeleccionCompleta);
            }

            const btnProcesar = document.getElementById('btnProcesarReproceso');
            if (btnProcesar) {
                const newBtn = btnProcesar.cloneNode(true);
                btnProcesar.parentNode.replaceChild(newBtn, btnProcesar);
                newBtn.addEventListener('click', procesarReproceso);
            }

            const btnCancelar = document.getElementById('btnCancelarReproceso');
            if (btnCancelar) {
                const newBtn = btnCancelar.cloneNode(true);
                btnCancelar.parentNode.replaceChild(newBtn, btnCancelar);
                newBtn.addEventListener('click', volverAlMenu);
            }

            const buscadorModal = document.getElementById('buscarPersonaModal');
            if (buscadorModal) {
                const newBuscador = buscadorModal.cloneNode(true);
                buscadorModal.parentNode.replaceChild(newBuscador, buscadorModal);
                newBuscador.addEventListener('keyup', buscarEmpleadosModal);
            }

            configurarModalPersona();
            actualizarTablaSeleccion();

            console.log('✅ Eventos configurados correctamente');
        }, 100);
    }

    function configurarEventosProgreso() {
        console.log('Configurando eventos del template de progreso');

        const btnRegresar = document.getElementById('btnRegresarListaReproceso');
        if (btnRegresar) {
            const newBtn = btnRegresar.cloneNode(true);
            btnRegresar.parentNode.replaceChild(newBtn, btnRegresar);
            newBtn.addEventListener('click', function (e) {
                e.preventDefault();
                volverAListaReproceso();
            });
        }

        const btnCancelar = document.getElementById('btnCancelarProgreso');
        if (btnCancelar) {
            const newBtn = btnCancelar.cloneNode(true);
            btnCancelar.parentNode.replaceChild(newBtn, btnCancelar);
            newBtn.addEventListener('click', function (e) {
                e.preventDefault();
                if (stompClient && stompClient.connected) {
                    stompClient.disconnect();
                }
                volverAListaReproceso();
            });
        }

        const btnAceptar = document.getElementById('btnAceptarResultados');
        if (btnAceptar) {
            const newBtn = btnAceptar.cloneNode(true);
            btnAceptar.parentNode.replaceChild(newBtn, btnAceptar);
            newBtn.addEventListener('click', function (e) {
                e.preventDefault();
                volverAListaReproceso();
            });
        }

        const closeButtons = document.querySelectorAll('#templateProgresoReproceso .btn-close, #templateProgresoReproceso .close');
        closeButtons.forEach(btn => {
            const newBtn = btn.cloneNode(true);
            btn.parentNode.replaceChild(newBtn, btn);
            newBtn.addEventListener('click', function (e) {
                e.preventDefault();
                volverAListaReproceso();
            });
        });
    }

    // ==================== DETECTOR DE MUERTE SILENCIOSA (NUEVO) ====================

    function iniciarDetectorMuerteSilenciosa() {
        if (detectorInterval) clearInterval(detectorInterval);

        detectorInterval = setInterval(() => {
            // Solo detectar si estamos en un proceso activo
            if (!formularioProgresoAbierto || procesandoFin || currentProgress.porcentaje >= 100) return;

            const tiempoInactivo = Date.now() - ultimoMensajeRecibido;

            // 30 segundos sin mensajes
            if (tiempoInactivo > 30000 && currentProgress.porcentaje > 0) {
                console.warn(`⚠️ Posible muerte silenciosa: ${Math.round(tiempoInactivo / 1000)}s sin mensajes`);

                if (!alertaReconexionVisible) {
                    alertaReconexionVisible = true;

                    Swal.fire({
                        title: '⚠️ Problemas de conexión',
                        html: `
                            <div style="text-align: center;">
                                <i class="fas fa-plug fa-3x mb-3" style="color: #ffc107;"></i>
                                <p>No se están recibiendo actualizaciones del servidor.</p>
                                <p>El reproceso <strong>podría continuar en segundo plano</strong>.</p>
                                <hr>
                                <p class="text-muted small">¿Qué deseas hacer?</p>
                            </div>
                        `,
                        icon: 'warning',
                        showCancelButton: true,
                        confirmButtonText: '🔄 Recargar página',
                        cancelButtonText: '⏳ Seguir esperando',
                        allowOutsideClick: false
                    }).then((result) => {
                        alertaReconexionVisible = false;

                        if (result.isConfirmed) {
                            location.reload();
                        } else {
                            // Reiniciar el timer de inactividad
                            ultimoMensajeRecibido = Date.now();
                        }
                    });
                }
            }
        }, 10000);
    }

    // ==================== WEBSOCKET ====================

    function conectarWebSocket(datosReproceso) {

        const token = obtenerToken();
        if (!token) {
            Swal.fire('Error', 'No se pudo obtener el token de autenticación', 'error');
            return;
        }

        if (stompClient) {
            try {
                if (stompClient.connected) {
                    stompClient.disconnect();
                }
            } catch (e) {
                console.error('Error desconectando WebSocket previo:', e);
            }
            stompClient = null;
        }

        const baseUrl = `${window.location.protocol}//${window.location.hostname}:8082`;
        console.log('Conectando a:', baseUrl);

        //const url = `${baseUrl}/serviciosTeemRH/api/administracion/ws-procesamiento?token=${encodeURIComponent(token)}`;

        const url = 'http://localhost:8080/api/administracion/ws-procesamiento?token=' + encodeURIComponent(obtenerToken());
        console.log('Conectando a:', url);

        const socket = new SockJS(url);

        stompClient = Stomp.over(() => socket);
        stompClient.heartbeat.outgoing = 20000;
        stompClient.heartbeat.incoming = 20000;

        stompClient.connect({},
            () => {
                console.log('WebSocket conectado correctamente');
                ultimoMensajeRecibido = Date.now();
                iniciarDetectorMuerteSilenciosa();

                stompClient.subscribe('/user/queue/personales', (message) => {
                    try {
                        const respuesta = JSON.parse(message.body);
                        console.log('📨 [PRIVADO]', respuesta);
                        ultimoMensajeRecibido = Date.now();
                        procesarMensajePrivado(respuesta);
                    } catch (e) {
                        console.error('Error parseando mensaje privado:', e);
                    }
                });

                stompClient.subscribe('/topic/reproceso', (message) => {
                    try {
                        const respuesta = JSON.parse(message.body);
                        console.log('📨 [PUBLICO]', respuesta);
                        ultimoMensajeRecibido = Date.now();
                        procesarMensajePublico(respuesta);
                    } catch (e) {
                        console.error('Error parseando mensaje público:', e);
                    }
                });

                stompClient.send('/app/reproceso', {}, JSON.stringify(datosReproceso));
            },
            (error) => {
                console.error("Error de conexión WebSocket:", error);
                mostrarLoading(false);
                Swal.fire('Error', 'No se pudo conectar al servidor', 'error');
            }
        );
    }

    // ==================== PROCESAR MENSAJES (ORIGINAL) ====================

    function procesarMensajePrivado(respuesta) {

        switch (respuesta.estado) {
            case 'INICIO':
                console.log('🚀 INICIO - Mi proceso comenzó');
                esMiProceso = true;

                if (!formularioProgresoAbierto) {
                    abrirTemplateProgreso();
                    inicializarEstadisticasProgreso(
                        currentProgress.totalEmpleados,
                        currentProgress.total
                    );
                }

                if (respuesta.datos) {
                    currentProgress.total = respuesta.datos.totalRegistros || 0;
                    currentProgress.totalEmpleados = respuesta.datos.totalEmpleados || 0;
                    currentProgress.procesados = 0;
                    currentProgress.exitosos = 0;
                    currentProgress.errores = 0;

                    actualizarTotalesIniciales(respuesta.datos);
                    actualizarBarraProgreso(0);
                    actualizarContadores();
                }
                break;

            case 'FIN':
                console.log('🏁 FIN recibido por canal PRIVADO');
                manejarFin(respuesta.datos);
                break;

            case 'ERROR':
                console.log('❌ ERROR:', respuesta.datos);
                if (respuesta.datos?.codigo === 3 || respuesta.datos?.mensaje?.includes('reproceso se encuentra activo')) {
                    if (!esMiProceso && !alertaProgresoAjeno) {
                        if (formularioProgresoAbierto) {
                            volverAListaReproceso();
                        }
                        mostrarAlertaProgresoAjeno();
                    }
                } else {
                    Swal.fire('Error', respuesta.datos?.mensaje || 'Error en el reproceso', 'error');
                }
                break;
        }
    }

    function procesarMensajePublico(respuesta) {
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
            if (stompClient && stompClient.connected) {
                stompClient.disconnect();
                stompClient = null;
            }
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

        // Solo me interesa el PROGRESO si es MI proceso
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

            actualizarBarraProgreso(currentProgress.porcentaje);
            actualizarContadores();

            if (respuesta.datos.ultimoRegistroProcesado) {
                const ultimo = respuesta.datos.ultimoRegistroProcesado;
                actualizarUltimoRegistro(ultimo);

                agregarResultadoTabla({
                    nombre: ultimo.nombreEmpleado,
                    numeroEmpleado: ultimo.numeroEmpleado,
                    fecha: ultimo.fecha,
                    resultado: 'PROCESADO',
                    timestamp: ultimo.timestamp
                });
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
            if (datos && datos.resumen) {
                currentProgress.total = datos.resumen.totalRegistros || currentProgress.total;
                currentProgress.procesados = datos.resumen.procesados || currentProgress.procesados;
                currentProgress.exitosos = datos.resumen.exitosos || currentProgress.exitosos;
                currentProgress.errores = datos.resumen.errores || currentProgress.errores;

                actualizarContadores();
                actualizarBarraProgreso(100);
            }

            const progresoActions = document.getElementById('progresoActions');
            if (progresoActions) {
                progresoActions.style.display = 'flex';
            }

            mostrarResumenFinal(datos);
        } else {
            console.log('FIN de otro proceso - ignorando');
        }

        esMiProceso = false;
        procesandoFin = false;
    }

    function restaurarVistaPrincipal() {
        console.log('🔄 Restaurando vista principal del reproceso');

        try {
            const reprocesoTemplate = document.getElementById('reprocesoTemplate');
            const detailContent = document.getElementById('prenominaDetailContent');
            const prenominaGrid = document.getElementById('prenomina-cards');
            const prenominaContent = document.getElementById('prenominaContent');

            if (!reprocesoTemplate || !detailContent) {
                console.error('❌ No se encontraron los elementos necesarios');
                setTimeout(() => {
                    location.reload();
                }, 500);
                return;
            }

            detailContent.innerHTML = '';
            const templateContent = reprocesoTemplate.content.cloneNode(true);
            detailContent.appendChild(templateContent);

            if (prenominaGrid) prenominaGrid.style.display = 'none';
            if (prenominaContent) prenominaContent.style.display = 'block';

            const modalAbierto = document.getElementById('BusquedaPersona');
            if (modalAbierto && modalAbierto.style.display === 'flex') {
                modalAbierto.style.display = 'none';
            }

            setTimeout(() => {
                const hoy = new Date();
                const hace30Dias = new Date();
                hace30Dias.setDate(hoy.getDate() - 30);

                const fechaDesde = document.getElementById('FechaDesde');
                const fechaHasta = document.getElementById('FechaHasta');

                if (fechaDesde && !fechaDesde.value) {
                    fechaDesde.value = hace30Dias.toISOString().split('T')[0];
                }
                if (fechaHasta && !fechaHasta.value) {
                    fechaHasta.value = hoy.toISOString().split('T')[0];
                }
            }, 50);

            setTimeout(() => {
                console.log('🚀 Reinicializando eventos del reproceso...');

                empleadosSeleccionados = [];
                puestosSeleccionados = [];
                agrupacionesSeleccionadas = [];
                tipoSeleccionActual = 'empleados';
                esMiProceso = false;
                formularioProgresoAbierto = false;

                if (detectorInterval) clearInterval(detectorInterval);
                detectorInterval = null;

                if (window.reprocesoWeb && window.reprocesoWeb.init) {
                    window.reprocesoWeb.init();
                } else {
                    configurarEventos();
                }

                setTimeout(() => {
                    actualizarTablaSeleccion();
                }, 100);

                console.log('✅ Módulo reproceso reinicializado correctamente');
            }, 200);

        } catch (error) {
            console.error('❌ Error en restaurarVistaPrincipal:', error);
            setTimeout(() => {
                location.reload();
            }, 500);
        }
    }

    window.volverAListaReproceso = function () {
        console.log('🔄 Volviendo a la lista - Limpieza completa del módulo');

        if (detectorInterval) clearInterval(detectorInterval);
        detectorInterval = null;

        if (stompClient) {
            try {
                if (stompClient.connected) {
                    stompClient.disconnect();
                    console.log('WebSocket desconectado');
                }
            } catch (e) {
                console.error('Error desconectando WebSocket:', e);
            }
            stompClient = null;
        }

        empleadosSeleccionados = [];
        puestosSeleccionados = [];
        agrupacionesSeleccionadas = [];
        paginaActual = 0;
        totalPaginas = 1;
        busquedaActual = '';
        tipoSeleccionActual = 'empleados';
        formularioProgresoAbierto = false;
        esMiProceso = false;
        currentProgress = {
            total: 0,
            procesados: 0,
            exitosos: 0,
            errores: 0,
            porcentaje: 0,
            totalEmpleados: 0
        };

        if (typeof tablaEmpleadosReproceso !== 'undefined' && tablaEmpleadosReproceso) {
            try {
                tablaEmpleadosReproceso.destroy();
            } catch (e) {
                console.warn('Error destruyendo tablaEmpleadosReproceso:', e);
            }
            tablaEmpleadosReproceso = null;
        }

        restaurarVistaPrincipal();
    };

    function obtenerToken() {
        let token = document.querySelector('meta[name="micro-token"]')?.content;
        if (token && token.startsWith('Bearer ')) {
            token = token.substring(7);
        }
        return token;
    }

    // ==================== FUNCIONES DE LISTA DE EMPLEADOS ====================

    function actualizarListaEmpleados() {
        actualizarTablaSeleccion();
    }

    function eliminarEmpleado(idPersona) {
        empleadosSeleccionados = empleadosSeleccionados.filter(e => e.idPersona !== idPersona);
        actualizarTablaSeleccion();
        if (empleadosSeleccionados.length === 0 && puestosSeleccionados.length === 0 && agrupacionesSeleccionadas.length === 0) {
            Swal.fire('Lista vacía', 'No hay elementos seleccionados', 'info');
        }
    }

    function eliminarPuesto(idPuesto) {
        puestosSeleccionados = puestosSeleccionados.filter(p => p.idPuesto !== idPuesto);
        actualizarTablaSeleccion();
        if (empleadosSeleccionados.length === 0 && puestosSeleccionados.length === 0 && agrupacionesSeleccionadas.length === 0) {
            Swal.fire('Lista vacía', 'No hay elementos seleccionados', 'info');
        }
    }

    function eliminarAgrupacion(idAgrupacion) {
        agrupacionesSeleccionadas = agrupacionesSeleccionadas.filter(a => a.idAgrupacion !== idAgrupacion);
        actualizarTablaSeleccion();
        if (empleadosSeleccionados.length === 0 && puestosSeleccionados.length === 0 && agrupacionesSeleccionadas.length === 0) {
            Swal.fire('Lista vacía', 'No hay elementos seleccionados', 'info');
        }
    }

    // ==================== MODAL DE BÚSQUEDA ====================

    function mostrarModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) modal.style.display = 'flex';
    }

    function cerrarModal(modalId) {
        const modal = document.getElementById(modalId);
        if (modal) modal.style.display = 'none';
    }

    function cargarPaginaEmpleados() {
        const tbody = document.getElementById('personas-modal-data');
        if (!tbody) return;

        tbody.innerHTML = '<tr><td colspan="4" class="text-center py-4"><div class="spinner-border text-primary"></div><p>Cargando...</p></td></tr>';

        const url = busquedaActual?.trim()
            ? `/api/personas/buscar/usuarios/por-nombre?page=${paginaActual}&size=10&nombre=${encodeURIComponent(busquedaActual)}`
            : `/api/personas/buscar/usuarios?page=${paginaActual}&size=10&estado=1`;

        fetch(url, {
            headers: {
                'Accept': 'application/json',
                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content
            }
        })
            .then(res => res.json())
            .then(result => {
                const empleados = result.data || [];
                totalPaginas = result.totalPaginas || 1;

                if (!empleados.length) {
                    tbody.innerHTML = '<tr><td colspan="4" class="text-center py-4 text-muted">No se encontraron empleados</td></tr>';
                    document.getElementById('paginationContainer').innerHTML = '';
                    return;
                }

                tbody.innerHTML = empleados.map(emp => `
                    <tr>
                        <td style="text-align: left; padding: 8px;">${escapeHtml(emp.usuario || '-')}</td>
                        <td style="text-align: left; padding: 8px;">${escapeHtml(emp.nombre || emp.usuario || 'Sin nombre')}</td>
                        <td style="text-align: left; padding: 8px;">${escapeHtml(emp.puesto || '—')}</td>
                        <td style="text-align: center; padding: 8px;">
                            <button class="btn btn-sm btn-primary" onclick="window.reprocesoWeb.agregarEmpleadoReproceso(${emp.idPersona}, '${escapeHtml(emp.usuario || '')}', '${escapeHtml(emp.nombre || emp.usuario || '')}', '${escapeHtml(emp.puesto || '—')}')">
                                <i class="fas fa-plus"></i> Agregar
                            </button>
                        </td>
                    </tr>
                `).join('');

                const pagHtml = `
                    <div class="d-flex justify-content-center gap-3 align-items-center mt-3">
                        <button class="btn btn-sm btn-secondary" id="btnAnterior" ${paginaActual === 0 ? 'disabled' : ''}>
                            <i class="fas fa-chevron-left"></i> Anterior
                        </button>
                        <span>Página ${paginaActual + 1} de ${totalPaginas}</span>
                        <button class="btn btn-sm btn-secondary" id="btnSiguiente" ${paginaActual + 1 >= totalPaginas ? 'disabled' : ''}>
                            Siguiente <i class="fas fa-chevron-right"></i>
                        </button>
                    </div>
                `;
                document.getElementById('paginationContainer').innerHTML = pagHtml;

                document.getElementById('btnAnterior')?.addEventListener('click', () => {
                    if (paginaActual > 0) {
                        paginaActual--;
                        cargarPaginaEmpleados();
                    }
                });
                document.getElementById('btnSiguiente')?.addEventListener('click', () => {
                    if (paginaActual + 1 < totalPaginas) {
                        paginaActual++;
                        cargarPaginaEmpleados();
                    }
                });
            })
            .catch(error => {
                console.error('Error:', error);
                tbody.innerHTML = '<tr><td colspan="4" class="text-center py-4 text-danger">Error de conexión</td></tr>';
            });
    }

    function agregarEmpleadoDirecto(idPersona, usuario, nombre, puesto) {
        tipoSeleccionActual = 'empleados';
        const empleado = { idPersona: parseInt(idPersona), usuario, nombre, puesto };

        if (empleadosSeleccionados.some(e => e.idPersona === empleado.idPersona)) {
            Swal.fire('Advertencia', 'El empleado ya está en la lista', 'warning');
            return;
        }

        empleadosSeleccionados.push(empleado);
        actualizarListaEmpleados();
        cerrarModal('BusquedaPersona');
        Swal.fire('Agregado', `${nombre} ha sido agregado a la lista`, 'success');
    }

    function abrirModalBuscarEmpleado() {
        const buscador = document.getElementById('buscarPersonaModal');
        if (buscador) {
            buscador.value = '';
            buscador.style.display = 'block';
            buscador.placeholder = 'Buscar por nombre o usuario...';

            const nuevoBuscador = buscador.cloneNode(true);
            buscador.parentNode.replaceChild(nuevoBuscador, buscador);
            nuevoBuscador.addEventListener('keyup', buscarEmpleadosModal);
        }

        const modalTitulo = document.querySelector('#BusquedaPersona .modal-header-custom h3');
        if (modalTitulo) modalTitulo.textContent = 'Seleccionar Empleado';

        const modalHeader = document.querySelector('#personas-modal-data').closest('table').querySelector('thead');
        if (modalHeader) {
            modalHeader.innerHTML = `
                <tr>
                    <th style="text-align: left; padding: 8px;">USUARIO</th>
                    <th style="text-align: left; padding: 8px;">NOMBRE</th>
                    <th style="text-align: left; padding: 8px;">PUESTO</th>
                    <th style="text-align: center; padding: 8px; width: 80px;">ACCIÓN</th>
                </tr>
            `;
        }

        paginaActual = 0;
        busquedaActual = '';
        cargarPaginaEmpleados();
        mostrarModal('BusquedaPersona');
    }

    function buscarEmpleadosModal() {
        const buscador = document.getElementById('buscarPersonaModal');
        busquedaActual = buscador?.value || '';
        paginaActual = 0;
        cargarPaginaEmpleados();
    }

    // ==================== CAMBIAR TIPO DE BÚSQUEDA ====================

    function cambiarTipoBusqueda() {
        const tipo = document.getElementById('Busqueda')?.value;
        const btnAccion = document.getElementById('btnAccionBuscar');
        const btnTexto = document.getElementById('btnAccionTexto');

        limpiarSeleccionCompleta();

        if (tipo === '0') {
            if (btnAccion) btnAccion.style.display = 'none';
            return;
        }

        if (btnAccion) btnAccion.style.display = 'block';

        const acciones = {
            '1': () => {
                if (btnTexto) btnTexto.innerHTML = '<i class="fas fa-search"></i> Buscar Empleado';
                const newBtn = btnAccion.cloneNode(true);
                btnAccion.parentNode.replaceChild(newBtn, btnAccion);
                document.getElementById('btnAccionBuscar').onclick = () => abrirModalBuscarEmpleado();
            },
            '2': () => {
                if (btnTexto) btnTexto.innerHTML = '<i class="fas fa-briefcase"></i> Buscar Puesto';
                const newBtn = btnAccion.cloneNode(true);
                btnAccion.parentNode.replaceChild(newBtn, btnAccion);
                document.getElementById('btnAccionBuscar').onclick = () => abrirModalPuestos();
            },
            '3': () => {
                if (btnTexto) btnTexto.innerHTML = '<i class="fas fa-layer-group"></i> Buscar Agrupación';
                const newBtn = btnAccion.cloneNode(true);
                btnAccion.parentNode.replaceChild(newBtn, btnAccion);
                document.getElementById('btnAccionBuscar').onclick = () => abrirModalAgrupaciones();
            }
        };

        acciones[tipo]?.();
    }

    function actualizarTablaSeleccion() {
        console.log('📊 Actualizando tabla de selección');

        const container = document.getElementById('listaEmpleadosContainer');
        const header = document.getElementById('tablaSeleccionHeader');
        const body = document.getElementById('tablaSeleccionBody');

        if (!container || !header || !body) {
            console.warn('No se encontraron elementos de tabla');
            return;
        }

        let tieneElementos = false;
        let datos = [];
        let columnas = [];
        let titulo = '';

        if (tipoSeleccionActual === 'empleados' && empleadosSeleccionados.length > 0) {
            tieneElementos = true;
            datos = empleadosSeleccionados;
            titulo = 'Lista de Empleados a Reprocesar';
            columnas = [
                { title: 'USUARIO', key: 'usuario' },
                { title: 'NOMBRE', key: 'nombre' },
                { title: 'PUESTO', key: 'puesto' }
            ];
        }
        else if (tipoSeleccionActual === 'puestos' && puestosSeleccionados.length > 0) {
            tieneElementos = true;
            datos = puestosSeleccionados;
            titulo = 'Lista de Puestos a Reprocesar';
            columnas = [
                { title: 'CLAVE', key: 'clave' },
                { title: 'NOMBRE DEL PUESTO', key: 'nombre' }
            ];
        }
        else if (tipoSeleccionActual === 'agrupaciones' && agrupacionesSeleccionadas.length > 0) {
            tieneElementos = true;
            datos = agrupacionesSeleccionadas;
            titulo = 'Lista de Agrupaciones a Reprocesar';
            columnas = [
                { title: 'NOMBRE DE LA AGRUPACIÓN', key: 'nombre' }
            ];
        }

        const tituloElemento = document.getElementById('tituloListaSeleccion');
        if (tituloElemento) {
            tituloElemento.innerHTML = `<i class="fas fa-list"></i> ${titulo}`;
        }

        if (tieneElementos) {
            container.style.display = 'block';

            let headerHtml = '<tr>';
            columnas.forEach(col => {
                headerHtml += `<th style="padding: 8px;">${col.title}</th>`;
            });
            headerHtml += '<th class="text-center" style="padding: 8px;">ACCIÓN</th></tr>';
            header.innerHTML = headerHtml;

            let bodyHtml = '';
            datos.forEach(item => {
                bodyHtml += '<tr>';
                columnas.forEach(col => {
                    let valor = item[col.key] || '—';
                    bodyHtml += `<td style="padding: 8px;">${escapeHtml(valor)}</td>`;
                });

                if (tipoSeleccionActual === 'empleados') {
                    bodyHtml += `<td class="text-center" style="padding: 8px;">
                        <button class="btn btn-sm btn-danger" onclick="window.reprocesoWeb.eliminarEmpleadoReproceso(${item.idPersona})">
                            <i class="fas fa-trash"></i> Eliminar
                        </button>
                    </td>`;
                } else if (tipoSeleccionActual === 'puestos') {
                    bodyHtml += `<td class="text-center" style="padding: 8px;">
                        <button class="btn btn-sm btn-danger" onclick="window.reprocesoWeb.eliminarPuestoReproceso(${item.idPuesto})">
                            <i class="fas fa-trash"></i> Eliminar
                        </button>
                    </td>`;
                } else if (tipoSeleccionActual === 'agrupaciones') {
                    bodyHtml += `<td class="text-center" style="padding: 8px;">
                        <button class="btn btn-sm btn-danger" onclick="window.reprocesoWeb.eliminarAgrupacionReproceso(${item.idAgrupacion})">
                            <i class="fas fa-trash"></i> Eliminar
                        </button>
                    </td>`;
                }
                bodyHtml += '</tr>';
            });
            body.innerHTML = bodyHtml;
        } else {
            container.style.display = 'none';
            body.innerHTML = '<tr><td colspan="4" class="text-center py-3 text-muted">No hay elementos seleccionados</td></tr>';
            header.innerHTML = '';
        }
    }

    // ==================== PROCESAR REPROCESO ====================

    function calcularDiasEntreFechas(fechaInicio, fechaFin) {
        const inicio = new Date(fechaInicio);
        const fin = new Date(fechaFin);
        const diffTime = Math.abs(fin - inicio);
        return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    }

    function inicializarEstadisticasProgreso(totalEmpleados, totalRegistros) {
        console.log('📊 Inicializando estadísticas:', { totalEmpleados, totalRegistros });

        const procesadosCount = document.getElementById('procesadosCount');
        if (procesadosCount) procesadosCount.textContent = '0';

        const totalCount = document.getElementById('totalCount');
        if (totalCount) totalCount.textContent = totalRegistros;

        currentProgress.total = typeof totalRegistros === 'number' ? totalRegistros : 0;
        currentProgress.procesados = 0;
        currentProgress.exitosos = 0;
        currentProgress.errores = 0;

        limpiarTablaResultados();
    }

    function agregarResultadoTabla(resultado) {
        let estadoColor = '#28a745';
        let estadoIcon = '✅';
        let estadoTexto = 'PROCESADO';

        const resultadoNormalizado = (resultado.resultado || '').toUpperCase();

        if (resultadoNormalizado === 'ERROR') {
            estadoColor = '#dc3545';
            estadoIcon = '❌';
            estadoTexto = 'ERROR';
        } else if (resultadoNormalizado === 'ADVERTENCIA') {
            estadoColor = '#ff9800';
            estadoIcon = '⚠️';
            estadoTexto = 'ADVERTENCIA';
        }

        const rowNumber = currentProgress.procesados;
        const fechaHoraLocal = resultado.timestamp || new Date().toLocaleString();

        const tbody = document.getElementById('resultadosTbody');
        if (tbody) {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td style="text-align: center; padding: 8px;">${rowNumber}</td>
                <td style="padding: 8px;">${escapeHtml(resultado.nombre || resultado.nombreEmpleado || '')}</td>
                <td style="text-align: center; padding: 8px;">${escapeHtml(resultado.numeroEmpleado || '')}</td>
                <td style="text-align: center; padding: 8px;">${escapeHtml(resultado.fecha || '')}</td>
                <td style="text-align: center; padding: 8px;">${fechaHoraLocal}</td>
                <td style="text-align: center; padding: 8px; color: ${estadoColor};">${estadoIcon} ${estadoTexto}</td>
            `;
            tbody.appendChild(row);

            const container = document.querySelector('#tablaResultadosReproceso')?.closest('.table-responsive');
            if (container) {
                container.scrollTop = container.scrollHeight;
            }
        }
    }

    function actualizarProgresoUI() {
        const procesadosCount = document.getElementById('procesadosCount');
        if (procesadosCount) procesadosCount.textContent = currentProgress.procesados;
    }

    function procesarReproceso() {
        console.log('🚀 Iniciando proceso de reproceso');

        if (formularioProgresoAbierto) {
            Swal.fire({
                title: 'Proceso en curso',
                text: 'Espere a que termine el reproceso actual antes de iniciar uno nuevo',
                icon: 'warning',
                confirmButtonText: 'Entendido'
            });
            return;
        }

        const fechaDesde = document.getElementById('FechaDesde')?.value;
        const fechaHasta = document.getElementById('FechaHasta')?.value;

        if (!fechaDesde || !fechaHasta) {
            Swal.fire('Error', 'Seleccione las fechas de inicio y fin', 'error');
            return;
        }

        if (tipoSeleccionActual === 'empleados' && empleadosSeleccionados.length === 0) {
            Swal.fire('Error', 'Agregue al menos un empleado a la lista', 'error');
            return;
        }

        if (tipoSeleccionActual === 'puestos' && puestosSeleccionados.length === 0) {
            Swal.fire('Error', 'Agregue al menos un puesto a la lista', 'error');
            return;
        }

        if (tipoSeleccionActual === 'agrupaciones' && agrupacionesSeleccionadas.length === 0) {
            Swal.fire('Error', 'Agregue al menos una agrupación a la lista', 'error');
            return;
        }

        let datosReproceso = {
            inicio: fechaDesde,
            fin: fechaHasta
        };

        let mensajeConfirmacion = '';
        let totalEstimado = 0;

        if (tipoSeleccionActual === 'empleados') {
            const idsPersonas = empleadosSeleccionados.map(emp => emp.idPersona);
            datosReproceso.idPersonas = idsPersonas;
            mensajeConfirmacion = `${empleadosSeleccionados.length} empleado(s)`;
            totalEstimado = empleadosSeleccionados.length * calcularDiasEntreFechas(fechaDesde, fechaHasta);
        }
        else if (tipoSeleccionActual === 'puestos') {
            const idsPuestos = puestosSeleccionados.map(p => p.idPuesto);
            datosReproceso.puesto = idsPuestos;
            mensajeConfirmacion = `${puestosSeleccionados.length} puesto(s) (todos sus empleados)`;
            totalEstimado = `todos los empleados de los puestos seleccionados`;
        }
        else if (tipoSeleccionActual === 'agrupaciones') {
            const idsAgrupaciones = agrupacionesSeleccionadas.map(a => a.idAgrupacion);
            datosReproceso.agrupaciones = idsAgrupaciones;
            mensajeConfirmacion = `${agrupacionesSeleccionadas.length} agrupación(es) (todos sus empleados)`;
            totalEstimado = `todos los empleados de las agrupaciones seleccionadas`;
        }

        const formatearFecha = (fecha) => {
            if (!fecha) return '';
            if (typeof fecha === 'string' && fecha.match(/^\d{4}-\d{2}-\d{2}$/)) {
                const partes = fecha.split('-');
                return `${partes[2]}/${partes[1]}/${partes[0]}`;
            }
            const date = new Date(fecha);
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const day = String(date.getDate()).padStart(2, '0');
            return `${day}/${month}/${year}`;
        };

        Swal.fire({
            title: 'Confirmar reproceso',
            html: `Se reprocesarán <strong>${mensajeConfirmacion}</strong><br>del <strong>${formatearFecha(fechaDesde)}</strong> al <strong>${formatearFecha(fechaHasta)}</strong><br><br>Total a procesar: <strong>${totalEstimado}</strong>`,
            icon: 'question',
            showCancelButton: true,
            confirmButtonText: 'Sí, procesar',
            cancelButtonText: 'Cancelar'
        }).then(async (result) => {
            if (result.isConfirmed) {
                console.log('✅ Reproceso confirmado');
                console.log('📦 Datos a enviar:', datosReproceso);
                conectarWebSocket(datosReproceso);
            }
        });
    }

    // ==================== FUNCIONES DE ALERTA PROGRESO AJENO ====================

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
            allowOutsideClick: false
        }).then(() => {
            if (stompClient && stompClient.connected) {
                stompClient.disconnect();
                stompClient = null;
            }
            alertaProgresoAjeno = false;

            if (formularioProgresoAbierto) {
                volverAListaReproceso();
            }
        });
    }

    function actualizarAlertaProgresoAjeno(porcentaje, procesados, total) {
        const porcentajeSpan = document.getElementById('progresoPorcentajeAjeno');
        const barraDiv = document.getElementById('progresoBarraAjeno');

        if (porcentajeSpan) porcentajeSpan.textContent = `${Math.round(porcentaje)}%`;
        if (barraDiv) barraDiv.style.width = `${porcentaje}%`;
    }

    function cerrarAlertaProgresoAjeno() {
        if (alertaProgresoAjeno) {
            Swal.close();
            alertaProgresoAjeno = false;
        }
    }

    // ==================== MODAL DE PUESTOS Y AGRUPACIONES ====================

    async function abrirModalPuestos() {
        const buscador = document.getElementById('buscarPersonaModal');
        if (buscador) {
            buscador.value = '';
            buscador.style.display = 'block';
            buscador.placeholder = 'Buscar por clave o nombre del puesto...';
        }

        const modalTitulo = document.querySelector('#BusquedaPersona .modal-header-custom h3');
        if (modalTitulo) modalTitulo.textContent = 'Seleccionar Puesto';

        const modalHeader = document.querySelector('#personas-modal-data').closest('table').querySelector('thead');
        if (modalHeader) {
            modalHeader.innerHTML = `
                <tr>
                    <th style="text-align: left; padding: 8px;">CLAVE</th>
                    <th style="text-align: left; padding: 8px;">NOMBRE DEL PUESTO</th>
                    <th style="text-align: center; padding: 8px; width: 80px;">ACCIÓN</th>
                </tr>
            `;
        }

        const pagContainer = document.getElementById('paginationContainer');
        if (pagContainer) pagContainer.innerHTML = '';

        mostrarModal('BusquedaPersona');

        const tbody = document.getElementById('personas-modal-data');
        tbody.innerHTML = '<td><td colspan="3" class="text-center py-4"><div class="spinner-border text-primary"></div><p>Cargando puestos...</p></td></tr>';

        try {
            const response = await fetch('/api/puestos?page=0&size=9999', {
                headers: { 'Accept': 'application/json' }
            });

            const result = await response.json();

            let todosLosPuestos = [];
            if (result.success === true) {
                todosLosPuestos = result.data || [];
            } else if (result.data) {
                todosLosPuestos = result.data;
            } else if (Array.isArray(result)) {
                todosLosPuestos = result;
            } else {
                console.error('Estructura de respuesta inesperada:', result);
                tbody.innerHTML = '</tr><td colspan="3" class="text-center py-4 text-danger">Error en la estructura de datos</td></tr>';
                return;
            }

            if (todosLosPuestos.length === 0) {
                tbody.innerHTML = '<tr><td colspan="3" class="text-center py-4 text-muted">No hay puestos disponibles</td></tr>';
                return;
            }

            function renderizarPuestos(filtro = '') {
                const filtroLower = filtro.toLowerCase().trim();
                let puestosFiltrados = todosLosPuestos;

                if (filtroLower) {
                    puestosFiltrados = todosLosPuestos.filter(puesto =>
                        (puesto.clave && puesto.clave.toLowerCase().includes(filtroLower)) ||
                        (puesto.nombre && puesto.nombre.toLowerCase().includes(filtroLower))
                    );
                }

                if (puestosFiltrados.length === 0) {
                    tbody.innerHTML = '<tr><td colspan="3" class="text-center py-4 text-muted">No se encontraron puestos que coincidan con la búsqueda</td></tr>';
                    return;
                }

                tbody.innerHTML = puestosFiltrados.map(puesto => `
                    <tr>
                        <td style="padding: 8px;">${escapeHtml(puesto.clave || '-')}</td>
                        <td style="padding: 8px;">${escapeHtml(puesto.nombre)}</td>
                        <td class="text-center">
                            <button class="btn btn-sm btn-primary" onclick="window.reprocesoWeb.agregarPuestoReproceso(${puesto.idPuesto}, '${escapeHtml(puesto.nombre)}', '${escapeHtml(puesto.clave || '')}')">
                                <i class="fas fa-plus"></i> Agregar
                            </button>
                        </td>
                    </tr>
                `).join('');
            }

            renderizarPuestos();

            if (buscador) {
                const nuevoBuscador = buscador.cloneNode(true);
                buscador.parentNode.replaceChild(nuevoBuscador, buscador);
                nuevoBuscador.addEventListener('keyup', function (e) {
                    renderizarPuestos(this.value);
                });
            }

            console.log(`✅ Cargados ${todosLosPuestos.length} puestos para búsqueda local`);

        } catch (error) {
            console.error('Error:', error);
            tbody.innerHTML = `<tr><td colspan="3" class="text-center py-4 text-danger">Error de conexión: ${escapeHtml(error.message)}</td></tr>`;
        }
    }

    async function abrirModalAgrupaciones() {
        const buscador = document.getElementById('buscarPersonaModal');
        if (buscador) {
            buscador.value = '';
            buscador.style.display = 'block';
            buscador.placeholder = 'Buscar por nombre de agrupación...';
        }

        const modalTitulo = document.querySelector('#BusquedaPersona .modal-header-custom h3');
        if (modalTitulo) modalTitulo.textContent = 'Seleccionar Agrupación';

        const modalHeader = document.querySelector('#personas-modal-data').closest('table').querySelector('thead');
        if (modalHeader) {
            modalHeader.innerHTML = `
                <tr>
                    <th style="text-align: left; padding: 8px;">AGRUPACIÓN</th>
                    <th style="text-align: center; padding: 8px; width: 80px;">ACCIÓN</th>
                </tr>
            `;
        }

        const pagContainer = document.getElementById('paginationContainer');
        if (pagContainer) pagContainer.innerHTML = '';

        mostrarModal('BusquedaPersona');

        const tbody = document.getElementById('personas-modal-data');
        tbody.innerHTML = '<tr><td colspan="2" class="text-center py-4"><div class="spinner-border text-primary"></div><p>Cargando agrupaciones...</p></td></tr>';

        try {
            const response = await fetch('/api/agrupaciones/para_filtros', {
                headers: { 'Accept': 'application/json' }
            });
            const result = await response.json();

            let todasLasAgrupaciones = [];
            const data = Array.isArray(result) ? result : (result.data || []);

            data.forEach(catalogo => {
                if (catalogo.lista && catalogo.lista.length) {
                    catalogo.lista.forEach(agrup => {
                        todasLasAgrupaciones.push({
                            idAgrupacion: agrup.idAgrup,
                            nombre: `${catalogo.nombre} - ${agrup.nombre}`
                        });
                    });
                }
            });

            if (todasLasAgrupaciones.length === 0) {
                tbody.innerHTML = '<tr><td colspan="2" class="text-center py-4 text-muted">No hay agrupaciones disponibles</td></tr>';
                return;
            }

            function renderizarAgrupaciones(filtro = '') {
                const filtroLower = filtro.toLowerCase().trim();
                let agrupacionesFiltradas = todasLasAgrupaciones;

                if (filtroLower) {
                    agrupacionesFiltradas = todasLasAgrupaciones.filter(agrup =>
                        agrup.nombre.toLowerCase().includes(filtroLower)
                    );
                }

                if (agrupacionesFiltradas.length === 0) {
                    tbody.innerHTML = '<tr><td colspan="2" class="text-center py-4 text-muted">No se encontraron agrupaciones que coincidan con la búsqueda</td></tr>';
                    return;
                }

                tbody.innerHTML = agrupacionesFiltradas.map(agrup => `
                    <tr>
                        <td style="padding: 8px;">${escapeHtml(agrup.nombre)}</td>
                        <td class="text-center">
                            <button class="btn btn-sm btn-primary" onclick="window.reprocesoWeb.agregarAgrupacionReproceso(${agrup.idAgrupacion}, '${escapeHtml(agrup.nombre)}')">
                                <i class="fas fa-plus"></i> Agregar
                            </button>
                        </td>
                    </tr>
                `).join('');
            }

            renderizarAgrupaciones();

            if (buscador) {
                const nuevoBuscador = buscador.cloneNode(true);
                buscador.parentNode.replaceChild(nuevoBuscador, buscador);
                nuevoBuscador.addEventListener('keyup', function (e) {
                    renderizarAgrupaciones(this.value);
                });
            }

        } catch (error) {
            console.error('Error:', error);
            tbody.innerHTML = '<tr><td colspan="2" class="text-center py-4 text-danger">Error de conexión</td></tr>';
        }
    }

    function agregarPuestoDirecto(idPuesto, nombre, clave) {
        tipoSeleccionActual = 'puestos';
        const puesto = { idPuesto: parseInt(idPuesto), nombre, clave };

        if (puestosSeleccionados.some(p => p.idPuesto === puesto.idPuesto)) {
            Swal.fire('Advertencia', 'El puesto ya está en la lista', 'warning');
            return;
        }

        puestosSeleccionados.push(puesto);
        empleadosSeleccionados = [];
        actualizarListaEmpleados();
        cerrarModal('BusquedaPersona');
        Swal.fire('Agregado', `Puesto "${nombre}" agregado a la lista`, 'success');
    }

    function agregarAgrupacionDirecta(idAgrupacion, nombre) {
        tipoSeleccionActual = 'agrupaciones';
        const agrupacion = { idAgrupacion: parseInt(idAgrupacion), nombre };

        if (agrupacionesSeleccionadas.some(a => a.idAgrupacion === agrupacion.idAgrupacion)) {
            Swal.fire('Advertencia', 'La agrupación ya está en la lista', 'warning');
            return;
        }

        agrupacionesSeleccionadas.push(agrupacion);
        empleadosSeleccionados = [];
        actualizarListaEmpleados();
        cerrarModal('BusquedaPersona');
        Swal.fire('Agregado', `Agrupación "${nombre}" agregada a la lista`, 'success');
    }

    function limpiarSeleccionCompleta() {
        empleadosSeleccionados = [];
        puestosSeleccionados = [];
        agrupacionesSeleccionadas = [];
        actualizarTablaSeleccion();
    }

    function volverAlMenu() {
        window.volverAListaReprocesoWeb();
    }

    window.volverAListaReprocesoWeb = function () {
        if (tablaEmpleadosReproceso) {
            tablaEmpleadosReproceso.destroy();
            tablaEmpleadosReproceso = null;
        }

        empleadosSeleccionados = [];
        currentProgress = { total: 0, procesados: 0, exitosos: 0, errores: 0, porcentaje: 0, totalEmpleados: 0 };
        esMiProceso = false;
        formularioProgresoAbierto = false;

        if (detectorInterval) clearInterval(detectorInterval);
        detectorInterval = null;

        if (stompClient) {
            stompClient.disconnect();
            stompClient = null;
        }

        const template = document.getElementById('reprocesoTemplate');
        const detailContent = document.getElementById('prenominaDetailContent');

        if (template && detailContent) {
            detailContent.innerHTML = template.innerHTML;
            setTimeout(() => {
                if (window.reprocesoWeb && window.reprocesoWeb.init) {
                    window.reprocesoWeb.init();
                }
            }, 50);
        }
    };

    function configurarModalPersona() {
        const modal = document.getElementById('BusquedaPersona');
        const closeModalPersona = document.getElementById('closeModalPersona');
        const cerrarModalPersona = document.getElementById('cerrarModalPersona');

        const cerrar = () => { if (modal) modal.style.display = 'none'; };

        if (closeModalPersona) closeModalPersona.onclick = cerrar;
        if (cerrarModalPersona) cerrarModalPersona.onclick = cerrar;
        if (modal) modal.onclick = (e) => { if (e.target === modal) cerrar(); };
    }

    // ==================== INICIALIZACIÓN PÚBLICA ====================

    function init() {
        configurarEventos();
    }

    // ==================== EXPORTAR API PÚBLICA ====================

    window.reprocesoWeb = {
        init: init,
        configurarEventos: configurarEventos,
        eliminarEmpleadoReproceso: eliminarEmpleado,
        agregarEmpleadoReproceso: agregarEmpleadoDirecto,
        agregarPuestoReproceso: agregarPuestoDirecto,
        eliminarPuestoReproceso: eliminarPuesto,
        volverAListaReproceso: volverAListaReproceso,
        agregarAgrupacionReproceso: agregarAgrupacionDirecta,
        eliminarAgrupacionReproceso: eliminarAgrupacion
    };

    window.initReprocesoWebSocket = function () {
        if (window.reprocesoWeb && window.reprocesoWeb.init) {
            window.reprocesoWeb.init();
        }
    };

})();