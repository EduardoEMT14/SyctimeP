export function initNuevaAgrupacion() {
    console.log('Inicializando formulario de nueva agrupación');

    setupEventosAgrupacion();
    cargarAgrupacionesExistentes();
}

// Array para almacenar las agrupaciones
let agrupaciones = [];

function setupEventosAgrupacion() {
    const btnAdd = document.getElementById('bt_add_Ag');
    const btnDeleteAll = document.getElementById('bt_all_Ag');
    const form = document.getElementById('formNuevaAgrupacion');
    const cancelBtn = document.getElementById('cancelarNuevaAgrupacion');
    const nombreCatalogo = document.getElementById('Nombre');

    // Añadir agrupación
    if (btnAdd) {
        btnAdd.addEventListener('click', () => {
            agregarAgrupacion();
        });
    }

    // Borrar todas las agrupaciones
    if (btnDeleteAll) {
        btnDeleteAll.addEventListener('click', () => {
            if (agrupaciones.length > 0) {
                if (confirm('¿Está seguro de eliminar todas las agrupaciones?')) {
                    agrupaciones = [];
                    renderizarAgrupaciones();
                }
            }
        });
    }

    // Enter en campos para añadir
    const claveInput = document.getElementById('Clave');
    const nombreInput = document.getElementById('NmAgr');

    if (claveInput) {
        claveInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                agregarAgrupacion();
            }
        });
    }

    if (nombreInput) {
        nombreInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                agregarAgrupacion();
            }
        });
    }

    // Enviar formulario
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();

            const nombre = document.getElementById('Nombre')?.value;

            if (!nombre) {
                alert('El nombre del catálogo es requerido');
                return;
            }

            if (agrupaciones.length === 0) {
                alert('Debe agregar al menos una agrupación');
                return;
            }

            // Aquí iría el envío a la API
            console.log('Guardando:', {
                nombre: nombre,
                agrupaciones: agrupaciones
            });

            alert('Catálogo guardado correctamente');

            // Redirigir o limpiar
            limpiarFormulario();
        });
    }

    // Cancelar
    if (cancelBtn) {
        cancelBtn.addEventListener('click', () => {
            if (confirm('¿Cancelar? Los datos no guardados se perderán.')) {
                const backBtn = document.getElementById('backToConfiguracion');
                if (backBtn) backBtn.click();
            }
        });
    }

    // Tecla Escape para limpiar campos
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            if (claveInput) claveInput.value = '';
            if (nombreInput) nombreInput.value = '';
        }
    });

    // Preview del nombre del catálogo
    if (nombreCatalogo) {
        nombreCatalogo.addEventListener('keyup', (e) => {
            // Aquí puedes agregar preview si lo deseas
        });
    }
}

function agregarAgrupacion() {
    const claveInput = document.getElementById('Clave');
    const nombreInput = document.getElementById('NmAgr');

    const clave = claveInput?.value.trim();
    const nombre = nombreInput?.value.trim();

    if (!clave || !nombre) {
        alert('Debe ingresar clave y nombre de la agrupación');
        return;
    }

    // Verificar si ya existe
    const existe = agrupaciones.some(a => a.clave === clave);
    if (existe) {
        alert(`Ya existe una agrupación con la clave "${clave}"`);
        return;
    }

    // Agregar agrupación
    agrupaciones.push({
        clave: clave,
        nombre: nombre
    });

    // Limpiar campos
    claveInput.value = '';
    nombreInput.value = '';

    // Enfocar en clave para seguir agregando
    claveInput.focus();

    // Renderizar tabla
    renderizarAgrupaciones();
}

function renderizarAgrupaciones() {
    const tbody = document.getElementById('Agrup');
    if (!tbody) return;

    if (agrupaciones.length === 0) {
        tbody.innerHTML = `
            <tr id="empty-row">
                <td colspan="2" class="text-center text-muted">
                    No hay agrupaciones agregadas
                </td>
            </tr>
        `;
        return;
    }

    let html = '';
    agrupaciones.forEach((agrupacion, index) => {
        html += `
            <tr class="agrupacion-row" data-index="${index}">
                <td class="text-center">${agrupacion.clave}</td>
                <td class="text-center">
                    ${agrupacion.nombre}
                    <button type="button" class="btn-remove-agrupacion float-end" onclick="eliminarAgrupacion(${index})" title="Eliminar">
                        <i class="fas fa-times"></i>
                    </button>
                </td>
            </tr>
        `;
    });

    tbody.innerHTML = html;
}

function cargarAgrupacionesExistentes() {
    // Simular carga de agrupaciones existentes si es modificación
    // Esto vendría de la API si es una edición
    const urlParams = new URLSearchParams(window.location.search);
    const id = urlParams.get('id');

    if (id) {
        // Simular carga para modificación
        document.getElementById('Nombre').value = 'Departamentos';

        setTimeout(() => {
            agrupaciones = [
                { clave: 'DEP01', nombre: 'Ventas' },
                { clave: 'DEP02', nombre: 'Marketing' },
                { clave: 'DEP03', nombre: 'Producción' }
            ];
            renderizarAgrupaciones();
        }, 300);
    }
}

function limpiarFormulario() {
    document.getElementById('Nombre').value = '';
    document.getElementById('Clave').value = '';
    document.getElementById('NmAgr').value = '';
    agrupaciones = [];
    renderizarAgrupaciones();
}

// Función global para eliminar agrupación
window.eliminarAgrupacion = function (index) {
    if (confirm('¿Eliminar esta agrupación?')) {
        agrupaciones.splice(index, 1);
        renderizarAgrupaciones();
    }
};

// Hacer función global
window.initNuevaAgrupacion = initNuevaAgrupacion;