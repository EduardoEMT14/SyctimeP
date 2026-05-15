// =============================================
// CONFIGURACIÓN Y CONSTANTES
// =============================================
const CONFIG = {
    selectores: {
        loading: '#asignacionLoading',
        configGrid: '#asistencia-cards',
        configContent: '#asistenciaContent',
        configDetail: '#asistenciaDetailContent',
        template: '#asignacionGeolocalizacionTemplate',
        editarTemplate: '#editarGeolocalizacionTemplate',
        puntoTemplate: '#nuevoPuntoUsuarioTemplate',
        tablaUsuarios: '#tablaUsuariosGeo',
        tablaUsuariosBody: '#usuariosGeoData',
        modalUsuarios: '#modalUsuariosGeo',
        mapaPuntoUsuario: '#mapaPuntoUsuarioGeo'
    },
    endpoints: {
        usuariosBuscar: '/api/geolocalizacion/usuario/buscar',
        usuariosBuscarPorTipo: '/api/geolocalizacion/usuarios/buscar',
        usuariosFiltrados: '/api/personas/buscar/usuarios/por-nombre',
        usuariosLista: '/api/personas/buscar/usuarios',
        usuarioAcceso: '/api/geolocalizacion/usuario/acceso',
        usuarioPunto: '/api/geolocalizacion/usuario',
        usuarioPuntoBaja: '/api/geolocalizacion/usuario/baja'
    },
    mensajes: {
        sinSeleccion: 'Seleccione al menos un elemento para buscar',
        errorConexion: 'Error de conexión con el servidor',
        errorCarga: 'Error al cargar los datos',
        guardadoExito: 'Configuración guardada correctamente',
        actualizadoExito: 'Punto actualizado correctamente',
        eliminadoExito: 'Punto eliminado correctamente'
    },
    mapa: {
        latDefault: 19.4326,
        lngDefault: -99.1332,
        radioDefault: 100,
        zoomDefault: 15,
        zoomAlta: 18
    }
};

// =============================================
// UTILERÍAS
// =============================================
const Utils = {
    getToken: () => document.querySelector('meta[name="csrf-token"]')?.content,

    mostrarLoading: (mostrar = true) => {
        const loading = document.querySelector(CONFIG.selectores.loading);
        if (loading) loading.style.display = mostrar ? 'flex' : 'none';
    },

    mostrarAlerta: (icono, titulo, texto, timer = 1500) => {
        const isHtml = /<[a-z][\s\S]*>/i.test(texto);
        Swal.fire({
            icon: icono,
            title: titulo,
            [isHtml ? 'html' : 'text']: texto,
            timer,
            showConfirmButton: false
        });
    },

    mostrarAlertaConfirmacion: (icono, titulo, texto, timer = null) => {
        const isHtml = /<[a-z][\s\S]*>/i.test(texto);
        const config = {
            icon: icono,
            title: titulo,
            [isHtml ? 'html' : 'text']: texto,
            showConfirmButton: true,
            confirmButtonText: 'Aceptar'
        };
        if (timer) config.timer = timer;
        return Swal.fire(config);
    },

    mostrarError: (mensaje) => {
        Swal.fire({
            icon: 'error',
            title: 'Error',
            text: mensaje,
            confirmButtonText: 'Aceptar'
        });
    },

    mostrarConfirmacion: (titulo, texto, callback, textoConfirmar = 'Sí, continuar', textoCancelar = 'Cancelar') => {
        const isHtml = /<[a-z][\s\S]*>/i.test(texto);
        Swal.fire({
            title: titulo,
            [isHtml ? 'html' : 'text']: texto,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: textoConfirmar,
            cancelButtonText: textoCancelar
        }).then((result) => {
            if (result.isConfirmed && callback) callback();
        });
    },

    escapeHtml: (text) => {
        if (!text) return '';
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    },

    destruirDataTable: (selector) => {
        if ($.fn?.DataTable && $.fn.DataTable.isDataTable(selector)) {
            $(selector).DataTable().destroy();
            $(selector).empty();
        }
    }
};

// =============================================
// API SERVICE
// =============================================
const ApiService = {
    async request(url, method = 'GET', data = null) {
        const options = {
            method,
            headers: {
                'X-CSRF-TOKEN': Utils.getToken(),
                'Accept': 'application/json',
                ...(data && { 'Content-Type': 'application/json' })
            },
            ...(data && { body: JSON.stringify(data) })
        };
        const response = await fetch(url, options);
        return response.json();
    },
    get: (url) => ApiService.request(url),
    post: (url, data) => ApiService.request(url, 'POST', data),
    patch: (url, data) => ApiService.request(url, 'PATCH', data),
    delete: (url) => ApiService.request(url, 'DELETE')
};

// =============================================
// GEOLOCALIZACION SERVICE
// =============================================
const GeolocalizacionService = {
    obtenerUsuarioGeo: (id) => ApiService.get(`${CONFIG.endpoints.usuariosBuscar}/${id}`),
    actualizarAccesoLibre: (idPersona, accesoLibre) =>
        ApiService.patch(CONFIG.endpoints.usuarioAcceso, { idPersona, accesoLibre }),
    buscarUsuariosPorTipo: (pagina, tipo) => {
        const params = new URLSearchParams();
        params.append('page', pagina);
        params.append('tipo', tipo);
        return ApiService.get(`${CONFIG.endpoints.usuariosBuscarPorTipo}?${params.toString()}`);
    },
    guardarPunto: (data, esEdicion) => ApiService[esEdicion ? 'patch' : 'post'](CONFIG.endpoints.usuarioPunto, data),
    eliminarPunto: (idUsuarioPunto, idUsuario) =>
        ApiService.patch(CONFIG.endpoints.usuarioPuntoBaja, { idUsuarioPunto, idUsuario }),
    buscarUsuarios: (pagina, busqueda, estado = 1) => {
        const url = busqueda?.trim()
            ? `${CONFIG.endpoints.usuariosFiltrados}?page=${pagina}&size=10&estado=${estado}&nombre=${encodeURIComponent(busqueda)}`
            : `${CONFIG.endpoints.usuariosLista}?page=${pagina}&size=10&estado=${estado}`;
        return ApiService.get(url);
    }
};

// =============================================
// DATA TABLE MANAGER
// =============================================
const DataTableManager = {
    destruir: (selector) => {
        if ($.fn?.DataTable && $.fn.DataTable.isDataTable(selector)) {
            $(selector).DataTable().destroy();
            $(selector).empty();
            $(`${selector}_wrapper`).remove();
        }
    },

    recrearTabla: (selector, columnas) => {
        DataTableManager.destruir(selector);
        const oldTable = document.querySelector(selector);
        if (!oldTable) return;
        const newTable = document.createElement('table');
        newTable.id = selector.replace('#', '');
        newTable.className = 'config-table';
        newTable.innerHTML = columnas;
        oldTable.parentNode.replaceChild(newTable, oldTable);
        return newTable;
    }
};

// =============================================
// MAPA MANAGER
// =============================================
const MapaManager = {
    mapa: null,
    marcador: null,
    circulo: null,
    tipo: null,

    initMapa(contenedorId, lat, lng, radio, tipo) {
        const container = document.getElementById(contenedorId);
        if (!container) return null;
        if (typeof L === 'undefined' && typeof window.L === 'undefined') {
            setTimeout(() => this.initMapa(contenedorId, lat, lng, radio, tipo), 200);
            return null;
        }
        const leaflet = window.L || L;
        container.innerHTML = '';
        this.tipo = tipo;
        this.mapa = leaflet.map(contenedorId).setView([lat, lng], CONFIG.mapa.zoomDefault);
        leaflet.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; OpenStreetMap contributors'
        }).addTo(this.mapa);
        this.marcador = leaflet.marker([lat, lng], { draggable: true }).addTo(this.mapa);
        this.circulo = leaflet.circle([lat, lng], {
            color: '#ff613c', fillColor: '#ff613c', fillOpacity: 0.2, radius: radio
        }).addTo(this.mapa);
        this._configurarEventos(tipo);
        return this.mapa;
    },

    _configurarEventos(tipo) {
        if (!this.marcador || !this.mapa) return;
        this.marcador.on('dragend', (e) => {
            const pos = e.target.getLatLng();
            this._actualizarInputs(pos.lat, pos.lng, tipo);
        });
        this.mapa.on('click', (e) => {
            this.marcador.setLatLng([e.latlng.lat, e.latlng.lng]);
            this._actualizarInputs(e.latlng.lat, e.latlng.lng, tipo);
        });
    },

    _actualizarInputs(lat, lng, tipo) {
        const prefijo = tipo === 'usuario' ? 'editPuntoUsuario' : 'editPunto';
        const latInput = document.getElementById(`${prefijo}Lat`);
        const lngInput = document.getElementById(`${prefijo}Lon`);
        if (latInput) latInput.value = lat.toFixed(6);
        if (lngInput) lngInput.value = lng.toFixed(6);
        this.actualizarCirculo(lat, lng);
    },

    actualizarMarcador(lat, lng, radio) {
        if (this.mapa && this.marcador) {
            this.mapa.setView([lat, lng], this.mapa.getZoom());
            this.marcador.setLatLng([lat, lng]);
            this.actualizarCirculo(lat, lng, radio);
        }
    },

    actualizarCirculo(lat, lng, radio) {
        if (this.circulo) {
            this.circulo.setLatLng([lat, lng]);
            if (radio !== undefined) this.circulo.setRadius(radio);
        }
    },

    actualizarRadio(radio) {
        if (this.circulo) this.circulo.setRadius(radio);
    },

    liberarMapa() {
        if (this.mapa) {
            this.mapa.remove();
            this.mapa = null;
            this.marcador = null;
            this.circulo = null;
        }
    }
};

// =============================================
// VARIABLES GLOBALES
// =============================================
let estadoActual = {
    usuariosFiltrados: [],
    usuarioSeleccionado: null,
    puntosEspecificosTemp: [],
    filtroTipoBusqueda: '0',
    usuariosSeleccionadosBusqueda: []
};

let paginaActualUsuarios = 0;
let totalPaginasUsuarios = 0;

// Variables para paginación por tipo
let paginaActualPorTipo = 0;
let totalPaginasPorTipo = 0;
let tipoActual = 'TODOS';
let usuariosActuales = [];
let resultadosTotales = 0;

// DataTable
let dataTableUsuarios = null;

// =============================================
// FUNCIONES DE TABLA PRINCIPAL
// =============================================
async function cargarTablaUsuariosFiltrados() {
    if (estadoActual.usuariosSeleccionadosBusqueda.length === 0) {
        Utils.mostrarAlerta('warning', 'Sin selección', CONFIG.mensajes.sinSeleccion);
        return;
    }
    Utils.mostrarLoading(true);
    try {
        const promises = estadoActual.usuariosSeleccionadosBusqueda.map(usuario =>
            GeolocalizacionService.obtenerUsuarioGeo(usuario.id)
        );
        const resultados = await Promise.all(promises);
        const usuarios = resultados.filter(r => r.success && r.data).map(r => r.data);
        renderizarTablaUsuarios(usuarios);
    } catch (error) {
        console.error('Error:', error);
        Utils.mostrarError(CONFIG.mensajes.errorCarga);
    } finally {
        Utils.mostrarLoading(false);
    }
}

function renderizarTablaUsuarios(usuarios) {
    const columnas = `
        <thead>
            <tr>
                <th>NÚM. EMPLEADO</th>
                <th>NOMBRE</th>
                <th>PUESTO</th>
                <th>CONFIGURACIÓN DE ACCESO</th>
                <th>ACCIONES</th>
            </tr>
        </thead>
        <tbody id="usuariosGeoData"></tbody>
    `;
    DataTableManager.recrearTabla(CONFIG.selectores.tablaUsuarios, columnas);
    const tbody = document.querySelector(CONFIG.selectores.tablaUsuariosBody);
    if (!usuarios || usuarios.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" class="text-center py-4 text-muted">No se encontraron usuarios</td</tr>`;
        return;
    }
    let html = '';
    usuarios.forEach(usuario => {
        const userId = usuario.idUsuario || usuario.idPersona;
        let estadoHtml = '';
        if (usuario.accesoLibre === true) {
            estadoHtml = '<span class="badge bg-warning"><i class="fas fa-globe"></i> Acceso libre</span>';
        } else {
            const totalPuntos = usuario.numeroPuntos || (usuario.puntosPersonalizados?.length || 0);
            if (totalPuntos === 0) {
                estadoHtml = '<span class="badge bg-secondary"><i class="fas fa-map-marker-alt"></i> Sin zonas</span>';
            } else {
                estadoHtml = `<span class="badge bg-success"><i class="fas fa-map-marked-alt"></i> ${totalPuntos} zona(s)</span>`;
            }
        }
        html += `
            <tr>
                <td>${usuario.numeroEmpleado || userId}</td>
                <td>${usuario.nombre || '—'}</td>
                <td>${usuario.puesto || '—'}</td>
                <td>${estadoHtml}</td>
                <td>
                    <button class="btn-accion editar btn-editar-usuario" data-id="${userId}">
                        <i class="fas fa-pencil-alt"></i>
                    </button>
                </td>
            </tr>
        `;
    });
    tbody.innerHTML = html;
    document.querySelectorAll('.btn-editar-usuario').forEach(btn => {
        btn.addEventListener('click', () => {
            const userId = btn.getAttribute('data-id');
            window.editarUsuarioGeo(parseInt(userId));
        });
    });
}

async function cargarUsuariosPorTipo(tipo, pagina = 0) {
    Utils.mostrarLoading(true);
    try {
        const result = await GeolocalizacionService.buscarUsuariosPorTipo(pagina, tipo);
        if (result.success && result.data) {
            usuariosActuales = result.data.usuarios || [];
            resultadosTotales = result.data.paginacion?.total_registros || 0;
            paginaActualPorTipo = pagina;
            totalPaginasPorTipo = result.data.paginacion?.total_paginas || 1;
            tipoActual = tipo;
            renderizarTablaConPaginacion(usuariosActuales);
            inicializarDataTableServerSide();
        } else {
            Utils.mostrarError(result.message || 'Error al cargar usuarios');
            const tbody = document.querySelector(CONFIG.selectores.tablaUsuariosBody);
            if (tbody) {
                tbody.innerHTML = `<tr><td colspan="5" class="text-center py-4 text-muted">No se encontraron usuarios</td</tr>`;
            }
        }
    } catch (error) {
        console.error('Error:', error);
        Utils.mostrarError(CONFIG.mensajes.errorConexion);
    } finally {
        Utils.mostrarLoading(false);
    }
}

function renderizarTablaConPaginacion(usuarios) {
    const columnas = `
        <thead>
            <tr>
                <th>NÚM. EMPLEADO</th>
                <th>NOMBRE</th>
                <th>PUESTO</th>
                <th>CONFIGURACIÓN DE ACCESO</th>
                <th>ACCIONES</th>
            </tr>
        </thead>
        <tbody id="usuariosGeoData"></tbody>
    `;
    DataTableManager.recrearTabla(CONFIG.selectores.tablaUsuarios, columnas);
    const tbody = document.querySelector(CONFIG.selectores.tablaUsuariosBody);
    if (!usuarios || usuarios.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" class="text-center py-4 text-muted">No se encontraron usuarios</td</tr>`;
        return;
    }
    let html = '';
    usuarios.forEach(usuario => {
        const userId = usuario.idUsuario || usuario.idPersona;
        let estadoHtml = '';
        if (usuario.accesoLibre === true) {
            estadoHtml = '<span class="badge bg-warning"><i class="fas fa-globe"></i> Acceso libre</span>';
        } else {
            const totalPuntos = usuario.numeroPuntos || 0;
            if (totalPuntos === 0) {
                estadoHtml = '<span class="badge bg-secondary"><i class="fas fa-map-marker-alt"></i> Sin zonas</span>';
            } else {
                estadoHtml = `<span class="badge bg-success"><i class="fas fa-map-marked-alt"></i> ${totalPuntos} zona(s)</span>`;
            }
        }
        html += `
            <tr>
                <td>${usuario.numeroEmpleado || userId}</td>
                <td>${usuario.nombre || '—'}</td>
                <td>${usuario.puesto || '—'}</td>
                <td>${estadoHtml}</td>
                <td>
                    <button class="btn-accion editar btn-editar-usuario" data-id="${userId}">
                        <i class="fas fa-pencil-alt"></i>
                    </button>
                </td>
            </tr>
        `;
    });
    tbody.innerHTML = html;
    document.querySelectorAll('.btn-editar-usuario').forEach(btn => {
        btn.addEventListener('click', () => {
            const userId = btn.getAttribute('data-id');
            window.editarUsuarioGeo(parseInt(userId));
        });
    });
}

function inicializarDataTableServerSide() {
    if (dataTableUsuarios) {
        dataTableUsuarios.destroy();
        dataTableUsuarios = null;
    }

    const tabla = document.querySelector(CONFIG.selectores.tablaUsuarios);
    if (!tabla) return;

    dataTableUsuarios = $(CONFIG.selectores.tablaUsuarios).DataTable({
        language: {
            url: '/js/datatables/es-ES.json',
            search: "Buscar:",
        },
        serverSide: true, // Activamos el modo servidor
        processing: true,
        pageLength: 20,
        lengthMenu: [20],
        searching: true,
        ajax: async function (dataRender, callback, settings) {
            // 1. Calculamos la página actual para tu Service
            const paginaParaService = (dataRender.start / dataRender.length);

            try {
                // 2. Llamamos a TU función que ya funciona
                const result = await GeolocalizacionService.buscarUsuariosPorTipo(paginaParaService, tipoActual);

                if (result.success && result.data) {
                    // 3. Le pasamos los datos a DataTables
                    callback({
                        draw: dataRender.draw,
                        recordsTotal: result.data.paginacion?.total_registros || 0,
                        recordsFiltered: result.data.paginacion?.total_registros || 0,
                        data: result.data.usuarios || []
                    });
                }
            } catch (error) {
                console.error("Error en DataTables:", error);
                callback({ draw: dataRender.draw, recordsTotal: 0, recordsFiltered: 0, data: [] });
            }
        },
        columns: [
            { data: 'numeroEmpleado', title: 'NÚM. EMPLEADO' },
            { data: 'nombre', title: 'NOMBRE' },
            { data: 'puesto', title: 'PUESTO' },
            {
                data: null,
                title: 'CONFIGURACIÓN DE ACCESO',
                render: function (data) {
                    if (data.accesoLibre) return '<span class="badge bg-warning">Acceso libre</span>';
                    const totalPuntos = data.numeroPuntos || 0;
                    return totalPuntos === 0
                        ? '<span class="badge bg-secondary">Sin zonas</span>'
                        : `<span class="badge bg-success">${totalPuntos} zona(s)</span>`;
                }
            },
            {
                data: null,
                title: 'ACCIONES',
                orderable: false,
                render: function (data) {
                    const userId = data.idUsuario || data.idPersona;
                    return `<button class="btn-accion editar btn-editar-usuario-dt" data-id="${userId}">
                                <i class="fas fa-pencil-alt"></i>
                            </button>`;
                }
            }
        ],
        drawCallback: function () {
            $('.btn-editar-usuario-dt').off('click').on('click', function () {
                const userId = $(this).attr('data-id');
                window.editarUsuarioGeo(parseInt(userId));
            });
        }
    });
}

window.editarUsuarioGeo = async function (usuarioId) {
    Utils.mostrarLoading(true);
    try {
        // ✅ Esta llamada trae el usuario con sus puntosPersonalizados
        const result = await GeolocalizacionService.obtenerUsuarioGeo(usuarioId);

        if (!result.success || !result.data) {
            Utils.mostrarError('Datos no encontrados');
            return;
        }

        // ✅ Guardar usuario y sus puntos
        estadoActual.usuarioSeleccionado = result.data;
        estadoActual.puntosEspecificosTemp = result.data.puntosPersonalizados || [];

        const template = document.querySelector(CONFIG.selectores.editarTemplate);
        const detailContent = document.querySelector(CONFIG.selectores.configDetail);

        if (template && detailContent) {
            detailContent.innerHTML = template.innerHTML;

            // ✅ Llenar formulario (esto debe mostrar los puntos)
            llenarFormularioEdicion(estadoActual.usuarioSeleccionado);
        }
    } catch (error) {
        console.error('Error:', error);
        Utils.mostrarError(CONFIG.mensajes.errorConexion);
    } finally {
        Utils.mostrarLoading(false);
    }
};

function llenarFormularioEdicion(usuario) {
    document.getElementById('nombreUsuarioEditGeo').textContent = usuario.nombre || 'Usuario';
    document.getElementById('editUsuarioIdGeo').value = usuario.idUsuario || usuario.idPersona;
    const infoNumero = document.getElementById('infoNumeroEmpleadoGeo');
    if (infoNumero) infoNumero.value = usuario.numeroEmpleado || '—';
    const infoPuesto = document.getElementById('infoPuestoGeo');
    if (infoPuesto) infoPuesto.value = usuario.puesto || '—';
    const chkAccesoLibre = document.getElementById('chkAccesoLibre');
    if (chkAccesoLibre) {
        chkAccesoLibre.checked = usuario.accesoLibre || false;
    }
    toggleSeccionZonas(!usuario.accesoLibre);
    cargarPuntosEspecificosTabla(usuario.puntosPersonalizados || []);
    cargarPuntosAgrupacionesUsuario(usuario.puntosAgrupaciones || []);
    configurarEventosEdicionTemplate();
}

function cargarPuntosAgrupacionesUsuario(puntos) {
    const container = document.getElementById('puntosAgrupacionesUsuario');
    if (!container) return;

    if (!puntos || puntos.length === 0) {
        container.innerHTML = '<div class="selected-items-empty">Ningún punto de agrupación asignado</div>';
        return;
    }

    let html = '<div style="display: flex; flex-wrap: wrap; gap: 8px;">';
    puntos.forEach(punto => {
        html += `<span class="selected-tag">
            <i class="fas fa-layer-group"></i> 
            <strong>${Utils.escapeHtml(punto.puntoNombre)} - ${punto.tolerancia}m</strong><br>
            <small>${Utils.escapeHtml(punto.agrupacionNombre)}</small>
        </span>`;
    });
    html += '</div>';
    container.innerHTML = html;
}

function cargarPuntosEspecificosTabla(puntos) {
    const tbody = document.getElementById('puntosEspecificosEdicionGeo');
    if (!tbody) return;
    if (!puntos || puntos.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4" class="text-center py-3 text-muted">No hay puntos específicos</td</tr>`;
        return;
    }
    let html = '';
    puntos.forEach(punto => {
        html += `
            <tr>
                <td style="width: 30%; padding: 12px;">
                    <strong><i class="fas fa-map-pin" style="color: var(--primary); margin-right: 8px;"></i>${Utils.escapeHtml(punto.puntoNombre || 'Sin nombre')}</strong>
                 </td>
                <td style="width: 35%; padding: 12px;">
                    <code style="font-size: 12px;">${punto.latitud?.toFixed(6)}° N</code><br>
                    <code style="font-size: 12px;">${punto.longitud?.toFixed(6)}° O</code>
                </td>
                <td style="width: 15%; padding: 12px;">
                    <span class="badge bg-info">${punto.tolerancia || 100} m</span>
                </td>
                <td style="width: 20%; padding: 12px; text-align: center;">
                    <div style="display: flex; gap: 5px; justify-content: center;">
                        <button type="button" class="btn-accion editar" data-editar-punto="${punto.idUsuarioPunto}">
                            <i class="fas fa-pencil-alt"></i>
                        </button>
                        <button type="button" class="btn-accion eliminar" data-eliminar-punto="${punto.idUsuarioPunto}" data-nombre-punto="${Utils.escapeHtml(punto.puntoNombre || 'Sin nombre')}">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    });
    tbody.innerHTML = html;
    document.querySelectorAll('[data-editar-punto]').forEach(btn => {
        btn.addEventListener('click', () => {
            const puntoId = btn.getAttribute('data-editar-punto');
            window.abrirFormularioNuevoPuntoUsuario(parseInt(puntoId));
        });
    });
    document.querySelectorAll('[data-eliminar-punto]').forEach(btn => {
        btn.addEventListener('click', () => {
            const puntoId = btn.getAttribute('data-eliminar-punto');
            const nombrePunto = btn.getAttribute('data-nombre-punto');
            window.eliminarPuntoEspecificoUsuario(parseInt(puntoId), nombrePunto);
        });
    });
}

function toggleSeccionZonas(mostrar) {
    const seccionZonas = document.getElementById('seccionZonasGeo');
    if (seccionZonas) {
        seccionZonas.style.display = mostrar ? 'block' : 'none';
    }
}

async function toggleAccesoLibre(activado) {
    const usuarioId = estadoActual.usuarioSeleccionado?.idUsuario;
    const nombreUsuario = estadoActual.usuarioSeleccionado?.nombre || 'el usuario';
    if (!usuarioId) return;
    Utils.mostrarLoading(true);
    try {
        const result = await GeolocalizacionService.actualizarAccesoLibre(usuarioId, activado);
        if (result.success) {
            estadoActual.usuarioSeleccionado.accesoLibre = activado;
            toggleSeccionZonas(!activado);
            const mensaje = activado
                ? `${nombreUsuario} ahora puede acceder desde cualquier ubicación`
                : `${nombreUsuario} solo puede acceder desde zonas autorizadas`;
            Utils.mostrarAlerta('success',
                activado ? '🌎 Acceso libre activado' : '🔒 Acceso restringido',
                mensaje,
                2500
            );
        } else {
            document.getElementById('chkAccesoLibre').checked = !activado;
            Utils.mostrarError(result.message || 'No se pudo actualizar el acceso');
        }
    } catch (error) {
        console.error('Error:', error);
        document.getElementById('chkAccesoLibre').checked = !activado;
        Utils.mostrarError(CONFIG.mensajes.errorConexion);
    } finally {
        Utils.mostrarLoading(false);
    }
}

// =============================================
// FORMULARIO DE PUNTO USUARIO
// =============================================
window.abrirFormularioNuevoPuntoUsuario = function (puntoId = null) {
    if (!estadoActual.usuarioSeleccionado) {
        Utils.mostrarAlerta('warning', 'Sin usuario', 'Seleccione un usuario primero');
        return;
    }
    const template = document.querySelector(CONFIG.selectores.puntoTemplate);
    const detailContent = document.querySelector(CONFIG.selectores.configDetail);
    if (template && detailContent) {
        detailContent.innerHTML = template.innerHTML;
        setTimeout(() => {
            inicializarFormularioPuntoUsuario(puntoId);
        }, 150);
    }
};

function inicializarFormularioPuntoUsuario(puntoId) {
    const esEdicion = !!puntoId;
    const punto = esEdicion ? estadoActual.puntosEspecificosTemp.find(p => p.idUsuarioPunto === puntoId) : null;
    document.getElementById('tituloNuevoPuntoUsuario').textContent = esEdicion ? 'Editar Punto Específico' : 'Nuevo Punto Específico';
    document.getElementById('nombreUsuarioPunto').textContent = estadoActual.usuarioSeleccionado.nombre || 'Usuario';
    document.getElementById('editUsuarioIdPunto').value = estadoActual.usuarioSeleccionado.idUsuario;
    const direccionInput = document.getElementById('direccionEmpleadoTexto');
    if (direccionInput) {
        const { domicilio = '', ciudad = '', estado = '' } = estadoActual.usuarioSeleccionado;
        direccionInput.value = `${domicilio} ${ciudad} ${estado}`.trim() || 'Sin dirección';
    }
    const lat = punto ? punto.latitud : CONFIG.mapa.latDefault;
    const lng = punto ? punto.longitud : CONFIG.mapa.lngDefault;
    const radio = punto ? punto.tolerancia : CONFIG.mapa.radioDefault;
    document.getElementById('editPuntoUsuarioId').value = puntoId || '';
    document.getElementById('editPuntoUsuarioNombre').value = punto?.puntoNombre || '';
    document.getElementById('editPuntoUsuarioLat').value = lat;
    document.getElementById('editPuntoUsuarioLon').value = lng;
    document.getElementById('editPuntoUsuarioRadio').value = radio;
    document.getElementById('editPuntoUsuarioRadioRange').value = radio;
    MapaManager.liberarMapa();
    MapaManager.initMapa('mapaPuntoUsuarioGeo', lat, lng, radio, 'usuario');
    configurarEventosPuntoTemplate();
}

function configurarEventosFormularioPuntoUsuario() {
    const range = document.getElementById('editPuntoUsuarioRadioRange');
    const numero = document.getElementById('editPuntoUsuarioRadio');
    if (range && numero) {
        range.addEventListener('input', () => {
            numero.value = range.value;
            MapaManager.actualizarRadio(parseInt(range.value));
        });
        numero.addEventListener('input', () => {
            range.value = numero.value;
            MapaManager.actualizarRadio(parseInt(numero.value));
        });
    }
}

async function buscarDireccionPuntoUsuario() {
    const direccion = document.getElementById('editPuntoUsuarioDireccion')?.value;
    if (!direccion) {
        Utils.mostrarAlerta('warning', 'Dirección requerida', 'Ingrese una dirección para buscar');
        return;
    }
    Utils.mostrarLoading(true);
    try {
        const response = await fetch('https://nominatim.openstreetmap.org/search?format=json&q=' + encodeURIComponent(direccion));
        const data = await response.json();
        if (data && data.length > 0) {
            const lat = parseFloat(data[0].lat);
            const lon = parseFloat(data[0].lon);
            const displayName = data[0].display_name;
            const latInput = document.getElementById('editPuntoUsuarioLat');
            const lonInput = document.getElementById('editPuntoUsuarioLon');
            if (latInput) latInput.value = lat.toFixed(6);
            if (lonInput) lonInput.value = lon.toFixed(6);
            MapaManager.actualizarMarcador(lat, lon);
            await Utils.mostrarAlertaConfirmacion('success', '📍 Dirección encontrada',
                `<strong>${Utils.escapeHtml(displayName)}</strong><br><small>Lat: ${lat.toFixed(6)}, Lon: ${lon.toFixed(6)}</small>`,
                4000
            );
        } else {
            Utils.mostrarAlerta('warning', 'No encontrada', `No se pudo encontrar: "${Utils.escapeHtml(direccion)}"`);
        }
    } catch (error) {
        console.error('Error:', error);
        Utils.mostrarError(CONFIG.mensajes.errorConexion);
    } finally {
        Utils.mostrarLoading(false);
    }
}

function usarDireccionEmpleado() {
    const usuario = estadoActual.usuarioSeleccionado;
    if (!usuario) {
        Utils.mostrarAlerta('warning', 'Sin usuario', 'No hay usuario seleccionado');
        return;
    }
    const partes = [usuario.domicilio, usuario.ciudad, usuario.estado, usuario.codigoPostal].filter(Boolean);
    const direccion = partes.join(', ');
    if (!direccion) {
        Utils.mostrarAlerta('warning', 'Sin dirección', 'El empleado no tiene dirección registrada');
        return;
    }
    const input = document.getElementById('editPuntoUsuarioDireccion');
    if (input) {
        input.value = direccion;
        buscarDireccionPuntoUsuario();
    }
}

function usarUbicacionActualPuntoUsuario() {
    if (!navigator.geolocation) {
        Utils.mostrarError('Tu navegador no soporta geolocalización');
        return;
    }
    Utils.mostrarLoading(true);
    navigator.geolocation.getCurrentPosition(
        (position) => {
            const lat = position.coords.latitude;
            const lng = position.coords.longitude;
            const precision = position.coords.accuracy;
            const latInput = document.getElementById('editPuntoUsuarioLat');
            const lonInput = document.getElementById('editPuntoUsuarioLon');
            if (latInput) latInput.value = lat.toFixed(6);
            if (lonInput) lonInput.value = lng.toFixed(6);
            MapaManager.actualizarMarcador(lat, lng);
            Utils.mostrarAlerta('success', '📍 Ubicación cargada',
                `<strong>Lat:</strong> ${lat.toFixed(6)}<br><strong>Lon:</strong> ${lng.toFixed(6)}<br><strong>Precisión:</strong> ±${Math.round(precision)}m`,
                4000
            );
            Utils.mostrarLoading(false);
        },
        (error) => {
            let msg = 'No se pudo obtener la ubicación';
            if (error.code === error.PERMISSION_DENIED) msg = 'Permiso de ubicación denegado';
            if (error.code === error.POSITION_UNAVAILABLE) msg = 'Ubicación no disponible';
            if (error.code === error.TIMEOUT) msg = 'Tiempo de espera agotado';
            Utils.mostrarError(msg);
            Utils.mostrarLoading(false);
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
}

async function guardarNuevoPuntoUsuario() {
    const id = document.getElementById('editPuntoUsuarioId')?.value;
    const nombre = document.getElementById('editPuntoUsuarioNombre')?.value;
    const lat = parseFloat(document.getElementById('editPuntoUsuarioLat')?.value);
    const lng = parseFloat(document.getElementById('editPuntoUsuarioLon')?.value);
    const rad = parseInt(document.getElementById('editPuntoUsuarioRadio')?.value);
    const usuarioId = estadoActual.usuarioSeleccionado?.idUsuario;
    if (!lat || !lng || isNaN(lat) || isNaN(lng)) {
        Utils.mostrarAlerta('warning', 'Coordenadas requeridas', 'Seleccione una ubicación en el mapa');
        return;
    }
    if (!usuarioId) {
        Utils.mostrarError('No hay usuario seleccionado');
        return;
    }
    Utils.mostrarLoading(true);
    try {
        const data = { puntoNombre: nombre, longitud: lng, latitud: lat, tolerancia: rad };
        if (id) {
            data.idUsuarioPunto = parseInt(id);
            data.idUsuario = usuarioId;
        } else {
            data.idPersona = usuarioId;
        }
        const result = await GeolocalizacionService.guardarPunto(data, !!id);
        if (result.success) {
            await Utils.mostrarAlertaConfirmacion('success', id ? '✅ Punto actualizado' : '✅ Punto agregado',
                `<strong>${Utils.escapeHtml(nombre || 'Punto')}</strong><br><small>Lat: ${lat.toFixed(6)}, Lon: ${lng.toFixed(6)}</small>`,
                2500
            );
            const geoResult = await GeolocalizacionService.obtenerUsuarioGeo(usuarioId);
            if (geoResult.success) {
                estadoActual.puntosEspecificosTemp = geoResult.data?.puntosPersonalizados || [];
            }
            window.volverAEdicionUsuarioGeo();
        } else {
            Utils.mostrarError(result.message || 'Error al guardar');
        }
    } catch (error) {
        console.error('Error:', error);
        Utils.mostrarError(CONFIG.mensajes.errorConexion);
    } finally {
        Utils.mostrarLoading(false);
    }
}

async function eliminarPuntoEspecificoUsuario(puntoId, nombrePunto) {
    const usuarioId = estadoActual.usuarioSeleccionado?.idUsuario;
    if (!usuarioId) return;
    Utils.mostrarConfirmacion('¿Eliminar punto?',
        `Se eliminará <strong>"${Utils.escapeHtml(nombrePunto)}"</strong><br>Esta acción no se puede deshacer`,
        async () => {
            Utils.mostrarLoading(true);
            try {
                const result = await GeolocalizacionService.eliminarPunto(puntoId, usuarioId);
                if (result.success) {
                    await Utils.mostrarAlertaConfirmacion('success', '✅ Punto eliminado',
                        `"${Utils.escapeHtml(nombrePunto)}" ha sido eliminado correctamente`,
                        2500
                    );
                    const geoResult = await GeolocalizacionService.obtenerUsuarioGeo(usuarioId);
                    if (geoResult.success) {
                        estadoActual.puntosEspecificosTemp = geoResult.data?.puntosPersonalizados || [];
                        cargarPuntosEspecificosTabla(estadoActual.puntosEspecificosTemp);
                    }
                } else {
                    Utils.mostrarError(result.message || 'Error al eliminar');
                }
            } catch (error) {
                console.error('Error:', error);
                Utils.mostrarError(CONFIG.mensajes.errorConexion);
            } finally {
                Utils.mostrarLoading(false);
            }
        }
    );
}

// =============================================
// MODAL USUARIOS
// =============================================
function abrirModalUsuarios() {
    const modal = document.querySelector(CONFIG.selectores.modalUsuarios);
    if (modal) {
        modal.style.display = 'flex';
        paginaActualUsuarios = 0;
        cargarUsuariosModal('');
    }
}

function cerrarModalUsuarios() {
    const modal = document.querySelector(CONFIG.selectores.modalUsuarios);
    if (modal) {
        modal.style.display = 'none';
    }
}

async function cargarUsuariosModal(busqueda = '') {
    const container = document.getElementById('listaModalUsuariosGeo');
    const paginacionContainer = document.getElementById('paginacionUsuariosGeo');
    if (!container) return;
    container.innerHTML = '<tr><td colspan="3" class="text-center py-4"><div class="spinner-custom"></div>Cargando...</td</tr>';
    try {
        const result = await GeolocalizacionService.buscarUsuarios(paginaActualUsuarios, busqueda);
        let usuarios = result.success ? (result.data || []) : (result.data || []);
        totalPaginasUsuarios = result.pagination?.totalPaginas || result.totalPaginas || 1;
        if (!usuarios.length) {
            container.innerHTML = '<tr><td colspan="3" class="text-center py-4">No se encontraron usuarios</td</td>';
            if (paginacionContainer) paginacionContainer.innerHTML = '';
            return;
        }
        let html = '';
        usuarios.forEach(usuario => {
            const seleccionado = estadoActual.usuariosSeleccionadosBusqueda.some(u => u.id == usuario.idPersona);
            html += `
                <tr>
                    <td>${Utils.escapeHtml(usuario.usuario)}</td>
                    <td>${Utils.escapeHtml(usuario.nombre)}</td>
                    <td style="text-align: center;">
                        <button class="btn-accion seleccionar" data-id="${usuario.idPersona}" data-usuario="${Utils.escapeHtml(usuario.usuario)}" data-nombre="${Utils.escapeHtml(usuario.nombre)}" ${seleccionado ? 'disabled' : ''}>
                            <i class="fas fa-${seleccionado ? 'check' : 'plus'}"></i>
                        </button>
                     </td>
                 </tr>
            `;
        });
        container.innerHTML = html;
        document.querySelectorAll('#listaModalUsuariosGeo .seleccionar').forEach(btn => {
            btn.addEventListener('click', () => {
                const id = btn.getAttribute('data-id');
                const usuario = btn.getAttribute('data-usuario');
                const nombre = btn.getAttribute('data-nombre');
                seleccionarUsuarioGeo(id, usuario, nombre);
                btn.disabled = true;
                btn.innerHTML = '<i class="fas fa-check"></i>';
                const row = btn.closest('tr');
                if (row) row.style.backgroundColor = '#e8f5e9';
            });
        });
        if (paginacionContainer) {
            paginacionContainer.innerHTML = `
                <div style="display: flex; justify-content: center; gap: 12px;">
                    <button class="btn-paginacion" id="btnPaginaAnterior" ${paginaActualUsuarios === 0 ? 'disabled' : ''}>
                        <i class="fas fa-chevron-left"></i> Anterior
                    </button>
                    <span>Página ${paginaActualUsuarios + 1} de ${totalPaginasUsuarios}</span>
                    <button class="btn-paginacion" id="btnPaginaSiguiente" ${paginaActualUsuarios + 1 >= totalPaginasUsuarios ? 'disabled' : ''}>
                        Siguiente <i class="fas fa-chevron-right"></i>
                    </button>
                </div>
            `;
            const btnAnterior = document.getElementById('btnPaginaAnterior');
            const btnSiguiente = document.getElementById('btnPaginaSiguiente');
            if (btnAnterior) btnAnterior.addEventListener('click', () => cambiarPaginaUsuarios(paginaActualUsuarios - 1));
            if (btnSiguiente) btnSiguiente.addEventListener('click', () => cambiarPaginaUsuarios(paginaActualUsuarios + 1));
        }
    } catch (error) {
        console.error('Error:', error);
        container.innerHTML = '<tr><td colspan="3" class="text-center py-4 text-danger">Error de conexión</td</tr>';
    }
}

function cambiarPaginaUsuarios(pagina) {
    paginaActualUsuarios = pagina;
    cargarUsuariosModal(document.getElementById('buscadorModalUsuariosGeo')?.value || '');
}

function seleccionarUsuarioGeo(id, usuario, nombre) {
    const yaSeleccionado = estadoActual.usuariosSeleccionadosBusqueda.some(u => u.id == id);
    if (!yaSeleccionado) {
        estadoActual.usuariosSeleccionadosBusqueda.push({ id, usuario, nombre });
        actualizarListaUsuariosSeleccionados();
    }
}

function actualizarListaUsuariosSeleccionados() {
    const container = document.getElementById('usuariosSeleccionadosGeo');
    if (!container) return;
    if (!estadoActual.usuariosSeleccionadosBusqueda.length) {
        container.innerHTML = '<span class="placeholder-text">Ningún usuario seleccionado</span>';
        return;
    }
    container.innerHTML = estadoActual.usuariosSeleccionadosBusqueda.map((u, i) => `
        <span class="selected-tag">
            <i class="fas fa-user"></i> ${Utils.escapeHtml(u.usuario)} - ${Utils.escapeHtml(u.nombre)}
            <i class="fas fa-times remove" data-remover-usuario="${i}"></i>
        </span>
    `).join('');
    document.querySelectorAll('[data-remover-usuario]').forEach(el => {
        el.addEventListener('click', () => {
            const index = parseInt(el.getAttribute('data-remover-usuario'));
            removerUsuarioSeleccionado(index);
        });
    });
}

function removerUsuarioSeleccionado(index) {
    estadoActual.usuariosSeleccionadosBusqueda.splice(index, 1);
    actualizarListaUsuariosSeleccionados();
}

// =============================================
// CONFIGURAR EVENTOS DE LOS TEMPLATES
// =============================================

function configurarEventosAsignacionTemplate() {
    const btnVolver = document.getElementById('btnVolverAsignacionTabla');
    if (btnVolver) {
        btnVolver.addEventListener('click', (e) => {
            e.preventDefault();
            window.goBackToAsistenciaGrid?.();
        });
    }
    const btnConsultar = document.getElementById('btnConsultarGeo');
    if (btnConsultar) {
        btnConsultar.addEventListener('click', (e) => {
            e.preventDefault();
            const tipo = document.getElementById('tipoBusquedaGeo')?.value;
            if (tipo === '0') {
                Utils.mostrarAlerta('warning', 'Seleccione un tipo', 'Debe elegir una opción');
                return;
            }
            if (tipo === 'usuarios') {
                if (estadoActual.usuariosSeleccionadosBusqueda.length === 0) {
                    Utils.mostrarAlerta('warning', 'Sin selección', 'Seleccione al menos un usuario');
                    return;
                }
                if (dataTableUsuarios) {
                    dataTableUsuarios.destroy();
                    dataTableUsuarios = null;
                }
                cargarTablaUsuariosFiltrados();
            } else {
                paginaActualPorTipo = 0;
                cargarUsuariosPorTipo(tipo, 0);
            }
        });
    }
    const btnModal = document.getElementById('btnAbrirModalUsuariosGeo');
    if (btnModal) {
        btnModal.addEventListener('click', (e) => {
            e.preventDefault();
            abrirModalUsuarios();
        });
    }
    const tipoBusqueda = document.getElementById('tipoBusquedaGeo');
    const filtrosUsuarios = document.getElementById('filtrosUsuariosGeo');
    if (tipoBusqueda) {
        tipoBusqueda.addEventListener('change', function () {
            if (filtrosUsuarios) filtrosUsuarios.style.display = 'none';
            if (this.value === 'usuarios' && filtrosUsuarios) {
                filtrosUsuarios.style.display = 'block';
            }
            estadoActual.filtroTipoBusqueda = this.value;
        });
    }
    const closeModalBtn = document.getElementById('closeModalUsuariosGeoBtn');
    if (closeModalBtn) closeModalBtn.addEventListener('click', cerrarModalUsuarios);
    const cerrarModalBtn = document.getElementById('cerrarModalUsuariosGeoBtn');
    if (cerrarModalBtn) cerrarModalBtn.addEventListener('click', cerrarModalUsuarios);
    const buscador = document.getElementById('buscadorModalUsuariosGeo');
    if (buscador) {
        let timeout;
        buscador.addEventListener('input', () => {
            clearTimeout(timeout);
            timeout = setTimeout(() => {
                paginaActualUsuarios = 0;
                cargarUsuariosModal(buscador.value);
            }, 500);
        });
    }
}

function configurarEventosEdicionTemplate() {
    const btnVolver = document.getElementById('btnVolverEdicionTabla');
    if (btnVolver) {
        btnVolver.addEventListener('click', (e) => {
            e.preventDefault();
            window.volverATablaUsuariosGeo();
        });
    }
    const btnCancelar = document.getElementById('btnCancelarEdicionGeo');
    if (btnCancelar) {
        btnCancelar.addEventListener('click', (e) => {
            e.preventDefault();
            window.volverATablaUsuariosGeo();
        });
    }
    const btnGuardar = document.getElementById('btnGuardarConfiguracionGeo');
    if (btnGuardar) {
        btnGuardar.addEventListener('click', (e) => {
            e.preventDefault();
            window.guardarConfiguracionGeo();
        });
    }
    const btnAgregarPunto = document.getElementById('btnAgregarPuntoEspecifico');
    if (btnAgregarPunto) {
        btnAgregarPunto.addEventListener('click', (e) => {
            e.preventDefault();
            window.abrirFormularioNuevoPuntoUsuario();
        });
    }
    const chkAccesoLibre = document.getElementById('chkAccesoLibre');
    if (chkAccesoLibre) {
        chkAccesoLibre.addEventListener('change', (e) => {
            toggleAccesoLibre(e.target.checked);
        });
    }
}

function configurarEventosPuntoTemplate() {
    const btnVolver = document.getElementById('btnVolverPuntoEdicion');
    if (btnVolver) {
        btnVolver.addEventListener('click', (e) => {
            e.preventDefault();
            window.volverAEdicionUsuarioGeo();
        });
    }
    const btnCancelar = document.getElementById('btnCancelarPuntoUsuario');
    if (btnCancelar) {
        btnCancelar.addEventListener('click', (e) => {
            e.preventDefault();
            window.volverAEdicionUsuarioGeo();
        });
    }
    const btnGuardar = document.getElementById('btnGuardarPuntoUsuario');
    if (btnGuardar) {
        btnGuardar.addEventListener('click', (e) => {
            e.preventDefault();
            guardarNuevoPuntoUsuario();
        });
    }
    const btnBuscar = document.getElementById('btnBuscarDireccionPunto');
    if (btnBuscar) {
        btnBuscar.addEventListener('click', (e) => {
            e.preventDefault();
            buscarDireccionPuntoUsuario();
        });
    }
    const btnUsarDireccion = document.getElementById('btnUsarDireccionEmpleado');
    if (btnUsarDireccion) {
        btnUsarDireccion.addEventListener('click', (e) => {
            e.preventDefault();
            usarDireccionEmpleado();
        });
    }
    const btnUbicacion = document.getElementById('btnUsarUbicacionActual');
    if (btnUbicacion) {
        btnUbicacion.addEventListener('click', (e) => {
            e.preventDefault();
            usarUbicacionActualPuntoUsuario();
        });
    }
    configurarEventosFormularioPuntoUsuario();
}

// =============================================
// NAVEGACIÓN
// =============================================
window.volverATablaUsuariosGeo = function () {
    estadoActual.usuariosSeleccionadosBusqueda = [];
    estadoActual.usuarioSeleccionado = null;
    estadoActual.puntosEspecificosTemp = [];
    actualizarListaUsuariosSeleccionados();
    const paginacionContainer = document.getElementById('paginacionBackendContainer');
    if (paginacionContainer) paginacionContainer.remove();
    paginaActualPorTipo = 0;
    totalPaginasPorTipo = 0;
    tipoActual = 'TODOS';
    usuariosActuales = [];
    if (dataTableUsuarios) {
        dataTableUsuarios.destroy();
        dataTableUsuarios = null;
    }
    const template = document.querySelector(CONFIG.selectores.template);
    const detailContent = document.querySelector(CONFIG.selectores.configDetail);
    if (template && detailContent) {
        detailContent.innerHTML = template.innerHTML;
        configurarEventosAsignacionTemplate();
        const tbody = document.getElementById('usuariosGeoData');
        if (tbody) {
            tbody.innerHTML = `<tr><td colspan="5" class="text-center py-4 text-muted">
                <i class="fas fa-search" style="font-size: 24px; opacity: 0.5; margin-bottom: 8px; display: block;"></i>
                Seleccione un filtro para buscar usuarios
            </td</tr>`;
        }
    }
    MapaManager.liberarMapa();
};

window.volverAEdicionUsuarioGeo = function () {
    if (estadoActual.usuarioSeleccionado) {
        window.editarUsuarioGeo(estadoActual.usuarioSeleccionado.idUsuario || estadoActual.usuarioSeleccionado.idPersona);
    } else {
        window.volverATablaUsuariosGeo();
    }
};

window.guardarConfiguracionGeo = function () {
    const nombreUsuario = estadoActual.usuarioSeleccionado?.nombre || 'el usuario';
    Utils.mostrarAlerta('success', '✅ Configuración guardada',
        `Se ha guardado la configuración de <strong>${Utils.escapeHtml(nombreUsuario)}</strong>`, 2500);
    estadoActual.usuariosSeleccionadosBusqueda = [];
    estadoActual.usuarioSeleccionado = null;
    estadoActual.puntosEspecificosTemp = [];
    window.volverATablaUsuariosGeo();
};

window.goBackToAsistenciaGrid = window.goBackToAsistenciaGrid || function () {
    console.warn('goBackToAsistenciaGrid no está definida');
    window.volverATablaUsuariosGeo();
};

// =============================================
// INICIALIZACIÓN
// =============================================
window.initAsignacionGeolocalizacion = function () {
    console.log('✅ Inicializando Geolocalización por Usuario');
    setTimeout(() => {
        configurarEventosAsignacionTemplate();
    }, 100);
};

// =============================================
// EXPORTAR FUNCIONES GLOBALES NECESARIAS
// =============================================
window.initAsignacionGeolocalizacion = initAsignacionGeolocalizacion;
window.editarUsuarioGeo = editarUsuarioGeo;
window.volverATablaUsuariosGeo = volverATablaUsuariosGeo;
window.volverAEdicionUsuarioGeo = volverAEdicionUsuarioGeo;
window.guardarConfiguracionGeo = guardarConfiguracionGeo;
window.abrirFormularioNuevoPuntoUsuario = abrirFormularioNuevoPuntoUsuario;
window.eliminarPuntoEspecificoUsuario = eliminarPuntoEspecificoUsuario;