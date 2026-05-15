{{-- resources/views/prenomina/reproceso-prenomina.blade.php --}}
<div class="horarios-container">
    <div class="form-card">
        <!-- Header Global -->
        <div class="card-header-global">
            <div class="card-header-content">
                <div class="card-header-icon">
                    <i class="fas fa-undo-alt"></i>
                </div>
                <div class="card-header-text">
                    <h2>Carga Masiva de Reproceso de Pre Nómina</h2>
                    <p><i class="fas fa-calculator"></i> Sube archivo Excel o pega datos para reprocesar nómina</p>
                </div>
            </div>
            <button class="btn-back" onclick="window.goBackToAsistenciaGrid()">
                <i class="fas fa-arrow-left"></i>
                <span>Volver</span>
            </button>
        </div>

        <div class="card-body">
            <!-- Alert Info -->
            <div class="alert alert-info mb-4">
                <i class="fas fa-info-circle me-2"></i>
                <strong>Información:</strong> Puedes cargar datos de dos formas:
                <div class="d-flex gap-3 flex-wrap mt-2">
                    <small><i class="fas fa-file-excel text-success me-1"></i> Subir archivo Excel (.csv - Máx. 5MB)</small>
                    <small><i class="fas fa-paste text-info me-1"></i> Copiar y pegar directamente desde Excel</small>
                </div>
            </div>

            <!-- Pestañas -->
            <div class="d-flex gap-2 mb-4">
                <button class="btn btn-primary" id="reproceso-btnExcel">
                    <i class="fas fa-file-excel me-2"></i> Subir Archivo
                </button>
                <button class="btn btn-info" id="reproceso-btnPegar">
                    <i class="fas fa-paste me-2"></i> Copiar y Pegar
                </button>
            </div>

            <!-- SECCIÓN 1: Subir Archivo -->
            <div id="reproceso-metodoExcel" class="carga-section">
                <form action="#" method="post" name="frm" id="reproceso-frmCarga" autocomplete="off" enctype="multipart/form-data">
                    @csrf
                    <div class="form-grid">
                        <div class="col-span-12">
                            <div class="form-group">
                                <label for="reproceso-excelInput">
                                    Archivo Excel <span class="required">*</span>
                                    <small class="text-muted d-block fw-normal">Formatos permitidos: .csv (Máx. 5MB)</small>
                                </label>

                                <div class="file-upload-wrapper">
                                    <input type="file"
                                        name="archivo"
                                        id="reproceso-excelInput"
                                        class="file-upload-input"
                                        accept=".xlsx,.xls,.csv"
                                        required>
                                    <div class="file-upload-info" id="reproceso-fileInfo">
                                        <i class="fas fa-cloud-upload-alt"></i>
                                        <span>Arrastra tu archivo o haz clic para seleccionar</span>
                                    </div>
                                </div>

                                <div id="reproceso-fileDetails" class="file-details" style="display: none;">
                                    <i class="fas fa-file-excel text-success"></i>
                                    <span id="reproceso-fileName"></span>
                                    <span id="reproceso-fileSize" class="text-muted ms-2"></span>
                                    <button type="button" class="btn-remove-file" id="reproceso-removeFile" title="Quitar archivo">
                                        <i class="fas fa-times"></i>
                                    </button>
                                </div>
                            </div>
                        </div>

                        <!-- Plantilla de ejemplo -->
                        <div class="template-section">
                            <div class="template-card">
                                <div class="template-content">
                                    <div class="template-info">
                                        <div class="template-icon">
                                            <i class="fas fa-file-excel"></i>
                                        </div>
                                        <div class="template-text">
                                            <div class="template-title">
                                                <strong>¿No tienes la plantilla?</strong>
                                                <span class="template-badge">Formato oficial</span>
                                            </div>
                                            <p class="template-description">
                                                Descarga nuestro formato de ejemplo con los campos predefinidos para reproceso de nómina
                                            </p>
                                            <div class="template-features">
                                                <span class="template-feature"><i class="fas fa-check-circle"></i> Empleado</span>
                                                <span class="template-feature"><i class="fas fa-check-circle"></i> Fecha Inicio</span>
                                                <span class="template-feature"><i class="fas fa-check-circle"></i> Fecha Fin</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div class="template-actions">
                                        <button type="button" class="btn-template btn-template-primary" id="reproceso-btnDescargarPlantilla">
                                            <i class="fas fa-download"></i> Descargar Plantilla
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div class="col-span-12">
                            <div class="form-actions mt-0 pt-0 border-0">
                                <button type="button" class="btn btn-secondary" id="reproceso-btnCancelarExcel">
                                    <i class="fas fa-times"></i> Cancelar
                                </button>
                                <button type="button" class="btn btn-primary" id="reproceso-btnProcesarExcel">
                                    <i class="fas fa-upload"></i> Procesar Archivo
                                </button>
                            </div>
                        </div>
                    </div>
                </form>
            </div>

            <!-- SECCIÓN 2: Copiar y Pegar -->
            <div id="reproceso-metodoCopypaste" class="carga-section" style="display: none;">
                <div class="alert alert-danger mb-3">
                    <i class="fas fa-exclamation-triangle me-2"></i>
                    <strong>Importante:</strong> Este proceso recalculará la nómina para los empleados y período seleccionados. Los registros existentes serán sobrescritos.
                </div>

                <div class="form-group mb-3">
                    <label class="text-secondary text-uppercase small">
                        Datos a cargar <span class="required text-danger">*</span>
                    </label>
                    <small class="text-muted d-block mb-2">
                        Copia y pega tus datos directamente en la tabla
                    </small>
                </div>

                <div class="table-excel-container mb-3">
                    <div class="d-flex justify-content-between align-items-center p-3 bg-submenu border-bottom">
                        <div>
                            <span class="badge bg-primary" id="reproceso-selectedCount">
                                <i class="fas fa-check-circle me-1"></i>
                                0 seleccionadas
                            </span>
                        </div>
                        <div class="d-flex gap-2">
                            <button type="button" class="btn btn-sm btn-accent" id="reproceso-btnAgregarFila">
                                <i class="fas fa-plus me-1"></i> Agregar fila
                            </button>
                            <button type="button" class="btn btn-sm btn-accent" id="reproceso-btnEliminarSeleccionadas">
                                <i class="fas fa-trash-alt me-1"></i> Eliminar seleccionadas
                            </button>
                            <button type="button" class="btn btn-sm btn-accent" id="reproceso-btnEliminarTodas">
                                <i class="fas fa-trash me-1"></i> Eliminar todas
                            </button>
                        </div>
                    </div>

                    <div class="table-responsive" style="max-height: 350px;">
                        <table class="table-excel mb-0" style="min-width: 800px;">
                            <thead class="table-light sticky-top bg-card">
                                <tr>
                                    <th class="text-center" style="width: 40px;">
                                        <input type="checkbox" id="reproceso-selectAll" class="cell-checkbox">
                                    </th>
                                    <th>Empleado <span class="required text-danger">*</span></th>
                                    <th>Fecha Inicio <span class="required text-danger">*</span></th>
                                    <th>Fecha Fin <span class="required text-danger">*</span></th>
                                </tr>
                            </thead>
                            <tbody id="reproceso-pasteTableBody">
                                <tr>
                                    <td class="text-center">
                                        <input type="checkbox" class="cell-checkbox row-checkbox">
                                    </td>
                                    <td><input type="text" class="cell-input" required></td>
                                    <td><input type="date" class="cell-input" required></td>
                                    <td><input type="date" class="cell-input" required></td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    <div class="d-flex justify-content-between align-items-center p-3 bg-submenu border-top">
                        <span>
                            <i class="fas fa-table me-1"></i>
                            <span class="fw-semibold" id="reproceso-totalRows">1</span> filas cargadas
                        </span>
                        <span>
                            <i class="fas fa-info-circle me-1"></i>
                            Presiona Tab para navegar entre celdas
                        </span>
                    </div>
                </div>

                <div class="form-actions border-0 pt-0">
                    <button type="button" class="btn btn-secondary" id="reproceso-btnCancelarPegar">
                        <i class="fas fa-times"></i> Cancelar
                    </button>
                    <button type="button" class="btn btn-info" id="reproceso-btnLimpiarTodo">
                        <i class="fas fa-undo-alt"></i> Limpiar
                    </button>
                    <button type="button" class="btn btn-primary" id="reproceso-btnProcesarPegar">
                        <i class="fas fa-upload"></i> Procesar Carga
                    </button>
                </div>
            </div>

            <!-- Loading Area -->
            <div id="reproceso-loadingArea" class="loading-area" style="display: none;">
                <div class="loading-content">
                    <div class="spinner-custom"></div>
                    <p class="loading-text" id="reproceso-loadingText">Procesando reproceso de nómina, por favor espere...</p>
                </div>
            </div>
        </div>
    </div>
</div>

<!-- Modal de resultado -->
<div class="modal-custom" id="reproceso-modalResultado" style="display: none;">
    <div class="modal-content-custom" style="max-width: 500px; width: 90%;">
        <div class="modal-header-custom">
            <h3>Resultado del reproceso</h3>
            <button class="modal-close-custom" id="reproceso-closeModalResultado">&times;</button>
        </div>
        <div class="modal-body-custom" id="reproceso-resultadoContent"></div>
        <div class="modal-footer-custom">
            <button class="btn btn-primary" id="reproceso-cerrarResultado">Aceptar</button>
        </div>
    </div>
</div>

<!-- Modal de error -->
<div class="modal-custom" id="reproceso-modalError" style="display: none;">
    <div class="modal-content-custom" style="max-width: 500px; width: 90%;">
        <div class="modal-header-custom">
            <h3>Error en el reproceso</h3>
            <button class="modal-close-custom" id="reproceso-closeModalError">&times;</button>
        </div>
        <div class="modal-body-custom" id="reproceso-errorContent"></div>
        <div class="modal-footer-custom">
            <button class="btn btn-primary" id="reproceso-cerrarError">Aceptar</button>
        </div>
    </div>
</div>

<!-- Modal de resultados detallados -->
<div class="modal-custom" id="reproceso-modalDetalle" style="display: none;">
    <div class="modal-content-custom" style="max-width: 950px; width: 90%;">
        <div class="modal-header-custom">
            <h3>Detalle del reproceso</h3>
            <button class="modal-close-custom" id="reproceso-closeModalDetalle">&times;</button>
        </div>
        <div class="modal-body-custom">
            <div class="stats-grid mb-4" style="grid-template-columns: repeat(4, 1fr); gap: 15px;">
                <div class="stat-card" style="background: #d4edda; padding: 15px; border-radius: 10px; text-align: center;">
                    <div class="stat-icon"><i class="fas fa-check-circle" style="font-size: 24px; color: #28a745;"></i></div>
                    <div class="stat-info">
                        <span class="stat-label">Registros procesados</span>
                        <span class="stat-value" id="reproceso-detProcesados">0</span>
                    </div>
                </div>
                <div class="stat-card" style="background: #fff3cd; padding: 15px; border-radius: 10px; text-align: center;">
                    <div class="stat-icon"><i class="fas fa-exclamation-triangle" style="font-size: 24px; color: #ffc107;"></i></div>
                    <div class="stat-info">
                        <span class="stat-label">Con advertencias</span>
                        <span class="stat-value" id="reproceso-detAdvertencias">0</span>
                    </div>
                </div>
                <div class="stat-card" style="background: #f8d7da; padding: 15px; border-radius: 10px; text-align: center;">
                    <div class="stat-icon"><i class="fas fa-times-circle" style="font-size: 24px; color: #dc3545;"></i></div>
                    <div class="stat-info">
                        <span class="stat-label">Con errores</span>
                        <span class="stat-value" id="reproceso-detErrores">0</span>
                    </div>
                </div>
                <div class="stat-card" style="background: #cfe2ff; padding: 15px; border-radius: 10px; text-align: center;">
                    <div class="stat-icon"><i class="fas fa-clock" style="font-size: 24px; color: #0d6efd;"></i></div>
                    <div class="stat-info">
                        <span class="stat-label">Tiempo</span>
                        <span class="stat-value" id="reproceso-detTiempo">0s</span>
                    </div>
                </div>
            </div>

            <div class="table-responsive">
                <table class="config-table" id="reproceso-tablaDetalle">
                    <thead>
                        <tr>
                            <th>#</th>
                            <th>EMPLEADO</th>
                            <th>CONCEPTO</th>
                            <th>PERIODO</th>
                            <th>MONTO</th>
                            <th>ESTADO</th>
                            <th>MENSAJE</th>
                        </tr>
                    </thead>
                    <tbody id="reproceso-detalleBody"></tbody>
                </table>
            </div>
        </div>
        <div class="modal-footer-custom">
            <button class="btn btn-primary" id="reproceso-cerrarDetalle">Aceptar</button>
        </div>
    </div>
</div>