// =============================================
// HISTORIAL DE EMPLEADOS - HOMOLOGADO
// =============================================

// =============================================
// SERVICIO DE HISTORIAL
// =============================================

const HistorialEmpleadoService = {
    async obtenerDetalleHistorial(idPersona) {
        try {
            const response = await fetch(`/api/personas/usuarios/${idPersona}`, {
                headers: {
                    'Accept': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content
                }
            });
            const result = await response.json();
            if (result.success && result.data) {
                return result.data;
            }
            return null;
        } catch (error) {
            console.error(`Error cargando historial del empleado ${idPersona}:`, error);
            return null;
        }
    }
};

// =============================================
// VARIABLES GLOBALES
// =============================================

let tablaHistorialEmpleados = null;

// =============================================
// FUNCIONES AUXILIARES
// =============================================

function mostrarLoadingHistorial(mostrar) {
    const loading = document.getElementById('historialLoading');
    if (loading) loading.style.display = mostrar ? 'flex' : 'none';
}

function formatearFechaHistorial(fecha) {
    if (!fecha || fecha === 'null' || fecha === 'undefined') {
        return '00/00/0000';
    }

    if (fecha.match(/^\d{2}\/\d{2}\/\d{4}$/)) {
        return fecha;
    }

    if (fecha.match(/^\d{2}-\d{2}-\d{4}$/)) {
        const [dia, mes, anio] = fecha.split('-');
        return `${dia}/${mes}/${anio}`;
    }

    if (fecha.match(/^\d{4}-\d{2}-\d{2}$/)) {
        const [anio, mes, dia] = fecha.split('-');
        return `${dia}/${mes}/${anio}`;
    }

    return '00/00/0000';
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function getEstadoBadge(fechaBaja) {
    if (fechaBaja && fechaBaja !== '00/00/0000' && fechaBaja !== '—') {
        return '<span class="badge-estado bg-danger">INACTIVO</span>';
    }
    return '<span class="badge-estado bg-success">ACTIVO</span>';
}

// =============================================
// INICIALIZAR DATATABLE CON ENDPOINT UNIFICADO
// =============================================

// =============================================
// INICIALIZAR DATATABLE CON ENDPOINT UNIFICADO
// =============================================

function inicializarDataTableHistorialEmpleados() {
    const tabla = document.getElementById('tablaHistorialEmpleados');

    if (typeof $ !== 'undefined' && $.fn.DataTable && tabla) {
        if (tablaHistorialEmpleados) {
            try {
                tablaHistorialEmpleados.destroy();
                tablaHistorialEmpleados = null;
            } catch (e) {
                console.warn('Error destruyendo DataTable:', e);
            }
        }

        try {
            tablaHistorialEmpleados = $(tabla).DataTable({
                language: {
                    url: '/js/datatables/es-ES.json',
                    processing: '<div class="spinner-border text-primary" role="status"><span class="visually-hidden">Cargando...</span></div>',
                    search: 'Buscar:',
                    lengthMenu: 'Mostrar _MENU_ registros',
                    info: 'Mostrando _START_ a _END_ de _TOTAL_ registros',
                    infoEmpty: 'Mostrando 0 a 0 de 0 registros',
                    infoFiltered: '(filtrado de _MAX_ registros totales)',
                    zeroRecords: 'No se encontraron empleados',
                    paginate: {
                        first: 'Primero',
                        last: 'Último',
                        next: 'Siguiente',
                        previous: 'Anterior'
                    }
                },
                processing: true,
                serverSide: true,
                searchDelay: 500,
                ajax: async (dataDraw, callback, settings) => {
                    mostrarLoadingHistorial(true);

                    const page = Math.floor(dataDraw.start / dataDraw.length);
                    const size = dataDraw.length;
                    const searchValue = dataDraw.search?.value || '';

                    // 🔥 CORREGIDO: Construir URL base SIN estado
                    let url = `/api/buscar/usuarios/puesto_jefe_turno_ingreso?page=${page}&size=${size}`;

                    // 🔥 Manejar el filtro de estado correctamente
                    const filtroEstado = document.getElementById('filtroEstado')?.value;

                    // Valores: 'todos' (0), 'activo' (1), 'inactivo' (2)
                    if (filtroEstado === 'activo') {
                        url += `&estado=ACTIVO`;
                    } else if (filtroEstado === 'baja') {
                        url += `&estado=INACTIVO`;
                    } else {
                        // 'todos' - no enviar parámetro estado o enviar 'TODOS'
                        url += `&estado=TODOS`;
                    }

                    if (searchValue && searchValue.trim() !== '') {
                        url += `&nombre=${encodeURIComponent(searchValue)}`;
                    }

                    const filtroPuesto = document.getElementById('filtroPuesto')?.value;
                    if (filtroPuesto && filtroPuesto !== 'todos') {
                        url += `&idPuesto=${filtroPuesto}`;
                    }

                    console.log('URL de petición:', url); // Para depuración

                    try {
                        const response = await fetch(url, {
                            headers: {
                                'Accept': 'application/json',
                                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content
                            }
                        });
                        const result = await response.json();

                        if (result.datos !== undefined) {
                            const datos = result.datos || [];
                            const totalRegistros = result.totalRegistros || 0;

                            const processedData = datos.map(empleado => {
                                const nombreCompleto = empleado.nombre || empleado.usuario || 'Sin nombre';
                                const puesto = empleado.puesto || 'Sin asignar';
                                const jefe = empleado.jefe || '—';
                                const turno = empleado.turno || 'Sin asignar';
                                const fechaIngreso = formatearFechaHistorial(empleado.fechaIngreso);
                                const fechaBaja = formatearFechaHistorial(empleado.fechaBaja);

                                const puestoClass = `badge-puesto ${puesto.includes('Director') ? 'bg-primary' : puesto.includes('Gerente') ? 'bg-success' : puesto.includes('Supervisor') ? 'bg-warning' : 'bg-secondary'}`;
                                const turnoClass = `badge-turno ${turno === 'Matutino' ? 'bg-primary' : turno === 'Vespertino' ? 'bg-warning' : turno === 'Nocturno' ? 'bg-dark' : 'bg-secondary'}`;

                                return {
                                    usuario: empleado.usuario || '---',
                                    nombreCompleto: nombreCompleto,
                                    puesto: `<span class="${puestoClass}">${escapeHtml(puesto)}</span>`,
                                    jefe: escapeHtml(jefe),
                                    turno: `<span class="${turnoClass}">${escapeHtml(turno)}</span>`,
                                    fechaIngreso: fechaIngreso,
                                    fechaBaja: fechaBaja,
                                    estado: getEstadoBadge(fechaBaja),
                                    idPersona: empleado.idPersona,
                                    nombreParaHistorial: nombreCompleto
                                };
                            });

                            callback({
                                draw: dataDraw.draw,
                                recordsTotal: totalRegistros,
                                recordsFiltered: totalRegistros,
                                data: processedData
                            });
                        } else {
                            callback({ data: [] });
                        }
                    } catch (error) {
                        console.error('Error en la petición:', error);
                        callback({ data: [] });
                    } finally {
                        mostrarLoadingHistorial(false);
                    }
                },
                columns: [
                    { data: 'usuario', title: 'USUARIO', className: 'text-left' },
                    { data: 'nombreCompleto', title: 'NOMBRE COMPLETO', className: 'text-left' },
                    { data: 'puesto', title: 'PUESTO', className: 'text-left' },
                    { data: 'jefe', title: 'JEFE INMEDIATO', className: 'text-left' },
                    { data: 'turno', title: 'TURNO', className: 'text-left' },
                    { data: 'fechaIngreso', title: 'FECHA INGRESO', className: 'text-center' },
                    { data: 'fechaBaja', title: 'FECHA BAJA', className: 'text-center' },
                    { data: 'estado', title: 'ESTADO', className: 'text-center' },
                    {
                        data: null,
                        title: 'ACCIÓN',
                        orderable: false,
                        searchable: false,
                        className: 'text-center',
                        render: function (data) {
                            return `
                                <button class="btn-accion revertir" onclick="window.verHistorialCompleto(${data.idPersona}, '${escapeHtml(data.nombreParaHistorial).replace(/'/g, "\\'")}')" title="Ver historial completo">
                                    <i class="fas fa-history"></i>
                                </button>
                            `;
                        }
                    }
                ],
                pageLength: 10,
                lengthMenu: [[5, 10, 25, 50, 100], [5, 10, 25, 50, 100]],
                order: [[0, 'asc']],
                responsive: true,
                scrollX: true,
                dom: '<"d-flex justify-content-between align-items-center mb-3"<"table-controls-left"l><"table-controls-right"f>>rt<"d-flex justify-content-between align-items-center mt-3"<"table-info"i><"table-pagination"p>>'
            });

            console.log('DataTable de historial de empleados inicializada correctamente');
        } catch (error) {
            console.error('Error inicializando DataTable:', error);
        }
    }
}

// =============================================
// FILTROS
// =============================================

async function cargarFiltrosHistorial() {
    try {
        const response = await fetch('/api/puestos', {
            headers: {
                'Accept': 'application/json',
                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content
            }
        });
        const result = await response.json();
        if (result.success && Array.isArray(result.data)) {
            const selectPuesto = document.getElementById('filtroPuesto');
            if (selectPuesto) {
                selectPuesto.innerHTML = '<option value="todos">Todos los puestos</option>';
                result.data.forEach(puesto => {
                    selectPuesto.appendChild(new Option(puesto.nombre, puesto.idPuesto));
                });
            }
        }
    } catch (error) {
        console.error('Error cargando puestos:', error);
    }
}

function aplicarFiltrosHistorial() {
    if (tablaHistorialEmpleados) {
        // 🔥 Obtener el valor del input personalizado
        const buscarValor = document.getElementById('buscarEmpleado')?.value || '';

        // 🔥 Asignar el valor al campo de búsqueda del DataTable
        tablaHistorialEmpleados.search(buscarValor);

        // 🔥 Recargar la tabla con los filtros aplicados
        tablaHistorialEmpleados.ajax.reload();
    }
}

function limpiarFiltrosHistorial() {
    const buscarInput = document.getElementById('buscarEmpleado');
    const filtroEstado = document.getElementById('filtroEstado');
    const filtroPuesto = document.getElementById('filtroPuesto');

    if (buscarInput) buscarInput.value = '';
    if (filtroEstado) filtroEstado.value = 'todos';
    if (filtroPuesto) filtroPuesto.value = 'todos';

    if (tablaHistorialEmpleados) {
        // 🔥 Limpiar la búsqueda del DataTable
        tablaHistorialEmpleados.search('');
        tablaHistorialEmpleados.ajax.reload();
    }
}

// =============================================
// VER HISTORIAL COMPLETO DEL EMPLEADO
// =============================================


function cerrarModalHistorial() {
    const modal = document.getElementById('modalHistorialEmpleado');
    if (modal) {
        modal.style.display = 'none';
    }
}

// =============================================
// INICIALIZACIÓN PRINCIPAL
// =============================================

async function initHistorialEmpleados() {
    console.log('Inicializando historial de empleados...');

    await cargarFiltrosHistorial();
    inicializarDataTableHistorialEmpleados();
    configurarEventosHistorial();
    configurarBotonesVolverHistorial();
}

function configurarEventosHistorial() {
    const btnFiltrar = document.getElementById('btnFiltrar');
    if (btnFiltrar) btnFiltrar.addEventListener('click', () => aplicarFiltrosHistorial());

    const btnLimpiar = document.getElementById('btnLimpiar');
    if (btnLimpiar) btnLimpiar.addEventListener('click', () => limpiarFiltrosHistorial());

    const buscarInput = document.getElementById('buscarEmpleado');
    if (buscarInput) {
        let timeout;
        buscarInput.addEventListener('keyup', () => {
            clearTimeout(timeout);
            timeout = setTimeout(() => aplicarFiltrosHistorial(), 500);
        });
    }

    const closeModal = document.getElementById('closeModalHistorial');
    if (closeModal) closeModal.addEventListener('click', cerrarModalHistorial);

    const cerrarHistorial = document.getElementById('cerrarHistorial');
    if (cerrarHistorial) cerrarHistorial.addEventListener('click', cerrarModalHistorial);

    const modal = document.getElementById('modalHistorialEmpleado');
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) cerrarModalHistorial();
        });
    }
}

function configurarBotonesVolverHistorial() {
    const backButton = document.getElementById('backToReportsFromHistorial');
    if (backButton) {
        const newBack = backButton.cloneNode(true);
        backButton.parentNode.replaceChild(newBack, backButton);
        newBack.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();

            const personasGrid = document.getElementById('personasCards');
            const personaContent = document.getElementById('personaContent');
            const personaDetailContent = document.getElementById('personaDetailContent');

            if (personasGrid && personaContent && personaDetailContent) {
                personasGrid.style.display = 'grid';
                personaContent.style.display = 'none';
                personaDetailContent.innerHTML = '';

                if (typeof window.initPersonaCards === 'function') {
                    window.initPersonaCards(window.submenuSection || 'personas');
                }
            }
        });
    }
}

// =============================================
// VER HISTORIAL COMPLETO DEL EMPLEADO (HOMOLOGADO)
// =============================================
window.verHistorialCompleto = async function (idPersona, nombre) {
    mostrarLoadingHistorial(true);

    try {
        const detalles = await HistorialEmpleadoService.obtenerDetalleHistorial(idPersona);

        if (!detalles) {
            throw new Error('No se pudieron cargar los datos');
        }

        // Obtener datos personales
        const dp = detalles.datosPersonales || {};
        const de = detalles.datosEmpleado || {};

        // Construir contenido del modal
        const contenido = `
            <div class="historial-detalle">
                <!-- DATOS PERSONALES -->
                <div class="historial-seccion" style="margin-bottom: 20px;">
                    <h5 style="color: var(--primary); margin-bottom: 15px; font-size: 16px; border-left: 3px solid var(--primary); padding-left: 10px;">
                        <i class="fas fa-user-circle"></i> Datos Personales
                    </h5>
                    <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; background: var(--card-bg); padding: 15px; border-radius: 10px;">
                        <div><strong>Nombre:</strong> ${escapeHtml(dp.nombre || '—')}</div>
                        <div><strong>Apellido Paterno:</strong> ${escapeHtml(dp.apellidoPaterno || '—')}</div>
                        <div><strong>Apellido Materno:</strong> ${escapeHtml(dp.apellidoMaterno || '—')}</div>
                        <div><strong>Correo Personal:</strong> ${escapeHtml(dp.correoPersonal || '—')}</div>
                        <div><strong>Teléfono:</strong> ${escapeHtml(dp.telefonoCelular || '—')}</div>
                        <div><strong>CURP:</strong> ${escapeHtml(dp.curp || '—')}</div>
                        <div><strong>RFC:</strong> ${escapeHtml(dp.rfc || '—')}</div>
                        <div><strong>NSS:</strong> ${escapeHtml(dp.nss || '—')}</div>
                    </div>
                </div>

                <!-- DATOS DEL EMPLEADO -->
                <div class="historial-seccion" style="margin-bottom: 20px;">
                    <h5 style="color: var(--primary); margin-bottom: 15px; font-size: 16px; border-left: 3px solid var(--primary); padding-left: 10px;">
                        <i class="fas fa-briefcase"></i> Datos del Empleado
                    </h5>
                    <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; background: var(--card-bg); padding: 15px; border-radius: 10px;">
                        <div><strong>Número de Empleado:</strong> ${escapeHtml(de.numeroEmpleado || '—')}</div>
                        <div><strong>Correo Corporativo:</strong> ${escapeHtml(de.correoEmpresa || '—')}</div>
                        <div><strong>Teléfono Trabajo:</strong> ${escapeHtml(de.telefonoTrabajo || '—')}</div>
                    </div>
                </div>

                <!-- HISTORIAL LABORAL -->
                <div class="historial-seccion">
                    <h5 style="color: var(--primary); margin-bottom: 15px; font-size: 16px; border-left: 3px solid var(--primary); padding-left: 10px;">
                        <i class="fas fa-history"></i> Historial Laboral
                    </h5>
                    <div class="table-responsive" style="overflow-x: auto;">
                        <table style="width: 100%; border-collapse: collapse; background: var(--card-bg); border-radius: 10px; overflow: hidden;">
                            <thead style="background: var(--input-bg);">
                                <tr>
                                    <th style="padding: 12px; text-align: left; font-weight: 600;">PUESTO</th>
                                    <th style="padding: 12px; text-align: left; font-weight: 600;">JEFE INMEDIATO</th>
                                    <th style="padding: 12px; text-align: left; font-weight: 600;">TURNO</th>
                                    <th style="padding: 12px; text-align: center; font-weight: 600;">FECHA INGRESO</th>
                                    <th style="padding: 12px; text-align: center; font-weight: 600;">FECHA BAJA</th>
                                    <th style="padding: 12px; text-align: center; font-weight: 600;">ESTADO</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${detalles.datosLaborales && detalles.datosLaborales.length > 0
                ? detalles.datosLaborales.map(laboral => {
                    // ✅ CORREGIDO: Usar los nombres correctos de los campos
                    const puestoNombre = laboral.puesto || laboral.puestoNombre || laboral.nombrePuesto || '—';
                    const jefeNombre = laboral.jefe || laboral.jefeNombre || laboral.nombreJefe || '—';
                    const turnoNombre = laboral.turno || laboral.turnoNombre || laboral.nombreTurno || '—';

                    return `
                                            <tr style="border-bottom: 1px solid var(--border-color);">
                                                <td style="padding: 12px;">${escapeHtml(puestoNombre)}</td>
                                                <td style="padding: 12px;">${escapeHtml(jefeNombre)}</td>
                                                <td style="padding: 12px;">${escapeHtml(turnoNombre)}</td>
                                                <td style="padding: 12px; text-align: center;">${formatearFechaHistorial(laboral.fechaIngreso)}</td>
                                                <td style="padding: 12px; text-align: center;">${formatearFechaHistorial(laboral.fechaBaja)}</td>
                                                <td style="padding: 12px; text-align: center;">
                                                    ${laboral.fechaBaja && laboral.fechaBaja !== '00/00/0000' && laboral.fechaBaja !== '—'
                            ? '<span class="badge-estado bg-danger">INACTIVO</span>'
                            : '<span class="badge-estado bg-success">ACTIVO</span>'}
                                                </td>
                                            </tr>
                                        `;
                }).join('')
                : `
                                        <tr>
                                            <td colspan="6" style="padding: 30px; text-align: center; color: var(--text-muted);">
                                                <i class="fas fa-info-circle"></i> No hay registros laborales
                                            </td>
                                        </tr>
                                    `
            }
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        `;

        const modalContent = document.getElementById('historialEmpleadoContent');
        if (modalContent) {
            modalContent.innerHTML = contenido;
        }

        const modal = document.getElementById('modalHistorialEmpleado');
        if (modal) {
            modal.style.display = 'flex';
        }

    } catch (error) {
        console.error('Error cargando historial:', error);
        Swal.fire('Error', 'No se pudo cargar el historial del empleado', 'error');
    } finally {
        mostrarLoadingHistorial(false);
    }
};

window.initHistorialEmpleados = initHistorialEmpleados;

document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('tablaHistorialEmpleados')) {
        setTimeout(() => initHistorialEmpleados(), 100);
    }
});