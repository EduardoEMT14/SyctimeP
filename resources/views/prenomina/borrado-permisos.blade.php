<div class="permisos-carga-container">
    <div class="form-card">
        <!-- Header Global -->
        <div class="card-header-global">
            <div class="card-header-content">
                <div class="card-header-icon">
                    <i class="fas fa-trash-alt"></i>
                </div>
                <div class="card-header-text">
                    <h2>Carga Masiva de Borrado de Permisos</h2>
                    <p><i class="fas fa-exclamation-triangle"></i> Eliminación masiva de permisos por empleado</p>
                </div>
            </div>
            <button class="btn-back" onclick="window.goBackToAsistenciaGrid()">
                <i class="fas fa-arrow-left"></i>
                <span>Volver</span>
            </button>
        </div>

        <div class="card-body">
            <!-- Alert de advertencia -->
            <div class="alert alert-danger mb-4" id="borrado-alertaAdvertencia">
                <i class="fas fa-exclamation-triangle me-2"></i>
                <strong>¡ADVERTENCIA!</strong> Esta acción eliminará permanentemente los permisos especificados. No se puede deshacer.
            </div>

            <!-- Alert Info -->
            <div class="alert alert-info mb-4" id="borrado-alertaInfo">
                <i class="fas fa-info-circle me-2"></i>
                <strong>Información:</strong> Puedes cargar datos de dos formas:
                <div class="d-flex gap-3 flex-wrap mt-2">
                    <small><i class="fas fa-file-excel text-success me-1"></i> Subir archivo Excel (.csv - Máx. 5MB)</small>
                    <small><i class="fas fa-paste text-info me-1"></i> Copiar y pegar directamente desde Excel</small>
                </div>
            </div>

            <!-- Pestañas -->
            <div class="d-flex gap-2 mb-4">
                <button class="btn btn-danger" id="borrado-btnExcel">
                    <i class="fas fa-file-excel me-2"></i> Subir Archivo
                </button>
                <button class="btn btn-info" id="borrado-btnPegar">
                    <i class="fas fa-paste me-2"></i> Copiar y Pegar
                </button>
            </div>

            <!-- SECCIÓN 1: Subir Archivo -->
            <div id="borrado-metodoExcel" class="carga-section">
                <form action="#" method="post" name="frm" id="borrado-frmExcel" autocomplete="off" enctype="multipart/form-data">
                    @csrf
                    <div class="form-grid">
                        <div class="col-span-12">
                            <div class="form-group">
                                <label for="borrado-excelInput">
                                    Archivo Excel <span class="required">*</span>
                                    <small class="text-muted d-block fw-normal">Formatos permitidos:  .csv (Máx. 5MB)</small>
                                </label>

                                <div class="file-upload-wrapper">
                                    <input type="file"
                                        name="archivo"
                                        id="borrado-excelInput"
                                        class="file-upload-input"
                                        accept=".xlsx,.xls,.csv"
                                        required>
                                    <div class="file-upload-info" id="borrado-fileInfo">
                                        <i class="fas fa-cloud-upload-alt"></i>
                                        <span>Arrastra tu archivo o haz clic para seleccionar</span>
                                    </div>
                                </div>

                                <div id="borrado-fileDetails" class="file-details" style="display: none;">
                                    <i class="fas fa-file-excel text-success"></i>
                                    <span id="borrado-fileName"></span>
                                    <span id="borrado-fileSize" class="text-muted ms-2"></span>
                                    <button type="button" class="btn-remove-file" id="borrado-removeFile" title="Quitar archivo">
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
                                                <span class="template-badge">Formato borrado</span>
                                            </div>
                                            <p class="template-description">
                                                Descarga nuestro formato de ejemplo con los campos predefinidos para borrado de permisos
                                            </p>
                                            <div class="template-features">
                                                <span class="template-feature"><i class="fas fa-check-circle"></i> Empleado</span>
                                                <span class="template-feature"><i class="fas fa-check-circle"></i> Fecha Inicio</span>
                                                <span class="template-feature"><i class="fas fa-check-circle"></i> Fecha Fin</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div class="template-actions">
                                        <button type="button" class="btn-template btn-template-primary" id="borrado-btnDescargarPlantilla">
                                            <i class="fas fa-download"></i> Descargar Plantilla
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div class="col-span-12">
                            <div class="form-actions mt-0 pt-0 border-0">
                                <button type="button" class="btn btn-secondary" id="borrado-btnCancelarExcel">
                                    <i class="fas fa-times"></i> Cancelar
                                </button>
                                <button type="button" class="btn btn-danger" id="borrado-btnProcesarExcel">
                                    <i class="fas fa-trash-alt"></i> Procesar Borrado
                                </button>
                            </div>
                        </div>
                    </div>
                </form>
            </div>

            <!-- SECCIÓN 2: Copiar y Pegar -->
            <div id="borrado-metodoCopypaste" class="carga-section" style="display: none;">
                <div class="form-group mb-3">
                    <label for="borrado-pasteTableBody" class="text-secondary text-uppercase small">
                        Datos a cargar <span class="required text-danger">*</span>
                    </label>
                    <small class="text-muted d-block mb-2">
                        Copia y pega tus datos directamente en la tabla
                    </small>
                </div>

                <!-- Tabla Excel-like -->
                <div class="table-excel-container mb-3">
                    <div class="d-flex justify-content-between align-items-center p-3 bg-submenu border-bottom">
                        <div>
                            <span class="badge bg-danger" id="borrado-selectedCount">
                                <i class="fas fa-check-circle me-1"></i>
                                0 seleccionadas
                            </span>
                        </div>
                        <div class="d-flex gap-2">
                            <button type="button" class="btn btn-sm btn-accent" id="borrado-btnAgregarFila">
                                <i class="fas fa-plus me-1"></i> Agregar fila
                            </button>
                            <button type="button" class="btn btn-sm btn-accent" id="borrado-btnEliminarSeleccionadas">
                                <i class="fas fa-trash-alt me-1"></i> Eliminar seleccionadas
                            </button>
                            <button type="button" class="btn btn-sm btn-accent" id="borrado-btnEliminarTodas">
                                <i class="fas fa-trash me-1"></i> Eliminar todas
                            </button>
                        </div>
                    </div>

                    <div class="table-responsive" style="max-height: 350px;">
                        <table class="table-excel mb-0" style="min-width: 900px;">
                            <thead class="table-light sticky-top bg-card">
                                <tr>
                                    <th class="text-center" style="width: 40px;">
                                        <input type="checkbox" id="borrado-selectAll" class="cell-checkbox">
                                    </th>
                                    <th>Empleado <span class="required text-danger">*</span></th>
                                    <th>Clave Permiso</th>
                                    <th>Fecha Inicio <span class="required text-danger">*</span></th>
                                    <th>Fecha Fin</th>
                                    <th>Dias</th>
                                </tr>
                            </thead>
                            <tbody id="borrado-pasteTableBody">
                                <!-- Las filas se generan dinámicamente -->
                            </tbody>
                        </table>
                    </div>

                    <div class="d-flex justify-content-between align-items-center p-3 bg-submenu border-top">
                        <span>
                            <i class="fas fa-table me-1"></i>
                            <span class="fw-semibold" id="borrado-totalRows">0</span> filas cargadas
                        </span>
                        <span>
                            <i class="fas fa-info-circle me-1"></i>
                            Presiona Tab para navegar entre celdas
                        </span>
                    </div>
                </div>

                <div class="form-actions border-0 pt-0">
                    <button type="button" class="btn btn-secondary" id="borrado-btnCancelarPegar">
                        <i class="fas fa-times"></i> Cancelar
                    </button>
                    <button type="button" class="btn btn-info" id="borrado-btnLimpiarTodo">
                        <i class="fas fa-undo-alt"></i> Limpiar
                    </button>
                    <button type="button" class="btn btn-danger" id="borrado-btnProcesarPegar">
                        <i class="fas fa-trash-alt"></i> Procesar Borrado
                    </button>
                </div>
            </div>
        </div>
    </div>
</div>
<!-- Loading Area -->
<div id="borrado-loadingArea" class="loading-area" style="display: none;">
    <div class="loading-content">
        <div class="spinner-custom"></div>
        <div class="progress-bar-container" style="width: 80%; margin-top: 15px;">
            <div class="progress-bar" id="borrado-progressBar" style="width: 0%; height: 8px; border-radius: 4px; transition: width 0.3s;"></div>
        </div>
        <p class="loading-text mt-3" id="borrado-loadingText">Procesando, por favor espere...</p>
    </div>
</div>