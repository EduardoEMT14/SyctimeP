export function initMiHistorial() {
    console.log('Inicializando módulo de mi historial');

    setupEventosHistorial();

    // Cargar datos iniciales (últimos 30 días)
    setTimeout(() => {
        loadHistorial();
    }, 200);
}

function setupEventosHistorial() {
    const btnSearch = document.getElementById('btn_search');
    const btnExportar = document.getElementById('btnExportarHistorial');
    const closeDetalle = document.getElementById('closeModalDetalle');
    const cerrarDetalle = document.getElementById('cerrarDetalle');

    if (btnSearch) {
        btnSearch.addEventListener('click', (e) => {
            e.preventDefault();
            loadHistorial();
        });
    }

    if (btnExportar) {
        btnExportar.addEventListener('click', exportarHistorial);
    }

    if (closeDetalle) {
        closeDetalle.addEventListener('click', () => {
            document.getElementById('modalDetalleHistorial').classList.remove('show');
        });
    }

    if (cerrarDetalle) {
        cerrarDetalle.addEventListener('click', () => {
            document.getElementById('modalDetalleHistorial').classList.remove('show');
        });
    }

    // Enter en los campos de fecha
    const date1 = document.getElementById('date1');
    const date2 = document.getElementById('date2');

    if (date1) {
        date1.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                loadHistorial();
            }
        });
    }

    if (date2) {
        date2.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                loadHistorial();
            }
        });
    }
}

function loadHistorial() {
    const tbody = document.getElementById('load_data');
    const fecha1 = document.getElementById('date1')?.value;
    const fecha2 = document.getElementById('date2')?.value;
    const userId = document.getElementById('us')?.value || 'USUARIO';

    if (!tbody) return;

    if (!fecha1 || !fecha2) {
        alert('Por favor seleccione ambas fechas');
        return;
    }

    // Mostrar loading
    tbody.innerHTML = `
        <tr>
            <td colspan="11" class="empty-message">
                <i class="fas fa-spinner fa-pulse"></i>
                Cargando historial...
            </td>
        </tr>
    `;

    // Simular carga de datos (esto vendrá de tu API)
    setTimeout(() => {
        const datosEjemplo = generarDatosEjemplo(userId);
        renderizarHistorial(datosEjemplo);
        actualizarInfoEmpleado(datosEjemplo[0]);
        inicializarDataTableHistorial();
    }, 800);
}

function generarDatosEjemplo(userId) {
    // Información base del empleado
    const empleado = {
        nombre: 'JUAN PÉREZ GARCÍA',
        tipoUsuario: 'EMPLEADO',
        correo: 'juan.perez@empresa.com',
        puesto: 'VENDEDOR',
        jefe: 'CARLOS RODRÍGUEZ',
        turno: 'MATUTINO',
        fechaIngreso: '2020-03-15',
        status: 'ACTIVO'
    };

    const movimientos = [
        {
            ...empleado,
            fechaBaja: '',
            fechaMovimiento: '2020-03-15 08:00:00',
            usuarioMovimiento: 'ADMIN',
            tipoMovimiento: 'ALTA'
        },
        {
            ...empleado,
            puesto: 'VENDEDOR SR',
            fechaMovimiento: '2021-06-01 09:30:00',
            usuarioMovimiento: 'RH_USER',
            tipoMovimiento: 'PROMOCIÓN'
        },
        {
            ...empleado,
            turno: 'VESPERTINO',
            fechaMovimiento: '2022-01-10 10:15:00',
            usuarioMovimiento: 'RH_USER',
            tipoMovimiento: 'CAMBIO TURNO'
        },
        {
            ...empleado,
            jefe: 'MARÍA LÓPEZ',
            fechaMovimiento: '2023-02-20 11:00:00',
            usuarioMovimiento: 'ADMIN',
            tipoMovimiento: 'CAMBIO JEFE'
        }
    ];

    return movimientos;
}

function renderizarHistorial(datos) {
    const tbody = document.getElementById('load_data');
    tbody.innerHTML = '';

    datos.forEach(item => {
        const row = document.createElement('tr');

        // Determinar badge de status
        let statusClass = 'status-activo';
        let statusText = item.status || 'ACTIVO';

        if (item.fechaBaja) {
            statusClass = 'status-baja';
            statusText = 'BAJA';
        }

        row.innerHTML = `
            <td style="text-align: left;">${item.nombre}</td>
            <td style="text-align: left;">${item.tipoUsuario}</td>
            <td style="text-align: left;">${item.correo}</td>
            <td style="text-align: left;">${item.puesto}</td>
            <td style="text-align: left;">${item.jefe}</td>
            <td style="text-align: left;">${item.turno}</td>
            <td style="text-align: left;">${formatFecha(item.fechaIngreso)}</td>
            <td style="text-align: left;">${item.fechaBaja ? formatFecha(item.fechaBaja) : '—'}</td>
            <td style="text-align: center;">
                <span class="status-badge ${statusClass}">${statusText}</span>
            </td>
            <td style="text-align: left;">${formatFechaHora(item.fechaMovimiento)}</td>
            <td style="text-align: left;">
                <span class="badge bg-info">${item.usuarioMovimiento}</span>
                <button class="btn-ver-detalle" 
                        style="background: none; border: none; color: var(--primary); cursor: pointer; margin-left: 5px;"
                        onclick="window.verDetalleMovimiento('${item.tipoMovimiento}', '${item.fechaMovimiento}', '${item.usuarioMovimiento}')"
                        title="Ver detalles">
                    <i class="fas fa-info-circle"></i>
                </button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function actualizarInfoEmpleado(primerRegistro) {
    const infoCard = document.getElementById('infoEmpleado');
    if (!infoCard || !primerRegistro) return;

    document.getElementById('empNombre').textContent = primerRegistro.nombre;
    document.getElementById('empPuesto').textContent = primerRegistro.puesto;
    document.getElementById('empTurno').textContent = primerRegistro.turno;
    document.getElementById('empFechaIngreso').textContent = formatFecha(primerRegistro.fechaIngreso);

    infoCard.style.display = 'block';
}

function formatFecha(fecha) {
    if (!fecha) return '';
    const date = new Date(fecha);
    return date.toLocaleDateString('es-MX', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });
}

function formatFechaHora(fecha) {
    if (!fecha) return '';
    const date = new Date(fecha);
    return date.toLocaleDateString('es-MX', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function inicializarDataTableHistorial() {
    if (typeof $ === 'undefined' || !$.fn.DataTable) return;

    if ($.fn.DataTable.isDataTable('#tablaHistorial')) {
        $('#tablaHistorial').DataTable().destroy();
    }

    $('#tablaHistorial').DataTable({
        language: {
            url: '/js/datatables/es-ES.json',
            search: "Buscar:",
            lengthMenu: "Mostrar _MENU_ registros",
            info: "Mostrando _START_ a _END_ de _TOTAL_ registros",
            infoEmpty: "Mostrando 0 a 0 de 0 registros",
            infoFiltered: "(filtrado de _MAX_ registros totales)",
            loadingRecords: "Cargando...",
            zeroRecords: "No se encontraron registros",
            emptyTable: "No hay datos disponibles"
        },
        pageLength: 10,
        responsive: true,
        order: [[9, 'desc']] // Ordenar por fecha de movimiento descendente
    });
}

function exportarHistorial() {
    const tabla = document.getElementById('tablaHistorial');
    if (!tabla) return;

    let csv = [];
    const rows = tabla.querySelectorAll('tr');

    rows.forEach(row => {
        const cols = row.querySelectorAll('td, th');
        const rowData = [];
        cols.forEach(col => {
            // Limpiar el texto de badges y botones
            let text = col.innerText.trim();
            if (col.querySelector('.status-badge')) {
                text = col.querySelector('.status-badge').innerText.trim();
            }
            rowData.push(text);
        });
        csv.push(rowData.join(','));
    });

    const blob = new Blob(['\uFEFF' + csv.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.href = url;

    const fecha = new Date().toISOString().split('T')[0];
    link.setAttribute('download', `mi_historial_${fecha}.csv`);

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
}

// Función global para ver detalles del movimiento
window.verDetalleMovimiento = function (tipo, fecha, usuario) {
    const modal = document.getElementById('modalDetalleHistorial');
    const content = document.getElementById('detalleHistorialContent');

    if (modal && content) {
        content.innerHTML = `
            <div class="detalle-movimiento">
                <div class="form-grid">
                    <div class="col-span-6">
                        <p><strong>Tipo de movimiento:</strong> ${tipo}</p>
                        <p><strong>Fecha:</strong> ${formatFechaHora(fecha)}</p>
                        <p><strong>Realizado por:</strong> ${usuario}</p>
                    </div>
                    <div class="col-span-6">
                        <p><strong>Cambios realizados:</strong></p>
                        <ul>
                            <li>Campo modificado 1</li>
                            <li>Campo modificado 2</li>
                            <li>Campo modificado 3</li>
                        </ul>
                    </div>
                </div>
                <hr>
                <div class="text-muted">
                    <small>ID de movimiento: MOV-${Math.floor(Math.random() * 10000)}</small>
                </div>
            </div>
        `;
        modal.classList.add('show');
    }
};

// Hacer función global
window.initMiHistorial = initMiHistorial;