<div class="incapacidades-container">
    <div class="form-card">
        <div class="card-header-global">
            <div class="card-header-content">
                <div class="card-header-icon">
                    <i class="fas fa-briefcase-medical"></i>
                </div>
                <div class="card-header-text">
                    <h2>Administrar Incapacidades</h2>
                    <p><i class="fas fa-calendar-alt"></i> Consulta y gestión de incapacidades por período</p>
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
                    <button type="button" class="btn btn-success"  onclick="window.exportarIncapacidadesExcel()">
                        <i class="fas fa-file-excel me-1"></i> Excel
                    </button>
                    <button type="button" class="btn btn-danger" onclick="window.exportarIncapacidadesPDF()">
                        <i class="fas fa-file-pdf me-1"></i> PDF
                    </button>
                </div>
                <button type="button" class="btn-nuevo" id="btnNuevaIncapacidad">
                    <i class="fas fa-plus"></i> Nueva Incapacidad
                </button>
            </div>
            <!-- Tabla de resultados -->
            <div class="table-responsive">
                <table class="config-table" id="tablaIncapacidades">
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
                    </thead>
                    <tbody id="load_data">
                        <tr>
                            <td colspan="10" class="text-center py-5">
                                <i class="fas fa-info-circle fa-3x text-muted mb-3"></i>
                                <p class="text-muted">Seleccione fechas y presione buscar para ver las incapacidades</p>
                            </td>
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

<!-- Template para Nueva Incapacidad -->
<template id="nuevaIncapacidadTemplate">
    <div class="form-container">
        <div class="form-card">
            <div class="card-header-global">
                <div class="card-header-content">
                    <div class="card-header-icon">
                        <i class="fas fa-briefcase-medical"></i>
                    </div>
                    <div class="card-header-text">
                        <h2 id="tituloPagina">Nueva Incapacidad</h2>
                        <p>
                            <i class="fas fa-calendar-plus"></i>
                            <span id="subtituloPagina">Registrar incapacidad de usuario</span>
                        </p>
                    </div>
                </div>
                <button class="btn-back" onclick="window.volverAListadoIncapacidades()">
                    <i class="fas fa-arrow-left"></i>
                    <span>Volver</span>
                </button>
            </div>

            <div class="card-body">
                <div id="formNuevaIncapacidad">
                    @csrf
                    <input type="hidden" id="idIncapacidad" name="idIncapacidad" value="0">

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
                                    <label for="usuario">
                                        Usuario <span class="required">*</span>
                                    </label>
                                    <div class="input-group">
                                        <select id="usuario" class="form-control">
                                            <option value="">Cargando usuarios...</option>
                                        </select>
                                        <button type="button" class="btn btn-warning" id="btnBuscarUsuario" style="margin-left: 10px;">
                                            <i class="fas fa-search"></i> Buscar
                                        </button>
                                    </div>
                                </div>
                                <div class="form-group">
                                    <label>Nombre del empleado</label>
                                    <div class="info-box" id="nombreEmpleado">
                                        <i class="fas fa-user-circle"></i> Seleccione un usuario
                                    </div>
                                    <input type="hidden" id="idPersona" value="">
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- SECCIÓN 2: DATOS DE INCAPACIDAD -->
                    <div class="folder-section">
                        <div class="folder-header" onclick="toggleFormSection('incapacidad')">
                            <div class="folder-title">
                                <i class="fas fa-notes-medical"></i>
                                <h3>DATOS DE INCAPACIDAD</h3>
                            </div>
                            <div class="folder-controls">
                                <i class="fas fa-chevron-down folder-arrow" id="arrow-incapacidad"></i>
                            </div>
                        </div>
                        <div id="section-incapacidad" class="section-content">
                            <div class="form-grid grid-cols-3">
                                <div class="form-group">
                                    <label for="folio">
                                        Folio <span class="required">*</span>
                                    </label>
                                    <input type="text" id="folio" class="form-control" placeholder="Ingrese el folio">
                                </div>
                                <div class="form-group">
                                    <label for="tipoIncapacidad">
                                        Tipo de incapacidad <span class="required">*</span>
                                    </label>
                                    <div class="input-group">
                                        <select id="tipoIncapacidad" class="form-control">
                                            <option value="">CARGANDO...</option>
                                        </select>
                                    </div>
                                </div>
                                <div class="form-group">
                                    <label>Nombre de la incapacidad</label>
                                    <div class="info-box" id="nombreIncapacidad">
                                        <i class="fas fa-stethoscope"></i> Seleccione un tipo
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
                                <h3>PERÍODO DE INCAPACIDAD</h3>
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
                        <button type="button" class="btn btn-secondary" id="cancelarNuevaIncapacidad">
                            <i class="fas fa-times"></i> Cancelar
                        </button>
                        <button type="button" class="btn btn-info" id="limpiarFormularioIncapacidad">
                            <i class="fas fa-undo-alt"></i> Limpiar
                        </button>
                        <button type="button" class="btn btn-primary" id="btnGuardarIncapacidad">
                            <i class="fas fa-save"></i> Guardar
                        </button>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<!-- Loading -->
<div id="incapacidadesLoading" class="loading-area" style="display: none;">
    <div class="loading-content">
        <div class="spinner-custom"></div>
        <p class="loading-text">Cargando información...</p>
    </div>
</div>