<div class="tiempo-extra-container">
    <div class="form-card">
        <div class="card-header-global">
            <div class="card-header-content">
                <div class="card-header-icon">
                    <i class="fas fa-clock"></i>
                </div>
                <div class="card-header-text">
                    <h2>Administrar Tiempo Extra</h2>
                    <p><i class="fas fa-calendar-alt"></i> Consulta y gestión de horas extras por período</p>
                </div>
            </div>
            <button class="btn-back" onclick="window.goBackToAsistenciaGrid()">
                <i class="fas fa-arrow-left"></i>
                <span>Volver</span>
            </button>
        </div>

        <div class="card-body">
            <!-- Botones de acción masiva (opcional) -->
            <div class="filtros-card mb-4" id="accionesMasivas" style="display: none;">
                <div class="d-flex gap-2">
                    <button type="button" class="btn btn-success" id="btnAutorizarTodo">
                        <i class="fas fa-thumbs-up"></i> Autorizar todo
                    </button>
                    <button type="button" class="btn btn-danger" id="btnRechazarTodo">
                        <i class="fas fa-times"></i> Rechazar todo
                    </button>
                </div>
            </div>

            <!-- Filtros -->
            <div class="filtros-card mb-4">
                <div class="form-grid grid-cols-4">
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
                    <button type="button" class="btn btn-success" onclick="window.exportarTiempoExtraExcel()">
                        <i class="fas fa-file-excel me-1"></i> Excel
                    </button>
                    <button type="button" class="btn btn-danger" onclick="window.exportarTiempoExtraPDF()">
                        <i class="fas fa-file-pdf me-1"></i> PDF
                    </button>
                </div>
                <button type="button" class="btn-nuevo" id="btnNuevoTiempoExtra">
                    <i class="fas fa-plus"></i> Nuevo Tiempo Extra
                </button>
            </div>
            <!-- Tabla de resultados -->
            <div class="table-responsive">
                <table class="config-table" id="tablaTiempoExtra">
                    <thead>
                        <tr>
                            <th>USUARIO</th>
                            <th>NOMBRE</th>
                            <th>AGRUPACIÓN</th>
                            <th>FECHA</th>
                            <th>T. EXTRA REAL</th>
                            <th>HORA(S) EXTRA</th>
                            <th>T. EXTRA DOBLE</th>
                            <th>T. EXTRA TRIPLE</th>
                            <th>STATUS</th>
                            <th>ACCIONES</th>
                    </thead>
                    <tbody id="load_data">
                        <tr>
                            <td colspan="10" class="text-center py-5">
                                <i class="fas fa-info-circle fa-3x text-muted mb-3"></i>
                                <p class="text-muted">Seleccione fechas y presione buscar para ver los registros de tiempo extra</p>
                            </td
                                </tr>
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

<!-- Template para Nuevo Tiempo Extra -->
<template id="nuevoTiempoExtraTemplate">
    <div class="form-container">
        <div class="form-card">
            <div class="card-header-global">
                <div class="card-header-content">
                    <div class="card-header-icon">
                        <i class="fas fa-clock"></i>
                    </div>
                    <div class="card-header-text">
                        <h2 id="tituloPagina">Nuevo Tiempo Extra</h2>
                        <p>
                            <i class="fas fa-plus-circle"></i>
                            <span id="subtituloPagina">Registrar horas extras para usuario</span>
                        </p>
                    </div>
                </div>
                <button class="btn-back" id="backToTiempoExtraFromTemplate">
                    <i class="fas fa-arrow-left"></i>
                    <span>Volver</span>
                </button>
            </div>

            <div class="card-body">
                <div id="formNuevoTiempoExtra">
                    @csrf
                    <input type="hidden" id="idTiempoExtra" name="idTiempoExtra" value="0">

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
                                    <label for="usuarioTiempoExtra">
                                        Usuario <span class="required">*</span>
                                    </label>
                                    <div class="input-group">
                                        <select id="usuarioTiempoExtra" class="form-control" style="width: 80%;">
                                            <option value="">Cargando usuarios...</option>
                                        </select>
                                        <button type="button" class="btn btn-warning" id="btnBuscarUsuarioTiempoExtra" style="margin-left: 10px;">
                                            <i class="fas fa-search"></i> Buscar
                                        </button>
                                    </div>
                                </div>
                                <div class="form-group">
                                    <label>Nombre del empleado</label>
                                    <div class="info-box" id="nombreEmpleadoTiempoExtra">
                                        <i class="fas fa-user-circle"></i> Seleccione un usuario
                                    </div>
                                    <input type="hidden" id="idPersonaTiempoExtra" value="">
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- SECCIÓN 2: DATOS DEL TIEMPO EXTRA -->
                    <div class="folder-section">
                        <div class="folder-header" onclick="toggleFormSection('tiempoextra')">
                            <div class="folder-title">
                                <i class="fas fa-clock"></i>
                                <h3>DATOS DEL TIEMPO EXTRA</h3>
                            </div>
                            <div class="folder-controls">
                                <i class="fas fa-chevron-down folder-arrow" id="arrow-tiempoextra"></i>
                            </div>
                        </div>
                        <div id="section-tiempoextra" class="section-content">
                            <div class="form-grid grid-cols-2">
                                <div class="form-group">
                                    <label for="fechaTiempoExtra">
                                        Fecha <span class="required">*</span>
                                    </label>
                                    <input type="date" id="fechaTiempoExtra" class="form-control">
                                </div>
                                <div class="form-group">
                                    <label for="tiempoExtra">
                                        Tiempo Extra (HH:MM) <span class="required">*</span>
                                    </label>
                                    <div class="time-group">
                                        <input type="number" id="tiempoExtraHora" class="time-input" min="0" max="23" value="00" placeholder="HH">
                                        <span class="time-separator">:</span>
                                        <input type="number" id="tiempoExtraMinuto" class="time-input" min="0" max="59" value="00" placeholder="MM">
                                        <span class="time-label">HORAS</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="form-actions">
                        <button type="button" class="btn btn-secondary" id="cancelarNuevoTiempoExtra">
                            <i class="fas fa-times"></i> Cancelar
                        </button>
                        <button type="button" class="btn btn-info" id="limpiarFormularioTiempoExtra">
                            <i class="fas fa-undo-alt"></i> Limpiar
                        </button>
                        <button type="button" class="btn btn-primary" id="btnGuardarTiempoExtra">
                            <i class="fas fa-save"></i> Guardar
                        </button>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<!-- Modal de Búsqueda de Usuarios -->
<div class="modal-custom" id="modalBusquedaUsuariosTiempoExtra">
    <div class="modal-content-custom" style="max-width: 700px;">
        <div class="modal-header-custom">
            <h3><i class="fas fa-users"></i> Buscar Usuario</h3>
            <button class="modal-close-custom" id="closeModalBusquedaUsuariosTiempoExtra">&times;</button>
        </div>
        <div class="modal-body-custom">
            <div class="form-group mb-3">
                <div class="input-with-icon">
                    <i class="fas fa-search"></i>
                    <input type="text" id="buscadorUsuariosTiempoExtra" class="form-control" placeholder="Buscar por usuario o nombre...">
                </div>
            </div>
            <div class="table-responsive" style="max-height: 400px; overflow-y: auto;">
                <table class="config-table" id="tablaUsuariosTiempoExtra">
                    <thead>
                        <tr>
                            <th>USUARIO</th>
                            <th>NOMBRE</th>
                            <th>ROL</th>
                            <th style="width: 80px;">SELECCIONAR</th>
                        </tr>
                    </thead>
                    <tbody id="usuariosBusquedaListTiempoExtra">
                        <tr>
                            <td colspan="4" class="text-center py-4">Cargando...</td< /tr>
                    </tbody>
                </table>
            </div>
        </div>
        <div class="modal-footer-custom">
            <button class="btn btn-secondary" id="cancelarBusquedaUsuariosTiempoExtra">Cerrar</button>
        </div>
    </div>
</div>

<!-- Loading -->
<div id="tiempoExtraLoading" class="loading-area" style="display: none;">
    <div class="loading-content">
        <div class="spinner-custom"></div>
        <p class="loading-text">Cargando información...</p>
    </div>
</div>