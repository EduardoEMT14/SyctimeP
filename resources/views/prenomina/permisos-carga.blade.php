{{-- resources/views/solicitudes/permisos-masivo.blade.php --}}
<div class="permisos-carga-container">
    <div class="form-card">
        <!-- Header Global -->
        <div class="card-header-global">
            <div class="card-header-content">
                <div class="card-header-icon">
                    <i class="fas fa-check-circle"></i>
                </div>
                <div class="card-header-text">
                    <h2>Carga Masiva de Permisos</h2>
                    <p><i class="fas fa-upload"></i> Gestión de permisos por empleado</p>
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
                <strong>Información:</strong> Puedes cargar datos de dos formas:
                <div class="d-flex gap-3 flex-wrap mt-2">
                    <small><i class="fas fa-file-excel text-success me-1"></i> Subir archivo Excel (.csv - Máx. 5MB)</small>
                    <small><i class="fas fa-paste text-info me-1"></i> Copiar y pegar directamente desde Excel</small>
                </div>
            </div>

            <!-- Pestañas -->
            <div class="d-flex gap-2 mb-4">
                <button class="btn btn-primary" id="permisosmasivo-btnExcel">
                    <i class="fas fa-file-excel me-2"></i> Subir Archivo
                </button>
                <button class="btn btn-info" id="permisosmasivo-btnPegar">
                    <i class="fas fa-paste me-2"></i> Copiar y Pegar
                </button>
            </div>

            <!-- SECCIÓN 1: Subir Archivo -->
            <div id="permisosmasivo-metodoExcel" class="carga-section">
                <form action="#" method="post" id="permisosmasivo-frmExcel" autocomplete="off" enctype="multipart/form-data">
                    @csrf
                    <div class="form-grid">
                        <div class="col-span-12">
                            <div class="form-group">
                                <label for="permisosmasivo-excelInput">
                                    Archivo Excel <span class="required">*</span>
                                    <small class="text-muted d-block fw-normal">Formatos permitidos:  .csv (Máx. 5MB)</small>
                                </label>

                                <div class="file-upload-wrapper">
                                    <input type="file"
                                        name="archivo"
                                        id="permisosmasivo-excelInput"
                                        class="file-upload-input"
                                        accept=".xlsx,.xls,.csv"
                                        required>
                                    <div class="file-upload-info" id="permisosmasivo-fileInfo">
                                        <i class="fas fa-cloud-upload-alt"></i>
                                        <span>Arrastra tu archivo o haz clic para seleccionar</span>
                                    </div>
                                </div>

                                <div id="permisosmasivo-fileDetails" class="file-details" style="display: none;">
                                    <i class="fas fa-file-excel text-success"></i>
                                    <span id="permisosmasivo-fileName"></span>
                                    <span id="permisosmasivo-fileSize" class="text-muted ms-2"></span>
                                    <button type="button" class="btn-remove-file" id="permisosmasivo-removeFile" title="Quitar archivo">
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
                                                Descarga nuestro formato de ejemplo con los campos predefinidos para permisos
                                            </p>
                                            <div class="template-features">
                                                <span class="template-feature"><i class="fas fa-check-circle"></i> Número empleado</span>
                                                <span class="template-feature"><i class="fas fa-check-circle"></i> Clave permiso</span>
                                                <span class="template-feature"><i class="fas fa-check-circle"></i> Fechas</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div class="template-actions">
                                        <button type="button" class="btn-template btn-template-primary" id="permisosmasivo-btnDescargarPlantilla">
                                            <i class="fas fa-download"></i> Descargar Plantilla
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div class="col-span-12">
                            <div class="form-actions mt-0 pt-0 border-0">
                                <button type="button" class="btn btn-secondary" id="permisosmasivo-btnCancelarExcel">
                                    <i class="fas fa-times"></i> Cancelar
                                </button>
                                <button type="button" class="btn btn-primary" id="permisosmasivo-btnProcesarExcel">
                                    <i class="fas fa-upload"></i> Procesar Archivo
                                </button>
                            </div>
                        </div>
                    </div>
                </form>
            </div>

            <!-- SECCIÓN 2: Copiar y Pegar -->
            <div id="permisosmasivo-metodoCopypaste" class="carga-section" style="display: none;">
                <div class="form-group mb-3">
                    <label class="text-secondary text-uppercase small">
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
                            <span class="badge bg-primary" id="permisosmasivo-selectedCount">
                                <i class="fas fa-check-circle me-1"></i>
                                0 seleccionadas
                            </span>
                        </div>
                        <div class="d-flex gap-2">
                            <button type="button" class="btn btn-sm btn-accent" id="permisosmasivo-btnAgregarFila">
                                <i class="fas fa-plus me-1"></i> Agregar fila
                            </button>
                            <button type="button" class="btn btn-sm btn-accent" id="permisosmasivo-btnEliminarSeleccionadas">
                                <i class="fas fa-trash-alt me-1"></i> Eliminar seleccionadas
                            </button>
                            <button type="button" class="btn btn-sm btn-accent" id="permisosmasivo-btnEliminarTodas">
                                <i class="fas fa-trash me-1"></i> Eliminar todas
                            </button>
                        </div>
                    </div>

                    <div class="table-responsive" style="max-height: 350px;">
                        <table class="table-excel mb-0" style="min-width: 1000px;">
                            <thead class="table-light sticky-top bg-card">
                                <tr>
                                    <th class="text-center" style="width: 40px;">
                                        <input type="checkbox" id="permisosmasivo-selectAll" class="cell-checkbox">
                                    </th>
                                    <th>Número Empleado <span class="required text-danger">*</span></th>
                                    <th>Clave Permiso <span class="required text-danger">*</span></th>
                                    <th>Fecha Desde <span class="required text-danger">*</span></th>
                                    <th>Fecha Hasta <span class="required text-danger">*</span></th>
                                    <th>Dias</th>
                                </tr>
                            </thead>
                            <tbody id="permisosmasivo-pasteTableBody">
                                <!-- Las filas se generan dinámicamente -->
                            </tbody>
                        </table>
                    </div>

                    <div class="d-flex justify-content-between align-items-center p-3 bg-submenu border-top">
                        <span>
                            <i class="fas fa-table me-1"></i>
                            <span class="fw-semibold" id="permisosmasivo-totalRows">0</span> filas cargadas
                        </span>
                        <span>
                            <i class="fas fa-info-circle me-1"></i>
                            Presiona Tab para navegar entre celdas
                        </span>
                    </div>
                </div>

                <div class="form-actions border-0 pt-0">
                    <button type="button" class="btn btn-secondary" id="permisosmasivo-btnCancelarPegar">
                        <i class="fas fa-times"></i> Cancelar
                    </button>
                    <button type="button" class="btn btn-info" id="permisosmasivo-btnLimpiarTodo">
                        <i class="fas fa-undo-alt"></i> Limpiar
                    </button>
                    <button type="button" class="btn btn-primary" id="permisosmasivo-btnProcesarPegar">
                        <i class="fas fa-upload"></i> Procesar Carga
                    </button>
                </div>
            </div>
        </div>
    </div>
</div>

<!-- Modal de resultados -->
<div class="modal" id="permisosmasivo-modalResultados">
    <div class="modal-content" style="width: 95%; max-width: 1200px; max-height: 80vh; display: flex; flex-direction: column;">
        <div class="modal-header">
            <h3><i class="fas fa-chart-bar me-2"></i>Resultados de la Carga Masiva</h3>
            <button class="modal-close" id="permisosmasivo-closeModalResultados">&times;</button>
        </div>
        <div class="modal-body" style="flex: 1; overflow-y: auto; padding: 20px;">
            <div class="table-responsive">
                <table class="config-table" style="font-size: 13px;">
                    <thead>
                        <tr>
                            <th style="width: 50px;">#</th>
                            <th>EMPLEADO</th>
                            <th>PERMISO</th>
                            <th>FECHA DESDE</th>
                            <th>FECHA HASTA</th>
                            <th style="width: 100px;">ESTADO</th>
                            <th>MENSAJE</th>
                        </tr>
                    </thead>
                    <tbody id="permisosmasivo-resultadosTablaBody">
                        <!-- Resultados dinámicos -->
                    </tbody>
                </table>
            </div>
        </div>
        <div class="modal-footer">
            <button class="btn btn-primary" id="permisosmasivo-cerrarResultados">Cerrar</button>
        </div>
    </div>
</div>

<!-- Loading Area -->
<div id="permisosmasivo-loadingArea" class="loading-area" style="display: none;">
    <div class="loading-content">
        <div class="spinner-custom"></div>
        <div class="progress-bar-container" style="width: 80%; margin-top: 15px;">
            <div class="progress-bar" id="permisosmasivo-progressBar" style="width: 0%; height: 8px; border-radius: 4px; transition: width 0.3s;"></div>
        </div>
        <p class="loading-text mt-3" id="permisosmasivo-loadingText">Procesando, por favor espere...</p>
    </div>
</div>

<!-- Modal de sugerencias para empleados -->
<div class="modal-custom" id="permisosmasivo-modalSugerencias" style="display: none;">
    <div class="modal-content-custom" style="width: 550px;">
        <div class="modal-header-custom">
            <h3><i class="fas fa-list"></i> Seleccionar Empleado</h3>
            <button class="modal-close-custom" id="permisosmasivo-closeSugerenciasModalBtn">&times;</button>
        </div>
        <div class="modal-body-custom">
            <div class="form-group mb-3">
                <input type="text" id="permisosmasivo-buscarSugerencia" class="form-control"
                    placeholder="Buscar por nombre o número de empleado..." autofocus>
            </div>
            <div id="permisosmasivo-listaSugerencias" style="max-height: 350px; overflow-y: auto;"></div>
        </div>
        <div class="modal-footer-custom">
            <button class="btn btn-secondary" id="permisosmasivo-cancelarSugerenciasBtn">Cancelar</button>
        </div>
    </div>
</div>

<!-- Modal de sugerencias para permisos -->
<div class="modal-custom" id="permisosmasivo-modalSugerenciasPermiso" style="display: none;">
    <div class="modal-content-custom" style="width: 550px;">
        <div class="modal-header-custom">
            <h3><i class="fas fa-list"></i> Seleccionar Tipo de Permiso</h3>
            <button class="modal-close-custom" id="permisosmasivo-closeSugerenciasModalBtnPermiso">&times;</button>
        </div>
        <div class="modal-body-custom">
            <div class="form-group mb-3">
                <input type="text" id="permisosmasivo-buscarSugerenciaPermiso" class="form-control"
                    placeholder="Buscar permiso por clave o nombre..." autofocus>
            </div>
            <div id="permisosmasivo-listaSugerenciasPermiso" style="max-height: 350px; overflow-y: auto;"></div>
        </div>
        <div class="modal-footer-custom">
            <button class="btn btn-secondary" id="permisosmasivo-cancelarSugerenciasBtnPermiso">Cancelar</button>
        </div>
    </div>
</div>