<div class="retardos-container">
    <div class="form-card">
        <div class="card-header-global">
            <div class="card-header-content">
                <div class="card-header-icon">
                    <i class="fas fa-hourglass-half"></i>
                </div>
                <div class="card-header-text">
                    <h2>Retardos de los Usuarios</h2>
                    <p><i class="fas fa-calendar-alt"></i> Consulta de retardos por período</p>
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

            <!-- Barra de herramientas con botones de exportación -->
            <div class="d-flex justify-content-between align-items-center mb-4">
                <div class="btn-group" role="group">
                    <button type="button" class="btn btn-success" onclick="window.exportarRetardosExcel()">
                        <i class="fas fa-file-excel me-1"></i> Excel
                    </button>
                    <button type="button" class="btn btn-danger" onclick="window.exportarRetardosPDF()">
                        <i class="fas fa-file-pdf me-1"></i> PDF
                    </button>
                </div>
            </div>

            <!-- Tabla de resultados -->
            <div class="table-responsive">
                <table class="config-table" id="tablaRetardos">
                    <thead>
                        <tr>
                            <th>USUARIO</th>
                            <th>NOMBRE</th>
                            <th>AGRUPACIÓN</th>
                            <th>FECHA</th>
                            <th>ENTRADA</th>
                            <th>TIEMPO RETARDO</th>
                            <th>JUSTIFICACIÓN</th>
                            <th>ACCIONES</th>
                        </tr>
                    </thead>
                    <tbody id="load_data">
                        <tr>
                            <td colspan="9" class="text-center py-5">
                                <i class="fas fa-info-circle fa-3x text-muted mb-3"></i>
                                <p class="text-muted">Seleccione fechas y presione buscar para ver los retardos</p>
                            </td
                                ?</tr>
                    </tbody>
                </table>
            </div>
        </div>
    </div>
</div>

<!-- Modal de Justificación -->
<div class="modal-custom" id="modalJustificacionRetardo" style="display: none;">
    <div class="modal-content-custom" style="max-width: 600px;">
        <div class="modal-header-custom">
            <h3><i class="fas fa-file-alt"></i> Justificar Retardo</h3>
            <button class="modal-close-custom" id="closeModalJustificacion">&times;</button>
        </div>
        <div class="modal-body-custom">
            <div class="form-group mb-3">
                <label for="justificacionTexto">Justificación</label>
                <textarea id="justificacionTexto" class="form-control" rows="5" placeholder="Escriba la justificación del retardo..."></textarea>
            </div>
            <div id="infoJustificacion" style="display: none;" class="alert alert-info mt-3">
                <i class="fas fa-info-circle"></i>
                <strong>Información de justificación existente:</strong>
                <p id="justificacionExistente" class="mt-2 mb-0"></p>
                <small id="datosJustificacion" class="text-muted"></small>
            </div>
        </div>
        <div class="modal-footer-custom">
            <button class="btn btn-secondary" id="cancelarJustificacion">Cancelar</button>
            <button class="btn btn-primary" id="guardarJustificacion">Guardar Justificación</button>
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

<!-- Loading -->
<div id="retardosLoading" class="loading-area" style="display: none;">
    <div class="loading-content">
        <div class="spinner-custom"></div>
        <p class="loading-text">Cargando información...</p>
    </div>
</div>