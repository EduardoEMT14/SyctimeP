export function initMovimientosPeriodo() {
    console.log('Inicializando módulo de movimientos de periodo');

    setupEventosMovimientos();
    cargarEmpleadosSelect();
}

function setupEventosMovimientos() {
    const rsSelect = document.getElementById('rs');
    const nomPagSelect = document.getElementById('NomPag');
    const nomProSelect = document.getElementById('NomPro');
    const nomPerSelect = document.getElementById('NomPer');
    const individualSelect = document.getElementById('Individual');
    const btnBuscarPersona = document.getElementById('btnBuscarPersona');
    const btnBuscar = document.getElementById('btnBuscar');
    const resultadoDiv = document.getElementById('Resultado');
    const loadingArea = document.getElementById('loadingArea');

    // Razón Social
    if (rsSelect) {
        rsSelect.addEventListener('change', function () {
            if (this.value !== '0') {
                document.getElementById('NomPag').disabled = false;
            } else {
                resetearSelecciones();
            }
        });
    }

    // Tipo Nómina de Pago
    if (nomPagSelect) {
        nomPagSelect.addEventListener('change', function () {
            if (this.value !== '0') {
                document.getElementById('NomPro').disabled = false;
            } else {
                document.getElementById('NomPro').disabled = true;
                document.getElementById('NomPro').value = '0';
                document.getElementById('NomPer').disabled = true;
                document.getElementById('Individual').disabled = true;
                btnBuscarPersona.disabled = true;
                btnBuscar.disabled = true;
            }
        });
    }

    // Tipo Nómina de Proceso
    if (nomProSelect) {
        nomProSelect.addEventListener('change', function () {
            if (this.value !== '0') {
                document.getElementById('NomPer').disabled = false;
            } else {
                document.getElementById('NomPer').disabled = true;
                document.getElementById('NomPer').value = '0';
                document.getElementById('Individual').disabled = true;
                btnBuscarPersona.disabled = true;
                btnBuscar.disabled = true;
            }
        });
    }

    // Periodo
    if (nomPerSelect) {
        nomPerSelect.addEventListener('change', function () {
            if (this.value !== '0') {
                document.getElementById('Individual').disabled = false;
                btnBuscarPersona.disabled = false;
            } else {
                document.getElementById('Individual').disabled = true;
                btnBuscarPersona.disabled = true;
                btnBuscar.disabled = true;
            }
        });
    }

    // Empleado individual
    if (individualSelect) {
        individualSelect.addEventListener('change', function () {
            document.getElementById('btnBuscar').disabled = this.value === '0';
        });
    }

    // Botón buscar persona
    if (btnBuscarPersona) {
        btnBuscarPersona.addEventListener('click', () => {
            const modal = document.getElementById('BusquedaPersona');
            modal.classList.add('show');
            cargarPersonasModal();
        });
    }

    // Botón buscar
    if (btnBuscar) {
        btnBuscar.addEventListener('click', () => {
            if (loadingArea) {
                loadingArea.style.display = 'flex';
            }

            // Simular búsqueda
            setTimeout(() => {
                if (loadingArea) {
                    loadingArea.style.display = 'none';
                }
                if (resultadoDiv) {
                    resultadoDiv.style.display = 'block';
                }
            }, 1500);
        });
    }

    // Configurar modal
    setupModalPersona();
}

function cargarEmpleadosSelect() {
    const select = document.getElementById('Individual');
    if (!select) return;

    // Simulación - esto vendrá de tu API
    const empleados = [
        { id: 1, userId: 'JUAN.PEREZ', nombre: 'JUAN PÉREZ GARCÍA' },
        { id: 2, userId: 'MARIA.LOPEZ', nombre: 'MARÍA LÓPEZ SÁNCHEZ' },
        { id: 3, userId: 'PEDRO.MARTINEZ', nombre: 'PEDRO MARTÍNEZ RAMÍREZ' },
        { id: 4, userId: 'ANA.TORRES', nombre: 'ANA TORRES FLORES' }
    ];

    select.innerHTML = '<option value="0">Selecciona un empleado</option>';
    empleados.forEach(emp => {
        const option = document.createElement('option');
        option.value = emp.id;
        option.textContent = `(${emp.userId}) ${emp.nombre}`;
        select.appendChild(option);
    });
}

function cargarPersonasModal() {
    const tbody = document.getElementById('personas-modal-data');
    if (!tbody) return;

    // Simulación - esto vendrá de tu API
    const personas = [
        { id: 1, userId: 'JUAN.PEREZ', nombre: 'JUAN PÉREZ GARCÍA' },
        { id: 2, userId: 'MARIA.LOPEZ', nombre: 'MARÍA LÓPEZ SÁNCHEZ' },
        { id: 3, userId: 'PEDRO.MARTINEZ', nombre: 'PEDRO MARTÍNEZ RAMÍREZ' },
        { id: 4, userId: 'ANA.TORRES', nombre: 'ANA TORRES FLORES' }
    ];

    tbody.innerHTML = '';
    personas.forEach(persona => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td style="text-align: center;">${persona.userId}</td>
            <td style="text-align: center;">${persona.nombre}</td>
            <td style="text-align: center;">
                <button class="btn btn-sm btn-primary" onclick="window.seleccionarPersonaPeriodo('${persona.id}', '(${persona.userId}) ${persona.nombre}')">
                    Seleccionar
                </button>
            </td>
        `;
        tbody.appendChild(row);
    });
}

function setupModalPersona() {
    const modal = document.getElementById('BusquedaPersona');
    const closeBtns = document.querySelectorAll('#closeModalPersona, #cerrarModalPersona');
    const btnBuscarModal = document.getElementById('btnBuscarModal');
    const buscarInput = document.getElementById('buscarPersonaModal');

    closeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            modal.classList.remove('show');
        });
    });

    modal?.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.classList.remove('show');
        }
    });

    if (btnBuscarModal) {
        btnBuscarModal.addEventListener('click', filtrarPersonasModal);
    }

    if (buscarInput) {
        buscarInput.addEventListener('keyup', filtrarPersonasModal);
    }
}

function filtrarPersonasModal() {
    const buscar = document.getElementById('buscarPersonaModal')?.value.toLowerCase();
    const rows = document.querySelectorAll('#personas-modal-data tr');

    rows.forEach(row => {
        const texto = row.innerText.toLowerCase();
        if (texto.includes(buscar) || buscar === '') {
            row.style.display = '';
        } else {
            row.style.display = 'none';
        }
    });
}

function resetearSelecciones() {
    document.getElementById('NomPag').disabled = true;
    document.getElementById('NomPag').value = '0';
    document.getElementById('NomPro').disabled = true;
    document.getElementById('NomPro').value = '0';
    document.getElementById('NomPer').disabled = true;
    document.getElementById('NomPer').value = '0';
    document.getElementById('Individual').disabled = true;
    document.getElementById('Individual').value = '0';
    document.getElementById('btnBuscarPersona').disabled = true;
    document.getElementById('btnBuscar').disabled = true;
    document.getElementById('Resultado').style.display = 'none';
}

// Funciones globales
window.seleccionarPersonaPeriodo = function (id, nombre) {
    const select = document.getElementById('Individual');
    if (select) {
        // Verificar si ya existe la opción
        let option = select.querySelector(`option[value="${id}"]`);
        if (!option) {
            option = document.createElement('option');
            option.value = id;
            option.textContent = nombre;
            select.appendChild(option);
        }
        option.selected = true;
        document.getElementById('btnBuscar').disabled = false;
    }

    document.getElementById('BusquedaPersona').classList.remove('show');
};

window.exportarResultadosPeriodo = function () {
    const tabla = document.getElementById('tablaResultados');
    if (!tabla) return;

    let csv = [];
    const rows = tabla.querySelectorAll('tr');

    rows.forEach(row => {
        const cols = row.querySelectorAll('td, th');
        const rowData = [];
        cols.forEach(col => {
            let text = col.innerText.trim();
            // Limpiar símbolos de moneda para el CSV
            text = text.replace('$', '').replace(',', '');
            rowData.push(text);
        });
        csv.push(rowData.join(','));
    });

    const blob = new Blob(['\uFEFF' + csv.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.href = url;

    const fecha = new Date().toISOString().split('T')[0];
    link.setAttribute('download', `movimientos_periodo_${fecha}.csv`);

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
};

window.ocultarResultados = function () {
    document.getElementById('Resultado').style.display = 'none';
};

window.initMovimientosPeriodo = initMovimientosPeriodo;