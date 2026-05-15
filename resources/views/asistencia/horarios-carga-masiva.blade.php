{{-- Carga Masiva de Horarios --}}
<div class="catalogos-container">
    <div class="form-card">
        <div class="card-header-global">
            <div class="card-header-content">
                <div class="card-header-icon">
                    <i class="fas fa-calendar-alt"></i>
                </div>
                <div class="card-header-text">
                    <h2>Carga Masiva de Horarios</h2>
                    <p><i class="fas fa-upload"></i> Sube archivo CSV o pega datos de horarios</p>
                </div>
            </div>
            <button class="btn-back" onclick="window.goBackToAsistenciaGrid()">
                <i class="fas fa-arrow-left"></i>
                <span>Volver</span>
            </button>
        </div>

        <div class="card-body">
            <div class="alert alert-info mb-4">
                <i class="fas fa-info-circle me-2"></i>
                <strong>Información:</strong> Puedes cargar horarios de dos formas:
                <div class="d-flex gap-3 flex-wrap mt-2">
                    <small><i class="fas fa-file-csv text-success me-1"></i> Subir archivo CSV (Máx. 5MB)</small>
                    <small><i class="fas fa-paste text-info me-1"></i> Copiar y pegar directamente desde Excel/CSV</small>
                </div>
            </div>

            <div class="d-flex gap-2 mb-4">
                <button class="btn btn-primary" id="horarios-carga-btnExcel">
                    <i class="fas fa-file-csv me-2"></i> Subir Archivo CSV
                </button>
                <button class="btn btn-info" id="horarios-carga-btnPegar">
                    <i class="fas fa-paste me-2"></i> Copiar y Pegar
                </button>
            </div>

            <!-- SECCIÓN 1: Subir Archivo -->
            <div id="horarios-carga-metodoExcel" class="carga-section">
                <form action="#" method="post" id="horarios-carga-frmCarga" autocomplete="off" enctype="multipart/form-data">
                    @csrf
                    <div class="form-grid">
                        <div class="col-span-12">
                            <div class="form-group">
                                <label for="horarios-carga-excelInput">
                                    Archivo CSV <span class="required">*</span>
                                    <small class="text-muted d-block fw-normal">Formato: .csv (Máx. 5MB) - Separado por comas</small>
                                </label>

                                <div class="file-upload-wrapper">
                                    <input type="file" name="archivo" id="horarios-carga-excelInput" class="file-upload-input" accept=".csv" required>
                                    <div class="file-upload-info" id="horarios-carga-fileInfo">
                                        <i class="fas fa-cloud-upload-alt"></i>
                                        <span>Arrastra tu archivo CSV o haz clic para seleccionar</span>
                                    </div>
                                </div>
                                <div id="horarios-carga-fileDetails" class="file-details" style="display: none;">
                                    <i class="fas fa-file-csv text-success"></i>
                                    <span id="horarios-carga-fileName"></span>
                                    <span id="horarios-carga-fileSize" class="text-muted ms-2"></span>
                                    <button type="button" class="btn-remove-file" id="horarios-carga-removeFile" title="Quitar archivo">
                                        <i class="fas fa-times"></i>
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div class="template-section">
                            <div class="template-card">
                                <div class="template-content">
                                    <div class="template-info">
                                        <div class="template-icon">
                                            <i class="fas fa-file-csv"></i>
                                        </div>
                                        <div class="template-text">
                                            <div class="template-title">
                                                <strong>¿No tienes la plantilla?</strong>
                                                <span class="template-badge">Formato oficial CSV</span>
                                            </div>
                                            <p class="template-description">
                                                Descarga nuestro formato de ejemplo con los campos predefinidos para horarios
                                            </p>
                                            <div class="template-features">
                                                <span class="template-feature"><i class="fas fa-check-circle"></i> Nombre Horario *</span>
                                                <span class="template-feature"><i class="fas fa-check-circle"></i> Hora Entrada *</span>
                                                <span class="template-feature"><i class="fas fa-check-circle"></i> Hora Salida *</span>
                                                <span class="template-feature"><i class="fas fa-check-circle"></i> Tolerancia</span>
                                                <span class="template-feature"><i class="fas fa-check-circle"></i> Redondeo</span>
                                                <span class="template-feature"><i class="fas fa-check-circle"></i> Hora Comida</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div class="template-actions">
                                        <button type="button" class="btn-template btn-template-primary" id="horarios-carga-btnDescargarPlantilla">
                                            <i class="fas fa-download"></i> Descargar Plantilla CSV
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div class="col-span-12">
                            <div class="form-actions mt-0 pt-0 border-0">
                                <button type="button" class="btn btn-secondary" id="horarios-carga-btnCancelarExcel">
                                    <i class="fas fa-times"></i> Cancelar
                                </button>
                                <button type="button" class="btn btn-primary" id="horarios-carga-btnProcesarExcel">
                                    <i class="fas fa-upload"></i> Procesar Archivo CSV
                                </button>
                            </div>
                        </div>
                    </div>
                </form>
            </div>

            <!-- SECCIÓN 2: Copiar y Pegar -->
            <div id="horarios-carga-metodoCopypaste" class="carga-section" style="display: none;">
                <div class="form-group mb-3">
                    <label class="text-secondary text-uppercase small">
                        Datos a cargar <span class="required text-danger">*</span>
                    </label>
                    <small class="text-muted d-block mb-2">
                        Copia y pega tus datos directamente en la tabla (formato CSV o desde Excel)
                    </small>
                </div>

                <div class="table-excel-container mb-3">
                    <div class="d-flex justify-content-between align-items-center p-3 bg-submenu border-bottom">
                        <div>
                            <span class="badge bg-primary" id="horarios-carga-selectedCount">
                                <i class="fas fa-check-circle me-1"></i>
                                0 seleccionadas
                            </span>
                        </div>
                        <div class="d-flex gap-2">
                            <button type="button" class="btn btn-sm btn-accent" id="horarios-carga-btnAgregarFila">
                                <i class="fas fa-plus me-1"></i> Agregar fila
                            </button>
                            <button type="button" class="btn btn-sm btn-accent" id="horarios-carga-btnEliminarSeleccionadas">
                                <i class="fas fa-trash-alt me-1"></i> Eliminar seleccionadas
                            </button>
                            <button type="button" class="btn btn-sm btn-accent" id="horarios-carga-btnEliminarTodas">
                                <i class="fas fa-trash me-1"></i> Eliminar todas
                            </button>
                        </div>
                    </div>

                    <div class="table-responsive" style="max-height: 500px; overflow-x: auto;">
                        <table class="table-excel mb-0" style="min-width: 1400px;">
                            <thead class="table-light sticky-top bg-card">
                                <tr>
                                    <th class="text-center" style="width: 40px;">
                                        <input type="checkbox" id="horarios-carga-selectAll" class="cell-checkbox">
                                    </th>
                                    <th style="min-width: 150px;">Nombre Horario <span class="required text-danger">*</span></th>
                                    <th style="min-width: 120px;">Hora Entrada <span class="required text-danger">*</span></th>
                                    <th style="min-width: 120px;">Hora Salida <span class="required text-danger">*</span></th>
                                    <th style="min-width: 120px;">Tiene Tolerancia</th>
                                    <th style="min-width: 120px;">Tiempo Tolerancia (min)</th>
                                    <th style="min-width: 120px;">Tiene Tiempo Extra</th>
                                    <th style="min-width: 120px;">Tiempo Redondeo (min)</th>
                                    <th style="min-width: 120px;">Tiene Hora Comida</th>
                                    <th style="min-width: 120px;">Inicio Comida</th>
                                    <th style="min-width: 120px;">Fin Comida</th>
                                    <th style="min-width: 120px;">Tiempo Comida (min)</th>
                                </tr>
                            </thead>
                            <tbody id="horarios-carga-pasteTableBody">
                            </tbody>
                        </table>
                    </div>

                    <div class="d-flex justify-content-between align-items-center p-3 bg-submenu border-top">
                        <span>
                            <i class="fas fa-table me-1"></i>
                            <span class="fw-semibold" id="horarios-carga-totalRows">1</span> filas cargadas
                        </span>
                        <span>
                            <i class="fas fa-info-circle me-1"></i>
                            Presiona Tab para navegar entre celdas
                        </span>
                    </div>
                </div>

                <div class="form-actions border-0 pt-0">
                    <button type="button" class="btn btn-secondary" id="horarios-carga-btnCancelarPegar">
                        <i class="fas fa-times"></i> Cancelar
                    </button>
                    <button type="button" class="btn btn-warning" id="horarios-carga-btnLimpiarTodo">
                        <i class="fas fa-undo-alt"></i> Limpiar Todo
                    </button>
                    <button type="button" class="btn btn-primary" id="horarios-carga-btnProcesarPegar">
                        <i class="fas fa-upload"></i> Procesar Carga
                    </button>
                </div>
            </div>

            <div id="horarios-carga-loadingArea" class="loading-area" style="display: none;">
                <div class="loading-content">
                    <div class="spinner-custom"></div>
                    <p class="loading-text" id="horarios-carga-loadingText">Procesando horarios, por favor espere...</p>
                </div>
            </div>
        </div>
    </div>

    <div id="modalResultadosHorarios" class="modal-overlay" style="display: none;">
        <div class="modal-container">
            <div class="modal-header">
                <h2><i class="fas fa-chart-bar"></i> Reporte de Carga Masiva de Horarios</h2>
                <button class="modal-close-btn">×</button>
            </div>
            <div class="modal-body">
                <div class="stats-cards">
                    <div class="stat-card success">
                        <div class="stat-number" id="resExitosos">0</div>
                        <div class="stat-label">✓ Horarios Exitosos</div>
                    </div>
                    <div class="stat-card error">
                        <div class="stat-number" id="resErrores">0</div>
                        <div class="stat-label">✗ Horarios con Error</div>
                    </div>
                    <div class="stat-card total">
                        <div class="stat-number" id="resTotal">0</div>
                        <div class="stat-label">📋 Total Procesados</div>
                    </div>
                </div>
                <div class="progress-bar-container">
                    <div class="progress-bar-success" id="progressExito" style="width: 0%"></div>
                    <div class="progress-bar-error" id="progressError" style="width: 0%"></div>
                </div>
                <div class="legend">
                    <span><span class="legend-color success"></span> <span id="porcExito">0</span>% Éxito</span>
                    <span><span class="legend-color error"></span> <span id="porcError">0</span>% Error</span>
                </div>
                <div class="resultados-tabla">
                    <table>
                        <thead>
                            <tr>
                                <th>#</th>
                                <th>Nombre Horario</th>
                                <th>Hora Entrada</th>
                                <th>Hora Salida</th>
                                <th>Estado</th>
                                <th>Mensaje</th>
                            </tr>
                        </thead>
                        <tbody id="resTablaBody"></tbody>
                    </table>
                </div>
            </div>
            <div class="modal-footer">
                <button class="btn btn-primary" id="cerrarModalResultados">Cerrar</button>
            </div>
        </div>
    </div>
</div>