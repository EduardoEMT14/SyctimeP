<div class="comedor-container">
    <div class="form-card">
        <div class="card-header-global">
            <div class="card-header-content">
                <div class="card-header-icon">
                    <i class="fas fa-utensils"></i>
                </div>
                <div class="card-header-text">
                    <h2>Administrar Comedor</h2>
                    <p><i class="fas fa-clock"></i> Consulta de tiempos de comedor por período</p>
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
            <div class="d-flex justify-content-between align-items-center mb-4">
                <div class="btn-group" role="group">
                    <button type="button" class="btn btn-success" onclick="window.exportarComedorExcel()">
                        <i class="fas fa-file-excel me-1"></i> Excel
                    </button>
                    <button type="button" class="btn btn-danger" onclick="window.exportarComedorPDF()">
                        <i class="fas fa-file-pdf me-1"></i> PDF
                    </button>
                </div>
                <button type="button" class="btn-nuevo" id="btnNuevoComedor">
                    <i class="fas fa-plus"></i> Nuevo Tiempo Comedor
                </button>
            </div>
            <!-- Tabla de resultados -->
            <div class="table-responsive">
                <table class="config-table" id="tablaComedor">
                    <thead>
                        <tr>
                            <th>USUARIO</th>
                            <th>NOMBRE</th>
                            <th>AGRUPACIÓN</th>
                            <th>FECHA</th>
                            <th>ENTRADA</th>
                            <th>SALIDA</th>
                            <th>ESTATUS</th>
                            <th>TIEMPO COMIDA</th>
                            <th>TIEMPO TURNO</th>
                            <th>DIFERENCIA</th>
                            <th>ESTATUS DIF.</th>
                    </thead>
                    <tbody id="load_data">
                        <tr>
                            <td colspan="11" class="text-center py-5">
                                <i class="fas fa-info-circle fa-3x text-muted mb-3"></i>
                                <p class="text-muted">Seleccione fechas y presione buscar para ver los registros de comedor</p>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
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

<!-- Template para Nuevo Tiempo Comedor -->
<template id="nuevoComedorTemplate">
    <div class="form-container">
        <div class="form-card">
            <div class="card-header-global">
                <div class="card-header-content">
                    <div class="card-header-icon">
                        <i class="fas fa-utensils"></i>
                    </div>
                    <div class="card-header-text">
                        <h2 id="tituloPagina">Nuevo Tiempo Comedor</h2>
                        <p>
                            <i class="fas fa-clock"></i>
                            <span id="subtituloPagina">Registrar tiempo de comedor para usuario</span>
                        </p>
                    </div>
                </div>
                <button class="btn-back" id="backToComedorFromTemplate2">
                    <i class="fas fa-arrow-left"></i>
                    <span>Volver</span>
                </button>
            </div>

            <div class="card-body">
                <div id="formNuevoComedor">
                    @csrf
                    <input type="hidden" id="idComedor" name="idComedor" value="0">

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
                                        <select id="usuarioComedor" class="form-control" style="width: 80%;">
                                            <option value="">Cargando usuarios...</option>
                                        </select>
                                        <button type="button" class="btn btn-warning" id="btnBuscarUsuarioComedor" style="margin-left: 10px;">
                                            <i class="fas fa-search"></i> Buscar
                                        </button>
                                    </div>
                                </div>
                                <div class="form-group">
                                    <label>Nombre del empleado</label>
                                    <div class="info-box" id="nombreEmpleadoComedor">
                                        <i class="fas fa-user-circle"></i> Seleccione un usuario
                                    </div>
                                    <input type="hidden" id="idPersonaComedor" value="">
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- SECCIÓN 2: DATOS DEL COMEDOR -->
                    <div class="folder-section">
                        <div class="folder-header" onclick="toggleFormSection('comedor')">
                            <div class="folder-title">
                                <i class="fas fa-utensils"></i>
                                <h3>DATOS DEL COMEDOR</h3>
                            </div>
                            <div class="folder-controls">
                                <i class="fas fa-chevron-down folder-arrow" id="arrow-comedor"></i>
                            </div>
                        </div>
                        <div id="section-comedor" class="section-content">
                            <div class="form-grid grid-cols-2">
                                <div class="form-group">
                                    <label for="fecha">
                                        Fecha <span class="required">*</span>
                                    </label>
                                    <input type="date" id="fechaComedor" class="form-control">
                                </div>
                                <div class="form-group">
                                    <label>&nbsp;</label>
                                    <div></div>
                                </div>
                                <div class="form-group">
                                    <label for="entradaHoraComedor">
                                        Entrada <span class="required">*</span>
                                    </label>
                                    <div class="time-group">
                                        <input type="number" id="entradaHoraComedor" class="time-input" min="0" max="23" value="00" placeholder="HH">
                                        <span class="time-separator">:</span>
                                        <input type="number" id="entradaMinutoComedor" class="time-input" min="0" max="59" value="00" placeholder="MM">
                                        <span class="time-label">HRS</span>
                                    </div>
                                </div>
                                <div class="form-group">
                                    <label for="salidaHoraComedor">
                                        Salida <span class="required">*</span>
                                    </label>
                                    <div class="time-group">
                                        <input type="number" id="salidaHoraComedor" class="time-input" min="0" max="23" value="00" placeholder="HH">
                                        <span class="time-separator">:</span>
                                        <input type="number" id="salidaMinutoComedor" class="time-input" min="0" max="59" value="00" placeholder="MM">
                                        <span class="time-label">HRS</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="form-actions">
                        <button type="button" class="btn btn-secondary" id="cancelarNuevoComedor">
                            <i class="fas fa-times"></i> Cancelar
                        </button>
                        <button type="button" class="btn btn-info" id="limpiarFormularioComedor">
                            <i class="fas fa-undo-alt"></i> Limpiar
                        </button>
                        <button type="button" class="btn btn-primary" id="btnGuardarComedor">
                            <i class="fas fa-save"></i> Guardar
                        </button>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <!-- Modal de Búsqueda de Usuarios -->
    <div class="modal-custom" id="modalBusquedaUsuariosComedor">
        <div class="modal-content-custom" style="max-width: 700px;">
            <div class="modal-header-custom">
                <h3><i class="fas fa-users"></i> Buscar Usuario</h3>
                <button class="modal-close-custom" id="closeModalBusquedaUsuariosComedor">&times;</button>
            </div>
            <div class="modal-body-custom">
                <div class="form-group mb-3">
                    <div class="input-with-icon">
                        <i class="fas fa-search"></i>
                        <input type="text" id="buscadorUsuariosComedor" class="form-control" placeholder="Buscar por usuario o nombre...">
                    </div>
                </div>
                <div class="table-responsive" style="max-height: 400px; overflow-y: auto;">
                    <table class="config-table" id="tablaUsuariosComedor">
                        <thead>
                            <tr>
                                <th>USUARIO</th>
                                <th>NOMBRE</th>
                                <th style="width: 80px;">SELECCIONAR</th>
                            </tr>
                        </thead>
                        <tbody id="usuariosBusquedaListComedor">
                            <tr>
                                <td colspan="4" class="text-center py-4">Cargando...</td〉
                                        </tbody>
                    </table>
                </div>
            </div>
            <div class="modal-footer-custom">
                <button class="btn btn-secondary" id="cancelarBusquedaUsuariosComedor">Cerrar</button>
            </div>
        </div>
    </div>
</template>


<!-- Loading -->
<div id="comedorLoading" class="loading-area" style="display: none;">
    <div class="loading-content">
        <div class="spinner-custom"></div>
        <p class="loading-text">Cargando información...</p>
    </div>
</div>