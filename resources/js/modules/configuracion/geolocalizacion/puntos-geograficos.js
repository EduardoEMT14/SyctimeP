// =============================================
// VARIABLES GLOBALES (SOLO LAS NECESARIAS)
// =============================================
let mapaPunto = null;
let marcadorPunto = null;
let circuloPunto = null;
let puntoSeleccionadoEliminar = null;
let agrupacionSeleccionada = null;
let todasLasAgrupaciones = [];

// =============================================
// INICIALIZACIÓN
// =============================================
window.initPuntosGeograficos = function () {
    console.log('✅ Inicializando Catálogo de Puntos Geográficos');

    const tbody = document.getElementById('puntosGeograficosData');
    if (tbody) {
        tbody.innerHTML = `<tr><td colspan="4" class="text-center py-4 text-muted">
            <i class="fas fa-layer-group" style="font-size: 24px; opacity: 0.5; margin-bottom: 8px; display: block;"></i>
            Seleccione una agrupación para ver sus puntos
        </td></tr>`;
    }

    setTimeout(() => {
        cargarAgrupacionesParaModal();
    }, 100);
};

async function cargarAgrupacionesParaModal() {
    try {
        const token = document.querySelector('meta[name="csrf-token"]')?.content;
        const response = await fetch('/api/agrupaciones/para_filtros', {
            headers: {
                'X-CSRF-TOKEN': token,
                'Accept': 'application/json'
            }
        });
        const result = await response.json();

        let agrupaciones = [];
        if (result.success && Array.isArray(result.data)) {
            agrupaciones = result.data;
        } else if (Array.isArray(result)) {
            agrupaciones = result;
        } else if (result.data && Array.isArray(result.data)) {
            agrupaciones = result.data;
        }

        todasLasAgrupaciones = [];
        agrupaciones.forEach(catalogo => {
            if (catalogo.lista && Array.isArray(catalogo.lista)) {
                catalogo.lista.forEach(item => {
                    todasLasAgrupaciones.push({
                        id: item.idAgrup,
                        clave: item.clave,
                        nombre: item.nombre
                    });
                });
            }
        });

        console.log('📦 Agrupaciones cargadas:', todasLasAgrupaciones.length);
    } catch (error) {
        console.error('Error cargando agrupaciones:', error);
    }
}

// =============================================
// MODAL SELECCIONAR AGRUPACIÓN
// =============================================
window.abrirModalSeleccionarAgrupacion = function () {
    const template = document.getElementById('modalSeleccionarAgrupacionTemplate');
    const tempContainer = document.createElement('div');
    tempContainer.innerHTML = template.innerHTML;
    document.body.appendChild(tempContainer.firstElementChild);

    renderizarListaAgrupaciones(todasLasAgrupaciones);

    const buscador = document.getElementById('buscarAgrupacionInput');
    if (buscador) {
        buscador.addEventListener('input', (e) => {
            const filtro = e.target.value.toLowerCase();
            const filtradas = todasLasAgrupaciones.filter(a =>
                a.nombre.toLowerCase().includes(filtro) ||
                a.clave.toLowerCase().includes(filtro)
            );
            renderizarListaAgrupaciones(filtradas);
        });
    }
};

function renderizarListaAgrupaciones(agrupaciones) {
    const container = document.getElementById('listaAgrupacionesRadio');
    if (!container) return;

    if (agrupaciones.length === 0) {
        container.innerHTML = `<div class="text-center py-4 text-muted">No se encontraron agrupaciones</div>`;
        return;
    }

    let html = '';
    agrupaciones.forEach(agrup => {
        const seleccionada = agrupacionSeleccionada && agrupacionSeleccionada.id === agrup.id;
        html += `
            <label class="radio-item" style="display: flex; align-items: center; padding: 10px; border-bottom: 1px solid var(--border-color); cursor: pointer;">
                <input type="radio" name="agrupacion" value="${agrup.id}" 
                       data-clave="${agrup.clave}" 
                       data-nombre="${agrup.nombre}"
                       ${seleccionada ? 'checked' : ''}
                       style="margin-right: 12px; accent-color: var(--primary);">
                <span><strong>${agrup.clave}</strong> - ${agrup.nombre}</span>
            </label>
        `;
    });
    container.innerHTML = html;
}

window.cerrarModalAgrupacion = function () {
    const modal = document.getElementById('modalSeleccionarAgrupacion');
    if (modal) modal.remove();
};

window.confirmarSeleccionAgrupacion = function () {
    const selected = document.querySelector('input[name="agrupacion"]:checked');
    if (!selected) {
        Swal.fire({ icon: 'warning', title: 'Sin selección', text: 'Seleccione una agrupación' });
        return;
    }

    agrupacionSeleccionada = {
        id: parseInt(selected.value),
        clave: selected.dataset.clave,
        nombre: selected.dataset.nombre
    };

    const badge = document.getElementById('agrupacionSeleccionadaBadge');
    const texto = document.getElementById('agrupacionSeleccionadaTexto');

    if (texto) {
        texto.textContent = `${agrupacionSeleccionada.clave} - ${agrupacionSeleccionada.nombre}`;
    }
    if (badge) {
        badge.style.display = 'inline-flex';
    }

    document.getElementById('btnNuevoPunto').disabled = false;
    document.getElementById('btnAgrupacionTexto').textContent = 'Cambiar Agrupación';

    cerrarModalAgrupacion();
    cargarPuntosPorAgrupacion(agrupacionSeleccionada.id);
};

async function cargarPuntosPorAgrupacion(idAgrupacion) {
    const tbody = document.getElementById('puntosGeograficosData');
    if (!tbody) return;

    const loading = document.getElementById('puntosGeograficosLoading');
    if (loading) loading.style.display = 'flex';

    try {
        const token = document.querySelector('meta[name="csrf-token"]')?.content;
        const response = await fetch(`/api/geolocalizacion/agrupaciones/agrupacion/${idAgrupacion}`, {
            headers: {
                'X-CSRF-TOKEN': token,
                'Accept': 'application/json'
            }
        });
        const result = await response.json();

        let puntos = [];
        if (result.success && Array.isArray(result.data)) {
            puntos = result.data;
        } else if (Array.isArray(result)) {
            puntos = result;
        } else if (result.data && Array.isArray(result.data)) {
            puntos = result.data;
        }

        if (puntos.length === 0) {
            tbody.innerHTML = `<table><td colspan="4" class="text-center py-4 text-muted">
                <i class="fas fa-map-pin" style="font-size: 24px; opacity: 0.5; margin-bottom: 8px; display: block;"></i>
                No hay puntos geográficos en esta agrupación
            </td></tr>`;

            if ($.fn.DataTable.isDataTable('#tablaPuntosGeograficos')) {
                $('#tablaPuntosGeograficos').DataTable().destroy();
                $('#tablaPuntosGeograficos_wrapper').remove();
            }
            return;
        }

        renderizarTablaPuntos(puntos);
    } catch (error) {
        console.error('Error:', error);
        tbody.innerHTML = `<tr><td colspan="4" class="text-center py-4 text-danger">Error al cargar puntos</td></tr>`;
    } finally {
        if (loading) loading.style.display = 'none';
    }
}

function renderizarTablaPuntos(puntos) {
    const table = $('#tablaPuntosGeograficos');

    // ✅ 1. Si DataTable no existe, crearlo
    if (!$.fn.DataTable.isDataTable('#tablaPuntosGeograficos')) {
        table.DataTable({
            language: {
                url: '/js/datatables/es-ES.json',
                processing: "Procesando...",
                search: "Buscar:",
                lengthMenu: "Mostrar _MENU_ registros",
                info: "Mostrando _START_ a _END_ de _TOTAL_ registros",
                infoEmpty: "Mostrando 0 registros",
                infoFiltered: "(filtrado de _MAX_ registros totales)",
                zeroRecords: "No se encontraron registros",
                paginate: {
                    first: "Primero",
                    last: "Último",
                    next: "Siguiente",
                    previous: "Anterior"
                }
            },
            pageLength: 10,
            lengthMenu: [[5, 10, 25, 50], [5, 10, 25, 50]],
            responsive: true,
            order: [[0, 'asc']]
        });
    }

    // ✅ 2. Obtener la instancia del DataTable
    const dataTable = table.DataTable();

    // ✅ 3. LIMPIAR todos los datos actuales
    dataTable.clear();

    // ✅ 4. Si no hay puntos, solo dibujar vacío
    if (!puntos || puntos.length === 0) {
        dataTable.draw();
        document.getElementById('puntosGeograficosData').innerHTML = `<tr><td colspan="4" class="text-center py-4 text-muted">
            <i class="fas fa-map-pin" style="font-size: 24px; opacity: 0.5; margin-bottom: 8px; display: block;"></i>
            No hay puntos geográficos en esta agrupación
        </td></tr>`;
        return;
    }

    // ✅ 5. Agregar los NUEVOS datos
    puntos.forEach(punto => {
        const nombreEscapado = (punto.puntoNombre || 'Sin nombre').replace(/'/g, "\\'");
        dataTable.row.add([
            `<i class="fas fa-map-pin" style="color: var(--primary); margin-right: 8px;"></i>${punto.puntoNombre || 'Sin nombre'}`,
            `<code>${punto.latitud?.toFixed(6)}, ${punto.longitud?.toFixed(6)}</code>`,
            `<span class="badge bg-info">${punto.tolerancia || 100}m</span>`,
            `<button class="btn-accion editar" onclick="editarPuntoCatalogo(${punto.idAgrupacionPunto})" title="Editar">
                <i class="fas fa-pencil-alt"></i>
            </button>
            <button class="btn-accion eliminar" onclick="confirmarEliminarPuntoCatalogo(${punto.idAgrupacionPunto}, '${nombreEscapado}')" title="Eliminar">
                <i class="fas fa-trash"></i>
            </button>`
        ]);
    });

    // ✅ 6. DIBUJAR los nuevos datos
    dataTable.draw();

    console.log('✅ Tabla actualizada con', puntos.length, 'puntos');
}

window.abrirFormularioNuevoPuntoCatalogo = function () {
    if (!agrupacionSeleccionada) {
        Swal.fire({ icon: 'warning', title: 'Sin agrupación', text: 'Seleccione una agrupación primero' });
        return;
    }

    const template = document.getElementById('formPuntoGeograficoTemplate');
    const detailContent = document.getElementById('asistenciaDetailContent');

    if (template && detailContent) {
        detailContent.innerHTML = template.innerHTML;
        document.getElementById('tituloFormPunto').textContent = 'Nuevo Punto Geográfico';
        document.getElementById('editPuntoId').value = '';
        document.getElementById('editAgrupacionId').value = agrupacionSeleccionada.id;
        document.getElementById('referenciaAgrupacionNombre').value = `${agrupacionSeleccionada.clave} - ${agrupacionSeleccionada.nombre}`;
        document.getElementById('editPuntoLatitud').value = 19.432608;
        document.getElementById('editPuntoLongitud').value = -99.133209;
        document.getElementById('editPuntoRadio').value = 100;
        document.getElementById('editPuntoRadioRange').value = 100;

        configurarEventosFormularioPunto();
        setTimeout(() => initMapaPuntoCatalogo(), 100);
    }
};

window.limpiarAgrupacionSeleccionada = function () {
    agrupacionSeleccionada = null;

    document.getElementById('agrupacionSeleccionadaBadge').style.display = 'none';
    document.getElementById('btnAgrupacionTexto').textContent = 'Seleccionar Agrupación';
    document.getElementById('btnNuevoPunto').disabled = true;

    if ($.fn.DataTable.isDataTable('#tablaPuntosGeograficos')) {
        $('#tablaPuntosGeograficos').DataTable().destroy();
    }

    const tbody = document.getElementById('puntosGeograficosData');
    tbody.innerHTML = `<tr><td colspan="4" class="text-center py-4 text-muted">
        <i class="fas fa-layer-group" style="font-size: 24px; opacity: 0.5; margin-bottom: 8px; display: block;"></i>
        Seleccione una agrupación para ver sus puntos
    </td></tr>`;
};

window.editarPuntoCatalogo = async function (puntoId) {
    const loading = document.getElementById('puntosGeograficosLoading');
    if (loading) loading.style.display = 'flex';

    try {
        const token = document.querySelector('meta[name="csrf-token"]')?.content;
        const response = await fetch(`/api/geolocalizacion/agrupaciones/geo/${puntoId}`, {
            headers: {
                'X-CSRF-TOKEN': token,
                'Accept': 'application/json'
            }
        });
        const result = await response.json();

        let punto = null;
        if (result.success && result.data) {
            punto = result.data;
        } else if (result.success && Array.isArray(result.data) && result.data.length > 0) {
            punto = result.data[0];
        } else if (result.idAgrupacionPunto) {
            punto = result;
        }

        if (!punto) {
            Swal.fire({ icon: 'error', title: 'Error', text: 'Punto no encontrado' });
            return;
        }

        const template = document.getElementById('formPuntoGeograficoTemplate');
        const detailContent = document.getElementById('configuracionDetailContent');

        if (template && detailContent) {
            detailContent.innerHTML = template.innerHTML;
            document.getElementById('tituloFormPunto').textContent = 'Editar Punto Geográfico';
            document.getElementById('referenciaAgrupacionNombre').value = `${agrupacionSeleccionada.clave} - ${agrupacionSeleccionada.nombre}`;
            document.getElementById('editPuntoId').value = punto.idAgrupacionPunto;
            document.getElementById('editAgrupacionId').value = agrupacionSeleccionada.id;
            document.getElementById('editPuntoNombre').value = punto.puntoNombre || '';
            document.getElementById('editPuntoLatitud').value = punto.latitud;
            document.getElementById('editPuntoLongitud').value = punto.longitud;
            document.getElementById('editPuntoRadio').value = punto.tolerancia || 100;
            document.getElementById('editPuntoRadioRange').value = punto.tolerancia || 100;

            const nombreInput = document.getElementById('editPuntoNombre');
            if (nombreInput) {
                nombreInput.classList.remove('is-invalid');
                const errorDiv = document.getElementById('nombreError');
                if (errorDiv) errorDiv.remove();
            }

            configurarEventosFormularioPunto();
            setTimeout(() => {
                initMapaPuntoCatalogo();
                actualizarMarcadorPunto(punto.latitud, punto.longitud, punto.tolerancia || 100);
            }, 150);
        }
    } catch (error) {
        console.error('Error:', error);
        Swal.fire({ icon: 'error', title: 'Error', text: 'No se pudo cargar el punto' });
    } finally {
        if (loading) loading.style.display = 'none';
    }
};

window.guardarPuntoGeografico = async function () {
    const id = document.getElementById('editPuntoId')?.value;
    const puntoNombre = document.getElementById('editPuntoNombre')?.value;
    const latitud = parseFloat(document.getElementById('editPuntoLatitud')?.value);
    const longitud = parseFloat(document.getElementById('editPuntoLongitud')?.value);
    const tolerancia = parseInt(document.getElementById('editPuntoRadio')?.value) || 100;

    if (!puntoNombre || !latitud || !longitud) {
        Swal.fire({
            icon: 'warning',
            title: 'Campos requeridos',
            text: 'Complete todos los campos obligatorios'
        });
        return;
    }

    const loading = document.getElementById('formPuntoLoading');
    if (loading) loading.style.display = 'flex';

    try {
        const token = document.querySelector('meta[name="csrf-token"]')?.content;
        const data = {
            puntoNombre,
            longitud,
            latitud,
            tolerancia,
            idAgrupacion: agrupacionSeleccionada.id
        };

        if (id) {
            data.idAgrupacionPunto = parseInt(id);
        }

        const url = '/api/geolocalizacion/agrupaciones';
        const method = id ? 'PATCH' : 'POST';

        const response = await fetch(url, {
            method: method,
            headers: {
                'X-CSRF-TOKEN': token,
                'Accept': 'application/json',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });

        const result = await response.json();

        if (response.ok) {
            Swal.fire({
                icon: 'success',
                title: id ? 'Punto actualizado' : 'Punto creado',
                text: `"${puntoNombre}" se ${id ? 'actualizó' : 'creó'} correctamente`,
                timer: 2000,
                showConfirmButton: false
            });
            volverAListaPuntos();
        } else if (response.status === 400 && result.mensaje) {
            Swal.fire({
                icon: 'warning',
                title: 'No se puede guardar',
                text: result.mensaje
            });
        } else if (response.status === 422) {
            let errorMessage = result.message || 'Error de validación';
            if (result.errors) {
                const errors = Object.values(result.errors).flat();
                errorMessage = errors.join('\n');
            }
            Swal.fire({
                icon: 'warning',
                title: 'Error de validación',
                text: errorMessage
            });
        } else {
            const errorMessage = result.mensaje || result.message || 'Error al guardar el punto';
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: errorMessage
            });
        }
    } catch (error) {
        console.error('Error de conexión:', error);
        Swal.fire({
            icon: 'error',
            title: 'Error de conexión',
            text: 'No se pudo conectar con el servidor'
        });
    } finally {
        if (loading) loading.style.display = 'none';
    }
};

window.confirmarEliminarPuntoCatalogo = function (puntoId, puntoNombre) {
    puntoSeleccionadoEliminar = { id: puntoId, nombre: puntoNombre };

    const template = document.getElementById('modalEliminarPuntoTemplate');
    const tempContainer = document.createElement('div');
    tempContainer.innerHTML = template.innerHTML;
    document.body.appendChild(tempContainer.firstElementChild);

    document.getElementById('puntoEliminarNombre').textContent = puntoNombre;
    document.getElementById('confirmarEliminarPunto').onclick = eliminarPuntoConfirmado;
};

window.cerrarModalEliminarPunto = function () {
    const modal = document.getElementById('modalEliminarPunto');
    if (modal) modal.remove();
};

async function eliminarPuntoConfirmado() {
    if (!puntoSeleccionadoEliminar) return;

    cerrarModalEliminarPunto();

    const loading = document.getElementById('puntosGeograficosLoading');
    if (loading) loading.style.display = 'flex';

    try {
        const token = document.querySelector('meta[name="csrf-token"]')?.content;
        const response = await fetch('/api/geolocalizacion/agrupaciones/baja', {
            method: 'PATCH',
            headers: {
                'X-CSRF-TOKEN': token,
                'Accept': 'application/json',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ idAgrupacionPunto: puntoSeleccionadoEliminar.id })
        });

        const result = await response.json();

        if (result.success) {
            await cargarPuntosPorAgrupacion(agrupacionSeleccionada.id);

            Swal.fire({
                icon: 'success',
                title: 'Eliminado',
                text: 'Punto eliminado correctamente',
                timer: 1500,
                showConfirmButton: false
            });
        } else {
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: result.message || 'Error al eliminar'
            });
        }
    } catch (error) {
        console.error('Error:', error);
        Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'Error de conexión'
        });
    } finally {
        if (loading) loading.style.display = 'none';
        puntoSeleccionadoEliminar = null;
    }
}

function configurarEventosFormularioPunto() {
    const range = document.getElementById('editPuntoRadioRange');
    const numero = document.getElementById('editPuntoRadio');

    if (range && numero) {
        range.addEventListener('input', () => {
            numero.value = range.value;
            actualizarRadioMapaPunto(parseInt(range.value));
        });
        numero.addEventListener('input', () => {
            range.value = numero.value;
            actualizarRadioMapaPunto(parseInt(numero.value));
        });
    }
}

function initMapaPuntoCatalogo() {
    const mapContainer = document.getElementById('mapaPuntoGeografico');
    if (!mapContainer) return;

    if (typeof L === 'undefined' && typeof window.L === 'undefined') {
        setTimeout(() => initMapaPuntoCatalogo(), 200);
        return;
    }

    const leaflet = window.L || L;
    mapContainer.innerHTML = '';

    let lat = 19.4326, lng = -99.1332, radio = 100;

    const latInput = document.getElementById('editPuntoLatitud');
    const lngInput = document.getElementById('editPuntoLongitud');
    const radioInput = document.getElementById('editPuntoRadio');

    if (latInput && latInput.value) lat = parseFloat(latInput.value);
    if (lngInput && lngInput.value) lng = parseFloat(lngInput.value);
    if (radioInput && radioInput.value) radio = parseInt(radioInput.value);

    mapaPunto = leaflet.map('mapaPuntoGeografico').setView([lat, lng], 15);
    leaflet.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
    }).addTo(mapaPunto);

    marcadorPunto = leaflet.marker([lat, lng], { draggable: true }).addTo(mapaPunto);
    circuloPunto = leaflet.circle([lat, lng], {
        color: '#ff613c', fillColor: '#ff613c', fillOpacity: 0.2, radius: radio
    }).addTo(mapaPunto);

    marcadorPunto.on('dragend', (e) => {
        const pos = e.target.getLatLng();
        document.getElementById('editPuntoLatitud').value = pos.lat.toFixed(6);
        document.getElementById('editPuntoLongitud').value = pos.lng.toFixed(6);
        actualizarCirculoMapaPunto(pos.lat, pos.lng);
    });

    mapaPunto.on('click', (e) => {
        const { lat, lng } = e.latlng;
        marcadorPunto.setLatLng([lat, lng]);
        document.getElementById('editPuntoLatitud').value = lat.toFixed(6);
        document.getElementById('editPuntoLongitud').value = lng.toFixed(6);
        actualizarCirculoMapaPunto(lat, lng);
    });
}

function actualizarMarcadorPunto(lat, lng, radio) {
    if (mapaPunto && marcadorPunto && circuloPunto) {
        mapaPunto.setView([lat, lng], mapaPunto.getZoom());
        marcadorPunto.setLatLng([lat, lng]);
        actualizarCirculoMapaPunto(lat, lng, radio);
    }
}

function actualizarCirculoMapaPunto(lat, lng, radio = null) {
    if (circuloPunto) {
        circuloPunto.setLatLng([lat, lng]);
        if (radio) {
            circuloPunto.setRadius(radio);
        } else {
            const radioInput = document.getElementById('editPuntoRadio');
            if (radioInput) circuloPunto.setRadius(parseInt(radioInput.value) || 100);
        }
    }
}

function actualizarRadioMapaPunto(radio) {
    if (circuloPunto) circuloPunto.setRadius(radio);
}

window.usarUbicacionActualPuntoCatalogo = function () {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition((position) => {
            const lat = position.coords.latitude;
            const lng = position.coords.longitude;
            document.getElementById('editPuntoLatitud').value = lat;
            document.getElementById('editPuntoLongitud').value = lng;
            if (mapaPunto && marcadorPunto) {
                mapaPunto.setView([lat, lng], 18);
                marcadorPunto.setLatLng([lat, lng]);
                actualizarCirculoMapaPunto(lat, lng);
            }
            Swal.fire({ icon: 'success', title: 'Ubicación cargada', text: `Lat: ${lat.toFixed(6)}, Lon: ${lng.toFixed(6)}`, timer: 2000, showConfirmButton: false });
        }, () => {
            Swal.fire({ icon: 'error', title: 'Error', text: 'No se pudo obtener la ubicación' });
        });
    } else {
        Swal.fire({ icon: 'error', title: 'No soportado', text: 'Geolocalización no disponible' });
    }
};

window.buscarDireccionPunto = async function () {
    const direccion = document.getElementById('editPuntoDireccion')?.value;
    if (!direccion) {
        Swal.fire({ icon: 'warning', title: 'Dirección requerida', text: 'Ingrese una dirección para buscar' });
        return;
    }

    try {
        const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(direccion)}`);
        const data = await response.json();

        if (data && data.length > 0) {
            const lat = parseFloat(data[0].lat);
            const lon = parseFloat(data[0].lon);

            document.getElementById('editPuntoLatitud').value = lat;
            document.getElementById('editPuntoLongitud').value = lon;

            if (mapaPunto && marcadorPunto) {
                mapaPunto.setView([lat, lon], 18);
                marcadorPunto.setLatLng([lat, lon]);
                actualizarCirculoMapaPunto(lat, lon);
            }

            Swal.fire({ icon: 'success', title: 'Dirección encontrada', text: data[0].display_name, timer: 2500, showConfirmButton: false });
        } else {
            Swal.fire({ icon: 'warning', title: 'No encontrada', text: 'No se pudo encontrar la dirección' });
        }
    } catch (error) {
        console.error('Error:', error);
        Swal.fire({ icon: 'error', title: 'Error', text: 'Error al buscar la dirección' });
    }
};

window.volverAListaPuntos = function () {
    const template = document.getElementById('puntosGeograficosTemplate');
    const detailContent = document.getElementById('asistenciaDetailContent');

    if (template && detailContent) {
        detailContent.innerHTML = template.innerHTML;

        if (agrupacionSeleccionada) {
            const badge = document.getElementById('agrupacionSeleccionadaBadge');
            const texto = document.getElementById('agrupacionSeleccionadaTexto');
            const btnAgrupacion = document.getElementById('btnAgrupacionTexto');
            const btnNuevo = document.getElementById('btnNuevoPunto');

            if (texto) {
                texto.textContent = `${agrupacionSeleccionada.clave} - ${agrupacionSeleccionada.nombre}`;
            }
            if (badge) {
                badge.style.display = 'inline-flex';
            }
            if (btnAgrupacion) {
                btnAgrupacion.textContent = 'Cambiar Agrupación';
            }
            if (btnNuevo) {
                btnNuevo.disabled = false;
            }

            cargarPuntosPorAgrupacion(agrupacionSeleccionada.id);
        } else {
            const tbody = document.getElementById('puntosGeograficosData');
            if (tbody) {
                tbody.innerHTML = `<tr><td colspan="4" class="text-center py-4 text-muted">
                    <i class="fas fa-layer-group" style="font-size: 24px; opacity: 0.5; margin-bottom: 8px; display: block;"></i>
                    Seleccione una agrupación para ver sus puntos
                </td></tr>`;
            }
        }
    }

    if (mapaPunto) {
        mapaPunto.remove();
        mapaPunto = null;
        marcadorPunto = null;
        circuloPunto = null;
    }
};

// EXPORTAR FUNCIONES GLOBALES
window.abrirModalSeleccionarAgrupacion = abrirModalSeleccionarAgrupacion;
window.cerrarModalAgrupacion = cerrarModalAgrupacion;
window.confirmarSeleccionAgrupacion = confirmarSeleccionAgrupacion;
window.abrirFormularioNuevoPuntoCatalogo = abrirFormularioNuevoPuntoCatalogo;
window.editarPuntoCatalogo = editarPuntoCatalogo;
window.confirmarEliminarPuntoCatalogo = confirmarEliminarPuntoCatalogo;
window.cerrarModalEliminarPunto = cerrarModalEliminarPunto;
window.guardarPuntoGeografico = guardarPuntoGeografico;
window.volverAListaPuntos = volverAListaPuntos;
window.usarUbicacionActualPuntoCatalogo = usarUbicacionActualPuntoCatalogo;
window.buscarDireccionPunto = buscarDireccionPunto;