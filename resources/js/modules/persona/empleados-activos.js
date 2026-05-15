// =============================================
// SERVICIO DE EMPLEADOS (VERSIÓN MEJORADA)
// =============================================

const EmpleadoService = {
    async obtenerDetalleEmpleado(idPersona) {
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
            console.error(`Error cargando detalle del empleado ${idPersona}:`, error);
            return null;
        }
    }
};

// =============================================
// VARIABLES GLOBALES
// =============================================

let tablaEmpleados = null;

// =============================================
// FUNCIONES AUXILIARES
// =============================================

function mostrarLoading(mostrar) {
    const loading = document.getElementById('empleadoLoading');
    if (loading) loading.style.display = mostrar ? 'flex' : 'none';
}

function formatearFecha(fecha) {
    // Si no hay fecha o es inválida
    if (!fecha || fecha === '0000-00-00' || fecha === '00/00/0000') {
        return '00/00/0000';
    }

    // Si ya está en formato DD/MM/YYYY
    if (fecha.match(/^\d{2}\/\d{2}\/\d{4}$/)) {
        return fecha;
    }

    // Si está en formato YYYY-MM-DD (ISO)
    if (fecha.match(/^\d{4}-\d{2}-\d{2}$/)) {
        const [anio, mes, dia] = fecha.split('-');
        return `${dia}/${mes}/${anio}`;
    }

    // Si está en formato DD-MM-YYYY
    if (fecha.match(/^\d{2}-\d{2}-\d{4}$/)) {
        const [dia, mes, anio] = fecha.split('-');
        return `${dia}/${mes}/${anio}`;
    }

    // Intentar convertir con Date
    const dateObj = new Date(fecha);
    if (!isNaN(dateObj.getTime())) {
        const dia = dateObj.getDate().toString().padStart(2, '0');
        const mes = (dateObj.getMonth() + 1).toString().padStart(2, '0');
        const anio = dateObj.getFullYear();

        // Validar que sea una fecha razonable
        if (anio > 1900 && anio < 2100) {
            return `${dia}/${mes}/${anio}`;
        }
    }

    return '00/00/0000';
}

function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// =============================================
// VARIABLES GLOBALES PARA BAJA
// =============================================

let empleadoBajaActual = null;
let motivosBajaList = [];

// =============================================
// CARGAR MOTIVOS DE BAJA
// =============================================

async function cargarMotivosBaja() {
    try {
        const response = await fetch('/api/catalogos/MOTIVO_BAJA', {
            headers: {
                'Accept': 'application/json',
                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content
            }
        });
        const result = await response.json();

        if (result.success && result.data) {
            motivosBajaList = result.data;
        } else if (Array.isArray(result)) {
            motivosBajaList = result;
        }

        const select = document.getElementById('motivoBajaId');
        if (select && motivosBajaList.length) {
            select.innerHTML = '<option value="">Seleccione un motivo</option>';
            motivosBajaList.forEach(motivo => {
                select.appendChild(new Option(motivo.descripcion, motivo.id));
            });
            select.disabled = false;
        }
    } catch (error) {
        console.error('Error cargando motivos de baja:', error);
        const select = document.getElementById('motivoBajaId');
        if (select) {
            select.innerHTML = '<option value="">Error al cargar motivos</option>';
        }
    }
}

function cerrarModalBaja() {
    const modal = document.getElementById('modalBajaEmpleado');
    if (modal) {
        modal.style.display = 'none';
        document.body.style.overflow = '';
    }
    empleadoBajaActual = null;
}

// =============================================
// CONFIRMAR BAJA
// =============================================

async function confirmarBajaEmpleado() {
    if (!empleadoBajaActual) return;

    const fechaBaja = document.getElementById('fechaBaja')?.value;
    const motivoId = document.getElementById('motivoBajaId')?.value;

    if (!fechaBaja) {
        Swal.fire('Error', 'Seleccione la fecha de baja', 'error');
        return;
    }

    if (!motivoId) {
        Swal.fire('Error', 'Seleccione el motivo de baja', 'error');
        return;
    }

    Swal.fire({
        title: 'Procesando...',
        text: 'Dando de baja al empleado',
        allowOutsideClick: false,
        didOpen: () => Swal.showLoading()
    });

    try {
        const response = await fetch('/api/personas/usuario/baja', {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json',
                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content
            },
            body: JSON.stringify({
                idPersona: empleadoBajaActual.id,
                idMotivoBaja: parseInt(motivoId),
                fechaBaja: fechaBaja
            })
        });

        const data = await response.json();

        Swal.close();
        cerrarModalBaja();

        if (data.success || response.ok) {
            Swal.fire('Baja Exitosa', 'Empleado dado de baja correctamente', 'success');
            if (tablaEmpleados) {
                tablaEmpleados.ajax.reload();
            }
        } else {
            Swal.fire('Error', data.message || 'No se pudo dar de baja', 'error');
        }
    } catch (error) {
        Swal.close();
        cerrarModalBaja();
        console.error('Error:', error);
        Swal.fire('Error', 'Error de conexión', 'error');
    }
}

// =============================================
// INICIALIZAR DATATABLE CON NUEVO ENDPOINT
// =============================================

function inicializarDataTableEmpleados() {
    const tabla = document.getElementById('tablaEmpleados');

    if (typeof $ !== 'undefined' && $.fn.DataTable && tabla) {
        if (tablaEmpleados) {
            try {
                tablaEmpleados.destroy();
                tablaEmpleados = null;
            } catch (e) {
                console.warn('Error destruyendo DataTable:', e);
            }
        }

        try {
            tablaEmpleados = $(tabla).DataTable({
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
                ajax: async (dataDraw, callback, settings) => {
                    mostrarLoading(true);

                    const page = Math.floor(dataDraw.start / dataDraw.length);
                    const size = dataDraw.length;

                    // ✅ Construir URL con el nuevo endpoint
                    let url = `/api/buscar/usuarios/puesto_jefe_turno_ingreso?page=${page}&size=${size}&estado=ACTIVO`;

                    // ✅ Búsqueda por nombre
                    if (dataDraw.search && dataDraw.search.value) {
                        url += `&nombre=${encodeURIComponent(dataDraw.search.value)}`;
                    }

                    // ✅ Filtro por puesto
                    const filtroPuesto = document.getElementById('filtroPuesto')?.value;
                    if (filtroPuesto && filtroPuesto !== 'todos') {
                        url += `&idPuesto=${filtroPuesto}`;
                    }

                    // ✅ Filtro por turno (el endpoint no tiene filtro por turno, se filtra en frontend)
                    // Por ahora, filtramos en frontend después de recibir los datos

                    try {
                        const response = await fetch(url, {
                            headers: {
                                'Accept': 'application/json',
                                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content
                            }
                        });
                        const result = await response.json();

                        if (result.datos !== undefined) {
                            let datos = result.datos || [];

                            // ✅ Filtro por turno (client-side ya que el endpoint no lo soporta)
                            const filtroTurno = document.getElementById('filtroTurno')?.value;
                            if (filtroTurno && filtroTurno !== 'todos') {
                                datos = datos.filter(emp => emp.turno === filtroTurno);
                            }

                            const totalRegistros = result.totalRegistros || datos.length;
                            const totalPaginas = result.totalPaginas || 1;

                            // ✅ Mapeo de datos al formato esperado por la tabla
                            const processedData = datos.map(empleado => {
                                const nombreCompleto = empleado.nombre || empleado.usuario || 'Sin nombre';
                                const puesto = empleado.puesto || 'Sin asignar';
                                const jefe = empleado.jefe || '—';
                                const turno = empleado.turno || 'Sin asignar';
                                const fechaIngreso = empleado.fechaIngreso || '';

                                const puestoClass = `badge-puesto ${puesto.includes('Director') ? 'bg-primary' : puesto.includes('Gerente') ? 'bg-success' : puesto.includes('Supervisor') ? 'bg-warning' : 'bg-secondary'}`;
                                const turnoClass = `badge-turno ${turno === 'Matutino' ? 'bg-primary' : turno === 'Vespertino' ? 'bg-warning' : turno === 'Nocturno' ? 'bg-dark' : 'bg-secondary'}`;

                                return {
                                    usuario: empleado.usuario || '---',
                                    nombreCompleto: nombreCompleto,
                                    puesto: `<span class="${puestoClass}">${escapeHtml(puesto)}</span>`,
                                    jefe: escapeHtml(jefe),
                                    turno: `<span class="${turnoClass}">${escapeHtml(turno)}</span>`,
                                    fechaIngreso: formatearFecha(fechaIngreso),
                                    idPersona: empleado.getIdPersona || empleado.idPersona,
                                    nombreParaEliminar: nombreCompleto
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
                        mostrarLoading(false);
                    }
                },
                columns: [
                    { data: 'usuario', title: 'USUARIO' },
                    { data: 'nombreCompleto', title: 'NOMBRE COMPLETO' },
                    { data: 'puesto', title: 'PUESTO' },
                    { data: 'jefe', title: 'JEFE INMEDIATO' },
                    { data: 'turno', title: 'TURNO' },
                    { data: 'fechaIngreso', title: 'FECHA INGRESO' },
                    {
                        data: null,
                        title: 'ACCIONES',
                        orderable: false,
                        searchable: false,
                        render: function (data) {
                            return `
                                <button class="btn-accion editar" onclick="window.editarEmpleado(${data.idPersona})" title="Editar">
                                    <i class="fas fa-pencil-alt"></i>
                                </button>
                                <button class="btn-accion eliminar" onclick="window.confirmarEliminarEmpleado(${data.idPersona}, '${escapeHtml(data.nombreParaEliminar).replace(/'/g, "\\'")}')" title="Eliminar">
                                    <i class="fas fa-trash"></i>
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
        } catch (error) {
            console.error('Error inicializando DataTable:', error);
        }
    }
}

window.confirmarEliminarEmpleado = async function (id, nombre) {
    empleadoBajaActual = { id, nombre };

    // Establecer fecha actual por defecto
    const hoy = new Date().toISOString().split('T')[0];
    const fechaInput = document.getElementById('fechaBaja');
    if (fechaInput) fechaInput.value = hoy;

    // Cargar motivos si no están cargados
    if (motivosBajaList.length === 0) {
        await cargarMotivosBaja();
    } else {
        const select = document.getElementById('motivoBajaId');
        if (select && select.innerHTML === '<option value="">Cargando motivos...</option>') {
            select.innerHTML = '<option value="">Seleccione un motivo</option>';
            motivosBajaList.forEach(motivo => {
                select.appendChild(new Option(motivo.descripcion, motivo.id));
            });
            select.disabled = false;
        }
    }

    const spanNombre = document.getElementById('empleadoBajaNombre');
    if (spanNombre) spanNombre.textContent = nombre;

    const modal = document.getElementById('modalBajaEmpleado');
    if (modal) {
        modal.style.display = 'flex';
        document.body.style.overflow = 'hidden';
    }
};

// =============================================
// FILTROS
// =============================================

async function cargarFiltros() {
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

    try {
        const response = await fetch('/api/turnos', {
            headers: {
                'Accept': 'application/json',
                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content
            }
        });
        const result = await response.json();
        const turnos = Array.isArray(result) ? result : result.data;
        if (turnos && turnos.length > 0) {
            const selectTurno = document.getElementById('filtroTurno');
            if (selectTurno) {
                selectTurno.innerHTML = '<option value="todos">Todos los turnos</option>';
                turnos.forEach(turno => {
                    selectTurno.appendChild(new Option(turno.nombre, turno.nombre));
                });
            }
        }
    } catch (error) {
        console.error('Error cargando turnos:', error);
    }
}

function aplicarFiltros() {
    if (tablaEmpleados) {
        tablaEmpleados.ajax.reload();
    }
}

function limpiarFiltros() {
    const buscarInput = document.getElementById('buscarEmpleado');
    const filtroPuesto = document.getElementById('filtroPuesto');
    const filtroTurno = document.getElementById('filtroTurno');

    if (buscarInput) buscarInput.value = '';
    if (filtroPuesto) filtroPuesto.value = 'todos';
    if (filtroTurno) filtroTurno.value = 'todos';

    if (tablaEmpleados) {
        tablaEmpleados.ajax.reload();
    }
}

// =============================================
// INICIALIZACIÓN PRINCIPAL
// =============================================

async function initAdministrarEmpleados() {

    await cargarFiltros();
    inicializarDataTableEmpleados();
    configurarEventos();
    configurarBotonesVolver();
}

function configurarEventos() {
    const btnFiltrar = document.getElementById('btnFiltrarEmpleado');
    if (btnFiltrar) btnFiltrar.addEventListener('click', () => aplicarFiltros());

    const btnLimpiar = document.getElementById('btnLimpiarFiltrosEmpleado');
    if (btnLimpiar) btnLimpiar.addEventListener('click', () => limpiarFiltros());

    const buscarInput = document.getElementById('buscarEmpleado');
    if (buscarInput) {
        let timeout;
        buscarInput.addEventListener('keyup', () => {
            clearTimeout(timeout);
            timeout = setTimeout(() => aplicarFiltros(), 500);
        });
    }

    // Eventos para modal de baja
    const closeModalBaja = document.getElementById('cancelarBajaEmpleado');
    if (closeModalBaja) {
        const newBtn = closeModalBaja.cloneNode(true);
        closeModalBaja.parentNode.replaceChild(newBtn, closeModalBaja);
        newBtn.addEventListener('click', cerrarModalBaja);
    }

    const confirmarBaja = document.getElementById('confirmarBajaEmpleado');
    if (confirmarBaja) {
        const newBtn = confirmarBaja.cloneNode(true);
        confirmarBaja.parentNode.replaceChild(newBtn, confirmarBaja);
        newBtn.addEventListener('click', confirmarBajaEmpleado);
    }

    // Cerrar modal al hacer clic fuera
    window.addEventListener('click', (e) => {
        const modal = document.getElementById('modalBajaEmpleado');
        if (e.target === modal) cerrarModalBaja();
    });
}

function configurarBotonesVolver() {
    const backButton = document.getElementById('backToReportsFromTemplate');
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
// EDICIÓN DE EMPLEADO
// =============================================

window.editarEmpleado = async function (idPersona) {

    const personaDetailContent = document.getElementById('personaDetailContent');
    const template = document.getElementById('nuevoEmpleadoTemplate');

    if (!personaDetailContent || !template) {
        Swal.fire('Error', 'No se pudo cargar el formulario', 'error');
        return;
    }

    personaDetailContent.innerHTML = template.innerHTML;

    const titulo = document.querySelector('.card-header-text h2');
    if (titulo) titulo.textContent = 'Editar Empleado';

    const subtitulo = document.querySelector('.card-header-text p');
    if (subtitulo) subtitulo.innerHTML = '<i class="fas fa-user-edit"></i> Editar información del colaborador';

    if (typeof window.initNuevoEmpleado === 'function') {
        await window.initNuevoEmpleado(idPersona);
    } else {
        console.error('initNuevoEmpleado no está definido');
        Swal.fire('Error', 'Error al cargar el formulario de edición', 'error');
    }
};

window.volverAListaEmpleados = function () {
    // ✅ Limpiar caché al volver a la lista
    if (window.NuevoEmpleadoController) {
        window.NuevoEmpleadoController.catalogosCache.clear();
        window.NuevoEmpleadoController.turnosCargados = false;
        window.NuevoEmpleadoController.paisesCargados = false;
        window.NuevoEmpleadoController.catalogosSecundariosCargados = false;
        window.NuevoEmpleadoController.catalogosRelacionCargados = false;
    }

    const templateLista = document.getElementById('empleadosActivosTemplate');
    const personaDetailContent = document.getElementById('personaDetailContent');
    const personasGrid = document.getElementById('personasCards');
    const personaContent = document.getElementById('personaContent');

    if (templateLista && personaDetailContent) {
        personaDetailContent.innerHTML = templateLista.innerHTML;
        if (personasGrid) personasGrid.style.display = 'none';
        if (personaContent) personaContent.style.display = 'block';

        setTimeout(() => {
            if (typeof window.initAdministrarEmpleados === 'function') {
                window.initAdministrarEmpleados();
            }
        }, 100);
    }
};

// =============================================
// NUEVO EMPLEADO
// =============================================

window.abrirNuevoEmpleado = () => {
    const personaDetailContent = document.getElementById('personaDetailContent');
    const template = document.getElementById('nuevoEmpleadoTemplate');

    if (personaDetailContent && template) {
        personaDetailContent.innerHTML = template.innerHTML;

        const titulo = document.querySelector('.card-header-text h2');
        if (titulo) titulo.textContent = 'Nuevo Empleado';

        const subtitulo = document.querySelector('.card-header-text p');
        if (subtitulo) subtitulo.innerHTML = '<i class="fas fa-user-tie"></i> Registro de nuevo colaborador';

        setTimeout(() => {
            if (typeof window.initNuevoEmpleado === 'function') {
                window.initNuevoEmpleado();
            } else {
                console.error('initNuevoEmpleado no está definido');
            }
        }, 100);
    }
};

// =============================================
// EXPOSICIÓN DE FUNCIONES GLOBALES
// =============================================

window.initAdministrarEmpleados = initAdministrarEmpleados;
window.volverAListaEmpleados = volverAListaEmpleados;

// Inicialización automática
document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('tablaEmpleados')) {
        setTimeout(() => initAdministrarEmpleados(), 100);
    }
});