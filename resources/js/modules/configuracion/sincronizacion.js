// =============================================
// CONFIGURACIÓN Y CONSTANTES - SINCRONIZACIÓN
// =============================================
const SINCRONIZACION_CONFIG = {
    selectores: {
        tabla: '#tablaSincronizacion',
        tbody: '#sincronizacion-data',
        modalSincronizacion: '#modalSincronizacion',
        modalResultados: '#modalResultados',
        loading: '#sincronizacionLoading',
        configGrid: '#asistencia-cards',
        configContent: '#asistenciaContent',
        configDetail: '#asistenciaDetailContent',
        barraProgreso: '#barraProgreso',
        dispositivoActual: '#dispositivoActual',
        estadoSincronizacion: '#estadoSincronizacion',
        registrosProcesados: '#registrosProcesados',
        tiempoEstimado: '#tiempoEstimado',
        logContainer: '.sincronizacion-log .log-container'
    },
    endpoints: {
        sincronizacion: '/api/dispositivos/sincronizacion',
        sincronizacionById: (id) => `/api/dispositivos/sincronizacion/${id}`,
        horafecha: '/api/dispositivos/horafecha',
        horafechaById: (id) => `/api/dispositivos/horafecha/${id}`
    },
    mensajes: {
        errorCarga: 'Error al cargar los dispositivos',
        errorConexion: 'Error de conexión con el servidor',
        sinDispositivos: 'No hay dispositivos registrados',
        sincronizando: 'Sincronizando dispositivo',
        sincronizacionExitosa: 'Dispositivo sincronizado exitosamente',
        sincronizacionFallida: 'Error al sincronizar el dispositivo',
        fechaHoraActualizada: 'Fecha y hora actualizadas exitosamente',
        errorActualizacion: 'Error al actualizar fecha y hora'
    }
};

// =============================================
// API SERVICE - SINCRONIZACIÓN
// =============================================
// =============================================
// API SERVICE - SINCRONIZACIÓN
// =============================================
const SincronizacionService = {
    obtenerDispositivosConEstado: async () => {
        const response = await ApiService.get(SINCRONIZACION_CONFIG.endpoints.sincronizacion);

        // GET devuelve un array directamente
        if (Array.isArray(response)) {
            return response;
        }

        // Por si acaso hay un wrapper
        if (response && response.success === true && Array.isArray(response.data)) {
            return response.data;
        }

        throw new Error('Estructura de respuesta inválida en GET /sincronizacion');
    },

    obtenerFechaHora: (idDispositivo) => ApiService.get(SINCRONIZACION_CONFIG.endpoints.horafechaById(idDispositivo)),

    sincronizarDispositivo: async (idDispositivo) => {
        const response = await ApiService.patch(SINCRONIZACION_CONFIG.endpoints.sincronizacionById(idDispositivo));

        // Validar la respuesta del PATCH (viene envuelta en {success, message, data})
        if (!response) {
            throw new Error('No hay respuesta del servidor');
        }

        // Verificar si la respuesta tiene el campo 'success'
        if (response.success === false) {
            throw new Error(response.message || 'La sincronización falló');
        }

        // Verificar que exista 'data'
        if (!response.data) {
            throw new Error('Respuesta del servidor incompleta');
        }

        // Verificar el estatus dentro de data
        if (response.data.estatus === false) {
            throw new Error('El dispositivo reportó un error en la sincronización');
        }

        // Retornar los datos del dispositivo (igual estructura que GET)
        return response.data;
    },

    actualizarFechaHora: (idDispositivo, fecha, hora) => ApiService.patch(SINCRONIZACION_CONFIG.endpoints.horafecha, {
        idDispositivo,
        fecha,
        hora
    })
};

// =============================================
// UTILERÍAS
// =============================================
const SincronizacionUtils = {
    mostrarLoading: (mostrar = true) => {
        const loading = document.querySelector(SINCRONIZACION_CONFIG.selectores.loading);
        if (loading) loading.style.display = mostrar ? 'flex' : 'none';
    },

    mostrarAlerta: (icono, titulo, texto, timer = 1500) => {
        Swal.fire({ icon: icono, title: titulo, text: texto, timer, showConfirmButton: false });
    },

    mostrarConfirmacion: async (titulo, texto, icono = 'question') => {
        const result = await Swal.fire({
            title: titulo,
            text: texto,
            icon: icono,
            showCancelButton: true,
            confirmButtonColor: '#3085d6',
            cancelButtonColor: '#d33',
            confirmButtonText: 'Sí, sincronizar',
            cancelButtonText: 'Cancelar'
        });
        return result.isConfirmed;
    },

    destruirDataTable: () => {
        if ($.fn?.DataTable && $.fn.DataTable.isDataTable(SINCRONIZACION_CONFIG.selectores.tabla)) {
            try {
                $(SINCRONIZACION_CONFIG.selectores.tabla).DataTable().destroy();
                $(SINCRONIZACION_CONFIG.selectores.tabla).removeClass('dataTable no-footer').attr('style', '');
            } catch (e) { }
        }
    },

    formatearFechaHora: (fecha, hora) => {
        if (!fecha || !hora) return '<span class="text-muted">No sincronizado</span>';

        // Formatear fecha de YYYY-MM-DD a DD-MM-YYYY (con guiones)
        let fechaFormateada = fecha;
        if (fecha && fecha.includes('-')) {
            const partes = fecha.split('-');
            if (partes.length === 3) {
                fechaFormateada = `${partes[2]}-${partes[1]}-${partes[0]}`; // 🔥 Cambiado / por -
            }
        }

        // Formatear hora (quitar segundos si es necesario)
        let horaFormateada = hora;
        if (hora && hora.length > 5) {
            horaFormateada = hora.substring(0, 5);
        }

        return `${fechaFormateada} ${horaFormateada}`;
    },

    convertirFechaHoraParaMostrar(fecha, hora) {
        if (!fecha || !hora) return '<span class="text-muted">No sincronizado</span>';

        // Si la fecha viene en formato YYYY-MM-DD, convertir a DD-MM-YYYY
        let fechaFormateada = fecha;
        if (fecha && fecha.match(/^\d{4}-\d{2}-\d{2}$/)) {
            const partes = fecha.split('-');
            fechaFormateada = `${partes[2]}-${partes[1]}-${partes[0]}`;
        }

        // Formatear hora (quitar segundos)
        let horaFormateada = hora;
        if (hora && hora.length > 5) {
            horaFormateada = hora.substring(0, 5);
        }

        return `${fechaFormateada} ${horaFormateada}`;
    },

    obtenerEstado: (estatus, fecha, hora) => {
        if (estatus === true && fecha && hora) {
            return { clase: 'status-online', texto: 'Sincronizado', icono: 'fa-check-circle' };
        }
        if (estatus === false) {
            return { clase: 'status-offline', texto: 'Sin sincronizar', icono: 'fa-exclamation-circle' };
        }
        if (estatus === null) {
            return { clase: 'status-pending', texto: 'Nunca sincronizado', icono: 'fa-clock' };
        }
        return { clase: 'status-pending', texto: 'Pendiente', icono: 'fa-clock' };
    },

    formatearFechaParaAPI: (date) => {
        return date.toISOString().split('T')[0];
    },

    formatearHoraParaAPI: (date) => {
        return date.toTimeString().split(' ')[0];
    },

    agregarLog: (mensaje, tipo = 'info') => {
        const logContainer = document.querySelector(SINCRONIZACION_CONFIG.selectores.logContainer);
        if (!logContainer) return;

        const timestamp = new Date().toLocaleTimeString();
        const logEntry = document.createElement('div');
        logEntry.className = `log-entry log-${tipo}`;
        logEntry.innerHTML = `<span class="log-time">[${timestamp}]</span> <span class="log-message">${mensaje}</span>`;
        logContainer.appendChild(logEntry);
        logContainer.scrollTop = logContainer.scrollHeight;
    },

    limpiarLogs: () => {
        const logContainer = document.querySelector(SINCRONIZACION_CONFIG.selectores.logContainer);
        if (logContainer) logContainer.innerHTML = '';
    },

    actualizarProgreso: (porcentaje, estado, procesados = null, tiempo = null) => {
        const barra = document.querySelector(SINCRONIZACION_CONFIG.selectores.barraProgreso);
        const estadoEl = document.querySelector(SINCRONIZACION_CONFIG.selectores.estadoSincronizacion);
        const procesadosEl = document.querySelector(SINCRONIZACION_CONFIG.selectores.registrosProcesados);
        const tiempoEl = document.querySelector(SINCRONIZACION_CONFIG.selectores.tiempoEstimado);

        if (barra) {
            barra.style.width = `${porcentaje}%`;
            barra.textContent = `${porcentaje}%`;
        }
        if (estadoEl) estadoEl.textContent = estado;
        if (procesadosEl && procesados !== null) procesadosEl.textContent = procesados;
        if (tiempoEl && tiempo) tiempoEl.textContent = tiempo;
    },

    abrirModal: (modalId) => {
        const modal = document.querySelector(modalId);
        if (modal) modal.style.display = 'flex';
    },

    cerrarModal: (modalId) => {
        const modal = document.querySelector(modalId);
        if (modal) modal.style.display = 'none';
    },

    configurarCierreModal: () => {
        const closeBtns = document.querySelectorAll('.modal-close-custom');
        closeBtns.forEach(btn => {
            btn.removeEventListener('click', () => { });
            btn.addEventListener('click', function () {
                const modal = this.closest('.modal-custom');
                if (modal) modal.style.display = 'none';
            });
        });

        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal-custom')) {
                e.target.style.display = 'none';
            }
        });
    }
};

// =============================================
// RENDERIZADO DE TABLA
// =============================================
const SincronizacionTable = {
    renderLoading() {
        const tbody = document.querySelector(SINCRONIZACION_CONFIG.selectores.tbody);
        if (!tbody) return;

        tbody.innerHTML = `
            <tr>
                <td colspan="6" style="text-align: center; padding: 40px;">
                    <div class="spinner-border text-primary" role="status">
                        <span class="visually-hidden">Cargando dispositivos...</span>
                    </div>
                </td>
            </tr>
        `;
    },

    renderError() {
        const tbody = document.querySelector(SINCRONIZACION_CONFIG.selectores.tbody);
        if (!tbody) return;

        tbody.innerHTML = `
            <tr>
                <td colspan="6" style="padding: 40px; text-align: center; color: var(--danger);">
                    <i class="fas fa-exclamation-circle" style="font-size: 32px;"></i>
                    <p>${SINCRONIZACION_CONFIG.mensajes.errorCarga}</p>
                    <button class="btn btn-sm btn-primary" onclick="cargarDispositivosSincronizacion()">Reintentar</button>
                </td>
            </tr>
        `;
    },

    renderVacio() {
        const tbody = document.querySelector(SINCRONIZACION_CONFIG.selectores.tbody);
        if (!tbody) return;

        tbody.innerHTML = `
            <tr>
                <td colspan="5" style="padding: 40px; text-align: center;">
                    <i class="fas fa-network-wired" style="font-size: 32px; opacity: 0.5;"></i>
                    <p>${SINCRONIZACION_CONFIG.mensajes.sinDispositivos}</p>
                </td>
            </tr>
        `;
    },

    renderDispositivos(dispositivos) {
        const tbody = document.querySelector(SINCRONIZACION_CONFIG.selectores.tbody);
        if (!tbody) return;

        if (!dispositivos?.length) {
            this.renderVacio();
            return;
        }

        tbody.innerHTML = dispositivos.map(item => {
            const dispositivo = item.dispositivo;
            const fecha = item.fecha;
            const hora = item.hora;
            const estatus = item.estatus;

            const estado = SincronizacionUtils.obtenerEstado(estatus, fecha, hora);
            const ultimaSincronizacion = SincronizacionUtils.convertirFechaHoraParaMostrar(fecha, hora);

            return `
            <tr data-id="${dispositivo.idDispositivo}">
                <td style="padding: 12px 16px; font-weight: 500;">${dispositivo.nombre}</td>
                <td style="padding: 12px 16px; font-family: monospace; color: var(--success);">${dispositivo.ip}</td>
                <td style="padding: 12px 16px;">${ultimaSincronizacion}</td>
                <td style="padding: 12px 16px; text-align: center;">
                    <span class="status-badge ${estado.clase}">
                        <i class="fas ${estado.icono}"></i> ${estado.texto}
                    </span>
                </td>
                <td style="padding: 12px; text-align: center;">
                    <div style="display: flex; gap: 5px; justify-content: center;">
                        <button class="btn-accion activar" onclick="sincronizarDispositivo(${dispositivo.idDispositivo}, '${dispositivo.nombre.replace(/'/g, "\\'")}')" 
                            title="Sincronizar dispositivo">
                            <i class="fas fa-sync-alt"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
        }).join('');

        setTimeout(() => this.inicializarDataTable(), 100);
    },

    inicializarDataTable() {
        if (!$.fn?.DataTable) return;

        const $table = $(SINCRONIZACION_CONFIG.selectores.tabla);
        if (!$table.length || $table.find('tbody tr td[colspan]').length) return;

        if ($.fn.DataTable.isDataTable(SINCRONIZACION_CONFIG.selectores.tabla)) {
            return $(SINCRONIZACION_CONFIG.selectores.tabla).DataTable({ retrieve: true });
        }

        $table.DataTable({
            language: {
                url: '/js/datatables/es-ES.json',
                emptyTable: "No hay dispositivos disponibles",
                zeroRecords: "No se encontraron dispositivos",
                infoEmpty: "Mostrando 0 a 0 de 0 dispositivos",
            },
            pageLength: 10,
            lengthMenu: [[5, 10, 25, 50, -1], [5, 10, 25, 50, "Todos"]],
            responsive: true,
            autoWidth: false,
            ordering: true,
            order: [[0, 'asc']]
        });
    },

    actualizarEstadisticas(dispositivos) {
        const total = dispositivos.length;
        const sincronizados = dispositivos.filter(d => d.estatus === true && d.fecha && d.hora).length;
        const noSincronizados = dispositivos.filter(d => d.estatus === false).length;
        const pendientes = dispositivos.filter(d => d.estatus === null).length;

        const totalElement = document.getElementById('totalDispositivos');
        const enLineaElement = document.getElementById('totalEnLinea');
        const fueraLineaElement = document.getElementById('totalFueraLinea');
        const pendientesElement = document.getElementById('totalPendientes');

        if (totalElement) totalElement.textContent = total;
        if (enLineaElement) enLineaElement.textContent = sincronizados;
        if (fueraLineaElement) fueraLineaElement.textContent = noSincronizados;
        if (pendientesElement) pendientesElement.textContent = pendientes;
    },

    actualizarFila(dispositivoId, nuevaData) {
        const fila = document.querySelector(`#tablaSincronizacion tbody tr[data-id="${dispositivoId}"]`);
        if (!fila) return;

        const estado = SincronizacionUtils.obtenerEstado(nuevaData.estatus, nuevaData.fecha, nuevaData.hora);
        const ultimaSincronizacion = SincronizacionUtils.convertirFechaHoraParaMostrar(nuevaData.fecha, nuevaData.hora);

        const celdas = fila.cells;

        // 🔥 CORRECCIÓN: La columna 2 es fecha/hora, columna 3 es estado
        if (celdas[2]) celdas[2].innerHTML = ultimaSincronizacion;
        if (celdas[3]) {
            celdas[3].innerHTML = `
            <span class="status-badge ${estado.clase}">
                <i class="fas ${estado.icono}"></i> ${estado.texto}
            </span>
        `;
        }

        // Actualizar estadísticas
        const dispositivos = Array.from(document.querySelectorAll('#tablaSincronizacion tbody tr[data-id]')).map(tr => {
            const id = parseInt(tr.getAttribute('data-id'));
            const statusCell = tr.cells[4]?.querySelector('.status-badge');
            const estatusTexto = statusCell?.textContent.trim();
            return {
                estatus: estatusTexto === 'Sincronizado' ? true : (estatusTexto === 'Sin sincronizar' ? false : null),
                fecha: tr.cells[3]?.innerHTML.includes('No sincronizado') ? null : '2024-01-01',
                hora: tr.cells[3]?.innerHTML.includes('No sincronizado') ? null : '00:00:00'
            };
        });
        this.actualizarEstadisticas(dispositivos);
    }
};

// =============================================
// API SERVICE BASE
// =============================================
const ApiService = {
    async request(url, options = {}) {
        const token = document.querySelector('meta[name="api-token"]')?.content || localStorage.getItem('token');
        const csrfToken = document.querySelector('meta[name="csrf-token"]')?.content;

        const headers = {
            'Accept': 'application/json',
            'Content-Type': 'application/json',
            'X-CSRF-TOKEN': csrfToken,
            ...(token && { 'Authorization': `Bearer ${token}` }),
            ...options.headers
        };

        try {
            const response = await fetch(url, { ...options, headers });

            if (!response.ok) {
                let errorMessage = `Error HTTP ${response.status}`;

                try {
                    const errorData = await response.json();
                    errorMessage = errorData.message || errorData.error || errorMessage;
                } catch (e) {
                    // Si no es JSON, intentar texto plano
                    const textError = await response.text();
                    if (textError) errorMessage = textError;
                }

                throw {
                    status: response.status,
                    message: errorMessage,
                    isHttpError: true
                };
            }

            return await response.json();
        } catch (error) {
            console.error('Error en API:', error);
            throw error;
        }
    },

    get(url) {
        return this.request(url, { method: 'GET' });
    },

    post(url, data) {
        return this.request(url, {
            method: 'POST',
            body: JSON.stringify(data)
        });
    },

    put(url, data) {
        return this.request(url, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    },

    patch(url, data) {
        return this.request(url, {
            method: 'PATCH',
            body: JSON.stringify(data)
        });
    }
};

// =============================================
// FUNCIONES PRINCIPALES
// =============================================
async function cargarDispositivosSincronizacion() {
    const tbody = document.querySelector(SINCRONIZACION_CONFIG.selectores.tbody);
    if (!tbody) return;

    SincronizacionUtils.destruirDataTable();
    SincronizacionTable.renderLoading();

    try {
        const dispositivos = await SincronizacionService.obtenerDispositivosConEstado();
        SincronizacionTable.renderDispositivos(dispositivos);
        SincronizacionTable.actualizarEstadisticas(dispositivos);

    } catch (error) {
        console.error('Error al cargar dispositivos:', error);
        SincronizacionTable.renderError();
    }
}

async function sincronizarDispositivo(id, nombre) {
    const confirmado = await SincronizacionUtils.mostrarConfirmacion(
        'Sincronizar dispositivo',
        `¿Estás seguro de que deseas sincronizar el dispositivo "${nombre}"?`
    );

    if (!confirmado) return;

    SincronizacionUtils.mostrarLoading(true);
    SincronizacionUtils.agregarLog(`Iniciando sincronización de ${nombre}...`, 'info');

    try {
        const resultado = await SincronizacionService.sincronizarDispositivo(id);

        // resultado ya contiene { dispositivo, fecha, hora, estatus }
        console.log('Sincronización exitosa:', resultado);

        SincronizacionTable.actualizarFila(id, {
            estatus: true,
            fecha: resultado.fecha,
            hora: resultado.hora
        });

        SincronizacionUtils.agregarLog(`✓ ${nombre} sincronizado exitosamente - Fecha: ${resultado.fecha} Hora: ${resultado.hora}`, 'success');
        SincronizacionUtils.mostrarAlerta('success', 'Éxito', `${SINCRONIZACION_CONFIG.mensajes.sincronizacionExitosa}\nFecha: ${resultado.fecha} ${resultado.hora}`);

        // Opcional: Actualizar estadísticas
        const dispositivosActualizados = await SincronizacionService.obtenerDispositivosConEstado();
        SincronizacionTable.actualizarEstadisticas(dispositivosActualizados);

    } catch (error) {
        console.error('Error al sincronizar:', error);
        SincronizacionUtils.agregarLog(`✗ Error al sincronizar ${nombre}: ${error.message}`, 'error');
        SincronizacionUtils.mostrarAlerta('error', 'Error', error.message || SINCRONIZACION_CONFIG.mensajes.sincronizacionFallida);
    } finally {
        SincronizacionUtils.mostrarLoading(false);
    }
}

async function editarFechaHora(id, nombre) {
    // Obtener fecha y hora actual del dispositivo
    try {
        const data = await SincronizacionService.obtenerFechaHora(id);

        const { value: formValues } = await Swal.fire({
            title: `Editar fecha y hora - ${nombre}`,
            html: `
                <div style="text-align: left;">
                    <label style="display: block; margin-bottom: 5px; font-weight: 500;">Fecha:</label>
                    <input type="date" id="fechaInput" class="swal2-input" value="${data.fecha || ''}" style="width: 100%;">
                    <label style="display: block; margin-top: 15px; margin-bottom: 5px; font-weight: 500;">Hora:</label>
                    <input type="time" id="horaInput" class="swal2-input" value="${data.hora || ''}" step="1" style="width: 100%;">
                </div>
            `,
            focusConfirm: false,
            showCancelButton: true,
            confirmButtonText: 'Guardar',
            cancelButtonText: 'Cancelar',
            preConfirm: () => {
                const fecha = document.getElementById('fechaInput').value;
                const hora = document.getElementById('horaInput').value;

                if (!fecha || !hora) {
                    Swal.showValidationMessage('La fecha y hora son requeridas');
                    return false;
                }

                return { fecha, hora };
            }
        });

        if (formValues) {
            SincronizacionUtils.mostrarLoading(true);

            await SincronizacionService.actualizarFechaHora(id, formValues.fecha, formValues.hora);

            // Actualizar en la tabla
            SincronizacionTable.actualizarFila(id, {
                estatus: true,
                fecha: formValues.fecha,
                hora: formValues.hora
            });

            SincronizacionUtils.mostrarAlerta('success', 'Éxito', SINCRONIZACION_CONFIG.mensajes.fechaHoraActualizada);
        }
    } catch (error) {
        console.error('Error al editar fecha/hora:', error);
        SincronizacionUtils.mostrarAlerta('error', 'Error', error.message || SINCRONIZACION_CONFIG.mensajes.errorActualizacion);
    } finally {
        SincronizacionUtils.mostrarLoading(false);
    }
}

async function sincronizarTodos() {
    const confirmado = await SincronizacionUtils.mostrarConfirmacion(
        'Sincronización masiva',
        '¿Estás seguro de que deseas sincronizar TODOS los dispositivos? Esta operación puede tomar varios minutos.'
    );

    if (!confirmado) return;

    SincronizacionUtils.limpiarLogs();
    SincronizacionUtils.abrirModal('#modalSincronizacion');
    SincronizacionUtils.actualizarProgreso(0, 'Iniciando sincronización masiva...', 0, 'Calculando...');

    try {
        const dispositivos = await SincronizacionService.obtenerDispositivosConEstado();
        const total = dispositivos.length;
        let completados = 0;
        let errores = 0;

        SincronizacionUtils.agregarLog(`Iniciando sincronización de ${total} dispositivos`, 'info');

        for (let i = 0; i < dispositivos.length; i++) {
            const dispositivo = dispositivos[i];
            const progreso = Math.round(((i + 1) / total) * 100);
            const dispositivoId = dispositivo.dispositivo.idDispositivo;
            const dispositivoNombre = dispositivo.dispositivo.nombre;

            SincronizacionUtils.actualizarProgreso(
                progreso,
                `Sincronizando ${dispositivoNombre}...`,
                `${completados + errores}/${total}`,
                `${Math.round((total - (i + 1)) * 0.5)} segundos aprox.`
            );
            SincronizacionUtils.agregarLog(`Procesando: ${dispositivoNombre}`, 'info');

            try {
                const resultado = await SincronizacionService.sincronizarDispositivo(dispositivoId);

                // Convertir fecha si es necesario
                let fechaParaAPI = resultado.fecha;
                if (resultado.fecha && resultado.fecha.includes('-')) {
                    const partes = resultado.fecha.split('-');
                    if (partes.length === 3 && partes[0].length === 2) {
                        fechaParaAPI = `${partes[2]}-${partes[1]}-${partes[0]}`;
                    }
                }

                SincronizacionTable.actualizarFila(dispositivoId, {
                    estatus: true,
                    fecha: fechaParaAPI,
                    hora: resultado.hora
                });

                completados++;
                SincronizacionUtils.agregarLog(`✓ ${dispositivoNombre} sincronizado - Fecha: ${resultado.fecha} ${resultado.hora}`, 'success');

            } catch (error) {
                errores++;
                SincronizacionUtils.agregarLog(`✗ Error en ${dispositivoNombre}: ${error.message}`, 'error');
            }
        }

        SincronizacionUtils.actualizarProgreso(100, 'Sincronización completada', `${completados + errores}/${total}`, 'Finalizado');
        SincronizacionUtils.agregarLog(`=== FINALIZADO: ${completados} éxitos, ${errores} errores ===`, completados === total ? 'success' : 'warning');

        setTimeout(() => {
            SincronizacionUtils.cerrarModal('#modalSincronizacion');
            SincronizacionUtils.mostrarAlerta('success', 'Completado', `Sincronización finalizada: ${completados} exitosos, ${errores} errores`, 3000);
        }, 2000);

    } catch (error) {
        console.error('Error en sincronización masiva:', error);
        SincronizacionUtils.agregarLog(`Error general: ${error.message}`, 'error');
        SincronizacionUtils.mostrarAlerta('error', 'Error', 'Ocurrió un error durante la sincronización masiva');
    }
}

// =============================================
// CONFIGURACIÓN DE EVENTOS
// =============================================
function configurarEventosSincronizacion() {
    const btnSincronizarTodos = document.getElementById('btnSincronizarTodos');
    if (btnSincronizarTodos) {
        btnSincronizarTodos.removeEventListener('click', sincronizarTodos);
        btnSincronizarTodos.addEventListener('click', sincronizarTodos);
    }

    const cancelarBtn = document.getElementById('cancelarSincronizacion');
    if (cancelarBtn) {
        cancelarBtn.addEventListener('click', () => {
            SincronizacionUtils.cerrarModal('#modalSincronizacion');
        });
    }

    const cerrarResultados = document.getElementById('cerrarResultados');
    if (cerrarResultados) {
        cerrarResultados.addEventListener('click', () => {
            SincronizacionUtils.cerrarModal('#modalResultados');
        });
    }

    SincronizacionUtils.configurarCierreModal();
}

// =============================================
// FUNCIONES EXPUESTAS GLOBALMENTE
// =============================================
window.sincronizarDispositivo = sincronizarDispositivo;
window.sincronizarTodos = sincronizarTodos;
window.cargarDispositivosSincronizacion = cargarDispositivosSincronizacion;
window.editarFechaHora = editarFechaHora;

// =============================================
// INICIALIZACIÓN
// =============================================
window.initSincronizacion = function () {
    cargarDispositivosSincronizacion();
    configurarEventosSincronizacion();
};

document.addEventListener('DOMContentLoaded', function () {
    if (document.getElementById('tablaSincronizacion')) {
        setTimeout(() => initSincronizacion(), 100);
    }
});