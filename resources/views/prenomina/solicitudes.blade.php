<div class="solicitudes-container">
    <div class="form-card">
        <div class="card-header-global">
            <div class="card-header-content">
                <div class="card-header-icon">
                    <i class="fas fa-tasks"></i>
                </div>
                <div class="card-header-text">
                    <h2>Administrar Solicitudes</h2>
                    <p><i class="fas fa-calendar-alt"></i> Consulta y gestión de solicitudes de permisos</p>
                </div>
            </div>
            <button class="btn-back" onclick="window.goBackToAsistenciaGrid()">
                <i class="fas fa-arrow-left"></i>
                <span>Volver</span>
            </button>
        </div>

        <div class="card-body">

            <!-- Filtros -->
            <div class="filtros-card mb-4">
                <div class="form-grid grid-cols-3">
                    <div class="form-group">
                        <label for="date1">
                            <i class="fas fa-calendar-alt"></i> Fecha Desde
                        </label>
                        <input type="date" id="date1" class="form-control">
                    </div>

                    <div class="form-group">
                        <label for="date2">
                            <i class="fas fa-calendar-alt"></i> Fecha Hasta
                        </label>
                        <input type="date" id="date2" class="form-control">
                    </div>

                    <div class="form-group">
                        <label>&nbsp;</label>
                        <button type="button" class="btn btn-primary w-100" id="btn_search">
                            <i class="fas fa-search"></i> Buscar
                        </button>
                    </div>
                </div>

                <div class="form-grid grid-cols-2 mt-3">
                    <div class="form-group">
                        <label for="empleado">
                            <i class="fas fa-user"></i> Empleado
                        </label>
                        <div class="input-group">
                            <select id="empleado" class="form-control">
                                <option value="">Todos los empleados</option>
                            </select>
                            <button type="button" class="btn btn-warning" id="btnBuscarEmpleado" style="margin-left: 10px;">
                                <i class="fas fa-search"></i> Buscar
                            </button>
                        </div>
                    </div>

                    <div class="form-group">
                        <label>&nbsp;</label>
                        <button type="button" class="btn btn-warning w-100" id="btnAgrupacion">
                            <i class="fas fa-layer-group"></i> Agrupación
                        </button>
                    </div>
                </div>


                <div id="str" class="seleccion-info mt-3" style="display: none;"></div>
            </div>

            <!-- Barra de herramientas con botones de exportación y nuevo -->
            <div class="d-flex justify-content-between align-items-center mb-4">
                <div class="btn-group" role="group">
                    <button type="button" class="btn btn-success" onclick="window.exportarSolicitudesExcel()">
                        <i class="fas fa-file-excel me-1"></i> Excel
                    </button>
                    <button type="button" class="btn btn-danger" onclick="window.exportarSolicitudesPDF()">
                        <i class="fas fa-file-pdf me-1"></i> PDF
                    </button>
                </div>
                <button type="button" class="btn-nuevo" id="btnNuevaSolicitud">
                    <i class="fas fa-plus"></i> Nueva Solicitud
                </button>
            </div>
            <!-- Tabla de resultados -->
            <div class="table-responsive">
                <table class="config-table" id="tablaSolicitudes">
                    <thead>
                        <tr>
                            <th>USUARIO</th>
                            <th>NOMBRE DEL EMPLEADO</th>
                            <th>AGRUPACIÓN</th>
                            <th>TIPO DE PERMISO</th>
                            <th>FECHA DESDE</th>
                            <th>FECHA HASTA</th>
                            <th>CANTIDAD</th>
                            <th>STATUS</th>
                            <th>ACCIONES</th>
                    </thead>
                    <tbody id="load_data">
                        <tr>
                            <td colspan="9" class="text-center py-5">
                                <i class="fas fa-info-circle fa-3x text-muted mb-3"></i>
                                <p class="text-muted">Seleccione fechas y presione buscar para ver las solicitudes</p>
                            </td
                                </td>
                    </tbody>
                </table>
            </div>
        </div>
    </div>
</div>

<!-- Modal de Agrupaciones -->
<div class="modal-agrupaciones-overlay" id="modalAgrupacionesOverlay">
    <div class="modal-agrupaciones-container">
        <div class="modal-agrupaciones-header">
            <h3>
                <i class="fas fa-layer-group"></i>
                Seleccionar Agrupaciones
            </h3>
            <button class="modal-agrupaciones-close" id="modalAgrupacionesCloseBtn">
                <i class="fas fa-times"></i>
            </button>
        </div>

        <div class="modal-agrupaciones-body">
            <div class="modal-agrupaciones-search-wrapper">
                <i class="fas fa-search modal-agrupaciones-search-icon"></i>
                <input type="text"
                    id="modalAgrupacionesSearchInput"
                    class="modal-agrupaciones-search-input"
                    placeholder="Buscar agrupación por nombre...">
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
                    <tbody id="modalAgrupacionesList">
                        <!-- Las agrupaciones se cargarán aquí -->
                    </tbody>
                </table>
            </div>
        </div>

        <div class="modal-agrupaciones-footer">
            <button class="modal-agrupaciones-btn modal-agrupaciones-btn-secondary" id="modalAgrupacionesCancelBtn">
                <i class="fas fa-times"></i> Cancelar
            </button>
            <button class="modal-agrupaciones-btn modal-agrupaciones-btn-primary" id="modalAgrupacionesAcceptBtn">
                <i class="fas fa-check"></i> Aceptar
            </button>
        </div>
    </div>
</div>

<!-- Template para Nueva Solicitud -->
<template id="nuevaSolicitudTemplate">
    <div class="form-container">
        <div class="form-card">
            <div class="card-header-global">
                <div class="card-header-content">
                    <div class="card-header-icon">
                        <i class="fas fa-file-alt"></i>
                    </div>
                    <div class="card-header-text">
                        <h2 id="tituloPagina">Nueva Solicitud</h2>
                        <p>
                            <i class="fas fa-calendar-plus"></i>
                            <span id="subtituloPagina">Registrar solicitud de permiso</span>
                        </p>
                    </div>
                </div>
                <button class="btn-back" id="backToSolicitudesFromTemplate">
                    <i class="fas fa-arrow-left"></i>
                    <span>Volver</span>
                </button>
            </div>

            <div class="card-body">
                <div id="formNuevaSolicitud">
                    @csrf
                    <input type="hidden" id="idSolicitud" name="idSolicitud" value="0">

                    <!-- SECCIÓN 1: INFORMACIÓN DEL USUARIO -->
                    <div class="folder-section">
                        <div class="folder-header" onclick="toggleFormSection('usuario')">
                            <div class="folder-title">
                                <i class="fas fa-user"></i>
                                <h3>INFORMACIÓN DEL USUARIO</h3>
                            </div>
                            <div class="folder-controls">
                                <i class="fas fa-chevron-down folder-arrow" id="arrow-usuario"></i>
                            </div>
                        </div>
                        <div id="section-usuario" class="section-content">
                            <div class="form-grid grid-cols-2">
                                <div class="form-group">
                                    <label for="usuarioSolicitud">
                                        Usuario <span class="required">*</span>
                                    </label>
                                    <div class="input-group">
                                        <select id="usuarioSolicitud" class="form-control" style="width: 80%;">
                                            <option value="">Cargando usuarios...</option>
                                        </select>
                                        <button type="button" class="btn btn-warning" id="btnBuscarUsuarioSolicitud" style="margin-left: 10px;">
                                            <i class="fas fa-search"></i> Buscar
                                        </button>
                                    </div>
                                </div>
                                <div class="form-group">
                                    <label>Nombre del empleado</label>
                                    <div class="info-box" id="nombreEmpleadoSolicitud">
                                        <i class="fas fa-user-circle"></i> Seleccione un usuario
                                    </div>
                                    <input type="hidden" id="idPersonaSolicitud" value="">
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- SECCIÓN 2: TIPO DE PERMISO -->
                    <div class="folder-section">
                        <div class="folder-header" onclick="toggleFormSection('permiso')">
                            <div class="folder-title">
                                <i class="fas fa-tag"></i>
                                <h3>TIPO DE PERMISO</h3>
                            </div>
                            <div class="folder-controls">
                                <i class="fas fa-chevron-down folder-arrow" id="arrow-permiso"></i>
                            </div>
                        </div>
                        <div id="section-permiso" class="section-content">
                            <div class="form-grid grid-cols-2">
                                <div class="form-group">
                                    <label for="tipoPermiso">
                                        Tipo de Permiso <span class="required">*</span>
                                    </label>
                                    <div class="input-group">
                                        <select id="tipoPermiso" class="form-control" style="width: 80%;">
                                            <option value="">Cargando tipos de permiso...</option>
                                        </select>
                                        <button type="button" class="btn btn-warning" id="btnBuscarPermiso" style="margin-left: 10px;">
                                            <i class="fas fa-search"></i> Buscar
                                        </button>
                                    </div>
                                </div>
                                <div class="form-group">
                                    <label>Nombre del permiso</label>
                                    <div class="info-box" id="nombrePermiso">
                                        <i class="fas fa-file-signature"></i> Seleccione un tipo
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- SECCIÓN 3: FECHAS -->
                    <div class="folder-section">
                        <div class="folder-header" onclick="toggleFormSection('fechas')">
                            <div class="folder-title">
                                <i class="fas fa-calendar-alt"></i>
                                <h3>PERÍODO DEL PERMISO</h3>
                            </div>
                            <div class="folder-controls">
                                <i class="fas fa-chevron-down folder-arrow" id="arrow-fechas"></i>
                            </div>
                        </div>
                        <div id="section-fechas" class="section-content">
                            <div class="form-grid grid-cols-3">
                                <div class="form-group">
                                    <label for="fechaDesde">
                                        Fecha Desde <span class="required">*</span>
                                    </label>
                                    <input type="date" id="fechaDesde" class="form-control">
                                </div>
                                <div class="form-group">
                                    <label for="fechaHasta">
                                        Fecha Hasta <span class="required">*</span>
                                    </label>
                                    <input type="date" id="fechaHasta" class="form-control">
                                </div>
                                <div class="form-group">
                                    <label for="cantidad">
                                        Cantidad de días <span class="required">*</span>
                                    </label>
                                    <input type="number" id="cantidad" class="form-control" min="0">
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="form-actions">
                        <button type="button" class="btn btn-secondary" id="cancelarNuevaSolicitud">
                            <i class="fas fa-times"></i> Cancelar
                        </button>
                        <button type="button" class="btn btn-info" id="limpiarFormularioSolicitud">
                            <i class="fas fa-undo-alt"></i> Limpiar
                        </button>
                        <button type="button" class="btn btn-primary" id="btnGuardarSolicitud">
                            <i class="fas fa-save"></i> Guardar
                        </button>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<!-- Modal de Búsqueda de Usuarios -->
<div class="modal-custom" id="modalBusquedaEmpleadosSolicitudes">
    <div class="modal-content-custom" style="max-width: 700px;">
        <div class="modal-header-custom">
            <h3><i class="fas fa-users"></i> Buscar Empleado</h3>
            <button class="modal-close-custom" id="closeModalBusquedaEmpleadosSolicitudes">&times;</button>
        </div>
        <div class="modal-body-custom">
            <div class="form-group mb-3">
                <div class="input-with-icon">
                    <i class="fas fa-search"></i>
                    <input type="text" id="buscadorEmpleadosSolicitudesInput" class="form-control" placeholder="Buscar por usuario o nombre...">
                </div>
            </div>
            <div class="table-responsive" style="max-height: 400px; overflow-y: auto;">
                <table class="config-table" id="tablaEmpleadosSolicitudes">
                    <thead>
                        <tr>
                            <th>USUARIO</th>
                            <th>NOMBRE</th>
                            <th style="width: 80px;">SELECCIONAR</th>
                        </tr>
                    </thead>
                    <tbody id="empleadosBusquedaListSolicitudes"> <!-- ✅ Este ID debe coincidir con el JS -->
                        <tr>
                            <td colspan="3" class="text-center py-4">Cargando...</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
        <div class="modal-footer-custom">
            <button class="btn btn-secondary" id="cancelarBusquedaEmpleadosSolicitudes">Cerrar</button>
        </div>
    </div>
</div>

<!-- Modal de Búsqueda de Usuarios -->
<div class="modal-custom" id="modalBusquedaUsuariosSolicitud">
    <div class="modal-content-custom" style="max-width: 700px;">
        <div class="modal-header-custom">
            <h3><i class="fas fa-users"></i> Buscar Usuario</h3>
            <button class="modal-close-custom" id="closeModalBusquedaUsuariosSolicitud">&times;</button>
        </div>
        <div class="modal-body-custom">
            <div class="form-group mb-3">
                <div class="input-with-icon">
                    <i class="fas fa-search"></i>
                    <input type="text" id="buscadorUsuariosSolicitud" class="form-control" placeholder="Buscar por usuario o nombre...">
                </div>
            </div>
            <div class="table-responsive" style="max-height: 400px; overflow-y: auto;">
                <table class="config-table" id="tablaUsuariosSolicitud">
                    <thead>
                        <tr>
                            <th>USUARIO</th>
                            <th>NOMBRE</th>
                            <th>ROL</th>
                            <th style="width: 80px;">SELECCIONAR</th>
                        </tr>
                    </thead>
                    <tbody id="usuariosBusquedaListSolicitudBody">
                        <tr>
                            <td colspan="4" class="text-center py-4">Cargando...</td< /tr>
                    </tbody>
                </table>
            </div>
        </div>
        <div class="modal-footer-custom">
            <button class="btn btn-secondary" id="cancelarBusquedaUsuariosSolicitud">Cerrar</button>
        </div>
    </div>
</div>

<!-- Modal de Búsqueda de Tipos de Permiso -->
<div class="modal-custom" id="modalBusquedaPermisosSolicitud">
    <div class="modal-content-custom" style="max-width: 700px;">
        <div class="modal-header-custom">
            <h3><i class="fas fa-tags"></i> Buscar Tipo de Permiso</h3>
            <button class="modal-close-custom" id="closeModalBusquedaPermisosSolicitud">&times;</button>
        </div>
        <div class="modal-body-custom">
            <div class="form-group mb-3">
                <div class="input-with-icon">
                    <i class="fas fa-search"></i>
                    <input type="text" id="buscadorPermisosSolicitud" class="form-control" placeholder="Buscar por clave o nombre...">
                </div>
            </div>
            <div class="table-responsive" style="max-height: 400px; overflow-y: auto;">
                <table class="config-table" id="tablaPermisosSolicitud">
                    <thead>
                        <tr>
                            <th>CLAVE</th>
                            <th>NOMBRE</th>
                            <th style="width: 80px;">SELECCIONAR</th>
                        </tr>
                    </thead>
                    <tbody id="permisosBusquedaListSolicitud">
                        <tr>
                            <td colspan="3" class="text-center py-4">Cargando...</td< /tr>
                    </tbody>
                </table>
            </div>
        </div>
        <div class="modal-footer-custom">
            <button class="btn btn-secondary" id="cancelarBusquedaPermisosSolicitud">Cerrar</button>
        </div>
    </div>
</div>

<!-- Loading -->
<div id="solicitudesLoading" class="loading-area" style="display: none;">
    <div class="loading-content">
        <div class="spinner-custom"></div>
        <p class="loading-text">Cargando información...</p>
    </div>
</div>