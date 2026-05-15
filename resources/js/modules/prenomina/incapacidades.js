// incapacidades.js

(function () {
    'use strict';

    // =============================================
    // VARIABLES PRIVADAS
    // =============================================
    let agrupacionesSeleccionadasGlobalIncapacidades = [];
    let agrupacionesModalCache = [];
    let tablaIncapacidades = null;
    let tiposIncapacidadCache = [];
    let formularioAbierto = false;
    let incapacidadEnEdicion = null;
    let eventosInicializados = false;

    // =============================================
    // UTILERÍAS PRIVADAS
    // =============================================
    function mostrarLoadingIncapacidades(mostrar) {
        const loading = document.getElementById('incapacidadesLoading');
        if (loading) loading.style.display = mostrar ? 'flex' : 'none';
    }

    function mostrarErrorIncapacidades(titulo, mensaje) {
        Swal.fire({ icon: 'error', title: titulo, text: mensaje });
    }

    function escapeHtmlStringIncapacidades(str) {
        if (!str) return '';
        return String(str).replace(/[&<>]/g, (m) => m === '&' ? '&amp;' : (m === '<' ? '&lt;' : '&gt;'));
    }

    // =============================================
    // LIMPIAR FILTRO DE AGRUPACIONES
    // =============================================
    window.limpiarFiltroAgrupacionesIncapacidades = function () {
        agrupacionesSeleccionadasGlobalIncapacidades = [];
        document.querySelectorAll('#modalAgrupacionesList input.modal-agrupaciones-checkbox').forEach(cb => cb.checked = false);
        const selectAll = document.getElementById('modalAgrupacionesSelectAllCheckbox');
        if (selectAll) selectAll.checked = false;
        const strDiv = document.getElementById('str');
        if (strDiv) { strDiv.style.display = 'none'; strDiv.innerHTML = ''; }
        if (tablaIncapacidades) tablaIncapacidades.ajax.reload();
    };

    // =============================================
    // FUNCIONES DE USUARIOS
    // =============================================
    function crearModalBusquedaUsuarios() {
        if (document.getElementById('modalBusquedaUsuariosIncapacidad')) return;
        const modalHTML = `
        <div class="modal-custom" id="modalBusquedaUsuariosIncapacidad" style="display: none;">
            <div class="modal-content-custom" style="max-width: 800px;">
                <div class="modal-header-custom">
                    <h3><i class="fas fa-users"></i> Buscar Usuario</h3>
                    <button class="modal-close-custom" id="closeModalBusquedaUsuariosIncapacidad">&times;</button>
                </div>
                <div class="modal-body-custom">
                    <div class="form-group mb-3">
                        <div class="input-with-icon">
                            <i class="fas fa-search"></i>
                            <input type="text" id="buscadorUsuariosIncapacidad" class="form-control" placeholder="Buscar por usuario o nombre...">
                        </div>
                    </div>
                    <div class="table-responsive" style="max-height: 400px; overflow-y: auto;">
                        <table class="config-table" id="tablaUsuariosIncapacidad">
                            <thead><tr><th>USUARIO</th><th>NOMBRE</th><th style="width:80px">SELECCIONAR</th></tr></thead>
                            <tbody id="usuariosBusquedaList"><tr><td colspan="3" class="text-center py-4">Cargando...</td></tr></tbody>
                        </table>
                    </div>
                </div>
                <div class="modal-footer-custom">
                    <button class="btn btn-secondary" id="cancelarBusquedaUsuariosIncapacidad">Cerrar</button>
                </div>
            </div>
        </div>`;
        document.body.insertAdjacentHTML('beforeend', modalHTML);
    }

    function seleccionarUsuarioIncapacidad(id, usuario, nombre) {
        const select = document.getElementById('usuario');
        if (select) {
            let existe = false;
            for (let i = 0; i < select.options.length; i++) {
                if (select.options[i].value == id) { select.selectedIndex = i; existe = true; break; }
            }
            if (!existe) {
                const option = document.createElement('option');
                option.value = id;
                option.textContent = `${usuario} - ${nombre}`;
                option.setAttribute('data-nombre', nombre);
                select.appendChild(option);
                select.value = id;
            } else select.value = id;
        }
        document.getElementById('idPersona').value = id;
        document.getElementById('nombreEmpleado').innerHTML = `<i class="fas fa-user-circle"></i> ${nombre} (${usuario})`;
        const modal = document.getElementById('modalBusquedaUsuariosIncapacidad');
        if (modal) modal.style.display = 'none';
    }

    async function cargarUsuariosEnTabla(page, busqueda = '') {
        const tbody = document.getElementById('usuariosBusquedaList');
        if (!tbody) return;
        tbody.innerHTML = '<tr><td colspan="3" class="text-center py-4"><div class="spinner-border text-primary"></div><p>Cargando...</p></td></tr>';
        try {
            const url = busqueda.trim() ? `/api/personas/buscar/usuarios/por-nombre?page=${page}&size=10&nombre=${encodeURIComponent(busqueda)}` : `/api/personas/buscar/usuarios?page=${page}&size=10&estado=1`;
            const response = await fetch(url, { headers: { 'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content, 'Accept': 'application/json' } });
            const result = await response.json();
            let usuarios = [], totalPaginas = 1, paginaActual = page;
            if (result.data && Array.isArray(result.data)) { usuarios = result.data; totalPaginas = result.totalPaginas || 1; paginaActual = result.paginaActual || page; }
            else if (result.success && result.data && Array.isArray(result.data)) { usuarios = result.data; totalPaginas = result.totalPaginas || 1; paginaActual = result.paginaActual || page; }
            if (!usuarios.length) { tbody.innerHTML = '<tr><td colspan="3" class="text-center py-4 text-muted">No se encontraron usuarios</td></tr>'; return; }
            let html = '';
            usuarios.forEach(u => {
                html += `<tr><td style="padding:10px">${escapeHtmlStringIncapacidades(u.usuario || '-')}</td><td style="padding:10px">${escapeHtmlStringIncapacidades(u.nombre || u.usuario || 'Sin nombre')}</td><td style="padding:10px;text-align:center"><button class="btn-accion seleccionar seleccionar-usuario" data-id="${u.idPersona}" data-usuario="${escapeHtmlStringIncapacidades(u.usuario || '')}" data-nombre="${escapeHtmlStringIncapacidades(u.nombre || '')}"><i class="fas fa-check"></i></button></td></tr>`;
            });
            html += `<tr><td colspan="3" class="text-center py-3"><div class="d-flex justify-content-center gap-3"><button class="btn-paginacion paginar-usuarios" data-page="${paginaActual - 1}" data-busqueda="${busqueda.replace(/'/g, "\\'")}" ${paginaActual <= 0 ? 'disabled' : ''}><i class="fas fa-chevron-left"></i> Anterior</button><span>Página ${paginaActual + 1} de ${totalPaginas}</span><button class="btn-paginacion paginar-usuarios" data-page="${paginaActual + 1}" data-busqueda="${busqueda.replace(/'/g, "\\'")}" ${paginaActual + 1 >= totalPaginas ? 'disabled' : ''}>Siguiente <i class="fas fa-chevron-right"></i></button></div></td></tr>`;
            tbody.innerHTML = html;
        } catch (error) {
            tbody.innerHTML = `<tr><td colspan="3" class="text-center py-4 text-danger">Error de conexión: ${error.message || 'Intente nuevamente'}</td></tr>`;
        }
    }

    function abrirModalBusquedaUsuariosIncapacidad() {
        crearModalBusquedaUsuarios();
        const modal = document.getElementById('modalBusquedaUsuariosIncapacidad');
        if (!modal) return;

        // ✅ AGREGAR/CORREGIR EVENT LISTENERS AQUÍ
        const closeBtn = document.getElementById('closeModalBusquedaUsuariosIncapacidad');
        const cancelBtn = document.getElementById('cancelarBusquedaUsuariosIncapacidad');

        const cerrarModal = function (e) {
            if (e) e.preventDefault();
            modal.style.display = 'none';
            const buscador = document.getElementById('buscadorUsuariosIncapacidad');
            if (buscador) buscador.value = '';
        };

        // Remover listeners antiguos y agregar nuevos
        if (closeBtn) {
            closeBtn.removeEventListener('click', cerrarModal);
            closeBtn.addEventListener('click', cerrarModal);
        }

        if (cancelBtn) {
            cancelBtn.removeEventListener('click', cerrarModal);
            cancelBtn.addEventListener('click', cerrarModal);
        }

        // Cerrar al hacer clic fuera del modal
        modal.removeEventListener('click', function (e) {
            if (e.target === modal) cerrarModal();
        });
        modal.addEventListener('click', function (e) {
            if (e.target === modal) cerrarModal();
        });

        const tbody = document.getElementById('usuariosBusquedaList');
        if (tbody) tbody.innerHTML = '<tr><td colspan="3" class="text-center py-4"><div class="spinner-border text-primary"></div><p>Cargando...</p></td></tr>';
        const buscador = document.getElementById('buscadorUsuariosIncapacidad');
        if (buscador) buscador.value = '';
        modal.style.display = 'flex';
        cargarUsuariosEnTabla(0, '');
    }

    async function cargarUsuariosSelect() {
        const select = document.getElementById('usuario');
        if (!select) return;
        select.innerHTML = '<option value="">Cargando usuarios...</option>';
        try {
            const response = await fetch('/api/personas/buscar/usuarios?page=0&size=20&estado=1', {
                headers: { 'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content, 'Accept': 'application/json' }
            });
            const result = await response.json();
            select.innerHTML = '<option value="">Seleccione un usuario...</option>';
            if (result.success && result.data && Array.isArray(result.data)) {
                result.data.forEach(u => {
                    if (u.idPersona && u.usuario) select.innerHTML += `<option value="${u.idPersona}" data-nombre="${u.nombre || ''}">${u.usuario} - ${u.nombre || ''}</option>`;
                });
            }
            select.onchange = () => {
                const opt = select.options[select.selectedIndex];
                if (opt?.value) {
                    document.getElementById('idPersona').value = opt.value;
                    document.getElementById('nombreEmpleado').innerHTML = `<i class="fas fa-user-circle"></i> ${opt.getAttribute('data-nombre') || ''}`;
                }
            };
        } catch (error) { select.innerHTML = '<option value="">Error al cargar usuarios</option>'; }
    }

    async function cargarUsuarioEspecifico(usuarioData) {
        const select = document.getElementById('usuario');
        if (!select) return;
        select.innerHTML = '';
        const option = document.createElement('option');
        option.value = usuarioData.idPersona;
        option.textContent = `${usuarioData.usuario} - ${usuarioData.nombre}`;
        option.setAttribute('data-nombre', usuarioData.nombre);
        option.selected = true;
        select.appendChild(option);
        select.disabled = true;
        document.getElementById('idPersona').value = usuarioData.idPersona;
        document.getElementById('nombreEmpleado').innerHTML = `<i class="fas fa-user-circle"></i> ${usuarioData.nombre} (${usuarioData.usuario})`;
    }

    // =============================================
    // INICIALIZAR DATATABLE
    // =============================================
    function inicializarDataTableIncapacidades() {
        // Verificar que el elemento exista antes de continuar
        const tabla = document.getElementById('tablaIncapacidades');
        if (!tabla) {
            console.warn('No se encontró el elemento tablaIncapacidades');
            return;
        }

        if (typeof $ === 'undefined' || !$.fn.DataTable) {
            console.warn('DataTables no está disponible');
            return;
        }

        // Destruir la tabla existente de forma segura
        if (tablaIncapacidades) {
            try {
                // Verificar si la tabla aún existe en el DOM
                const existingTable = $('#tablaIncapacidades').length;
                if (existingTable) {
                    tablaIncapacidades.destroy(true);
                }
                tablaIncapacidades = null;
            } catch (e) {
                console.warn('Error destruyendo DataTable:', e);
                tablaIncapacidades = null;
            }
        }

        // Limpiar el contenido de la tabla de forma segura
        try {
            const $tabla = $(tabla);
            $tabla.empty();

            // Recrear la estructura básica de la tabla
            $tabla.html(`
            <thead>
                <tr>
                    <th>FOLIO</th>
                    <th>USUARIO</th>
                    <th>NOMBRE DEL EMPLEADO</th>
                    <th>AGRUPACIÓN</th>
                    <th>CLAVE INCAPACIDAD</th>
                    <th>FECHA DESDE</th>
                    <th>FECHA HASTA</th>
                    <th>CANTIDAD</th>
                    <th>ESTADO</th>
                    <th>ACCIONES</th>
                </tr>
            </thead>
            <tbody></tbody>
        `);
        } catch (e) {
            console.warn('Error limpiando tabla:', e);
        }

        // Pequeño delay para asegurar que el DOM se actualizó
        setTimeout(() => {
            // Verificar nuevamente que la tabla existe antes de inicializar
            if (!$('#tablaIncapacidades').length) {
                console.warn('La tabla ya no existe en el DOM');
                return;
            }

            try {
                tablaIncapacidades = $(tabla).DataTable({
                    language: {
                        url: '/js/datatables/es-ES.json',
                        processing: '',
                        zeroRecords: 'No se encontraron registros',
                        search: 'Buscar:',
                        lengthMenu: 'Mostrar _MENU_ registros',
                        info: 'Mostrando _START_ a _END_ de _TOTAL_ registros',
                        infoEmpty: 'Mostrando 0 a 0 de 0 registros',
                        infoFiltered: '(filtrado de _MAX_ registros totales)',
                        paginate: {
                            first: 'Primero',
                            last: 'Último',
                            next: 'Siguiente',
                            previous: 'Anterior'
                        }
                    },
                    processing: false,
                    serverSide: true,
                    stateSave: false,
                    destroy: true,
                    retrieve: true, // Esto ayuda a evitar la reinicialización
                    ajax: (dataDraw, callback) => {
                        const date1 = document.getElementById('date1')?.value;
                        const date2 = document.getElementById('date2')?.value;
                        const estatusABuscar = document.getElementById('estatusABuscar')?.value || 'TODOS';
                        if (!date1) { callback({ data: [] }); return; }
                        mostrarLoadingIncapacidades(true);

                        const params = new URLSearchParams();
                        params.append('page', Math.floor(dataDraw.start / dataDraw.length));
                        params.append('size', dataDraw.length);
                        params.append('inicio', date1);
                        params.append('estatusABuscar', estatusABuscar);
                        if (date2) params.append('fin', date2);

                        const tieneAgrupaciones = agrupacionesSeleccionadasGlobalIncapacidades?.length > 0;
                        if (tieneAgrupaciones) {
                            agrupacionesSeleccionadasGlobalIncapacidades.forEach(a => params.append('idsAgrupaciones[]', a.idAgrupNombre));
                        }

                        const endpoint = tieneAgrupaciones ? '/agrupaciones' : '/usuario';
                        const url = `/api/prenomina/incapacidades${endpoint}?${params.toString()}`;
                        const searchTerm = dataDraw.search?.value?.toLowerCase() || '';

                        fetch(url, {
                            headers: { 'Accept': 'application/json', 'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content }
                        }).then(res => res.json()).then(result => {
                            if (result.success !== false) {
                                let datos = result.data || [];
                                const totalOriginal = result.totalRegistros || 0;

                                if (searchTerm) {
                                    datos = datos.filter(item => {
                                        return (item.usuario?.toLowerCase().includes(searchTerm)) ||
                                            (item.nombre?.toLowerCase().includes(searchTerm)) ||
                                            (item.folio?.toLowerCase().includes(searchTerm)) ||
                                            (item.incapacidad?.toLowerCase().includes(searchTerm)) ||
                                            (item.claveIncapacidad?.toLowerCase().includes(searchTerm));
                                    });
                                }

                                callback({
                                    draw: dataDraw.draw,
                                    recordsTotal: totalOriginal,
                                    recordsFiltered: searchTerm ? datos.length : totalOriginal,
                                    data: datos.map(item => ({
                                        idIncapacidad: item.idIncapacidad,
                                        idPersona: item.idPersona,
                                        idTipoIncapacidad: item.idTipoIncapacidad,
                                        folio: item.folio || '--',
                                        usuario: item.usuario || 'Sin usuario',
                                        nombre: item.nombre || 'Sin nombre',
                                        agrupacion: item.agrupaciones?.map(a => a.nombre).join(', ') || 'Sin agrupación',
                                        claveIncapacidad: item.claveIncapacidad || '--',
                                        fechaDesde: item.fechaDesde,
                                        fechaHasta: item.fechaHasta,
                                        fechaDesdeOriginal: item.fechaDesde,
                                        fechaHastaOriginal: item.fechaHasta,
                                        cantidad: item.cantidad || 0,
                                        estado: `<span class="${item.activo === false ? 'estatus-inactivo' : 'estatus-activo'}">${item.activo === false ? 'INACTIVA' : 'ACTIVA'}</span>`,
                                        acciones: `<div class="d-flex gap-2 justify-content-center">
                                        <button class="btn-accion editar editar-incapacidad" data-id="${item.idIncapacidad}" title="Editar"><i class="fas fa-edit"></i></button>
                                        <button class="btn-accion eliminar eliminar-incapacidad" data-id="${item.idIncapacidad}" data-folio="${escapeHtmlStringIncapacidades(item.folio || '')}" title="Eliminar"><i class="fas fa-trash-alt"></i></button>
                                    </div>`
                                    }))
                                });

                                const strDiv = document.getElementById('str');
                                if (strDiv && tieneAgrupaciones && agrupacionesSeleccionadasGlobalIncapacidades.length) {
                                    const nombres = agrupacionesSeleccionadasGlobalIncapacidades.map(a => a.nombre).join(', ');
                                    strDiv.style.display = 'block';
                                    strDiv.className = 'alert alert-info mt-3';
                                    strDiv.innerHTML = `<i class="fas fa-filter"></i><strong>Filtrando por agrupaciones:</strong> ${escapeHtmlStringIncapacidades(nombres)}<button type="button" class="close" onclick="limpiarFiltroAgrupacionesIncapacidades()" style="float:right; background:none; border:none; font-size:1.25rem; cursor:pointer; color:#0c5460;"><i class="fas fa-times"></i></button>`;
                                } else if (strDiv) { strDiv.style.display = 'none'; strDiv.innerHTML = ''; }
                            } else { callback({ data: [] }); }
                        }).catch(error => { console.error('Error:', error); callback({ data: [] }); }).finally(() => mostrarLoadingIncapacidades(false));
                    },
                    columns: [
                        { data: 'folio', title: 'FOLIO' },
                        { data: 'usuario', title: 'USUARIO' },
                        { data: 'nombre', title: 'NOMBRE DEL EMPLEADO' },
                        { data: 'agrupacion', title: 'AGRUPACIÓN' },
                        { data: 'claveIncapacidad', title: 'CLAVE INCAPACIDAD' },
                        { data: 'fechaDesde', title: 'FECHA DESDE' },
                        { data: 'fechaHasta', title: 'FECHA HASTA' },
                        { data: 'cantidad', title: 'CANTIDAD' },
                        { data: 'estado', title: 'ESTADO' },
                        { data: 'acciones', title: 'ACCIONES', orderable: false, searchable: false, className: 'text-center' }
                    ],
                    columnDefs: [
                        { targets: 0, className: 'text-left' },
                        { targets: 1, className: 'text-left' },
                        { targets: 2, className: 'text-left' },
                        { targets: 3, className: 'text-left' },
                        { targets: 4, className: 'text-left' },
                        { targets: 5, className: 'text-center' },
                        { targets: 6, className: 'text-center' },
                        { targets: 7, className: 'text-center' },
                        { targets: 8, className: 'text-center' },
                        { targets: 9, className: 'text-center' }
                    ],
                    pageLength: 10,
                    lengthMenu: [[5, 10, 25, 50, 100], [5, 10, 25, 50, 100]],
                    order: [[5, 'desc']],
                    responsive: false,
                    scrollX: true,
                    autoWidth: false,
                    bAutoWidth: false,
                    dom: '<"d-flex justify-content-between align-items-center mb-3"<"table-controls-left"l><"table-controls-right"f>>rt<"d-flex justify-content-between align-items-center mt-3"<"table-info"i><"table-pagination"p>>'
                });
                console.log('DataTable de incapacidades inicializada correctamente');
            } catch (error) {
                console.error('Error inicializando DataTable:', error);
            }
        }, 50);
    }

    // =============================================
    // EXPORTACIONES
    // =============================================
    async function obtenerTodosLosDatosIncapacidades() {
        const date1 = document.getElementById('date1')?.value;
        const date2 = document.getElementById('date2')?.value;
        const estatusABuscar = document.getElementById('estatusABuscar')?.value || 'TODOS';
        if (!date1) { Swal.fire({ icon: 'warning', title: 'Fecha requerida', text: 'Seleccione una fecha de inicio' }); return null; }
        mostrarLoadingIncapacidades(true);
        try {
            const tieneAgrupaciones = agrupacionesSeleccionadasGlobalIncapacidades?.length > 0;
            const params = new URLSearchParams();
            params.append('inicio', date1); params.append('page', 0); params.append('size', 100000); params.append('estatusABuscar', estatusABuscar);
            if (date2) params.append('fin', date2);
            if (tieneAgrupaciones) agrupacionesSeleccionadasGlobalIncapacidades.forEach(a => params.append('idsAgrupaciones[]', a.idAgrupNombre));
            const endpoint = tieneAgrupaciones ? '/agrupaciones' : '/usuario';
            const response = await fetch(`/api/prenomina/incapacidades${endpoint}?${params.toString()}`, {
                headers: { 'Accept': 'application/json', 'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content }
            });
            const result = await response.json();
            return result.data || [];
        } catch (error) { Swal.fire({ icon: 'error', title: 'Error', text: 'No se pudieron obtener los datos' }); return null; }
        finally { mostrarLoadingIncapacidades(false); }
    }

    window.exportarIncapacidadesExcel = async function () {
        const datos = await obtenerTodosLosDatosIncapacidades();
        if (!datos?.length) { Swal.fire({ icon: 'warning', title: 'Sin datos', text: 'No hay datos para exportar' }); return; }
        Swal.fire({ title: 'Generando Excel...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });
        try {
            const excelData = [['FOLIO', 'USUARIO', 'NOMBRE', 'AGRUPACIÓN', 'CLAVE', 'FECHA DESDE', 'FECHA HASTA', 'CANTIDAD', 'ESTADO']];
            datos.forEach(item => {
                excelData.push([
                    item.folio || '--', item.usuario || 'Sin usuario', item.nombre || 'Sin nombre',
                    item.agrupaciones?.map(a => a.nombre).join(', ') || 'Sin agrupación',
                    item.claveIncapacidad || '--', formatearFecha(item.fechaDesde), formatearFecha(item.fechaHasta),
                    item.cantidad || 0, item.activo === false ? 'INACTIVA' : 'ACTIVA'
                ]);
            });
            const ws = XLSX.utils.aoa_to_sheet(excelData);
            ws['!cols'] = [{ wch: 15 }, { wch: 15 }, { wch: 35 }, { wch: 35 }, { wch: 15 }, { wch: 12 }, { wch: 12 }, { wch: 10 }, { wch: 10 }];
            const wb = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, ws, 'Incapacidades');
            XLSX.writeFile(wb, `incapacidades_${new Date().toISOString().slice(0, 10)}.xlsx`);
            Swal.fire({ icon: 'success', title: 'Excel generado', text: `Se exportaron ${datos.length} registros`, timer: 2000, showConfirmButton: false });
        } catch (error) { Swal.fire({ icon: 'error', title: 'Error', text: 'No se pudo generar el Excel' }); }
    };

    window.exportarIncapacidadesPDF = async function () {
        const datos = await obtenerTodosLosDatosIncapacidades();
        if (!datos?.length) { Swal.fire({ icon: 'warning', title: 'Sin datos', text: 'No hay datos para exportar' }); return; }
        Swal.fire({ title: 'Generando PDF...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });
        try {
            const pdfMake = window.pdfMake;
            const fechaActual = new Date().toLocaleDateString('es-MX');
            const tableBody = [[{ text: 'FOLIO', style: 'tableHeader' }, { text: 'USUARIO', style: 'tableHeader' }, { text: 'NOMBRE', style: 'tableHeader' }, { text: 'AGRUPACIÓN', style: 'tableHeader' }, { text: 'CLAVE', style: 'tableHeader' }, { text: 'FECHA DESDE', style: 'tableHeader' }, { text: 'FECHA HASTA', style: 'tableHeader' }, { text: 'DÍAS', style: 'tableHeader' }, { text: 'ESTADO', style: 'tableHeader' }]];
            datos.forEach(item => {
                tableBody.push([
                    item.folio || '--', item.usuario || 'Sin usuario', item.nombre || 'Sin nombre',
                    item.agrupaciones?.map(a => a.nombre).join(', ') || 'Sin agrupación',
                    item.claveIncapacidad || '--', formatearFecha(item.fechaDesde), formatearFecha(item.fechaHasta),
                    item.cantidad?.toString() || '0', item.activo === false ? 'INACTIVA' : 'ACTIVA'
                ]);
            });
            pdfMake.createPdf({
                pageOrientation: 'landscape', pageMargins: [40, 60, 40, 40],
                header: { text: 'REGISTRO DE INCAPACIDADES', style: 'header', alignment: 'center', margin: [0, 20, 0, 0] },
                footer: (cp, pc) => ({ columns: [{ text: 'TeemRH - Sistema de Gestión', alignment: 'left', fontSize: 8, color: '#666' }, { text: `Página ${cp} de ${pc} | ${fechaActual}`, alignment: 'right', fontSize: 8, color: '#666' }], margin: [40, 0, 40, 10] }),
                content: [{ text: `Total de registros: ${datos.length}`, style: 'subheader', alignment: 'right', margin: [0, 0, 0, 15] }, {
                    table: { headerRows: 1, widths: ['auto', 'auto', 'auto', 'auto', 'auto', 'auto', 'auto', 'auto', 'auto'], body: tableBody },
                    layout: { fillColor: (row) => row === 0 ? '#ff613c' : (row % 2 === 0 ? '#f9f9f9' : null), hLineWidth: (i, node) => (i === 0 || i === node.table.body.length) ? 1 : 0.5, vLineWidth: () => 0.5, hLineColor: () => '#ccc', vLineColor: () => '#ccc' }
                }],
                styles: { header: { fontSize: 18, bold: true, color: '#3832ec' }, subheader: { fontSize: 10, color: '#666' }, tableHeader: { fontSize: 10, bold: true, color: 'white', alignment: 'center' } },
                defaultStyle: { fontSize: 9 }
            }).download(`incapacidades_${new Date().toISOString().slice(0, 10)}.pdf`);
            Swal.close();
        } catch (error) { Swal.fire({ icon: 'error', title: 'Error', text: 'No se pudo generar el PDF' }); }
    };

    // =============================================
    // FORMATEAR FECHA
    // =============================================
    function formatearFecha(fecha) {
        if (!fecha) return '';
        const partes = fecha.split('-');
        return partes.length === 3 ? `${partes[2]}/${partes[1]}/${partes[0]}` : fecha;
    }

    // =============================================
    // CARGAR TIPOS DE INCAPACIDAD
    // =============================================
    async function cargarTiposIncapacidad() {
        try {
            const response = await fetch('/api/catalogos/editables/INCAPACIDADES', {
                headers: { 'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content, 'Accept': 'application/json' }
            });
            const result = await response.json();
            if (result.success && Array.isArray(result.data)) tiposIncapacidadCache = result.data;
        } catch (error) { console.error('Error cargando tipos de incapacidad:', error); }
    }

    // Calcular días entre dos fechas
    function calcularDiasEntreFechasIncapacidad(fechaInicio, fechaFin) {
        if (!fechaInicio || !fechaFin) return 0;

        const inicio = new Date(fechaInicio);
        const fin = new Date(fechaFin);

        if (isNaN(inicio.getTime()) || isNaN(fin.getTime())) return 0;

        const diffTime = Math.abs(fin - inicio);
        return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    }

    function convertirFechaParaInputIncapacidad(fecha) {
        if (!fecha) return '';

        // Si ya está en formato YYYY-MM-DD, devolver igual
        if (fecha.match(/^\d{4}-\d{2}-\d{2}$/)) {
            return fecha;
        }

        // Convertir de DD/MM/YYYY a YYYY-MM-DD
        if (fecha.match(/^\d{2}\/\d{2}\/\d{4}$/)) {
            const [dia, mes, anio] = fecha.split('/');
            return `${anio}-${mes}-${dia}`;
        }

        // Convertir de DD-MM-YYYY a YYYY-MM-DD
        if (fecha.match(/^\d{2}-\d{2}-\d{4}$/)) {
            const [dia, mes, anio] = fecha.split('-');
            return `${anio}-${mes}-${dia}`;
        }

        return fecha;
    }

    // =============================================
    // FORMULARIO NUEVA INCAPACIDAD
    // =============================================
    function abrirFormularioNuevaIncapacidad(incapacidadData = null) {
        const template = document.getElementById('nuevaIncapacidadTemplate');
        const detailContent = document.getElementById('asistenciaDetailContent');
        if (!template || !detailContent || formularioAbierto) return;
        formularioAbierto = true;
        incapacidadEnEdicion = incapacidadData;
        detailContent.innerHTML = template.innerHTML;

        const tituloPagina = document.getElementById('tituloPagina');
        if (tituloPagina) tituloPagina.textContent = incapacidadData ? 'Editar Incapacidad' : 'Nueva Incapacidad';
        const subtituloPagina = document.getElementById('subtituloPagina');
        if (subtituloPagina) subtituloPagina.textContent = incapacidadData ? 'Modificar datos de incapacidad' : 'Registrar incapacidad de usuario';

        setTimeout(() => {
            const selectTipo = document.getElementById('tipoIncapacidad');
            if (selectTipo && tiposIncapacidadCache.length) {
                selectTipo.innerHTML = '<option value="">Seleccione un tipo...</option>';
                tiposIncapacidadCache.forEach(t => selectTipo.innerHTML += `<option value="${t.id}" data-clave="${t.clave}" data-nombre="${t.nombre}">${t.clave} - ${t.nombre}</option>`);
                selectTipo.onchange = () => {
                    const opt = selectTipo.options[selectTipo.selectedIndex];
                    if (opt) document.getElementById('nombreIncapacidad').innerHTML = `<i class="fas fa-stethoscope"></i> ${opt.getAttribute('data-nombre') || ''}`;
                };
            }
            const fechaDesde = document.getElementById('fechaDesde');
            const fechaHasta = document.getElementById('fechaHasta');
            if (fechaDesde && fechaHasta) {
                fechaDesde.onchange = () => calcularDiasIncapacidad();
                fechaHasta.onchange = () => calcularDiasIncapacidad();
            }
            const backBtn = document.getElementById('backToIncapacidadesFromTemplate');
            if (backBtn) { const clone = backBtn.cloneNode(true); backBtn.parentNode.replaceChild(clone, backBtn); clone.onclick = (e) => { e.preventDefault(); cerrarFormularioIncapacidad(); }; }
            const cancelBtn = document.getElementById('cancelarNuevaIncapacidad');
            if (cancelBtn) { const clone = cancelBtn.cloneNode(true); cancelBtn.parentNode.replaceChild(clone, cancelBtn); clone.onclick = (e) => { e.preventDefault(); cerrarFormularioIncapacidad(); }; }
            const limpiarBtn = document.getElementById('limpiarFormularioIncapacidad');
            if (limpiarBtn) limpiarBtn.onclick = () => limpiarFormularioIncapacidad();
            const guardarBtn = document.getElementById('btnGuardarIncapacidad');
            if (guardarBtn) guardarBtn.onclick = () => guardarIncapacidad();
            const btnBuscar = document.getElementById('btnBuscarUsuario');
            if (btnBuscar) btnBuscar.onclick = () => abrirModalBusquedaUsuariosIncapacidad();
            if (incapacidadData) cargarDatosIncapacidadEnFormulario(incapacidadData);
            else cargarUsuariosSelect();
        }, 100);
        document.getElementById('prenomina-cards').style.display = 'none';
        document.getElementById('prenominaContent').style.display = 'block';
    }

    function cargarDatosIncapacidadEnFormulario(data) {
        console.log('Cargando datos al formulario:', data);

        document.getElementById('idIncapacidad').value = data.idIncapacidad || 0;
        document.getElementById('folio').value = data.folio || '';

        // ✅ CORREGIDO: Convertir fechas de DD/MM/YYYY a YYYY-MM-DD para inputs
        const fechaDesdeInput = document.getElementById('fechaDesde');
        const fechaHastaInput = document.getElementById('fechaHasta');

        if (fechaDesdeInput && data.fechaDesde) {
            const fechaConvertida = convertirFechaParaInput(data.fechaDesde);
            fechaDesdeInput.value = fechaConvertida;
            console.log('Fecha Desde convertida:', fechaConvertida);
        }

        if (fechaHastaInput && data.fechaHasta) {
            const fechaConvertida = convertirFechaParaInput(data.fechaHasta);
            fechaHastaInput.value = fechaConvertida;
            console.log('Fecha Hasta convertida:', fechaConvertida);
        }

        // Calcular días si ambas fechas existen
        if (data.fechaDesde && data.fechaHasta) {
            const desde = convertirFechaParaInput(data.fechaDesde);
            const hasta = convertirFechaParaInput(data.fechaHasta);
            if (desde && hasta) {
                const diffDays = Math.ceil(Math.abs(new Date(hasta) - new Date(desde)) / (1000 * 60 * 60 * 24)) + 1;
                document.getElementById('cantidad').value = diffDays;
            }
        } else if (data.cantidad) {
            document.getElementById('cantidad').value = data.cantidad;
        }

        // Cargar usuario
        if (data.idPersona && data.usuario) {
            const select = document.getElementById('usuario');
            if (select) {
                let existe = false;
                for (let i = 0; i < select.options.length; i++) {
                    if (select.options[i].value == data.idPersona) {
                        select.selectedIndex = i;
                        existe = true;
                        break;
                    }
                }
                if (!existe) {
                    const option = document.createElement('option');
                    option.value = data.idPersona;
                    option.textContent = `${data.usuario} - ${data.nombre}`;
                    option.setAttribute('data-nombre', data.nombre);
                    select.appendChild(option);
                    select.value = data.idPersona;
                } else {
                    select.value = data.idPersona;
                }
            }
            document.getElementById('idPersona').value = data.idPersona;
            document.getElementById('nombreEmpleado').innerHTML = `<i class="fas fa-user-circle"></i> ${data.nombre} (${data.usuario})`;
        }

        // Cargar tipo de incapacidad
        if (data.idTipoIncapacidad) {
            const selectTipo = document.getElementById('tipoIncapacidad');
            if (selectTipo) {
                selectTipo.value = data.idTipoIncapacidad;
                const opt = selectTipo.options[selectTipo.selectedIndex];
                if (opt) {
                    document.getElementById('nombreIncapacidad').innerHTML = `<i class="fas fa-stethoscope"></i> ${opt.getAttribute('data-nombre') || ''}`;
                }
            }
        }
    }

    function limpiarFormularioIncapacidad() {
        document.getElementById('idIncapacidad').value = '0';
        document.getElementById('folio').value = '';
        document.getElementById('fechaDesde').value = '';
        document.getElementById('fechaHasta').value = '';
        document.getElementById('cantidad').value = '';
        document.getElementById('usuario').value = '';
        document.getElementById('idPersona').value = '';
        const nombreEmpleado = document.getElementById('nombreEmpleado');
        if (nombreEmpleado) nombreEmpleado.innerHTML = '<i class="fas fa-user-circle"></i> Seleccione un usuario';
        document.getElementById('tipoIncapacidad').value = '';
        const nombreIncapacidad = document.getElementById('nombreIncapacidad');
        if (nombreIncapacidad) nombreIncapacidad.innerHTML = '<i class="fas fa-stethoscope"></i> Seleccione un tipo';
    }

    function calcularDiasIncapacidad() {
        const fechaDesde = document.getElementById('fechaDesde')?.value;
        const fechaHasta = document.getElementById('fechaHasta')?.value;
        if (fechaDesde && fechaHasta) {
            const diffDays = Math.ceil(Math.abs(new Date(fechaHasta) - new Date(fechaDesde)) / (1000 * 60 * 60 * 24)) + 1;
            document.getElementById('cantidad').value = diffDays;
        }
    }

    async function guardarIncapacidad() {
        const idIncapacidad = document.getElementById('idIncapacidad')?.value;
        const idPersona = document.getElementById('usuario')?.value;
        const folio = document.getElementById('folio')?.value.trim();
        const fechaDesde = document.getElementById('fechaDesde')?.value;
        const fechaHasta = document.getElementById('fechaHasta')?.value;
        let cantidad = document.getElementById('cantidad')?.value;
        const incapacidad = document.getElementById('tipoIncapacidad')?.value;

        if (!idPersona || !folio || !fechaDesde || !fechaHasta || !incapacidad) {
            mostrarErrorIncapacidades('Error', 'Todos los campos requeridos deben estar llenos');
            return;
        }

        mostrarLoadingIncapacidades(true);
        try {
            const isEdit = idIncapacidad && idIncapacidad !== '0';

            // Validar y convertir cantidad - si está vacío o no es número, usar 0
            let cantidadNumero = 0;
            if (cantidad && !isNaN(cantidad) && cantidad.trim() !== '') {
                cantidadNumero = parseInt(cantidad);
            }

            let body;
            if (isEdit) {
                body = {
                    idIncapacidad: parseInt(idIncapacidad),
                    idPersona: parseInt(idPersona),
                    folio: folio || '', // Asegurar que sea string
                    fechaDesde: fechaDesde,
                    fechaHasta: fechaHasta,
                    cantidad: cantidadNumero,
                    incapacidad: incapacidad || '' // Asegurar que sea string
                };
            } else {
                body = {
                    idPersona: parseInt(idPersona),
                    folio: folio || '',
                    fechaDesde: fechaDesde,
                    fechaHasta: fechaHasta,
                    cantidad: cantidadNumero,
                    incapacidad: incapacidad || ''
                };
            }

            // Limpiar propiedades undefined (por si acaso)
            Object.keys(body).forEach(key => {
                if (body[key] === undefined || body[key] === null) {
                    body[key] = '';
                }
            });

            console.log('Body enviado:', JSON.stringify(body, null, 2));

            const response = await fetch('/api/prenomina/incapacidades', {
                method: isEdit ? 'PATCH' : 'POST',
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content,
                    'Accept': 'application/json',
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(body)
            });

            // Verificar si la respuesta es JSON válido
            const contentType = response.headers.get('content-type');
            if (!contentType || !contentType.includes('application/json')) {
                const textResponse = await response.text();
                console.error('Respuesta no JSON:', textResponse);
                throw new Error('El servidor no devolvió una respuesta JSON válida');
            }

            const result = await response.json();

            if (result.success) {
                await Swal.fire({
                    icon: 'success',
                    title: 'Éxito',
                    text: isEdit ? 'Incapacidad actualizada correctamente' : 'Incapacidad guardada correctamente',
                    timer: 1500,
                    showConfirmButton: false
                });
                cerrarFormularioIncapacidad();
            } else {
                mostrarErrorIncapacidades('Error', result.message || (isEdit ? 'Error al actualizar' : 'Error al guardar'));
            }
        } catch (error) {
            console.error('Error detallado:', error);
            mostrarErrorIncapacidades('Error', `Error: ${error.message}`);
        } finally {
            mostrarLoadingIncapacidades(false);
        }
    }

    function cerrarFormularioIncapacidad() {
        if (!formularioAbierto) return;

        formularioAbierto = false;
        incapacidadEnEdicion = null;

        // Limpiar el formulario para evitar datos residuales
        limpiarFormularioIncapacidad();

        // Asegurarse de que la tabla existe antes de volver
        const tabla = document.getElementById('tablaIncapacidades');
        if (tabla && $.fn.DataTable.isDataTable(tabla)) {
            try {
                tablaIncapacidades = $(tabla).DataTable();
            } catch (e) {
                tablaIncapacidades = null;
            }
        }

        // Volver al listado
        window.volverAListadoIncapacidades();
    }

    async function editarIncapacidad(id) {
        if (formularioAbierto) return;

        // Obtener los datos de la fila directamente de la tabla
        let incapacidadData = null;
        if (tablaIncapacidades) {
            const data = tablaIncapacidades.rows().data().toArray();
            incapacidadData = data.find(row => row.idIncapacidad == id);
        }

        if (!incapacidadData) {
            mostrarErrorIncapacidades('Error', 'No se encontraron los datos de la incapacidad');
            return;
        }

        console.log('Datos desde DataTable:', incapacidadData);

        // ✅ CORREGIDO: Usar las fechas originales o las formateadas correctamente
        const datosParaEdicion = {
            idIncapacidad: incapacidadData.idIncapacidad,
            idPersona: incapacidadData.idPersona,
            idTipoIncapacidad: incapacidadData.idTipoIncapacidad,
            folio: incapacidadData.folio,
            usuario: incapacidadData.usuario,
            nombre: incapacidadData.nombre,
            // Usar las fechas en formato que ya viene del DataTable (DD/MM/YYYY)
            fechaDesde: incapacidadData.fechaDesde,  // Ya viene formateada
            fechaHasta: incapacidadData.fechaHasta,  // Ya viene formateada
            cantidad: incapacidadData.cantidad
        };

        console.log('Datos para edición:', datosParaEdicion);
        abrirFormularioNuevaIncapacidad(datosParaEdicion);
    }

    async function eliminarIncapacidad(id, folio) {
        const result = await Swal.fire({
            title: '¿Dar de baja incapacidad?', text: `¿Está seguro de dar de baja la incapacidad con folio "${folio}"?`,
            icon: 'warning', showCancelButton: true, confirmButtonColor: 'var(--danger)', confirmButtonText: 'Sí, dar de baja', cancelButtonText: 'Cancelar'
        });
        if (!result.isConfirmed) return;
        mostrarLoadingIncapacidades(true);
        try {
            const response = await fetch('/api/prenomina/incapacidades/baja', {
                method: 'PATCH',
                headers: { 'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content, 'Accept': 'application/json', 'Content-Type': 'application/json' },
                body: JSON.stringify({ idIncapacidad: id })
            });
            const data = await response.json();
            if (data.success) {
                await Swal.fire({ icon: 'success', title: 'Dada de baja', text: 'Incapacidad dada de baja correctamente', timer: 1500, showConfirmButton: false });
                if (tablaIncapacidades) tablaIncapacidades.ajax.reload();
            } else { mostrarErrorIncapacidades('Error', data.message || 'Error al dar de baja'); }
        } catch (error) { mostrarErrorIncapacidades('Error', 'Error de conexión'); }
        finally { mostrarLoadingIncapacidades(false); }
    }

    // =============================================
    // MODAL DE AGRUPACIONES
    // =============================================
    async function abrirModalSeleccionAgrupacionesIncapacidades() {
        let modal = document.getElementById('modalAgrupacionesOverlay');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'modalAgrupacionesOverlay';
            modal.className = 'modal-agrupaciones-overlay';
            modal.style.display = 'none';
            modal.innerHTML = `<div class="modal-agrupaciones-container"><div class="modal-agrupaciones-header"><h3><i class="fas fa-layer-group"></i> Seleccionar Agrupaciones</h3><button class="modal-agrupaciones-close">&times;</button></div><div class="modal-agrupaciones-body"><div class="modal-agrupaciones-search-wrapper"><i class="fas fa-search"></i><input type="text" id="modalAgrupacionesSearchInput" placeholder="Buscar agrupación..."></div><div class="modal-agrupaciones-select-all"><input type="checkbox" id="modalAgrupacionesSelectAllCheckbox"><span>Seleccionar todas las agrupaciones</span></div><div class="modal-agrupaciones-table-wrapper"><table class="modal-agrupaciones-table"><thead><tr><th style="width:50px"></th><th>AGRUPACIÓN</th></tr></thead><tbody id="modalAgrupacionesList"></tbody></table></div></div><div class="modal-agrupaciones-footer"><button class="modal-agrupaciones-btn-secondary" id="modalAgrupacionesCancelBtn">Cancelar</button><button class="modal-agrupaciones-btn-primary" id="modalAgrupacionesAcceptBtn">Aceptar</button></div></div>`;
            document.body.appendChild(modal);
        }
        const container = document.getElementById('modalAgrupacionesList');
        if (!container) return;
        container.innerHTML = '<tr><td colspan="2" class="text-center py-4">Cargando...</td</tr>';
        modal.style.display = 'flex';
        try {
            const response = await fetch('/api/agrupaciones/para_filtros', {
                headers: { 'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content, 'Accept': 'application/json' }
            });
            const result = await response.json();
            let agrupacionesSimples = [];
            const data = Array.isArray(result) ? result : (result.success && Array.isArray(result.data) ? result.data : []);
            data.forEach(catalogo => {
                if (catalogo.lista?.length) {
                    catalogo.lista.forEach(agrup => {
                        agrupacionesSimples.push({ idAgrupNombre: agrup.idAgrup, nombre: agrup.nombre, catalogoNombre: catalogo.nombre });
                    });
                }
            });
            agrupacionesModalCache = agrupacionesSimples;
            renderizarListaAgrupacionesModal(agrupacionesSimples);
        } catch (error) { container.innerHTML = '<tr><td colspan="2" class="text-center py-4">Error de conexión</td</tr>'; }

        const closeBtn = modal.querySelector('.modal-agrupaciones-close');
        const cancelBtn = document.getElementById('modalAgrupacionesCancelBtn');
        const acceptBtn = document.getElementById('modalAgrupacionesAcceptBtn');
        const searchInput = document.getElementById('modalAgrupacionesSearchInput');
        const selectAll = document.getElementById('modalAgrupacionesSelectAllCheckbox');
        const cerrar = () => { modal.style.display = 'none'; if (searchInput) searchInput.value = ''; };
        if (closeBtn) closeBtn.onclick = cerrar;
        if (cancelBtn) cancelBtn.onclick = cerrar;
        if (acceptBtn) acceptBtn.onclick = () => { aceptarSeleccionAgrupacionesModal(); cerrar(); };
        if (searchInput) {
            let timeout;
            searchInput.onkeyup = () => { clearTimeout(timeout); timeout = setTimeout(() => filtrarAgrupacionesModal(searchInput.value), 300); };
        }
        if (selectAll) selectAll.onchange = () => seleccionarTodasAgrupacionesModal(selectAll.checked);
    }

    function renderizarListaAgrupacionesModal(agrupaciones) {
        const container = document.getElementById('modalAgrupacionesList');
        if (!container) return;
        if (!agrupaciones?.length) { container.innerHTML = '<tr><td colspan="2" class="text-center py-4">No hay agrupaciones disponibles</td</tr>'; return; }
        let html = '';
        agrupaciones.forEach(agrup => {
            const seleccionada = agrupacionesSeleccionadasGlobalIncapacidades.some(a => a.idAgrupNombre === agrup.idAgrupNombre);
            const displayNombre = agrup.catalogoNombre ? `${agrup.catalogoNombre} - ${agrup.nombre}` : agrup.nombre;
            html += `<tr><td style="text-align:center"><input type="checkbox" value="${agrup.idAgrupNombre}" data-nombre="${escapeHtmlStringIncapacidades(agrup.nombre)}" ${seleccionada ? 'checked' : ''} class="modal-agrupaciones-checkbox" onchange="actualizarSeleccionAgrupacionIncapacidades(this)"></td><td>${escapeHtmlStringIncapacidades(displayNombre)}</td></tr>`;
        });
        container.innerHTML = html;
        actualizarSelectAllCheckbox();
    }

    window.actualizarSeleccionAgrupacionIncapacidades = function (checkbox) {
        const id = parseInt(checkbox.value);
        const nombre = checkbox.getAttribute('data-nombre');
        if (checkbox.checked) {
            if (!agrupacionesSeleccionadasGlobalIncapacidades.some(a => a.idAgrupNombre === id)) {
                agrupacionesSeleccionadasGlobalIncapacidades.push({ idAgrupNombre: id, nombre });
            }
        } else {
            agrupacionesSeleccionadasGlobalIncapacidades = agrupacionesSeleccionadasGlobalIncapacidades.filter(a => a.idAgrupNombre !== id);
        }
    };

    function filtrarAgrupacionesModal(filtro) {
        if (!agrupacionesModalCache) return;
        if (!filtro?.trim()) { renderizarListaAgrupacionesModal(agrupacionesModalCache); return; }
        const filtradas = agrupacionesModalCache.filter(a => a.nombre?.toLowerCase().includes(filtro.toLowerCase()) || a.catalogoNombre?.toLowerCase().includes(filtro.toLowerCase()));
        renderizarListaAgrupacionesModal(filtradas);
    }

    function seleccionarTodasAgrupacionesModal(seleccionar) {
        document.querySelectorAll('#modalAgrupacionesList input.modal-agrupaciones-checkbox').forEach(cb => cb.checked = seleccionar);
    }

    function actualizarSelectAllCheckbox() {
        const selectAll = document.getElementById('modalAgrupacionesSelectAllCheckbox');
        if (!selectAll) return;
        const checkboxes = document.querySelectorAll('#modalAgrupacionesList input.modal-agrupaciones-checkbox');
        if (!checkboxes.length) { selectAll.checked = false; selectAll.disabled = true; return; }
        selectAll.disabled = false;
        selectAll.checked = Array.from(checkboxes).every(cb => cb.checked);
    }

    function aceptarSeleccionAgrupacionesModal() {
        const strDiv = document.getElementById('str');
        if (strDiv && agrupacionesSeleccionadasGlobalIncapacidades.length) {
            const nombres = agrupacionesSeleccionadasGlobalIncapacidades.map(a => a.nombre).join(', ');
            strDiv.style.display = 'block';
            strDiv.className = 'alert alert-info mt-3';
            strDiv.innerHTML = `<i class="fas fa-filter"></i><strong>Filtrando por agrupaciones:</strong> ${escapeHtmlStringIncapacidades(nombres)}<button type="button" class="close" onclick="limpiarFiltroAgrupacionesIncapacidades()" style="float:right; background:none; border:none; font-size:1.25rem; cursor:pointer; color:#0c5460;"><i class="fas fa-times"></i></button>`;
        } else if (strDiv) { strDiv.style.display = 'none'; strDiv.innerHTML = ''; }
        if (tablaIncapacidades) tablaIncapacidades.ajax.reload();
        const modal = document.getElementById('modalAgrupacionesOverlay');
        if (modal) modal.style.display = 'none';
    }

    function configurarEventosGlobales() {
        if (eventosInicializados) return;
        eventosInicializados = true;

        document.addEventListener('input', (e) => {
            if (e.target.id === 'buscadorUsuariosIncapacidad') {
                clearTimeout(window.busquedaTimeout);
                window.busquedaTimeout = setTimeout(() => cargarUsuariosEnTabla(0, e.target.value), 500);
            }
        });

        document.addEventListener('click', (e) => {
            if (e.target.id === 'btn_search' || e.target.closest('#btn_search')) {
                e.preventDefault();
                const date1 = document.getElementById('date1')?.value;
                if (!date1) { Swal.fire({ icon: 'warning', title: 'Fecha requerida', text: 'Seleccione una fecha de inicio' }); return; }
                if (tablaIncapacidades) tablaIncapacidades.ajax.reload();
            }
            if (e.target.id === 'btnAgrupacion' || e.target.closest('#btnAgrupacion')) {
                e.preventDefault();
                abrirModalSeleccionAgrupacionesIncapacidades();
            }
            if (e.target.id === 'estatusABuscar' || e.target.closest('#estatusABuscar')) {
                if (tablaIncapacidades) tablaIncapacidades.ajax.reload();
            }
            const btnNueva = e.target.closest('#btnNuevaIncapacidad');
            if (btnNueva) { e.preventDefault(); if (!formularioAbierto) abrirFormularioNuevaIncapacidad(); return; }
            if (e.target.id === 'btnBuscarUsuario' || e.target.closest('#btnBuscarUsuario')) {
                e.preventDefault();
                abrirModalBusquedaUsuariosIncapacidad();
            }
            if (e.target.classList?.contains('seleccionar-usuario') || e.target.closest('.seleccionar-usuario')) {
                const btn = e.target.classList?.contains('seleccionar-usuario') ? e.target : e.target.closest('.seleccionar-usuario');
                const id = btn.getAttribute('data-id'), usuario = btn.getAttribute('data-usuario'), nombre = btn.getAttribute('data-nombre');
                if (id && usuario && nombre) seleccionarUsuarioIncapacidad(id, usuario, nombre);
            }
            if (e.target.classList?.contains('paginar-usuarios') || e.target.closest('.paginar-usuarios')) {
                const btn = e.target.classList?.contains('paginar-usuarios') ? e.target : e.target.closest('.paginar-usuarios');
                const page = parseInt(btn.getAttribute('data-page')), busqueda = btn.getAttribute('data-busqueda') || '';
                if (!isNaN(page)) cargarUsuariosEnTabla(page, busqueda);
            }
            if (e.target.classList?.contains('editar-incapacidad') || e.target.closest('.editar-incapacidad')) {
                const btn = e.target.classList?.contains('editar-incapacidad') ? e.target : e.target.closest('.editar-incapacidad');
                const id = btn.getAttribute('data-id');
                if (id) { e.preventDefault(); editarIncapacidad(id); }
            }
            if (e.target.classList?.contains('eliminar-incapacidad') || e.target.closest('.eliminar-incapacidad')) {
                const btn = e.target.classList?.contains('eliminar-incapacidad') ? e.target : e.target.closest('.eliminar-incapacidad');
                const id = btn.getAttribute('data-id'), folio = btn.getAttribute('data-folio');
                if (id) { e.preventDefault(); eliminarIncapacidad(id, folio); }
            }
            if (e.target.id === 'cancelarNuevaIncapacidad' || e.target.closest('#cancelarNuevaIncapacidad')) {
                e.preventDefault();
                cerrarFormularioIncapacidad();
            }
            if (e.target.id === 'limpiarFormularioIncapacidad' || e.target.closest('#limpiarFormularioIncapacidad')) {
                e.preventDefault();
                limpiarFormularioIncapacidad();
            }
        });

        const guardarBtn = document.getElementById('btnGuardarIncapacidad');
        if (guardarBtn) {
            guardarBtn.removeEventListener('click', guardarIncapacidad);
            guardarBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                guardarIncapacidad();
            });
        }

        const searchAgrupacion = document.getElementById('modalAgrupacionesSearchInput');
        if (searchAgrupacion) {
            let timeout;
            searchAgrupacion.addEventListener('keyup', () => { clearTimeout(timeout); timeout = setTimeout(() => filtrarAgrupacionesModal(searchAgrupacion.value), 300); });
        }
        const selectAllCheckbox = document.getElementById('modalAgrupacionesSelectAllCheckbox');
        if (selectAllCheckbox) selectAllCheckbox.addEventListener('change', (e) => seleccionarTodasAgrupacionesModal(e.target.checked));
        window.addEventListener('click', (e) => {
            const modalAgrupaciones = document.getElementById('modalAgrupacionesOverlay');
            if (modalAgrupaciones && e.target === modalAgrupaciones) modalAgrupaciones.style.display = 'none';
            const modalUsuarios = document.getElementById('modalBusquedaUsuariosIncapacidad');
            if (modalUsuarios && e.target === modalUsuarios) modalUsuarios.style.display = 'none';
        });
    }

    function setFechasDefault() {
        const hoy = new Date();
        const hace7Dias = new Date();
        hace7Dias.setDate(hoy.getDate() - 7);
        const date1 = document.getElementById('date1');
        const date2 = document.getElementById('date2');
        if (date1 && !date1.value) date1.value = hace7Dias.toISOString().split('T')[0];
        if (date2 && !date2.value) date2.value = hoy.toISOString().split('T')[0];
    }

    window.volverAListadoIncapacidades = function () {
        // Primero limpiar el formulario abierto
        formularioAbierto = false;
        incapacidadEnEdicion = null;

        // Obtener el contenedor
        const detailContent = document.getElementById('asistenciaDetailContent');
        const template = document.getElementById('incapacidadesTemplate');

        if (template && detailContent) {
            // Restaurar el template
            detailContent.innerHTML = template.innerHTML;

            const titleSpan = document.getElementById('selectedPrenominaTitle');
            if (titleSpan) titleSpan.textContent = 'Incapacidades';

            // Limpiar referencia de la tabla
            if (tablaIncapacidades) {
                try {
                    // Verificar si la tabla aún existe en el DOM
                    const tabla = document.getElementById('tablaIncapacidades');
                    if (tabla && $.fn.DataTable.isDataTable(tabla)) {
                        tablaIncapacidades.destroy(true);
                    }
                } catch (e) {
                    console.warn('Error destruyendo tabla:', e);
                }
                tablaIncapacidades = null;
            }

            // Pequeño delay para asegurar que el DOM se actualizó
            setTimeout(() => {
                initIncapacidades();
            }, 100);
        }
    };

    function initIncapacidades() {
        configurarEventosGlobales();
        inicializarDataTableIncapacidades();
        cargarTiposIncapacidad();
        setFechasDefault();
        limpiarFiltroAgrupacionesIncapacidades();
    }

    window.initIncapacidades = initIncapacidades;
    window.Prenomina = window.Prenomina || {};
    window.Prenomina.Incapacidades = { tabla: null, formularioAbierto: false, enEdicion: null };
})();