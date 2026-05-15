// solicitudes.js - Módulo de Solicitudes

// =============================================
// VARIABLES GLOBALES
// =============================================
let agrupacionesSeleccionadasGlobalSolicitudes = [];
let agrupacionesModalCache = [];
let modalAgrupacionesAbierto = false;
let tablaSolicitudes = null;
let tiposPermisoCache = [];
let usuariosCache = [];
let formularioAbierto = false;
let solicitudEnEdicion = null;

// =============================================
// INICIALIZACIÓN
// =============================================
window.initSolicitudes = function () {
    console.log('Inicializando módulo de solicitudes...');
    configurarEventosSolicitudes();
    inicializarDataTableSolicitudes();
    cargarTiposPermiso();
    setFechasDefault();
    cargarEmpleadosSelect();
    limpiarFiltroAgrupacionesSolicitudes();
};

/**
 * Verifica si la solicitud tiene MENOS de 32 días de antigüedad
 * Las solicitudes con fecha futura SIEMPRE retornan true
 */
function tieneMenosDe32DiasAntiguedad(fechaDesde) {
    if (!fechaDesde) return false;

    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    let fechaInicio;

    // Convertir fecha (maneja DD-MM-YYYY, DD/MM/YYYY, YYYY-MM-DD)
    if (fechaDesde.includes('-')) {
        const partes = fechaDesde.split('-');
        if (partes[0].length === 4) { // YYYY-MM-DD
            fechaInicio = new Date(fechaDesde);
        } else { // DD-MM-YYYY
            fechaInicio = new Date(partes[2], partes[1] - 1, partes[0]);
        }
    } else if (fechaDesde.includes('/')) { // DD/MM/YYYY
        const partes = fechaDesde.split('/');
        fechaInicio = new Date(partes[2], partes[1] - 1, partes[0]);
    } else {
        fechaInicio = new Date(fechaDesde);
    }

    fechaInicio.setHours(0, 0, 0, 0);

    // Si la fecha es futura, retorna true (siempre se puede modificar)
    if (fechaInicio > hoy) {
        return true;
    }

    // Calcular diferencia en días
    const diffTime = Math.abs(hoy - fechaInicio);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    // Retorna true si la solicitud tiene MENOS de 32 días de antigüedad
    return diffDays < 32;
}

// =============================================
// FUNCIONES DE ESTADO (MODIFICADAS)
// =============================================

function getEstadoTexto(estado) {
    const estados = {
        1: 'PENDIENTE',
        2: 'APROBADA',
        3: 'AUTORIZADA',
        4: 'CANCELADA',
        6: 'NO AUTORIZADA'
    };
    return estados[estado] || 'DESCONOCIDO';
}

function getEstadoClass(estado) {
    const classes = {
        1: 'estatus-pendiente',
        2: 'estatus-aprobada',
        3: 'estatus-autorizado',
        4: 'estatus-cancelado',
        6: 'estatus-no-autorizada'
    };
    return classes[estado] || 'estatus-desconocido';
}

/**
 * MODIFICADA - Verifica si se puede editar/cancelar una solicitud
 * Reglas:
 * 1. Estados 4 y 6 NUNCA se pueden modificar
 * 2. La solicitud debe tener MENOS de 32 días de antigüedad (o ser futura)
 */
function puedeEditarSolicitud(estado, fechaDesde) {
    const estadosBloqueados = [4, 6];

    if (estadosBloqueados.includes(estado)) {
        return false;
    }

    return tieneMenosDe32DiasAntiguedad(fechaDesde);
}

/**
 * MODIFICADA - Verifica si se puede cambiar el estado de una solicitud
 * Reglas:
 * 1. Estados 4 y 6 NUNCA se pueden modificar
 * 2. La solicitud debe tener MENOS de 32 días de antigüedad (o ser futura)
 */
function puedeCambiarEstado(estado, fechaSolicitud) {
    const estadosBloqueados = [4, 6];
    if (estadosBloqueados.includes(estado)) return false;

    return tieneMenosDe32DiasAntiguedad(fechaSolicitud);
}

/**
 * MODIFICADA - Obtiene los estados disponibles según la solicitud
 * Ahora depende SOLO de la antigüedad y el estado actual
 */
function getEstadosDisponibles(estadoActual, fechaDesde) {
    const puedeModificar = tieneMenosDe32DiasAntiguedad(fechaDesde);

    // Si no tiene menos de 32 días, NO mostrar NINGÚN botón
    if (!puedeModificar) {
        return [];
    }


    switch (estadoActual) {
        case 1: // Pendiente
            return [
                { id: 3, nombre: 'Autorizar' },
                { id: 4, nombre: 'Cancelar' },
                { id: 6, nombre: 'No Autorizar' }
            ];
        case 3: // Autorizada
            return [
                { id: 1, nombre: 'Revertir a Pendiente' },
                { id: 4, nombre: 'Cancelar' }
            ];
        default:
            return [];
    }
}

// =============================================
// CAMBIAR ESTADO DE SOLICITUD (MODIFICADA)
// =============================================
window.cambiarEstadoSolicitud = async function (idSolicitud, nuevoEstado) {
    const estadoTexto = getEstadoTexto(nuevoEstado);

    // Obtener la solicitud primero para verificar el estado actual y la fecha
    try {
        const responseCheck = await fetch(`/api/prenomina/solicitudes/permiso/${idSolicitud}`, {
            headers: {
                'Accept': 'application/json',
                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content
            }
        });
        const resultCheck = await responseCheck.json();

        if (!resultCheck.success || !resultCheck.data) {
            mostrarErrorSolicitudes('Error', 'No se pudo obtener la información de la solicitud');
            return;
        }

        const solicitud = resultCheck.data;
        const estadoActual = solicitud.estado;
        const fechaSolicitud = solicitud.fechaDesde;

        // Confirmar acción
        let titulo = '';
        let icono = 'warning';
        let textoConfirmacion = `¿Está seguro de que desea ${estadoTexto.toLowerCase()} esta solicitud?`;
        let colorBoton = '';

        switch (nuevoEstado) {
            case 1:
                titulo = 'Revertir a Pendiente';
                textoConfirmacion = '¿Está seguro de que desea revertir esta solicitud a PENDIENTE? La solicitud podrá ser editada nuevamente.';
                icono = 'warning';
                colorBoton = '#ffc107';
                break;
            case 3:
                titulo = 'Autorizar solicitud';
                icono = 'success';
                colorBoton = '#17a2b8';
                break;
            case 4:
                titulo = 'Cancelar solicitud';
                icono = 'warning';
                colorBoton = '#ffc107';
                break;
            case 6:
                titulo = 'No autorizar solicitud';
                icono = 'error';
                colorBoton = '#dc3545';
                break;
            default:
                return;
        }

        const confirm = await Swal.fire({
            title: titulo,
            text: textoConfirmacion,
            icon: icono,
            showCancelButton: true,
            confirmButtonText: `Sí, ${estadoTexto.toLowerCase()}`,
            cancelButtonText: 'Cancelar',
            confirmButtonColor: colorBoton
        });

        if (!confirm.isConfirmed) return;

        mostrarLoadingSolicitudes(true);

        const response = await fetch('/api/prenomina/solicitudes/permisos/cambio_estado', {
            method: 'PATCH',
            headers: {
                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content,
                'Accept': 'application/json',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                idSolicitud: idSolicitud,
                estado: nuevoEstado
            })
        });

        const result = await response.json();

        if (result.success) {
            await Swal.fire({
                icon: 'success',
                title: `¡${titulo}!`,
                text: `La solicitud ha sido ${estadoTexto.toLowerCase()} correctamente`,
                timer: 2000,
                showConfirmButton: false
            });

            if (tablaSolicitudes) {
                tablaSolicitudes.ajax.reload();
            }
        } else {
            mostrarErrorSolicitudes('Error', result.message || `No se pudo ${estadoTexto.toLowerCase()} la solicitud`);
        }
    } catch (error) {
        console.error('Error:', error);
        mostrarErrorSolicitudes('Error', 'Error de conexión al servidor');
    } finally {
        mostrarLoadingSolicitudes(false);
    }
};

// =============================================
// INICIALIZAR DATATABLE CON SERVER-SIDE
// =============================================
function inicializarDataTableSolicitudes() {
    const tabla = document.getElementById('tablaSolicitudes');

    if (typeof $ !== 'undefined' && $.fn.DataTable && tabla) {
        if (tablaSolicitudes) {
            try {
                tablaSolicitudes.destroy();
                tablaSolicitudes = null;
            } catch (e) {
                console.warn('Error destruyendo DataTable:', e);
            }
        }

        try {
            tablaSolicitudes = $(tabla).DataTable({
                language: {
                    url: '/js/datatables/es-ES.json',
                    processing: '<div class="spinner-border text-primary" role="status"><span class="visually-hidden">Cargando...</span></div>',
                    search: 'Buscar:',
                    lengthMenu: 'Mostrar _MENU_ registros',
                    info: 'Mostrando _START_ a _END_ de _TOTAL_ registros',
                    infoEmpty: 'Mostrando 0 a 0 de 0 registros',
                    infoFiltered: '(filtrado de _MAX_ registros totales)',
                    zeroRecords: 'No se encontraron solicitudes',
                    paginate: {
                        first: 'Primero',
                        last: 'Último',
                        next: 'Siguiente',
                        previous: 'Anterior'
                    }
                },
                processing: true,
                serverSide: true,
                ajax: (dataDraw, callback, settings) => {
                    const date1 = document.getElementById('date1')?.value;
                    const date2 = document.getElementById('date2')?.value;
                    const empleado = document.getElementById('empleado')?.value;
                    const filtroBusqueda = document.getElementById('filtroBusqueda')?.value;
                    const estadoFiltro = document.getElementById('estadoFiltro')?.value;

                    if (!date1 || !date2) {
                        callback({ data: [] });
                        return;
                    }

                    mostrarLoadingSolicitudes(true);

                    const params = new URLSearchParams();
                    params.append('inicio', date1);
                    params.append('fin', date2);
                    params.append('start', dataDraw.start);
                    params.append('length', dataDraw.length);

                    if (empleado && empleado !== '' && empleado !== 'todos') {
                        params.append('idPersona', empleado);
                    }

                    if (dataDraw.search && dataDraw.search.value) {
                        params.append('search', dataDraw.search.value);
                    }

                    if (estadoFiltro && estadoFiltro !== '' && estadoFiltro !== 'todos') {
                        params.append('estado', estadoFiltro);
                    }

                    const tieneAgrupaciones = agrupacionesSeleccionadasGlobalSolicitudes.length > 0;
                    if (tieneAgrupaciones) {
                        agrupacionesSeleccionadasGlobalSolicitudes.forEach(a => {
                            params.append('idsAgrupaciones[]', a.idAgrupNombre);
                        });
                    }

                    const tieneFiltroTexto = filtroBusqueda && filtroBusqueda.trim() !== '';
                    const tienePersona = empleado && empleado !== '' && empleado !== 'todos';
                    let endpoint = '/administrador';

                    if (tieneAgrupaciones) {
                        endpoint = '/permisos/agrupaciones';
                    } else if (tieneFiltroTexto) {
                        endpoint = '/permisos/filtros';
                    } else if (tienePersona) {
                        endpoint = '/permisos/persona';
                    }

                    const url = `/api/prenomina/solicitudes${endpoint}?${params.toString()}`;

                    fetch(url, {
                        headers: {
                            'Accept': 'application/json',
                            'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content
                        }
                    })
                        .then(response => response.json())
                        .then(result => {
                            const datos = result.datos || [];
                            const totalRegistros = result.totalRegistros || 0;

                            const processedData = datos.map(item => {
                                const id = item.idSolicitudPermisos;
                                const estado = item.estado || 1;
                                const textoEstado = item.textoEstado || getEstadoTexto(estado);
                                const estadoClass = getEstadoClass(estado);
                                const fechaDesdeRaw = item.fechaDesde || '';
                                const fechaHastaRaw = item.fechaHasta || '';
                                const fechaDesdeMostrar = fechaDesdeRaw;

                                let cantidadDias = item.cantidad;
                                if (!cantidadDias && fechaDesdeRaw && fechaHastaRaw) {
                                    cantidadDias = calcularDiasEntreFechas(fechaDesdeRaw, fechaHastaRaw);
                                }

                                // NUEVA LÓGICA: Verificar si se puede modificar (menos de 32 días)
                                const puedeModificar = puedeEditarSolicitud(estado, fechaDesdeMostrar);
                                const estadosDisponibles = getEstadosDisponibles(estado, fechaDesdeMostrar);

                                const esPendiente = (estado === 1);
                                const puedeEditar = puedeModificar && esPendiente;

                                // Generar botones de cambio de estado (SOLO si puede modificar)
                                let botonesEstadoHtml = '';
                                if (puedeModificar && estadosDisponibles.length > 0) {
                                    estadosDisponibles.forEach(estadoDisponible => {
                                        let btnClass = '';
                                        let icono = '';
                                        switch (estadoDisponible.id) {
                                            case 1:
                                                btnClass = 'btn-accion revertir';
                                                icono = 'fa-undo-alt';
                                                break;
                                            case 3:
                                                btnClass = 'btn-accion autorizar';
                                                icono = 'fa-check-double';
                                                break;
                                            case 4:
                                                btnClass = 'btn-accion desactivar';
                                                icono = 'fa-ban';
                                                break;
                                            case 6:
                                                btnClass = 'btn-accion no-autorizar';
                                                icono = 'fa-times-circle';
                                                break;
                                        }
                                        botonesEstadoHtml += `
                                            <button class="${btnClass}" onclick="cambiarEstadoSolicitud(${id}, ${estadoDisponible.id})" title="${estadoDisponible.nombre}">
                                                <i class="fas ${icono}"></i>
                                            </button>
                                        `;
                                    });
                                }

                                // Botón de editar (SOLO si puede modificar)
                                let botonEditarHtml = '';
                                if (puedeEditar) {
                                    botonEditarHtml = `
                                        <button class="btn-accion editar" onclick="editarSolicitud(${id})" title="Editar solicitud">
                                            <i class="fas fa-edit"></i>
                                        </button>
                                    `;
                                }

                                const accionesHtml = `
                                    <div class="d-flex gap-1 justify-content-center flex-wrap">
                                        ${botonesEstadoHtml}
                                        ${botonEditarHtml}
                                    </div>
                                `;

                                return {
                                    idSolicitud: id,
                                    idPersona: item.solicitante?.idPersona,
                                    idPermiso: item.permiso?.idPermiso,
                                    fechaDesdeOriginal: item.fechaDesde,
                                    fechaHastaOriginal: item.fechaHasta,
                                    cantidadOriginal: item.cantidad,
                                    estadoRaw: estado,
                                    usuario: item.solicitante?.usuario || 'Sin usuario',
                                    nombre: item.solicitante?.nombre || 'Sin nombre',
                                    agrupacion: formatearAgrupaciones(item.agrupaciones),
                                    tipoPermiso: item.permiso?.nombre || 'Sin tipo',
                                    fechaDesde: fechaDesdeMostrar,
                                    fechaHasta: item.fechaHasta,
                                    cantidad: cantidadDias,
                                    estado: `<span class="${estadoClass}">${textoEstado}</span>`,
                                    acciones: accionesHtml
                                };
                            });

                            callback({
                                draw: dataDraw.draw,
                                recordsTotal: totalRegistros,
                                recordsFiltered: totalRegistros,
                                data: processedData
                            });
                        })
                        .catch(error => {
                            console.error('Error:', error);
                            callback({ data: [] });
                        })
                        .finally(() => {
                            mostrarLoadingSolicitudes(false);
                        });
                },
                columns: [
                    { data: 'usuario', title: 'USUARIO' },
                    { data: 'nombre', title: 'NOMBRE DEL EMPLEADO' },
                    { data: 'agrupacion', title: 'AGRUPACIÓN' },
                    { data: 'tipoPermiso', title: 'TIPO DE PERMISO' },
                    { data: 'fechaDesde', title: 'FECHA DESDE' },
                    { data: 'fechaHasta', title: 'FECHA HASTA' },
                    { data: 'cantidad', title: 'CANTIDAD' },
                    { data: 'estado', title: 'STATUS' },
                    { data: 'acciones', title: 'ACCIONES', orderable: false, searchable: false, className: 'text-center' }
                ],
                pageLength: 10,
                lengthMenu: [[5, 10, 25, 50, 100], [5, 10, 25, 50, 100]],
                order: [[4, 'desc']],
                responsive: true,
                scrollX: true,
                dom: '<"d-flex justify-content-between align-items-center mb-3"<"table-controls-left"l><"table-controls-right"f>>rt<"d-flex justify-content-between align-items-center mt-3"<"table-info"i><"table-pagination"p>>'
            });
        } catch (error) {
            console.error('Error inicializando DataTable:', error);
        }
    }
}

// Función para calcular días entre dos fechas (formato DD-MM-YYYY)
function calcularDiasEntreFechas(fechaDesde, fechaHasta) {
    if (!fechaDesde || !fechaHasta) return 0;

    const partesDesde = fechaDesde.split('-');
    const partesHasta = fechaHasta.split('-');

    const desde = new Date(partesDesde[2], partesDesde[1] - 1, partesDesde[0]);
    const hasta = new Date(partesHasta[2], partesHasta[1] - 1, partesHasta[0]);

    if (isNaN(desde.getTime()) || isNaN(hasta.getTime())) return 0;

    const diffTime = Math.abs(hasta - desde);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;

    return diffDays;
}

// =============================================
// FORMATEAR AGRUPACIONES PARA MOSTRAR
// =============================================
function formatearAgrupaciones(agrupaciones) {
    if (!agrupaciones || agrupaciones.length === 0) {
        return 'Sin agrupación';
    }

    const formatted = agrupaciones.map(agrup => {
        if (agrup.nombreAgrupacion && agrup.nombre) {
            return `${agrup.nombreAgrupacion}: ${agrup.nombre}`;
        } else if (agrup.nombre) {
            return agrup.nombre;
        }
        return '';
    }).filter(text => text !== '');

    return formatted.join(' | ');
}

// Convertir fecha de DD-MM-YYYY a YYYY-MM-DD
function convertirFechaParaInput(fecha) {
    if (!fecha) return '';

    if (fecha.match(/^\d{4}-\d{2}-\d{2}$/)) {
        return fecha;
    }

    if (fecha.match(/^\d{2}-\d{2}-\d{4}$/)) {
        const partes = fecha.split('-');
        return `${partes[2]}-${partes[1]}-${partes[0]}`;
    }

    if (fecha.match(/^\d{2}\/\d{2}\/\d{4}$/)) {
        const partes = fecha.split('/');
        return `${partes[2]}-${partes[1]}-${partes[0]}`;
    }

    return fecha;
}

function convertirFechaParaMostrar(fecha) {
    if (!fecha) return '';

    if (fecha.match(/^\d{2}\/\d{2}\/\d{4}$/)) {
        return fecha;
    }

    if (fecha.match(/^\d{4}-\d{2}-\d{2}$/)) {
        const partes = fecha.split('-');
        return `${partes[2]}/${partes[1]}/${partes[0]}`;
    }

    return fecha;
}

// =============================================
// FUNCIÓN PARA VOLVER A LA TABLA
// =============================================
window.volverATablaSolicitudes = async function () {
    const solicitudesTemplate = document.querySelector('#solicitudesTemplate');
    const prenominaContent = document.querySelector('#asistenciaContent');
    const prenominaDetailContent = document.querySelector('#asistenciaDetailContent');

    if (solicitudesTemplate && prenominaContent && prenominaDetailContent) {
        prenominaDetailContent.innerHTML = solicitudesTemplate.innerHTML;
        prenominaContent.style.display = 'block';

        formularioAbierto = false;
        solicitudEnEdicion = null;

        if (tablaSolicitudes) {
            tablaSolicitudes.destroy();
            tablaSolicitudes = null;
        }

        initSolicitudes();
    }
};

// =============================================
// EDITAR SOLICITUD (MODIFICADA)
// =============================================
window.editarSolicitud = async function (id) {
    if (formularioAbierto) return;

    mostrarLoadingSolicitudes(true);

    try {
        let rowData = null;
        if (tablaSolicitudes) {
            const data = tablaSolicitudes.rows().data().toArray();
            rowData = data.find(row => row.idSolicitud == id);
        }

        if (!rowData) {
            mostrarErrorSolicitudes('Error', 'No se encontraron los datos');
            return;
        }

        solicitudEnEdicion = id;

        const usuarioData = {
            idPersona: rowData.idPersona,
            usuario: rowData.usuario,
            nombre: rowData.nombre
        };

        if (!formularioAbierto) {
            abrirFormularioNuevaSolicitud(usuarioData);
        }

        setTimeout(() => {
            const idInput = document.getElementById('idSolicitud');
            if (idInput) idInput.value = id;

            const permisoSelect = document.getElementById('tipoPermiso');
            if (permisoSelect && rowData.idPermiso) {
                permisoSelect.value = rowData.idPermiso;
                const opt = permisoSelect.options[permisoSelect.selectedIndex];
                if (opt) {
                    document.getElementById('nombrePermiso').innerHTML = `<i class="fas fa-file-signature"></i> ${opt.getAttribute('data-nombre') || ''}`;
                }
            }

            const fechaDesde = document.getElementById('fechaDesde');
            const fechaHasta = document.getElementById('fechaHasta');

            if (fechaDesde && rowData.fechaDesdeOriginal) {
                fechaDesde.value = convertirFechaParaInput(rowData.fechaDesdeOriginal);
            }

            if (fechaHasta && rowData.fechaHastaOriginal) {
                fechaHasta.value = convertirFechaParaInput(rowData.fechaHastaOriginal);
            }

            const cantidadInput = document.getElementById('cantidad');
            if (rowData.fechaDesdeOriginal && rowData.fechaHastaOriginal) {
                const cantidadDias = calcularDiasEntreFechas(rowData.fechaDesdeOriginal, rowData.fechaHastaOriginal);
                if (cantidadInput) {
                    cantidadInput.value = cantidadDias;
                }
            }

            const guardarBtn = document.getElementById('btnGuardarSolicitud');
            if (guardarBtn) guardarBtn.innerHTML = '<i class="fas fa-save"></i> Actualizar Solicitud';

        }, 200);

    } catch (error) {
        console.error('Error:', error);
        mostrarErrorSolicitudes('Error', 'No se pudieron cargar los datos');
    } finally {
        mostrarLoadingSolicitudes(false);
    }
};

function calcularDiasSolicitud() {
    const fechaDesde = document.getElementById('fechaDesde')?.value;
    const fechaHasta = document.getElementById('fechaHasta')?.value;

    if (fechaDesde && fechaHasta) {
        const partesDesde = fechaDesde.split('-');
        const partesHasta = fechaHasta.split('-');

        const fechaDesdeDDMM = `${partesDesde[2]}-${partesDesde[1]}-${partesDesde[0]}`;
        const fechaHastaDDMM = `${partesHasta[2]}-${partesHasta[1]}-${partesHasta[0]}`;

        const cantidadDias = calcularDiasEntreFechas(fechaDesdeDDMM, fechaHastaDDMM);
        const cantidadInput = document.getElementById('cantidad');
        if (cantidadInput) {
            cantidadInput.value = cantidadDias;
        }
    }
}

function cargarUsuarioEspecificoSolicitud(idPersona, usuario, nombre) {
    const select = document.getElementById('usuarioSolicitud');
    if (!select) return;

    select.innerHTML = '';

    const option = document.createElement('option');
    option.value = idPersona;
    option.textContent = `${usuario} - ${nombre}`;
    option.setAttribute('data-nombre', nombre);
    option.selected = true;
    select.appendChild(option);

    select.disabled = true;

    document.getElementById('idPersonaSolicitud').value = idPersona;
    document.getElementById('nombreEmpleadoSolicitud').innerHTML = `<i class="fas fa-user-circle"></i> ${nombre} (${usuario})`;
}

// =============================================
// ELIMINAR SOLICITUD (MODIFICADA)
// =============================================
window.eliminarSolicitud = async function (id) {
    // Primero verificar si se puede eliminar
    try {
        const responseCheck = await fetch(`/api/prenomina/solicitudes/permiso/${id}`, {
            headers: {
                'Accept': 'application/json',
                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content
            }
        });
        const resultCheck = await responseCheck.json();

        if (!resultCheck.success || !resultCheck.data) {
            mostrarErrorSolicitudes('Error', 'No se pudo obtener la información de la solicitud');
            return;
        }

        const solicitud = resultCheck.data;

        const confirm = await Swal.fire({
            title: '¿Eliminar solicitud?',
            text: '¿Está seguro que desea eliminar esta solicitud?',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Sí, eliminar',
            cancelButtonText: 'Cancelar',
            confirmButtonColor: '#d33'
        });

        if (!confirm.isConfirmed) return;

        mostrarLoadingSolicitudes(true);

        const response = await fetch(`/api/prenomina/solicitudes/permiso`, {
            method: 'DELETE',
            headers: {
                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content,
                'Accept': 'application/json',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ idSolicitudPermisos: id })
        });

        const result = await response.json();

        if (result.success) {
            Swal.fire({
                icon: 'success',
                title: 'Eliminada',
                text: 'Solicitud eliminada correctamente',
                timer: 1500,
                showConfirmButton: false
            });
            volverATablaSolicitudes();
        } else {
            mostrarErrorSolicitudes('Error', result.message || 'No se pudo eliminar');
        }
    } catch (error) {
        console.error('Error:', error);
        mostrarErrorSolicitudes('Error', 'Error de conexión');
    } finally {
        mostrarLoadingSolicitudes(false);
    }
};

// =============================================
// MODAL DE SELECCIÓN DE AGRUPACIONES
// =============================================
async function abrirModalSeleccionAgrupacionesSolicitud() {
    let modal = document.getElementById('modalAgrupacionesOverlay');

    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'modalAgrupacionesOverlay';
        modal.className = 'modal-agrupaciones-overlay';
        modal.style.display = 'none';
        modal.innerHTML = `
            <div class="modal-agrupaciones-container">
                <div class="modal-agrupaciones-header">
                    <h3><i class="fas fa-layer-group"></i> Seleccionar Agrupaciones</h3>
                    <button class="modal-agrupaciones-close">&times;</button>
                </div>
                <div class="modal-agrupaciones-body">
                    <div class="modal-agrupaciones-search-wrapper">
                        <i class="fas fa-search modal-agrupaciones-search-icon"></i>
                        <input type="text" id="modalAgrupacionesSearchInput" class="modal-agrupaciones-search-input" placeholder="Buscar agrupación...">
                    </div>
                    <div class="modal-agrupaciones-select-all" id="modalAgrupacionesSelectAll">
                        <input type="checkbox" id="modalAgrupacionesSelectAllCheckbox" class="modal-agrupaciones-checkbox">
                        <span>Seleccionar todas las agrupaciones</span>
                    </div>
                    <div class="modal-agrupaciones-table-wrapper">
                        <table class="modal-agrupaciones-table">
                            <thead>
                                <tr>
                                    <th style="width: 50px;">&nbsp;</th>
                                    <th>AGRUPACIÓN</th>
                                </tr>
                            </thead>
                            <tbody id="modalAgrupacionesList"></tbody>
                        </table>
                    </div>
                </div>
                <div class="modal-agrupaciones-footer">
                    <button class="modal-agrupaciones-btn modal-agrupaciones-btn-secondary" id="modalAgrupacionesCancelBtn">Cancelar</button>
                    <button class="modal-agrupaciones-btn modal-agrupaciones-btn-primary" id="modalAgrupacionesAcceptBtn">Aceptar</button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
    }

    const container = document.getElementById('modalAgrupacionesList');
    if (container) {
        container.innerHTML = '<tr><td colspan="2" class="text-center py-4">Cargando...</td</tr>';
        modal.style.display = 'flex';
        modalAgrupacionesAbierto = true;

        try {
            const response = await fetch('/api/agrupaciones/para_filtros', {
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content,
                    'Accept': 'application/json'
                }
            });
            const result = await response.json();

            let agrupacionesSimples = [];

            if (Array.isArray(result)) {
                result.forEach(catalogo => {
                    if (catalogo.lista && Array.isArray(catalogo.lista)) {
                        catalogo.lista.forEach(agrup => {
                            agrupacionesSimples.push({
                                idAgrupNombre: agrup.idAgrup,
                                nombre: agrup.nombre,
                                catalogoNombre: catalogo.nombre
                            });
                        });
                    }
                });
                agrupacionesModalCache = agrupacionesSimples;
                renderizarListaAgrupacionesModal(agrupacionesSimples, agrupacionesSeleccionadasGlobalSolicitudes);
            } else if (result.success && Array.isArray(result.data)) {
                result.data.forEach(catalogo => {
                    if (catalogo.lista && Array.isArray(catalogo.lista)) {
                        catalogo.lista.forEach(agrup => {
                            agrupacionesSimples.push({
                                idAgrupNombre: agrup.idAgrup,
                                nombre: agrup.nombre,
                                catalogoNombre: catalogo.nombre
                            });
                        });
                    }
                });
                agrupacionesModalCache = agrupacionesSimples;
                renderizarListaAgrupacionesModal(agrupacionesSimples, agrupacionesSeleccionadasGlobalSolicitudes);
            } else {
                container.innerHTML = '<tr><td colspan="2" class="text-center py-4">Error al cargar</td</tr>';
            }
        } catch (error) {
            console.error('Error cargando agrupaciones:', error);
            container.innerHTML = '<tr><td colspan="2" class="text-center py-4">Error de conexión</td</tr>';
        }
    }

    const closeBtn = modal.querySelector('.modal-agrupaciones-close');
    const cancelBtn = document.getElementById('modalAgrupacionesCancelBtn');
    const acceptBtn = document.getElementById('modalAgrupacionesAcceptBtn');
    const searchInput = document.getElementById('modalAgrupacionesSearchInput');
    const selectAllCheckbox = document.getElementById('modalAgrupacionesSelectAllCheckbox');

    const cerrarModal = () => {
        modal.style.display = 'none';
        modalAgrupacionesAbierto = false;
        if (searchInput) searchInput.value = '';
    };

    if (closeBtn) closeBtn.onclick = cerrarModal;
    if (cancelBtn) cancelBtn.onclick = cerrarModal;
    if (acceptBtn) acceptBtn.onclick = () => {
        aceptarSeleccionAgrupacionesModal();
        cerrarModal();
    };

    if (searchInput) {
        let timeout;
        searchInput.onkeyup = () => {
            clearTimeout(timeout);
            timeout = setTimeout(() => {
                filtrarAgrupacionesModal(searchInput.value);
            }, 300);
        };
    }

    if (selectAllCheckbox) {
        selectAllCheckbox.onchange = () => {
            seleccionarTodasAgrupacionesModal(selectAllCheckbox.checked);
        };
    }
}

function renderizarListaAgrupacionesModal(agrupaciones, seleccionadas) {
    const container = document.getElementById('modalAgrupacionesList');
    if (!container) return;

    if (!agrupaciones || agrupaciones.length === 0) {
        container.innerHTML = '<tr><td colspan="2" class="text-center py-4">No hay agrupaciones disponibles</td</tr>';
        return;
    }

    let html = '';
    agrupaciones.forEach(agrup => {
        const id = agrup.idAgrupNombre;
        const nombre = agrup.nombre || 'Sin nombre';
        const seleccionada = seleccionadas ? seleccionadas.some(a => a.idAgrupNombre === id) : false;
        const displayNombre = agrup.catalogoNombre ? `${agrup.catalogoNombre} - ${nombre}` : nombre;

        html += `
            <tr>
                <td style="text-align:center">
                    <input type="checkbox" 
                           value="${id}" 
                           data-nombre="${escapeHtmlStringSolicitudes(nombre)}" 
                           ${seleccionada ? 'checked' : ''} 
                           class="modal-agrupaciones-checkbox"
                           onchange="actualizarSeleccionAgrupacion(this)">
                </td>
                <td>${escapeHtmlStringSolicitudes(displayNombre)}</td>
            </tr>
        `;
    });

    container.innerHTML = html;
    actualizarSelectAllCheckbox();
}

window.actualizarSeleccionAgrupacion = function (checkbox) {
    const id = parseInt(checkbox.value);
    const nombre = checkbox.getAttribute('data-nombre');

    if (checkbox.checked) {
        if (!agrupacionesSeleccionadasGlobalSolicitudes.some(a => a.idAgrupNombre === id)) {
            agrupacionesSeleccionadasGlobalSolicitudes.push({
                idAgrupNombre: id,
                nombre: nombre
            });
        }
    } else {
        agrupacionesSeleccionadasGlobalSolicitudes = agrupacionesSeleccionadasGlobalSolicitudes.filter(a => a.idAgrupNombre !== id);
    }
};

function filtrarAgrupacionesModal(filtro) {
    if (!agrupacionesModalCache) return;

    if (!filtro || filtro.trim() === '') {
        renderizarListaAgrupacionesModal(agrupacionesModalCache, agrupacionesSeleccionadasGlobalSolicitudes);
        return;
    }

    const filtradas = agrupacionesModalCache.filter(a =>
        a.nombre?.toLowerCase().includes(filtro.toLowerCase()) ||
        a.catalogoNombre?.toLowerCase().includes(filtro.toLowerCase())
    );
    renderizarListaAgrupacionesModal(filtradas, agrupacionesSeleccionadasGlobalSolicitudes);
}

function seleccionarTodasAgrupacionesModal(seleccionar) {
    const checkboxes = document.querySelectorAll('#modalAgrupacionesList input.modal-agrupaciones-checkbox');
    checkboxes.forEach(cb => {
        cb.checked = seleccionar;
        if (seleccionar) {
            const id = parseInt(cb.value);
            const nombre = cb.getAttribute('data-nombre');
            if (!agrupacionesSeleccionadasGlobalSolicitudes.some(a => a.idAgrupNombre === id)) {
                agrupacionesSeleccionadasGlobalSolicitudes.push({ idAgrupNombre: id, nombre: nombre });
            }
        }
    });

    if (!seleccionar) {
        const checkboxesSeleccionados = document.querySelectorAll('#modalAgrupacionesList input.modal-agrupaciones-checkbox:checked');
        if (checkboxesSeleccionados.length === 0) {
            agrupacionesSeleccionadasGlobalSolicitudes = [];
        }
    }
}

function actualizarSelectAllCheckbox() {
    const selectAllCheckbox = document.getElementById('modalAgrupacionesSelectAllCheckbox');
    if (!selectAllCheckbox) return;

    const checkboxes = document.querySelectorAll('#modalAgrupacionesList input.modal-agrupaciones-checkbox');
    if (checkboxes.length === 0) {
        selectAllCheckbox.checked = false;
        selectAllCheckbox.disabled = true;
        return;
    }

    selectAllCheckbox.disabled = false;
    const todosCheckeados = Array.from(checkboxes).every(cb => cb.checked);
    selectAllCheckbox.checked = todosCheckeados;
}

function aceptarSeleccionAgrupacionesModal() {

    const strDiv = document.getElementById('str');
    if (strDiv && agrupacionesSeleccionadasGlobalSolicitudes.length > 0) {
        const nombres = agrupacionesSeleccionadasGlobalSolicitudes.map(a => a.nombre).join(', ');
        strDiv.style.display = 'block';
        strDiv.className = 'alert alert-info mt-3';
        strDiv.innerHTML = `
            <i class="fas fa-filter" style="margin-right: 8px;"></i>
            <strong>Filtrando por agrupaciones:</strong> ${escapeHtmlStringSolicitudes(nombres)}
            <button type="button" class="close" onclick="limpiarFiltroAgrupacionesSolicitudes()" style="float: right; background: none; border: none; font-size: 1.25rem; cursor: pointer; color: #0c5460;">
                <i class="fas fa-times"></i>
            </button>
        `;
    } else if (strDiv) {
        strDiv.style.display = 'none';
        strDiv.innerHTML = '';
    }

    if (tablaSolicitudes) {
        tablaSolicitudes.ajax.reload();
    }
}

window.limpiarFiltroAgrupacionesSolicitudes = function () {
    agrupacionesSeleccionadasGlobalSolicitudes = [];

    const checkboxes = document.querySelectorAll('#modalAgrupacionesList input.modal-agrupaciones-checkbox');
    checkboxes.forEach(cb => {
        cb.checked = false;
    });

    const selectAllCheckbox = document.getElementById('modalAgrupacionesSelectAllCheckbox');
    if (selectAllCheckbox) {
        selectAllCheckbox.checked = false;
    }

    const searchInput = document.getElementById('modalAgrupacionesSearchInput');
    if (searchInput) {
        searchInput.value = '';
    }

    const strDiv = document.getElementById('str');
    if (strDiv) {
        strDiv.style.display = 'none';
        strDiv.innerHTML = '';
    }

    if (tablaSolicitudes) {
        tablaSolicitudes.ajax.reload();
    }
};

function setFechasDefault() {
    const hoy = new Date();
    const hace7Dias = new Date();
    hace7Dias.setDate(hoy.getDate() - 7);

    const date1 = document.getElementById('date1');
    const date2 = document.getElementById('date2');

    if (date1 && !date1.value) {
        date1.value = hace7Dias.toISOString().split('T')[0];
    }
    if (date2 && !date2.value) {
        date2.value = hoy.toISOString().split('T')[0];
    }
}

// =============================================
// CARGAR TIPOS DE PERMISO
// =============================================
async function cargarTiposPermiso() {
    try {
        const response = await fetch('/api/permisos', {
            method: 'GET',
            headers: {
                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content,
                'Accept': 'application/json'
            }
        });
        const result = await response.json();

        if (result.success && result.data) {
            tiposPermisoCache = result.data;
            cargarSelectTiposPermiso();
        }
    } catch (error) {
        console.error('Error cargando tipos de permiso:', error);
    }
}

function cargarSelectTiposPermiso() {
    const select = document.getElementById('tipoPermiso');
    if (!select) return;

    select.innerHTML = '<option value="">Seleccione un tipo...</option>';
    if (tiposPermisoCache && tiposPermisoCache.length > 0) {
        tiposPermisoCache.forEach(permiso => {
            select.innerHTML += `<option value="${permiso.idPermiso}" data-nombre="${permiso.nombre}">${permiso.nombre}</option>`;
        });
    }
}

// =============================================
// CONFIGURACIÓN DE EVENTOS
// =============================================
function configurarEventosSolicitudes() {
    const btnSearch = document.getElementById('btn_search');
    if (btnSearch) {
        btnSearch.onclick = function (e) {
            e.preventDefault();
            const date1 = document.getElementById('date1')?.value;
            const date2 = document.getElementById('date2')?.value;
            if (!date1 || !date2) {
                Swal.fire({
                    icon: 'warning',
                    title: 'Fechas requeridas',
                    text: 'Seleccione ambas fechas'
                });
                return;
            }
            if (tablaSolicitudes) {
                tablaSolicitudes.ajax.reload();
            }
        };
    }

    const btnAgrupacion = document.getElementById('btnAgrupacion');
    if (btnAgrupacion) {
        btnAgrupacion.onclick = function (e) {
            e.preventDefault();
            abrirModalSeleccionAgrupacionesSolicitud();
        };
    }

    const btnNuevo = document.getElementById('btnNuevaSolicitud');
    if (btnNuevo) {
        btnNuevo.onclick = function (e) {
            e.preventDefault();
            if (!formularioAbierto) {
                abrirFormularioNuevaSolicitud();
            }
        };
    }

    const btnBuscarEmpleado = document.getElementById('btnBuscarEmpleado');
    if (btnBuscarEmpleado) {
        btnBuscarEmpleado.onclick = function (e) {
            e.preventDefault();
            abrirModalBusquedaEmpleados();
        };
    }

    const empleadoSelect = document.getElementById('empleado');
    if (empleadoSelect) {
        empleadoSelect.onchange = () => {
            if (tablaSolicitudes) {
                tablaSolicitudes.ajax.reload();
            }
        };
    }
}

// =============================================
// CARGAR EMPLEADOS EN SELECT
// =============================================
async function cargarEmpleadosSelect() {
    const select = document.getElementById('empleado');
    if (!select) return;

    select.innerHTML = '<option value="">Cargando empleados...</option>';

    try {
        const response = await fetch('/api/personas/buscar/usuarios?page=0&size=100&estado=1', {
            headers: {
                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content,
                'Accept': 'application/json'
            }
        });
        const result = await response.json();

        select.innerHTML = '<option value="">Todos los empleados</option>';

        let usuarios = [];
        if (result.success && result.data) {
            usuarios = result.data;
        } else if (result.data && Array.isArray(result.data)) {
            usuarios = result.data;
        }

        usuarios.forEach(usuario => {
            const id = usuario.idPersona;
            const nombre = usuario.datosPersonales?.nombre || usuario.nombre || '';
            const username = usuario.usuario || '';
            if (id && (nombre || username)) {
                select.innerHTML += `<option value="${id}">${username} - ${nombre}</option>`;
            }
        });

    } catch (error) {
        console.error('Error cargando empleados:', error);
        select.innerHTML = '<option value="">Error al cargar empleados</option>';
    }
}

// =============================================
// FORMULARIO NUEVA SOLICITUD
// =============================================
function abrirFormularioNuevaSolicitud(usuarioData = null) {
    const template = document.getElementById('nuevaSolicitudTemplate');
    const detailContent = document.getElementById('asistenciaDetailContent');

    if (!template || !detailContent || formularioAbierto) return;

    formularioAbierto = true;

    if (!usuarioData) {
        solicitudEnEdicion = null;
    }

    detailContent.innerHTML = template.innerHTML;

    setTimeout(() => {
        const selectTipo = document.getElementById('tipoPermiso');
        if (selectTipo && tiposPermisoCache.length) {
            selectTipo.innerHTML = '<option value="">Seleccione un tipo...</option>';
            tiposPermisoCache.forEach(p => {
                selectTipo.innerHTML += `<option value="${p.idPermiso}" data-nombre="${p.nombre}">${p.nombre}</option>`;
            });
            selectTipo.onchange = () => {
                const opt = selectTipo.options[selectTipo.selectedIndex];
                if (opt) {
                    document.getElementById('nombrePermiso').innerHTML = `<i class="fas fa-file-signature"></i> ${opt.getAttribute('data-nombre') || ''}`;
                }
            };
        }

        const fechaDesde = document.getElementById('fechaDesde');
        const fechaHasta = document.getElementById('fechaHasta');
        if (fechaDesde && fechaHasta) {
            fechaDesde.onchange = () => calcularDiasSolicitud();
            fechaHasta.onchange = () => calcularDiasSolicitud();
        }

        const backBtn = document.getElementById('backToSolicitudesFromTemplate');
        if (backBtn) {
            backBtn.onclick = (e) => {
                e.preventDefault();
                volverATablaSolicitudes();
            };
        }

        const cancelBtn = document.getElementById('cancelarNuevaSolicitud');
        if (cancelBtn) {
            cancelBtn.onclick = (e) => {
                e.preventDefault();
                volverATablaSolicitudes();
            };
        }

        const limpiarBtn = document.getElementById('limpiarFormularioSolicitud');
        if (limpiarBtn) {
            limpiarBtn.onclick = () => limpiarFormularioSolicitud();
        }

        const guardarBtn = document.getElementById('btnGuardarSolicitud');
        if (guardarBtn) {
            guardarBtn.onclick = () => guardarSolicitud();
        }

        const btnBuscarUsuario = document.getElementById('btnBuscarUsuarioSolicitud');
        if (btnBuscarUsuario) {
            btnBuscarUsuario.onclick = () => abrirModalBusquedaUsuariosSolicitud();
        }

        const btnBuscarPermiso = document.getElementById('btnBuscarPermiso');
        if (btnBuscarPermiso) {
            btnBuscarPermiso.onclick = () => abrirModalBusquedaPermisos();
        }

        if (usuarioData) {
            cargarUsuarioEspecificoSolicitud(usuarioData.idPersona, usuarioData.usuario, usuarioData.nombre);
        } else {
            cargarEmpleadosSelectFormulario();
        }

        const idInput = document.getElementById('idSolicitud');
        if (idInput && !usuarioData) {
            idInput.value = '0';
        }

        if (guardarBtn) {
            guardarBtn.innerHTML = usuarioData ? '<i class="fas fa-save"></i> Actualizar Solicitud' : '<i class="fas fa-save"></i> Guardar Solicitud';
        }

    }, 100);

    document.getElementById('prenomina-cards').style.display = 'none';
    document.getElementById('prenominaContent').style.display = 'block';
}

function limpiarFormularioSolicitud() {
    solicitudEnEdicion = null;
    document.getElementById('idSolicitud').value = '0';
    document.getElementById('fechaDesde').value = '';
    document.getElementById('fechaHasta').value = '';
    document.getElementById('cantidad').value = '';
    document.getElementById('usuarioSolicitud').value = '';
    document.getElementById('idPersonaSolicitud').value = '';
    document.getElementById('nombreEmpleadoSolicitud').innerHTML = '<i class="fas fa-user-circle"></i> Seleccione un usuario';
    document.getElementById('tipoPermiso').value = '';
    document.getElementById('nombrePermiso').innerHTML = '<i class="fas fa-file-signature"></i> Seleccione un tipo';
    const guardarBtn = document.getElementById('btnGuardarSolicitud');
    if (guardarBtn) guardarBtn.innerHTML = '<i class="fas fa-save"></i> Guardar Solicitud';
}

async function cargarEmpleadosSelectFormulario() {
    const select = document.getElementById('usuarioSolicitud');
    if (!select) return;

    select.innerHTML = '<option value="">Cargando usuarios...</option>';

    try {
        const response = await fetch('/api/personas/buscar/usuarios?page=0&size=20&estado=1', {
            headers: {
                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content,
                'Accept': 'application/json'
            }
        });
        const result = await response.json();

        select.innerHTML = '<option value="">Seleccione un usuario...</option>';

        let usuarios = [];
        if (result.success && result.data) {
            usuarios = result.data;
        }

        usuarios.forEach(usuario => {
            const id = usuario.idPersona;
            const nombre = usuario.nombre || '';
            const username = usuario.usuario || '';
            select.innerHTML += `<option value="${id}" data-nombre="${nombre}">${username} - ${nombre}</option>`;
        });

        select.onchange = () => {
            const selectedOption = select.options[select.selectedIndex];
            const nombre = selectedOption.getAttribute('data-nombre') || '';
            const id = selectedOption.value;
            if (id) {
                document.getElementById('idPersonaSolicitud').value = id;
                document.getElementById('nombreEmpleadoSolicitud').innerHTML = `<i class="fas fa-user-circle"></i> ${nombre}`;
            }
        };

    } catch (error) {
        console.error('Error:', error);
        select.innerHTML = '<option value="">Error al cargar usuarios</option>';
    }
}

async function guardarSolicitud() {
    const idSolicitud = document.getElementById('idSolicitud')?.value;
    const idPersona = document.getElementById('idPersonaSolicitud')?.value;
    const idPermiso = document.getElementById('tipoPermiso')?.value;
    const fechaDesde = document.getElementById('fechaDesde')?.value;
    const fechaHasta = document.getElementById('fechaHasta')?.value;

    if (!idPersona) {
        mostrarErrorSolicitudes('Error', 'Seleccione un usuario');
        return;
    }
    if (!idPermiso) {
        mostrarErrorSolicitudes('Error', 'Seleccione el tipo de permiso');
        return;
    }
    if (!fechaDesde || !fechaHasta) {
        mostrarErrorSolicitudes('Error', 'Seleccione el período');
        return;
    }

    mostrarLoadingSolicitudes(true);

    try {
        const isEdit = idSolicitud && idSolicitud !== '0' && parseInt(idSolicitud) > 0;

        let body;
        if (isEdit) {
            body = {
                idSolicitud: parseInt(idSolicitud),
                idPersona: parseInt(idPersona),
                idPermiso: parseInt(idPermiso),
                fechaDesde: fechaDesde,
                fechaHasta: fechaHasta
            };
        } else {
            body = {
                idPersona: parseInt(idPersona),
                idPermiso: parseInt(idPermiso),
                fechaDesde: fechaDesde,
                fechaHasta: fechaHasta
            };
        }

        const response = await fetch('/api/prenomina/solicitudes/permisos', {
            method: isEdit ? 'PATCH' : 'POST',
            headers: {
                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content,
                'Accept': 'application/json',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(body)
        });

        const result = await response.json();

        if (response.status === 422) {
            mostrarErrorSolicitudes('Error', result.mensaje || result.message || 'No se puede guardar la solicitud');
            return;
        }

        if (result.success) {
            await Swal.fire({
                icon: 'success',
                title: 'Éxito',
                text: isEdit ? 'Solicitud actualizada correctamente' : 'Solicitud guardada correctamente',
                timer: 1500,
                showConfirmButton: false
            });
            volverATablaSolicitudes();
        } else {
            mostrarErrorSolicitudes('Error', result.message || result.mensaje || 'Error al guardar');
        }
    } catch (error) {
        console.error('Error:', error);
        mostrarErrorSolicitudes('Error', 'Error de conexión al servidor');
    } finally {
        mostrarLoadingSolicitudes(false);
    }
}

// =============================================
// MODAL DE BÚSQUEDA DE EMPLEADOS
// =============================================
async function abrirModalBusquedaEmpleados() {
    const modal = document.getElementById('modalBusquedaEmpleadosSolicitudes');

    if (!modal) {
        console.error('No se encontró el modal en el HTML');
        return;
    }

    modal.style.display = 'flex';

    const buscador = document.getElementById('buscadorEmpleadosSolicitudesInput');
    if (buscador) {
        buscador.value = '';
    }

    await cargarPaginaEmpleadosSolicitudes(0);

    const closeBtn = document.getElementById('closeModalBusquedaEmpleadosSolicitudes');
    const cancelBtn = document.getElementById('cancelarBusquedaEmpleadosSolicitudes');

    const cerrarModal = () => modal.style.display = 'none';

    if (closeBtn) closeBtn.onclick = cerrarModal;
    if (cancelBtn) cancelBtn.onclick = cerrarModal;

    if (buscador) {
        let timeout;
        buscador.onkeyup = () => {
            clearTimeout(timeout);
            timeout = setTimeout(() => {
                cargarPaginaEmpleadosSolicitudes(0, buscador.value);
            }, 500);
        };
    }
}

async function cargarPaginaEmpleadosSolicitudes(page, busqueda = '') {
    const container = document.getElementById('empleadosBusquedaListSolicitudes');
    if (!container) return;

    container.innerHTML = '<td><td colspan="3" class="text-center py-4"><div class="spinner-border text-primary"></div><p>Cargando...</p></td></tr>';

    try {
        const pagina = page || 0;
        const busquedaActual = busqueda || '';

        let url;
        if (busquedaActual.trim()) {
            url = `/api/personas/buscar/usuarios/por-nombre?page=${pagina}&size=10&nombre=${encodeURIComponent(busquedaActual)}`;
        } else {
            url = `/api/personas/buscar/usuarios?page=${pagina}&size=10&estado=1`;
        }

        const response = await fetch(url, {
            headers: {
                'Accept': 'application/json',
                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content
            }
        });

        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status}`);
        }

        const result = await response.json();

        let usuarios = [];
        let totalPaginas = 1;
        let paginaActual = pagina;

        if (result.success) {
            usuarios = result.data || [];
            totalPaginas = result.totalPaginas || 1;
            paginaActual = result.paginaActual || pagina;
        } else if (result.data) {
            usuarios = result.data;
            totalPaginas = result.totalPaginas || 1;
            paginaActual = result.paginaActual || pagina;
        } else if (Array.isArray(result)) {
            usuarios = result;
        }

        if (usuarios.length === 0) {
            container.innerHTML = '<tr><td colspan="3" class="text-center py-4 text-muted">No se encontraron empleados</td></tr>';
            return;
        }

        let html = '';
        usuarios.forEach(usuario => {
            const nombreCompleto = usuario.datosPersonales?.nombre || usuario.nombre || usuario.usuario || 'Sin nombre';
            const usuarioLogin = usuario.usuario || '-';

            html += `
                <tr>
                    <td style="padding: 10px;">${escapeHtmlStringSolicitudes(usuarioLogin)}</td>
                    <td style="padding: 10px;">${escapeHtmlStringSolicitudes(nombreCompleto)}</td>
                    <td style="padding: 10px; text-align: center;">
                        <button class="btn-accion seleccionar" onclick="seleccionarEmpleadoSolicitud(${usuario.idPersona}, '${escapeHtmlStringSolicitudes(usuarioLogin)}', '${escapeHtmlStringSolicitudes(nombreCompleto)}')">
                            <i class="fas fa-check"></i>
                        </button>
                    </td>
                </tr>
            `;
        });

        html += `
            <tr>
                <td colspan="3" class="text-center py-3">
                    <div class="d-flex justify-content-center gap-3 align-items-center">
                        <button class="btn-paginacion" id="btnAnteriorEmpleadosSolicitud" ${paginaActual === 0 ? 'disabled' : ''}>
                            <i class="fas fa-chevron-left"></i> Anterior
                        </button>
                        <span>Página ${paginaActual + 1} de ${totalPaginas}</span>
                        <button class="btn-paginacion" id="btnSiguienteEmpleadosSolicitud" ${paginaActual + 1 >= totalPaginas ? 'disabled' : ''}>
                            Siguiente <i class="fas fa-chevron-right"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;

        container.innerHTML = html;

        const btnAnterior = document.getElementById('btnAnteriorEmpleadosSolicitud');
        const btnSiguiente = document.getElementById('btnSiguienteEmpleadosSolicitud');

        if (btnAnterior) {
            btnAnterior.onclick = () => cargarPaginaEmpleadosSolicitudes(paginaActual - 1, busquedaActual);
        }

        if (btnSiguiente) {
            btnSiguiente.onclick = () => cargarPaginaEmpleadosSolicitudes(paginaActual + 1, busquedaActual);
        }

    } catch (error) {
        console.error('Error:', error);
        container.innerHTML = `<tr><td colspan="3" class="text-center py-4 text-danger">Error de conexión: ${error.message || 'Intente nuevamente'}</td></tr>`;
    }
}

window.seleccionarEmpleadoSolicitud = function (id, usuario, nombre) {
    const select = document.getElementById('empleado');
    if (select) {
        let existe = false;
        for (let i = 0; i < select.options.length; i++) {
            if (select.options[i].value == id) {
                select.selectedIndex = i;
                existe = true;
                break;
            }
        }

        if (!existe) {
            const option = document.createElement('option');
            option.value = id;
            option.textContent = `${usuario} - ${nombre}`;
            select.appendChild(option);
            select.value = id;
        } else {
            select.value = id;
        }
    }

    if (tablaSolicitudes) {
        tablaSolicitudes.ajax.reload();
    }

    const modal = document.getElementById('modalBusquedaEmpleadosSolicitudes');
    if (modal) modal.style.display = 'none';
};

// =============================================
// MODAL DE BÚSQUEDA DE USUARIOS (para formulario)
// =============================================
async function abrirModalBusquedaUsuariosSolicitud() {
    let modal = document.getElementById('modalBusquedaUsuariosSolicitud');

    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'modalBusquedaUsuariosSolicitud';
        modal.className = 'modal-custom';
        modal.style.display = 'none';
        modal.innerHTML = `
            <div class="modal-content-custom" style="max-width: 700px;">
                <div class="modal-header-custom">
                    <h3><i class="fas fa-users"></i> Buscar Usuario</h3>
                    <button class="modal-close-custom" id="closeModalBusquedaUsuariosSolicitudBtn">&times;</button>
                </div>
                <div class="modal-body-custom">
                    <div class="form-group mb-3">
                        <div class="input-with-icon">
                            <i class="fas fa-search"></i>
                            <input type="text" id="buscadorUsuariosSolicitudInput" class="form-control" placeholder="Buscar por usuario o nombre...">
                        </div>
                    </div>
                    <div class="table-responsive" style="max-height: 400px; overflow-y: auto;">
                        <table class="config-table" id="tablaUsuariosSolicitud">
                            <thead>
                                <tr>
                                    <th>USUARIO</th>
                                    <th>NOMBRE</th>
                                    <th style="width: 80px;">SELECCIONAR</th>
                                </tr>
                            </thead>
                            <tbody id="usuariosBusquedaListSolicitudBody">
                                <tr><td colspan="3" class="text-center py-4">Cargando...</td></tr>
                            </tbody>
                        </table>
                    </div>
                </div>
                <div class="modal-footer-custom">
                    <button class="btn btn-secondary" id="cancelarBusquedaUsuariosSolicitudBtn">Cerrar</button>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
    }

    modal.style.display = 'flex';

    await cargarPaginaUsuariosSolicitud(0);

    const closeBtn = document.getElementById('closeModalBusquedaUsuariosSolicitudBtn');
    const cancelBtn = document.getElementById('cancelarBusquedaUsuariosSolicitudBtn');
    const buscador = document.getElementById('buscadorUsuariosSolicitudInput');

    const cerrarModal = () => modal.style.display = 'none';

    if (closeBtn) closeBtn.onclick = cerrarModal;
    if (cancelBtn) cancelBtn.onclick = cerrarModal;

    if (buscador) {
        let timeout;
        buscador.onkeyup = () => {
            clearTimeout(timeout);
            timeout = setTimeout(() => {
                cargarPaginaUsuariosSolicitud(0, buscador.value);
            }, 500);
        };
    }
}

async function cargarPaginaUsuariosSolicitud(page, busqueda = '') {
    const container = document.getElementById('usuariosBusquedaListSolicitudBody');
    if (!container) return;

    container.innerHTML = '<td><td colspan="3" class="text-center py-4"><div class="spinner-border text-primary"></div><p>Cargando...</p></td></tr>';

    try {
        const pagina = page || 0;
        const busquedaActual = busqueda || '';

        const url = busquedaActual.trim()
            ? `/api/personas/buscar/usuarios/por-nombre?page=${pagina}&size=10&nombre=${encodeURIComponent(busquedaActual)}`
            : `/api/personas/buscar/usuarios?page=${pagina}&size=10&estado=1`;

        const response = await fetch(url, {
            headers: {
                'Accept': 'application/json',
                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content
            }
        });

        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status}`);
        }

        const result = await response.json();

        const usuarios = result.data || [];
        const totalPaginas = result.totalPaginas || 1;
        const paginaActual = page;

        if (usuarios.length === 0) {
            container.innerHTML = '<tr><td colspan="3" class="text-center py-4 text-muted">No se encontraron usuarios</td></tr>';
            return;
        }

        let html = '';
        usuarios.forEach(usuario => {
            html += `
                <tr>
                    <td style="padding: 10px;">${escapeHtmlStringSolicitudes(usuario.usuario || '-')}</td>
                    <td style="padding: 10px;">${escapeHtmlStringSolicitudes(usuario.nombre || usuario.usuario || 'Sin nombre')}</td>
                    <td style="padding: 10px; text-align: center;">
                        <button class="btn-accion seleccionar" onclick="window.seleccionarUsuarioSolicitud(${usuario.idPersona}, '${escapeHtmlStringSolicitudes(usuario.usuario || '')}', '${escapeHtmlStringSolicitudes(usuario.nombre || usuario.usuario || '')}')">
                            <i class="fas fa-check"></i>
                        </button>
                    </td>
                 </tr>
            `;
        });

        html += `
            <tr>
                <td colspan="3" class="text-center py-3">
                    <div class="d-flex justify-content-center gap-3 align-items-center">
                        <button class="btn-paginacion" id="btnAnteriorSolicitud" ${paginaActual === 0 ? 'disabled' : ''}>
                            <i class="fas fa-chevron-left"></i> Anterior
                        </button>
                        <span>Página ${paginaActual + 1} de ${totalPaginas}</span>
                        <button class="btn-paginacion" id="btnSiguienteSolicitud" ${paginaActual + 1 >= totalPaginas ? 'disabled' : ''}>
                            Siguiente <i class="fas fa-chevron-right"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;

        container.innerHTML = html;

        const btnAnterior = document.getElementById('btnAnteriorSolicitud');
        const btnSiguiente = document.getElementById('btnSiguienteSolicitud');

        if (btnAnterior) {
            btnAnterior.addEventListener('click', () => {
                if (paginaActual > 0) {
                    cargarPaginaUsuariosSolicitud(paginaActual - 1, busquedaActual);
                }
            });
        }

        if (btnSiguiente) {
            btnSiguiente.addEventListener('click', () => {
                if (paginaActual + 1 < totalPaginas) {
                    cargarPaginaUsuariosSolicitud(paginaActual + 1, busquedaActual);
                }
            });
        }

    } catch (error) {
        console.error('Error:', error);
        container.innerHTML = `<td><td colspan="3" class="text-center py-4 text-danger">Error de conexión: ${error.message || 'Intente nuevamente'}</td></tr>`;
    }
}

// =============================================
// EXPORTACIÓN PARA SOLICITUDES (TODOS LOS DATOS)
// =============================================

async function obtenerTodosLosDatosSolicitudes() {
    const date1 = document.getElementById('date1')?.value;
    const date2 = document.getElementById('date2')?.value;
    const empleado = document.getElementById('empleado')?.value;
    const filtroBusqueda = document.getElementById('filtroBusqueda')?.value;
    const estadoFiltro = document.getElementById('estadoFiltro')?.value;

    if (!date1 || !date2) {
        Swal.fire({ icon: 'warning', title: 'Fechas requeridas', text: 'Seleccione ambas fechas' });
        return null;
    }

    mostrarLoadingSolicitudes(true);

    try {
        const tieneAgrupaciones = agrupacionesSeleccionadasGlobalSolicitudes.length > 0;
        const tieneFiltroTexto = filtroBusqueda && filtroBusqueda.trim() !== '';
        const tienePersona = empleado && empleado !== '' && empleado !== 'todos';
        let endpoint = '/administrador';

        if (tieneAgrupaciones) {
            endpoint = '/permisos/agrupaciones';
        } else if (tieneFiltroTexto) {
            endpoint = '/permisos/filtros';
        } else if (tienePersona) {
            endpoint = '/permisos/persona';
        }

        const params = new URLSearchParams();
        params.append('inicio', date1);
        params.append('fin', date2);
        params.append('page', 0);
        params.append('size', 100000);

        if (empleado && empleado !== '' && empleado !== 'todos') {
            params.append('idPersona', empleado);
        }
        if (filtroBusqueda && filtroBusqueda.trim() !== '') {
            params.append('filtro', filtroBusqueda);
        }
        if (estadoFiltro && estadoFiltro !== '' && estadoFiltro !== 'todos') {
            params.append('estado', estadoFiltro);
        }
        if (tieneAgrupaciones) {
            agrupacionesSeleccionadasGlobalSolicitudes.forEach(a => {
                params.append('idsAgrupaciones[]', a.idAgrupNombre);
            });
        }

        const url = `/api/prenomina/solicitudes${endpoint}?${params.toString()}`;

        const response = await fetch(url, {
            headers: {
                'Accept': 'application/json',
                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content
            }
        });
        const result = await response.json();

        const datos = result.datos || [];

        return datos;

    } catch (error) {
        console.error('Error:', error);
        Swal.fire({ icon: 'error', title: 'Error', text: 'No se pudieron obtener los datos' });
        return null;
    } finally {
        mostrarLoadingSolicitudes(false);
    }
}

window.exportarSolicitudesExcel = async function () {
    const datos = await obtenerTodosLosDatosSolicitudes();
    if (!datos || datos.length === 0) {
        Swal.fire({ icon: 'warning', title: 'Sin datos', text: 'No hay datos para exportar' });
        return;
    }

    Swal.fire({ title: 'Generando Excel...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });

    try {
        const excelData = [['USUARIO', 'NOMBRE DEL EMPLEADO', 'AGRUPACIÓN', 'TIPO DE PERMISO', 'FECHA DESDE', 'FECHA HASTA', 'CANTIDAD', 'ESTADO']];

        datos.forEach(item => {
            excelData.push([
                item.solicitante?.usuario || 'Sin usuario',
                item.solicitante?.nombre || 'Sin nombre',
                formatearAgrupaciones(item.agrupaciones),
                item.permiso?.nombre || 'Sin tipo',
                item.fechaDesde,
                item.fechaHasta,
                item.cantidad,
                item.textoEstado || getEstadoTexto(item.estado || 1)
            ]);
        });

        const ws = XLSX.utils.aoa_to_sheet(excelData);
        const wb = XLSX.utils.book_new();

        ws['!cols'] = [{ wch: 15 }, { wch: 30 }, { wch: 35 }, { wch: 25 }, { wch: 12 }, { wch: 12 }, { wch: 10 }, { wch: 15 }];

        XLSX.utils.book_append_sheet(wb, ws, 'Solicitudes');

        const fecha = new Date().toISOString().slice(0, 10);
        XLSX.writeFile(wb, `solicitudes_${fecha}.xlsx`);

        Swal.fire({ icon: 'success', title: 'Excel generado', text: `Se exportaron ${datos.length} registros`, timer: 2000, showConfirmButton: false });

    } catch (error) {
        console.error('Error:', error);
        Swal.fire({ icon: 'error', title: 'Error', text: 'No se pudo generar el Excel' });
    }
};

window.exportarSolicitudesPDF = async function () {
    const datos = await obtenerTodosLosDatosSolicitudes();
    if (!datos || datos.length === 0) {
        Swal.fire({ icon: 'warning', title: 'Sin datos', text: 'No hay datos para exportar' });
        return;
    }

    Swal.fire({ title: 'Generando PDF...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });

    try {
        const pdfMake = window.pdfMake;
        const fechaActual = new Date().toLocaleDateString('es-MX');

        const tableBody = [];
        const headers = ['USUARIO', 'NOMBRE', 'AGRUPACIÓN', 'PERMISO', 'FECHA DESDE', 'FECHA HASTA', 'DÍAS', 'ESTADO'];

        // Agregar encabezados como objetos para estilo
        tableBody.push(headers.map(h => ({ text: h, style: 'tableHeader' })));

        datos.forEach((item, index) => {
            // Asegurar que cada valor sea un string válido (nunca undefined)
            const usuario = item.solicitante?.usuario || 'Sin usuario';
            const nombre = item.solicitante?.nombre || 'Sin nombre';

            // Formatear agrupaciones de forma segura
            let agrupacionTexto = 'Sin agrupación';
            if (item.agrupaciones && Array.isArray(item.agrupaciones) && item.agrupaciones.length > 0) {
                agrupacionTexto = item.agrupaciones.map(agrup => {
                    if (agrup.nombreAgrupacion && agrup.nombre) {
                        return `${agrup.nombreAgrupacion}: ${agrup.nombre}`;
                    } else if (agrup.nombre) {
                        return agrup.nombre;
                    }
                    return '';
                }).filter(text => text !== '').join(' | ');
                if (!agrupacionTexto) agrupacionTexto = 'Sin agrupación';
            }

            const tipoPermiso = item.permiso?.nombre || 'Sin tipo';
            const fechaDesde = item.fechaDesde || '';
            const fechaHasta = item.fechaHasta || '';
            const cantidad = item.cantidad || 0;
            const estado = item.textoEstado || getEstadoTexto(item.estado || 1);

            // Crear fila con EXACTAMENTE 8 columnas (mismo número que headers)
            const row = [
                String(usuario),
                String(nombre),
                String(agrupacionTexto),
                String(tipoPermiso),
                String(fechaDesde),
                String(fechaHasta),
                String(cantidad),
                String(estado)
            ];

            // Verificar que la fila tenga exactamente 8 elementos
            if (row.length !== headers.length) {
                console.error(`Fila ${index} tiene ${row.length} columnas, se esperaban ${headers.length}`);
                // Rellenar con celdas vacías si faltan
                while (row.length < headers.length) {
                    row.push('');
                }
            }

            tableBody.push(row);
        });

        // Verificar que todas las filas tengan la misma longitud
        const columnCount = headers.length;
        for (let i = 0; i < tableBody.length; i++) {
            if (tableBody[i].length !== columnCount) {
                console.error(`Fila ${i} tiene longitud incorrecta: ${tableBody[i].length}`);
                // Corregir la fila
                while (tableBody[i].length < columnCount) {
                    tableBody[i].push('');
                }
                tableBody[i] = tableBody[i].slice(0, columnCount);
            }
        }

        const docDefinition = {
            pageOrientation: 'landscape',
            pageMargins: [40, 60, 40, 40],
            header: {
                text: 'SOLICITUDES DE PERMISO',
                style: 'header',
                alignment: 'center',
                margin: [0, 20, 0, 0]
            },
            footer: function (currentPage, pageCount) {
                return {
                    columns: [
                        { text: `TeemRH - Sistema de Gestión`, alignment: 'left', fontSize: 8, color: '#666666' },
                        { text: `Página ${currentPage} de ${pageCount} | ${fechaActual}`, alignment: 'right', fontSize: 8, color: '#666666' }
                    ],
                    margin: [40, 0, 40, 10]
                };
            },
            content: [
                {
                    text: `Total de registros: ${datos.length}`,
                    style: 'subheader',
                    alignment: 'right',
                    margin: [0, 0, 0, 15]
                },
                {
                    table: {
                        headerRows: 1,
                        widths: ['auto', 'auto', 'auto', 'auto', 'auto', 'auto', 'auto', 'auto'],
                        body: tableBody
                    },
                    layout: {
                        fillColor: function (rowIndex) {
                            if (rowIndex === 0) return '#ff613c';
                            return (rowIndex % 2 === 0) ? '#f9f9f9' : null;
                        },
                        hLineWidth: function (i, node) {
                            return (i === 0 || i === node.table.body.length) ? 1 : 0.5;
                        },
                        vLineWidth: function () {
                            return 0.5;
                        },
                        hLineColor: function () {
                            return '#cccccc';
                        },
                        vLineColor: function () {
                            return '#cccccc';
                        },
                        paddingLeft: function () {
                            return 5;
                        },
                        paddingRight: function () {
                            return 5;
                        },
                        paddingTop: function () {
                            return 3;
                        },
                        paddingBottom: function () {
                            return 3;
                        }
                    }
                }
            ],
            styles: {
                header: { fontSize: 18, bold: true, color: '#3832ec' },
                subheader: { fontSize: 10, color: '#666666' },
                tableHeader: { fontSize: 10, bold: true, color: 'white', alignment: 'center' }
            },
            defaultStyle: { fontSize: 9 }
        };

        pdfMake.createPdf(docDefinition).download(`solicitudes_${new Date().toISOString().slice(0, 10)}.pdf`);
        Swal.close();

    } catch (error) {
        console.error('Error detallado al generar PDF:', error);
        Swal.fire({
            icon: 'error',
            title: 'Error',
            text: `No se pudo generar el PDF: ${error.message || 'Error desconocido'}`
        });
    }
};

window.seleccionarUsuarioSolicitud = function (id, usuario, nombre) {
    const select = document.getElementById('usuarioSolicitud');
    if (select) {
        let existe = false;
        for (let i = 0; i < select.options.length; i++) {
            if (select.options[i].value == id) {
                select.selectedIndex = i;
                existe = true;
                break;
            }
        }

        if (!existe) {
            const option = document.createElement('option');
            option.value = id;
            option.textContent = `${usuario} - ${nombre}`;
            option.setAttribute('data-nombre', nombre);
            select.appendChild(option);
            select.value = id;
        } else {
            select.value = id;
        }
    }

    document.getElementById('idPersonaSolicitud').value = id;
    document.getElementById('nombreEmpleadoSolicitud').innerHTML = `<i class="fas fa-user-circle"></i> ${nombre} (${usuario})`;

    const modal = document.getElementById('modalBusquedaUsuariosSolicitud');
    if (modal) modal.style.display = 'none';
};

function limpiarVariablesAgrupaciones() {
    if (typeof agrupacionesSeleccionadasGlobalSolicitudes !== 'undefined') {
        agrupacionesSeleccionadasGlobalSolicitudes = [];
    }
    if (typeof agrupacionesSeleccionadasGlobalRetardos !== 'undefined') {
        agrupacionesSeleccionadasGlobalRetardos = [];
    }

    if (typeof agrupacionesModalCache !== 'undefined') {
        agrupacionesModalCache = [];
    }

    const checkboxes = document.querySelectorAll('#modalAgrupacionesList input.modal-agrupaciones-checkbox');
    checkboxes.forEach(cb => cb.checked = false);

    const strDiv = document.getElementById('str');
    if (strDiv) {
        strDiv.style.display = 'none';
        strDiv.innerHTML = '';
    }
}

// =============================================
// MODAL DE BÚSQUEDA DE PERMISOS
// =============================================
async function abrirModalBusquedaPermisos() {
    let modal = document.getElementById('modalBusquedaPermisosSolicitud');

    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'modalBusquedaPermisosSolicitud';
        modal.className = 'modal-custom';
        modal.style.display = 'none';
        modal.innerHTML = `
            <div class="modal-content-custom" style="max-width: 700px;">
                <div class="modal-header-custom">
                    <h3><i class="fas fa-tags"></i> Buscar Tipo de Permiso</h3>
                    <button class="modal-close-custom" id="closeModalBusquedaPermisosSolicitudBtn">&times;</button>
                </div>
                <div class="modal-body-custom">
                    <div class="form-group mb-3">
                        <div class="input-with-icon">
                            <i class="fas fa-search"></i>
                            <input type="text" id="buscadorPermisosSolicitudInput" class="form-control" placeholder="Buscar por nombre...">
                        </div>
                    </div>
                    <div class="table-responsive" style="max-height: 400px; overflow-y: auto;">
                        <table class="config-table" id="tablaPermisosSolicitud">
                            <thead>
                                <tr>
                                    <th>NOMBRE</th>
                                    <th style="width: 80px;">SELECCIONAR</th>
                                </tr>
                            </thead>
                            <tbody id="permisosBusquedaListSolicitudBody">
                                <tr><td colspan="2" class="text-center py-4">Cargando...</td</tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
    }

    modal.style.display = 'flex';

    const container = document.getElementById('permisosBusquedaListSolicitudBody');
    if (container && tiposPermisoCache.length > 0) {
        renderizarListaPermisosModal(tiposPermisoCache);
    }

    const closeBtn = document.getElementById('closeModalBusquedaPermisosSolicitudBtn');
    const cancelBtn = document.getElementById('cancelarBusquedaPermisosSolicitudBtn');
    const buscador = document.getElementById('buscadorPermisosSolicitudInput');

    const cerrarModal = () => modal.style.display = 'none';

    if (closeBtn) closeBtn.onclick = cerrarModal;
    if (cancelBtn) cancelBtn.onclick = cerrarModal;

    if (buscador) {
        let timeout;
        buscador.onkeyup = () => {
            clearTimeout(timeout);
            timeout = setTimeout(() => {
                const filtro = buscador.value;
                if (!filtro) {
                    renderizarListaPermisosModal(tiposPermisoCache);
                    return;
                }
                const filtrados = tiposPermisoCache.filter(p =>
                    p.nombre?.toLowerCase().includes(filtro.toLowerCase())
                );
                renderizarListaPermisosModal(filtrados);
            }, 50);
        };
    }
}

function renderizarListaPermisosModal(permisos) {
    const container = document.getElementById('permisosBusquedaListSolicitudBody');
    if (!container) return;

    if (!permisos || permisos.length === 0) {
        container.innerHTML = '<tr><td colspan="2" class="text-center py-4">No hay tipos de permiso disponibles</td</tr>';
        return;
    }

    let html = '';
    permisos.forEach(permiso => {
        html += `
            <tr>
                <td style="padding: 10px;">${escapeHtmlStringSolicitudes(permiso.nombre)}</td>
                <td style="padding: 10px; text-align: center;">
                    <button class="btn-accion seleccionar" onclick="seleccionarPermisoSolicitud(${permiso.idPermiso}, '${escapeHtmlStringSolicitudes(permiso.nombre)}')">
                        <i class="fas fa-check"></i>
                    </button>
                </td>
            </tr>
        `;
    });

    container.innerHTML = html;
}

window.seleccionarPermisoSolicitud = function (id, nombre) {
    const select = document.getElementById('tipoPermiso');
    if (select) {
        select.value = id;
        document.getElementById('nombrePermiso').innerHTML = `<i class="fas fa-file-signature"></i> ${nombre}`;
    }

    const modal = document.getElementById('modalBusquedaPermisosSolicitud');
    if (modal) modal.style.display = 'none';
};

// =============================================
// UTILERÍAS
// =============================================
function mostrarLoadingSolicitudes(mostrar) {
    const loading = document.getElementById('solicitudesLoading');
    if (loading) loading.style.display = mostrar ? 'flex' : 'none';
}

function mostrarErrorSolicitudes(titulo, mensaje) {
    Swal.fire({
        icon: 'warning',
        title: titulo,
        text: mensaje
    });
}

function escapeHtmlStringSolicitudes(str) {
    if (!str) return '';
    return String(str).replace(/[&<>]/g, function (m) {
        if (m === '&') return '&amp;';
        if (m === '<') return '&lt;';
        if (m === '>') return '&gt;';
        return m;
    });
}

// Inicialización automática
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('tablaSolicitudes')) {
        cargarEmpleadosSelect();
    }
});