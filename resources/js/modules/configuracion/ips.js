// =============================================
// CONFIGURACIÓN Y CONSTANTES
// =============================================
const DISPOSITIVOS_CONFIG = {
    selectores: {
        tabla: '#tablaDispositivos',
        tbody: '#dispositivos-data',
        modalDelete: '#modalConfirmDeleteDispositivo',
        loading: '#dispositivoLoading',
        configGrid: '#asistencia-cards',
        configContent: '#asistenciaContent',
        configDetail: '#asistenciaDetailContent',
        template: '#nuevoDispositivoTemplate',
        dispositivosTemplate: '#dispositivosTemplate'
    },
    endpoints: {
        dispositivos: '/api/dispositivos',
        guardar: '/api/dispositivos',
        actualizar: '/api/dispositivos',
        baja: '/api/dispositivos/baja'
    },
    mensajes: {
        nombreRequerido: 'El nombre del dispositivo es obligatorio',
        ipRequerida: 'La dirección IP es obligatoria',
        ipInvalida: 'La dirección IP no tiene un formato válido',
        guardadoExito: 'Dispositivo guardado correctamente',
        actualizadoExito: 'Dispositivo actualizado correctamente',
        eliminadoExito: 'Dispositivo eliminado correctamente',
        errorCarga: 'Error al cargar los datos del dispositivo',
        noEncontrado: 'No se encontró el dispositivo a editar',
        errorConexion: 'Error de conexión'
    },
    patronIp: /^(([0-9]|[1-9][0-9]|1[0-9]{2}|2[0-4][0-9]|25[0-5])\.){3}([0-9]|[1-9][0-9]|1[0-9]{2}|2[0-4][0-9]|25[0-5])$/
};

// =============================================
// UTILERÍAS
// =============================================
const DispositivoUtils = {
    getToken: () => document.querySelector('meta[name="api-token"]')?.content || localStorage.getItem('token'),

    getCsrfToken: () => document.querySelector('meta[name="csrf-token"]')?.content,

    mostrarLoading: (mostrar = true) => {
        const loading = document.querySelector(DISPOSITIVOS_CONFIG.selectores.loading);
        if (loading) loading.style.display = mostrar ? 'flex' : 'none';
    },

    mostrarAlerta: (icono, titulo, texto, timer = 1500) => {
        Swal.fire({ icon: icono, title: titulo, text: texto, timer, showConfirmButton: false });
    },

    destruirDataTable: () => {
        if ($.fn?.DataTable && $.fn.DataTable.isDataTable(DISPOSITIVOS_CONFIG.selectores.tabla)) {
            try {
                $(DISPOSITIVOS_CONFIG.selectores.tabla).DataTable().destroy();
                $(DISPOSITIVOS_CONFIG.selectores.tabla).removeClass('dataTable no-footer').attr('style', '');
            } catch (e) { }
        }
    },

    obtenerArrayDatos: (data) => {
        if (Array.isArray(data)) return data;
        if (data?.data && Array.isArray(data.data)) return data.data;
        return [];
    },

    validarIp: (ip) => DISPOSITIVOS_CONFIG.patronIp.test(ip)
};

// =============================================
// API SERVICE
// =============================================
const DispositivoApi = {
    async request(url, options = {}) {
        const token = DispositivoUtils.getToken();
        const headers = {
            'Authorization': `Bearer ${token}`,
            'Accept': 'application/json',
            'X-CSRF-TOKEN': DispositivoUtils.getCsrfToken(),
            ...(options.body && { 'Content-Type': 'application/json' })
        };

        try {
            const response = await fetch(url, { ...options, headers });
            const data = await response.json();

            if (!response.ok) {
                // Extraer mensaje de error detallado
                let errorMessage = data.message || data.mensaje || 'Error en la petición';

                // Si hay detalles, incluirlos
                if (data.details) {
                    try {
                        const details = typeof data.details === 'string' ? JSON.parse(data.details) : data.details;
                        if (details.mensaje) errorMessage = details.mensaje;
                    } catch (e) { }
                }

                throw {
                    status: response.status,
                    message: errorMessage,
                    data: data
                };
            }

            return data;
        } catch (error) {
            console.error('Error en API:', error);
            throw error;
        }
    },

    obtenerTodos() {
        return this.request(DISPOSITIVOS_CONFIG.endpoints.dispositivos);
    },

    guardar(data, esNuevo) {
        let url;
        let method;

        if (esNuevo) {
            url = DISPOSITIVOS_CONFIG.endpoints.guardar;
            method = 'POST';
        } else {
            // 🔥 Usar la misma URL para actualización (sin ID en URL)
            url = DISPOSITIVOS_CONFIG.endpoints.actualizar;
            method = 'PATCH'; // Coincide con tu ruta PATCH /
        }

        console.log(`Enviando ${method} a ${url}:`, data);

        return this.request(url, {
            method: method,
            body: JSON.stringify(data)
        });
    },

    eliminar(id) {
        return this.request(DISPOSITIVOS_CONFIG.endpoints.baja, {
            method: 'PATCH',
            body: JSON.stringify({ idDispositivo: parseInt(id) })
        });
    }
};

// =============================================
// GESTIÓN DE FORMULARIO
// =============================================
const DispositivoForm = {
    // Almacenar datos originales para detectar cambios
    datosOriginales: {},

    getEl: (id) => document.getElementById(id),

    // Obtener datos actuales del formulario
    getData() {
        const id = this.getEl('idDispositivo')?.value || '0';
        return {
            idDispositivo: parseInt(id),
            nombreDispositivo: this.getEl('nombreDispositivo')?.value?.trim() || '',
            descripcion: this.getEl('descripcion')?.value?.trim() || '',
            ip: this.getEl('ip')?.value?.trim() || ''
        };
    },

    // Obtener SOLO los campos que cambiaron
    getChangedData() {
        const datosActuales = this.getData();
        const datosOriginales = this.datosOriginales;

        // Si no hay datos originales (nuevo dispositivo), devolver todos
        if (!datosOriginales || Object.keys(datosOriginales).length === 0) {
            return datosActuales;
        }

        const cambios = { idDispositivo: datosActuales.idDispositivo }; // 🔥 SIEMPRE incluir ID
        let hayCambios = false;

        // Comparar cada campo
        if (datosActuales.nombreDispositivo !== datosOriginales.nombreDispositivo) {
            cambios.nombreDispositivo = datosActuales.nombreDispositivo;
            hayCambios = true;
        }

        if (datosActuales.descripcion !== datosOriginales.descripcion) {
            cambios.descripcion = datosActuales.descripcion;
            hayCambios = true;
        }

        if (datosActuales.ip !== datosOriginales.ip) {
            cambios.ip = datosActuales.ip;
            hayCambios = true;
        }

        // 🔥 Si no hay cambios en otros campos, pero tenemos ID, igual enviamos solo el ID
        // para que la API al menos sepa qué dispositivo actualizar
        return hayCambios ? cambios : { idDispositivo: datosActuales.idDispositivo };
    },

    // Guardar datos originales (cuando se carga un dispositivo para editar)
    setOriginalData(dispositivo) {
        this.datosOriginales = {
            nombreDispositivo: dispositivo.nombre || '',
            descripcion: dispositivo.descripcion || '',
            ip: dispositivo.ip || dispositivo.direccionIp || ''
        };
    },

    setData(dispositivo) {
        const idInput = this.getEl('idDispositivo');
        const nombreInput = this.getEl('nombreDispositivo');
        const descripcionInput = this.getEl('descripcion');
        const ipInput = this.getEl('ip');

        if (idInput) idInput.value = dispositivo.idDispositivo || dispositivo.id || 0;
        if (nombreInput) nombreInput.value = dispositivo.nombre || '';
        if (descripcionInput) descripcionInput.value = dispositivo.descripcion || '';
        if (ipInput) ipInput.value = dispositivo.ip || dispositivo.direccionIp || '';

        // Guardar datos originales para comparación posterior
        this.setOriginalData({
            nombre: dispositivo.nombre || '',
            descripcion: dispositivo.descripcion || '',
            ip: dispositivo.ip || dispositivo.direccionIp || ''
        });

        setTimeout(() => this.validarCampoIp(), 100);
    },

    limpiar() {
        const nombreInput = this.getEl('nombreDispositivo');
        const descripcionInput = this.getEl('descripcion');
        const ipInput = this.getEl('ip');

        if (nombreInput) nombreInput.value = '';
        if (descripcionInput) descripcionInput.value = '';
        if (ipInput) {
            ipInput.value = '';
            ipInput.style.color = '';
            ipInput.classList.remove('ip-valid', 'ip-invalid');
        }

        // Limpiar datos originales
        this.datosOriginales = {};
    },

    validar() {
        const nombre = this.getEl('nombreDispositivo')?.value?.trim();
        const ip = this.getEl('ip')?.value?.trim();

        if (!nombre) {
            DispositivoUtils.mostrarAlerta('error', 'Campo requerido', DISPOSITIVOS_CONFIG.mensajes.nombreRequerido);
            return false;
        }

        if (!ip) {
            DispositivoUtils.mostrarAlerta('error', 'Campo requerido', DISPOSITIVOS_CONFIG.mensajes.ipRequerida);
            return false;
        }

        if (!this.validarCampoIp()) {
            DispositivoUtils.mostrarAlerta('error', 'IP inválida', DISPOSITIVOS_CONFIG.mensajes.ipInvalida);
            return false;
        }

        return true;
    },

    validarCampoIp() {
        const ipInput = this.getEl('ip');
        if (!ipInput) return false;

        const esValida = DispositivoUtils.validarIp(ipInput.value);

        ipInput.style.color = esValida ? '#28a745' : '#dc3545';
        ipInput.classList.remove('ip-valid', 'ip-invalid');
        ipInput.classList.add(esValida ? 'ip-valid' : 'ip-invalid');

        return esValida;
    },

    configurarEventos() {
        const ipInput = this.getEl('ip');
        if (ipInput) {
            ipInput.removeEventListener('keyup', this.validarCampoIp);
            ipInput.removeEventListener('blur', this.validarCampoIp);

            ipInput.addEventListener('keyup', () => this.validarCampoIp());
            ipInput.addEventListener('blur', () => this.validarCampoIp());
        }
    }
};

// =============================================
// RENDERIZADO DE TABLA
// =============================================
const DispositivoTable = {
    renderLoading() {
        const tbody = document.querySelector(DISPOSITIVOS_CONFIG.selectores.tbody);
        if (!tbody) return;

        tbody.innerHTML = `
            <tr>
                <td colspan="4" style="text-align: center; padding: 40px;">
                    <div class="spinner-border text-primary" role="status">
                        <span class="visually-hidden">Cargando dispositivos...</span>
                    </div>
                </td>
            </tr>
        `;
    },

    renderError() {
        const tbody = document.querySelector(DISPOSITIVOS_CONFIG.selectores.tbody);
        if (!tbody) return;

        tbody.innerHTML = `
            <tr>
                <td colspan="4" style="padding: 40px; text-align: center; color: #dc3545;">
                    <i class="fas fa-exclamation-circle" style="font-size: 32px;"></i>
                    <p>Error al cargar los dispositivos</p>
                    <button class="btn btn-sm btn-primary" onclick="cargarDispositivos()">Reintentar</button>
                </td>
            </tr>
        `;
    },

    renderVacio() {
        const tbody = document.querySelector(DISPOSITIVOS_CONFIG.selectores.tbody);
        if (!tbody) return;

        tbody.innerHTML = `
            <tr>
                <td colspan="4" style="padding: 40px; text-align: center;">
                    <i class="fas fa-network-wired" style="font-size: 32px; opacity: 0.5;"></i>
                    <p>No hay dispositivos registrados</p>
                </td>
            </tr>
        `;
    },

    renderDispositivos(dispositivos) {
        const tbody = document.querySelector(DISPOSITIVOS_CONFIG.selectores.tbody);
        if (!tbody) return;

        if (!dispositivos?.length) {
            this.renderVacio();
            return;
        }

        tbody.innerHTML = dispositivos.map(item => {
            const id = item.idDispositivo || item.id || '';
            const nombre = item.nombre || '';
            const descripcion = item.descripcion || '';
            const ip = item.ip || item.direccionIp || '';

            return `
                <tr>
                    <td style="padding: 12px 16px; text-align: left; font-weight: 500;">${nombre}</td>
                    <td style="padding: 12px 16px; text-align: left;">${descripcion}</td>
                    <td style="padding: 12px 16px; text-align: left; font-family: monospace;">${ip}</td>
                    <td style="padding: 12px; text-align: center;">
                        <div style="display: flex; gap: 5px; justify-content: center;">
                            <button class="btn-accion editar" onclick="editarDispositivo(${id})">
                                <i class="fas fa-pencil-alt"></i>
                            </button>
                            <button class="btn-accion eliminar" onclick="confirmarEliminarDispositivo(${id}, '${nombre}')">
                                <i class="fas fa-trash"></i>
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

        const $table = $(DISPOSITIVOS_CONFIG.selectores.tabla);
        if (!$table.length || $table.find('tbody tr td[colspan]').length) return;

        if ($.fn.DataTable.isDataTable(DISPOSITIVOS_CONFIG.selectores.tabla)) {
            return $(DISPOSITIVOS_CONFIG.selectores.tabla).DataTable({ retrieve: true });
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
    }
};

function abrirFormularioDispositivo(id = null) {
    const configContent = document.querySelector(DISPOSITIVOS_CONFIG.selectores.configContent);
    const configDetail = document.querySelector(DISPOSITIVOS_CONFIG.selectores.configDetail);
    const template = document.querySelector(DISPOSITIVOS_CONFIG.selectores.template);
    const horariosContainer = document.querySelector('.horarios-container');

    if (!configContent || !configDetail || !template) return;

    // Guardar referencia al contenedor original antes de ocultarlo
    if (horariosContainer) {
        horariosContainer.style.display = 'none';
    }

    configContent.style.display = 'block';
    configDetail.innerHTML = template.innerHTML;

    const titulo = document.getElementById('tituloPagina');
    const subtitulo = document.getElementById('subtituloPagina');

    if (id) {
        titulo.textContent = 'Editar Dispositivo';
        subtitulo.innerHTML = 'Modificar datos del dispositivo';
        document.getElementById('idDispositivo').value = id;
        cargarDatosDispositivo(id);
    } else {
        titulo.textContent = 'Nuevo Dispositivo';
        subtitulo.innerHTML = 'Complete los datos del dispositivo';
        document.getElementById('idDispositivo').value = '0';
        DispositivoForm.limpiar();
    }

    DispositivoForm.configurarEventos();
    configurarEventosFormularioDispositivo();
}

window.cancelarEdicionDispositivo = function () {
    const configContent = document.querySelector(DISPOSITIVOS_CONFIG.selectores.configContent);
    const configDetail = document.querySelector(DISPOSITIVOS_CONFIG.selectores.configDetail);
    const dispositivosTemplate = document.querySelector(DISPOSITIVOS_CONFIG.selectores.dispositivosTemplate);

    if (!configContent || !configDetail || !dispositivosTemplate) return;

    configDetail.innerHTML = dispositivosTemplate.innerHTML;
    configContent.style.display = 'block';

    setTimeout(() => {
        cargarDispositivos();
        configurarEventosDispositivos();
    }, 100);
};

// =============================================
// CONFIGURACIÓN DE EVENTOS
// =============================================
function configurarEventosDispositivos() {
    const btnNuevo = document.getElementById('btnNuevoDispositivo');
    if (btnNuevo) {
        btnNuevo.removeEventListener('click', abrirFormularioDispositivo);
        btnNuevo.addEventListener('click', (e) => {
            e.preventDefault();
            abrirFormularioDispositivo();
        });
    }

    ['closeModalDeleteDispositivo', 'cancelarEliminarDispositivo'].forEach(id => {
        const btn = document.getElementById(id);
        if (btn) {
            btn.removeEventListener('click', cerrarModalDeleteDispositivo);
            btn.addEventListener('click', cerrarModalDeleteDispositivo);
        }
    });

    const confirmBtn = document.getElementById('confirmarEliminarDispositivo');
    if (confirmBtn) {
        confirmBtn.removeEventListener('click', eliminarDispositivo);
        confirmBtn.addEventListener('click', eliminarDispositivo);
    }

    window.removeEventListener('click', window.dispositivosClickHandler);
    window.dispositivosClickHandler = (e) => {
        const modal = document.querySelector(DISPOSITIVOS_CONFIG.selectores.modalDelete);
        if (e.target === modal) cerrarModalDeleteDispositivo();
    };
    window.addEventListener('click', window.dispositivosClickHandler);
}

function configurarEventosFormularioDispositivo() {
    const backBtn = document.getElementById('backToDispositivosFromTemplate');
    if (backBtn) {
        backBtn.removeEventListener('click', window.cancelarEdicionDispositivo);
        backBtn.addEventListener('click', (e) => {
            e.preventDefault();
            window.cancelarEdicionDispositivo();
        });
    }

    const limpiarBtn = document.getElementById('limpiarFormularioDispositivo');
    if (limpiarBtn) {
        limpiarBtn.removeEventListener('click', DispositivoForm.limpiar);
        limpiarBtn.addEventListener('click', (e) => {
            e.preventDefault();
            DispositivoForm.limpiar();
        });
    }

    const guardarBtn = document.getElementById('btnGuardarDispositivo');
    if (guardarBtn) {
        guardarBtn.removeEventListener('click', window.guardarDispositivo);
        guardarBtn.addEventListener('click', (e) => {
            e.preventDefault();
            window.guardarDispositivo(e);
            return false;
        });
    }
}

// =============================================
// FUNCIONES PRINCIPALES
// =============================================
function cargarDispositivos() {
    const tbody = document.querySelector(DISPOSITIVOS_CONFIG.selectores.tbody);
    if (!tbody) return;

    DispositivoUtils.destruirDataTable();
    DispositivoTable.renderLoading();

    DispositivoApi.obtenerTodos()
        .then(data => {
            const dispositivos = DispositivoUtils.obtenerArrayDatos(data);
            DispositivoTable.renderDispositivos(dispositivos);
        })
        .catch(() => {
            DispositivoTable.renderError();
        });
}

function cargarDatosDispositivo(id) {
    DispositivoUtils.mostrarLoading(true);

    DispositivoApi.obtenerTodos()
        .then(data => {
            const dispositivos = DispositivoUtils.obtenerArrayDatos(data);
            const dispositivo = dispositivos.find(d => d.idDispositivo == id || d.id == id);

            if (dispositivo) {
                DispositivoForm.setData(dispositivo);
            } else {
                DispositivoUtils.mostrarAlerta('error', 'Error', DISPOSITIVOS_CONFIG.mensajes.noEncontrado);
                // Cerrar formulario si no se encontró el dispositivo
                setTimeout(() => window.cancelarEdicionDispositivo(), 1500);
            }
        })
        .catch(() => {
            DispositivoUtils.mostrarAlerta('error', 'Error', DISPOSITIVOS_CONFIG.mensajes.errorCarga);
        })
        .finally(() => DispositivoUtils.mostrarLoading(false));
}

window.guardarDispositivo = async function (event) {
    if (event) {
        event.preventDefault();
        event.stopPropagation();
    }

    if (!DispositivoForm.validar()) return false;

    const data = DispositivoForm.getData();
    const esNuevo = data.idDispositivo === 0;

    // Para edición, obtener solo los campos modificados
    let datosEnviar;
    if (!esNuevo) {
        const cambios = DispositivoForm.getChangedData();
        if (!cambios) {
            // No hay cambios, mostrar mensaje y cerrar
            DispositivoUtils.mostrarAlerta('info', 'Sin cambios', 'No se detectaron modificaciones en los datos');
            window.cancelarEdicionDispositivo();
            return false;
        }
        datosEnviar = cambios;
    } else {
        datosEnviar = data;
    }

    DispositivoUtils.mostrarLoading(true);

    try {
        const result = await DispositivoApi.guardar(datosEnviar, esNuevo);

        DispositivoUtils.mostrarAlerta('success', 'Éxito',
            esNuevo ? DISPOSITIVOS_CONFIG.mensajes.guardadoExito : DISPOSITIVOS_CONFIG.mensajes.actualizadoExito);

        // Cerrar formulario y recargar tabla
        window.cancelarEdicionDispositivo();

    } catch (error) {
        // Mostrar mensaje de error detallado
        let mensajeError = error.message || DISPOSITIVOS_CONFIG.mensajes.errorConexion;

        // Si el error es por IP duplicada, mostrar mensaje más amigable
        if (mensajeError.includes('IP') && mensajeError.includes('registrada')) {
            mensajeError = 'La dirección IP ya está registrada en otro dispositivo';
        }

        DispositivoUtils.mostrarAlerta('error', 'Error', mensajeError);
        DispositivoUtils.mostrarLoading(false);
    }

    return false;
};

// =============================================
// ELIMINACIÓN
// =============================================
window.confirmarEliminarDispositivo = function (id, nombre) {
    const modal = document.querySelector(DISPOSITIVOS_CONFIG.selectores.modalDelete);
    const span = document.getElementById('dispositivoEliminar');

    if (modal && span) {
        span.textContent = nombre;
        modal.dataset.id = id;
        modal.classList.add('show');
    }
};

function cerrarModalDeleteDispositivo() {
    const modal = document.querySelector(DISPOSITIVOS_CONFIG.selectores.modalDelete);
    if (modal) {
        modal.classList.remove('show');
        delete modal.dataset.id;
    }
}

async function eliminarDispositivo() {
    const modal = document.querySelector(DISPOSITIVOS_CONFIG.selectores.modalDelete);
    const id = modal?.dataset.id;
    if (!id) return;

    DispositivoUtils.mostrarLoading(true);
    cerrarModalDeleteDispositivo();

    try {
        const result = await DispositivoApi.eliminar(id);

        DispositivoUtils.mostrarAlerta('success', 'Eliminado', DISPOSITIVOS_CONFIG.mensajes.eliminadoExito);
        cargarDispositivos();

    } catch (error) {
        DispositivoUtils.mostrarAlerta('error', 'Error', error.message || DISPOSITIVOS_CONFIG.mensajes.errorConexion);
    } finally {
        DispositivoUtils.mostrarLoading(false);
    }
}

// =============================================
// FUNCIONES EXPUESTAS GLOBALMENTE
// =============================================
window.editarDispositivo = abrirFormularioDispositivo;
window.validateIp = (id) => DispositivoForm.validarCampoIp();
window.cargarDispositivos = cargarDispositivos;
window.confirmarEliminarDispositivo = confirmarEliminarDispositivo;
// =============================================
// INICIALIZACIÓN
// =============================================
window.initDispositivos = function () {
    cargarDispositivos();
    configurarEventosDispositivos();
};

window.initIPs = window.initDispositivos;

document.addEventListener('DOMContentLoaded', function () {
    if (document.getElementById('tablaDispositivos')) {
        setTimeout(() => initDispositivos(), 100);
    }
});