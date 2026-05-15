// =============================================
// BITÁCORA DE INTENTOS DE LOGIN - CON API REAL
// =============================================

let bitacoraData = [];
let bitacoraDataTable = null;

// =============================================
// INICIALIZACIÓN
// =============================================
window.initBitacoraLogin = function () {
    console.log('✅ Inicializando Bitácora de Intentos de Login');
    setTimeout(() => {
        configurarFechasDefault();
        configurarEventosBitacora();
        cargarBitacora();
    }, 100);
};

// =============================================
// CONFIGURAR FECHAS POR DEFECTO
// =============================================
function configurarFechasDefault() {
    var hoy = new Date();
    var hace7Dias = new Date();
    hace7Dias.setDate(hoy.getDate() - 7);

    var fechaDesde = document.getElementById('filtroFechaDesde');
    var fechaHasta = document.getElementById('filtroFechaHasta');

    if (fechaDesde) fechaDesde.value = hace7Dias.toISOString().split('T')[0];
    if (fechaHasta) fechaHasta.value = hoy.toISOString().split('T')[0];
}

// =============================================
// CONFIGURAR EVENTOS
// =============================================
function configurarEventosBitacora() {
    var btnConsultar = document.getElementById('btnConsultarBitacora');
    if (btnConsultar) {
        btnConsultar.addEventListener('click', function () {
            cargarBitacora();
        });
    }
}

// =============================================
// CARGAR BITÁCORA DESDE API
// =============================================
async function cargarBitacora() {
    var tbody = document.getElementById('bitacoraData');
    if (!tbody) return;

    var loading = document.getElementById('bitacoraLoading');
    if (loading) loading.style.display = 'flex';

    tbody.innerHTML = '<tr><td colspan="6" class="text-center py-4">Cargando...</td></tr>';

    try {
        var fechaDesde = document.getElementById('filtroFechaDesde')?.value;
        var fechaHasta = document.getElementById('filtroFechaHasta')?.value;
        var resultado = document.getElementById('filtroResultado')?.value;

        if (!fechaDesde || !fechaHasta) {
            console.warn('Fechas no seleccionadas');
            tbody.innerHTML = '<tr><td colspan="6" class="text-center py-4 text-muted">Seleccione fechas para consultar</td></tr>';
            if (loading) loading.style.display = 'none';
            return;
        }

        let url = '/api/geolocalizacion/bitacora?inicio=' + fechaDesde + '&fin=' + fechaHasta;

        const token = document.querySelector('meta[name="micro-token"]')?.content;

        console.log('🔍 Consultando bitácora:', url);

        const response = await fetch(url, {
            method: 'GET',
            headers: {
                'Accept': 'application/json',
                'Authorization': 'Bearer ' + token,
                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content
            }
        });

        if (!response.ok) {
            throw new Error('HTTP ' + response.status);
        }

        const result = await response.json();
        console.log('📊 Datos recibidos:', result);

        let registros = [];
        if (result.success && result.data && result.data.registros) {
            registros = result.data.registros;
        } else if (result.datos) {
            registros = result.datos;
        } else if (Array.isArray(result)) {
            registros = result;
        } else {
            registros = [];
        }

        if (resultado && resultado !== '') {
            registros = registros.filter(function (reg) {
                var registroExitoso = reg.registroExitoso === true || reg.registroExitoso === 'true';
                if (resultado === 'exitoso') return registroExitoso === true;
                if (resultado === 'fallido') return registroExitoso === false;
                return true;
            });
        }

        bitacoraData = transformarDatosBitacora(registros);
        renderizarTablaBitacora(bitacoraData);

    } catch (error) {
        console.error('Error al cargar bitácora:', error);
        tbody.innerHTML = '<tr><td colspan="6" class="text-center py-4 text-danger">' +
            '<i class="fas fa-exclamation-triangle"></i> Error al cargar datos: ' + error.message +
            '</td></tr>';
    } finally {
        if (loading) loading.style.display = 'none';
    }
}

function transformarDatosBitacora(registros) {
    if (!registros || registros.length === 0) return [];

    return registros.map(function (reg, index) {
        var fechaFormateada = formatearFecha(reg.fecha);
        var horaCompleta = reg.hora || '';
        var fechaHora = fechaFormateada + ' ' + horaCompleta.substring(0, 8);

        var registroExitoso = reg.registroExitoso === true || reg.registroExitoso === 'true';

        var latitud = reg.latitud || 0;
        var longitud = reg.longitud || 0;

        var motivo = reg.descripcion || '';
        if (!motivo && reg.punto) {
            motivo = 'Registro en ' + (reg.punto.puntoNombre || 'punto');
        }
        if (!motivo && registroExitoso) {
            motivo = 'Acceso autorizado';
        } else if (!motivo && !registroExitoso) {
            motivo = 'Acceso denegado';
        }

        var puntoCercano = '—';
        if (reg.punto && reg.punto.puntoNombre) {
            var tolerancia = reg.punto.tolerancia || '';
            puntoCercano = reg.punto.puntoNombre + (tolerancia ? ' (' + tolerancia + 'm)' : '');
        } else if (reg.agrupaciones && reg.agrupaciones.length > 0) {
            puntoCercano = reg.agrupaciones[0].nombre || '—';
        }

        // Guardar fecha original y formateada
        var horaOriginal = reg.hora || '';
        var horaMostrar = horaOriginal.substring(0, 8);

        return {
            id: index + 1,
            fecha: fechaHora,
            fechaOriginal: reg.fecha,
            horaOriginal: horaOriginal,
            fechaMostrar: fechaFormateada,
            horaMostrar: horaMostrar,
            usuario: reg.numeroEmpleado || '',
            nombre: reg.nombre || '',
            latitud: latitud,
            longitud: longitud,
            precision: reg.punto ? reg.punto.tolerancia : null,
            resultado: registroExitoso ? 'exitoso' : 'fallido',
            motivo: motivo,
            puntoCercano: puntoCercano,
            ip: '—',
            fuente: reg.punto ? 'GPS' : 'Desconocida',
            userAgent: '—',
            registroExitoso: registroExitoso,
            descripcion: reg.descripcion || ''
        };
    });
}

function renderizarTablaBitacora(datos) {
    var tbody = document.getElementById('bitacoraData');
    if (!tbody) return;

    if (!datos || datos.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center py-4 text-muted">' +
            '<i class="fas fa-inbox" style="font-size: 24px; opacity: 0.5; margin-bottom: 8px; display: block;"></i>' +
            'No se encontraron registros en el período seleccionado' +
            '</td></tr>';
        return;
    }

    var html = '';
    for (var i = 0; i < datos.length; i++) {
        var item = datos[i];

        var badgeResultado = '';
        if (item.resultado === 'exitoso') {
            badgeResultado = '<span class="badge bg-success"><i class="fas fa-check-circle"></i> Exitoso</span>';
        } else {
            badgeResultado = '<span class="badge bg-danger"><i class="fas fa-times-circle"></i> Fallido</span>';
        }

        var coordenadas = '';
        if (item.latitud !== 0 && item.longitud !== 0) {
            coordenadas = '<code title="Lat: ' + item.latitud.toFixed(6) + ', Lng: ' + item.longitud.toFixed(6) + '">' +
                item.latitud.toFixed(4) + ', ' + item.longitud.toFixed(4) + '</code>';
        } else {
            coordenadas = '<span class="text-muted"><i class="fas fa-map-marker-alt"></i> No disponible</span>';
        }

        // Mostrar fecha en formato dd/mm/aaaa
        var fechaMostrar = item.fechaMostrar + ' ' + item.horaMostrar;

        html += '<tr>';
        html += '<td><i class="far fa-clock" style="margin-right: 8px; color: var(--text-muted);"></i>' + fechaMostrar + '</td>';
        html += '<td><i class="fas fa-user" style="margin-right: 8px; color: var(--primary);"></i>' + (item.nombre || item.usuario) +
            '<br><small style="color: var(--text-muted);">' + (item.usuario || '—') + '</small></td>';
        html += '<td>' + coordenadas + '</td>';
        html += '<td>' + badgeResultado + '</td>';
        html += '<td>' + (item.motivo || '—') + '</td>';
        html += '<td><button class="btn-accion activar" onclick="verDetalleBitacora(' + item.id + ')" title="Ver detalle"><i class="fas fa-eye"></i></button></td>';
        html += '</tr>';
    }

    tbody.innerHTML = html;

    setTimeout(function () {
        if ($.fn.DataTable.isDataTable('#tablaBitacora')) {
            $('#tablaBitacora').DataTable().destroy();
        }
        $('#tablaBitacora').DataTable({
            language: {
                search: "Buscar:",
                lengthMenu: "Mostrar _MENU_ registros por página",
                info: "Mostrando _START_ a _END_ de _TOTAL_ registros",
                infoEmpty: "Mostrando 0 a 0 de 0 registros",
                emptyTable: "No hay registros disponibles",
                paginate: {
                    first: "Primero",
                    last: "Último",
                    next: "Siguiente",
                    previous: "Anterior"
                }
            },
            pageLength: 10,
            responsive: true,
            order: [[0, 'desc']]
        });
    }, 100);
}

window.verDetalleBitacora = function (id) {
    var item = bitacoraData.find(function (d) { return d.id === id; });
    if (!item) return;

    var modalExistente = document.getElementById('modalDetalleIntentoBitacora');
    if (modalExistente) modalExistente.remove();

    var esExitoso = item.resultado === 'exitoso';
    var badgeResultado = esExitoso
        ? '<span class="badge bg-success"><i class="fas fa-check-circle"></i> Exitoso</span>'
        : '<span class="badge bg-danger"><i class="fas fa-times-circle"></i> Fallido</span>';

    var coordenadas = (item.latitud !== 0 && item.longitud !== 0)
        ? '<code>' + item.latitud.toFixed(6) + ', ' + item.longitud.toFixed(6) + '</code>'
        : '<span class="text-muted"><i class="fas fa-map-marker-alt"></i> No disponible</span>';

    var iconoColor = esExitoso ? 'var(--success)' : 'var(--danger)';
    var iconoNombre = esExitoso ? 'check' : 'times';

    var nombreUsuario = item.nombre || item.usuario || '—';
    var usuarioLogin = item.usuario || '—';

    // Fecha formateada dd/mm/aaaa
    var fechaFormateada = item.fechaMostrar || formatearFecha(item.fechaOriginal);
    var horaFormateada = item.horaMostrar || (item.horaOriginal ? item.horaOriginal.substring(0, 8) : '');
    var fechaHoraCompleta = fechaFormateada + (horaFormateada ? ' ' + horaFormateada : '');

    // Tolerancia desde el punto
    var toleranciaHtml = '';
    if (item.puntoCercano && item.puntoCercano !== '—') {
        toleranciaHtml = `
            <div style="display: flex; align-items: center; gap: 8px; padding: 8px 0; border-bottom: 1px solid var(--border-color-light, #f0f0f0);">
                <div style="width: 28px; color: var(--primary);"><i class="fas fa-bullseye"></i></div>
                <div style="flex: 1;">
                    <div style="font-size: 10px; text-transform: uppercase; color: var(--text-muted);">PUNTO / TOLERANCIA</div>
                    <div style="font-size: 13px; font-weight: 500;">${item.puntoCercano}</div>
                </div>
            </div>
        `;
    }

    var modalHtml = `
        <div class="modal-custom" id="modalDetalleIntentoBitacora" style="display: flex;">
            <div class="modal-content-custom" style="max-width: 500px;">
                <div class="modal-header-custom">
                    <h5><i class="fas fa-info-circle"></i> Detalle de Intento</h5>
                    <button class="modal-close-custom" onclick="cerrarModalDetalleBitacora()">&times;</button>
                </div>
                <div class="modal-body-custom">
                    <div style="display: flex; align-items: center; gap: 15px; padding-bottom: 15px; border-bottom: 1px solid var(--border-color); margin-bottom: 15px;">
                        <div style="width: 50px; height: 50px; border-radius: 12px; background: ${iconoColor}; display: flex; align-items: center; justify-content: center; color: white; font-size: 24px;">
                            <i class="fas fa-${iconoNombre}-circle"></i>
                        </div>
                        <div>
                            <h4 style="margin: 0 0 4px 0;">${nombreUsuario}</h4>
                            <span style="font-size: 13px; color: var(--text-muted);">
                                <i class="fas fa-id-badge"></i> ${usuarioLogin} | ${fechaHoraCompleta}
                            </span>
                        </div>
                    </div>
                    
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 15px;">
                        <div>
                            <label style="font-size: 10px; color: var(--text-muted);">📋 DESCRIPCIÓN</label>
                            <div style="font-size: 14px;">${item.descripcion || '—'}</div>
                        </div>
                        <div>
                            <label style="font-size: 10px; color: var(--text-muted);">⏰ HORA</label>
                            <div style="font-size: 14px;">${horaFormateada || '—'}</div>
                        </div>
                    </div>
                    
                    <div style="margin-bottom: 15px;">
                        <label style="font-size: 10px; color: var(--text-muted);">📍 COORDENADAS</label>
                        <div style="background: var(--bg-secondary, #f8f9fa); padding: 10px; border-radius: 8px; font-family: monospace;">
                            ${coordenadas}
                        </div>
                    </div>
                    
                    ${toleranciaHtml}
                    
                    <div style="margin-top: 15px; padding-top: 15px; border-top: 1px solid var(--border-color);">
                        <label style="font-size: 10px; color: var(--text-muted);">🎯 RESULTADO</label>
                        <div style="margin-top: 5px;">${badgeResultado}</div>
                        <div style="font-size: 13px; margin-top: 5px;">${item.motivo || '—'}</div>
                    </div>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHtml);
};
// =============================================
// FORMATEAR FECHA A dd/mm/yyyy
// =============================================
function formatearFecha(fechaStr) {
    if (!fechaStr) return '—';

    // Si viene en formato YYYY-MM-DD
    if (fechaStr.match(/^\d{4}-\d{2}-\d{2}/)) {
        var partes = fechaStr.split('-');
        return partes[2] + '-' + partes[1] + '-' + partes[0];
    }

    // Si viene en formato YYYY-MM-DD HH:MM:SS
    if (fechaStr.match(/^\d{4}-\d{2}-\d{2}\s/)) {
        var partesFecha = fechaStr.split(' ')[0].split('-');
        return partesFecha[2] + '-' + partesFecha[1] + '-' + partesFecha[0];
    }

    return fechaStr;
}

// =============================================
// FORMATEAR FECHA HORA COMPLETA
// =============================================
function formatearFechaHora(fechaStr, horaStr) {
    var fechaFormateada = formatearFecha(fechaStr);
    var horaFormateada = horaStr ? horaStr.substring(0, 8) : '';

    if (horaFormateada) {
        return fechaFormateada + ' ' + horaFormateada;
    }
    return fechaFormateada;
}

// =============================================
// CERRAR MODAL
// =============================================
window.cerrarModalDetalleBitacora = function () {
    var modal = document.getElementById('modalDetalleIntentoBitacora');
    if (modal) modal.remove();
};

// =============================================
// VOLVER A CONFIGURACIÓN
// =============================================
window.goBackToConfigGrid = function () {
    if (typeof window.mostrarSeccion === 'function') {
        window.mostrarSeccion('configuracion');
    }
    if (typeof window.initConfiguracion === 'function') {
        setTimeout(function () { window.initConfiguracion(); }, 100);
    }
};

// =============================================
// EXPORTAR FUNCIONES GLOBALES
// =============================================
window.verDetalleBitacora = verDetalleBitacora;
window.cerrarModalDetalleBitacora = cerrarModalDetalleBitacora;
window.goBackToConfigGrid = goBackToConfigGrid;