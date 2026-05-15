{{-- resources/views/incapacidades/carga-masiva.blade.php --}}
<div class="permisos-carga-container">
    <div class="form-card">
        <!-- Header Global -->
        <div class="card-header-global">
            <div class="card-header-content">
                <div class="card-header-icon">
                    <i class="fas fa-wheelchair"></i>
                </div>
                <div class="card-header-text">
                    <h2>Carga Masiva de Incapacidades</h2>
                    <p><i class="fas fa-upload"></i> Gestión de incapacidades por empleado</p>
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
                <button class="btn btn-primary" id="incapacidades-btnExcel">
                    <i class="fas fa-file-excel me-2"></i> Subir Archivo
                </button>
                <button class="btn btn-info" id="incapacidades-btnPegar">
                    <i class="fas fa-paste me-2"></i> Copiar y Pegar
                </button>
            </div>

            <!-- SECCIÓN 1: Subir Archivo -->
            <div id="incapacidades-metodoExcel" class="carga-section">
                <form action="#" method="post" name="frm" id="frmCargaIncapacidades" autocomplete="off" enctype="multipart/form-data">
                    @csrf
                    <div class="form-grid">
                        <div class="col-span-12">
                            <div class="form-group">
                                <label for="incapacidades-excelInput">
                                    Archivo Excel <span class="required">*</span>
                                    <small class="text-muted d-block fw-normal">Formatos permitidos: .csv (Máx. 5MB)</small>
                                </label>

                                <div class="file-upload-wrapper">
                                    <input type="file"
                                        name="archivo"
                                        id="incapacidades-excelInput"
                                        class="file-upload-input"
                                        accept=".xlsx,.xls,.csv"
                                        required>
                                    <div class="file-upload-info" id="incapacidades-fileInfo">
                                        <i class="fas fa-cloud-upload-alt"></i>
                                        <span>Arrastra tu archivo o haz clic para seleccionar</span>
                                    </div>
                                </div>

                                <div id="incapacidades-fileDetails" class="file-details" style="display: none;">
                                    <i class="fas fa-file-excel text-success"></i>
                                    <span id="incapacidades-fileName"></span>
                                    <span id="incapacidades-fileSize" class="text-muted ms-2"></span>
                                    <button type="button" class="btn-remove-file" id="incapacidades-removeFile" title="Quitar archivo">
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
                                                Descarga nuestro formato de ejemplo con los campos predefinidos para incapacidades
                                            </p>
                                            <div class="template-features">
                                                <span class="template-feature"><i class="fas fa-check-circle"></i> Folio</span>
                                                <span class="template-feature"><i class="fas fa-check-circle"></i> Empleado</span>
                                                <span class="template-feature"><i class="fas fa-check-circle"></i> Tipo de Incapacidad</span>
                                                <span class="template-feature"><i class="fas fa-check-circle"></i> Fechas</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div class="template-actions">
                                        <button type="button" class="btn-template btn-template-primary" id="incapacidades-btnDescargarPlantilla">
                                            <i class="fas fa-download"></i> Descargar Plantilla
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div class="col-span-12">
                            <div class="form-actions mt-0 pt-0 border-0">
                                <button type="button" class="btn btn-secondary" id="incapacidades-btnCancelarExcel">
                                    <i class="fas fa-times"></i> Cancelar
                                </button>
                                <button type="button" class="btn btn-primary" id="incapacidades-btnProcesarExcel">
                                    <i class="fas fa-upload"></i> Procesar Archivo
                                </button>
                            </div>
                        </div>
                    </div>
                </form>
            </div>

            <!-- SECCIÓN 2: Copiar y Pegar -->
            <div id="incapacidades-metodoCopypaste" class="carga-section" style="display: none;">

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
                            <span class="badge bg-primary" id="incapacidades-selectedCount">
                                <i class="fas fa-check-circle me-1"></i>
                                0 seleccionadas
                            </span>
                        </div>
                        <div class="d-flex gap-2">
                            <button type="button" class="btn btn-sm btn-accent" id="incapacidades-btnAgregarFila">
                                <i class="fas fa-plus me-1"></i> Agregar fila
                            </button>
                            <button type="button" class="btn btn-sm btn-accent" id="incapacidades-btnEliminarSeleccionadas">
                                <i class="fas fa-trash-alt me-1"></i> Eliminar seleccionadas
                            </button>
                            <button type="button" class="btn btn-sm btn-accent" id="incapacidades-btnEliminarTodas">
                                <i class="fas fa-trash me-1"></i> Limpiar todo
                            </button>
                        </div>
                    </div>

                    <div class="table-responsive" style="max-height: 350px; overflow-y: auto;">
                        <table class="table-excel mb-0" id="incapacidades-pasteTable" style="min-width: 1100px;">
                            <thead class="table-light sticky-top bg-card">
                                <tr>
                                    <th class="text-center" style="width: 40px;">
                                        <input type="checkbox" id="incapacidades-selectAll" class="cell-checkbox">
                                    </th>
                                    <th style="width: 120px;">Folio <span class="required text-danger">*</span></th>
                                    <th style="width: 200px;">Empleado <span class="required text-danger">*</span></th>
                                    <th style="width: 130px;">Fecha Desde <span class="required text-danger">*</span></th>
                                    <th style="width: 130px;">Fecha Hasta <span class="required text-danger">*</span></th>
                                    <th style="width: 180px;">Clave Tipo Incapacidad <span class="required text-danger">*</span></th>
                                    <th style="width: 200px;">Tipo Incapacidad </th>
                                    <th style="width: 200px;">Dias </th>
                                </tr>
                            </thead>
                            <tbody id="incapacidades-pasteTableBody">
                                <!-- Las filas se generan dinámicamente con JavaScript -->
                            </tbody>
                        </table>
                    </div>

                    <div class="d-flex justify-content-between align-items-center p-3 bg-submenu border-top">
                        <span>
                            <i class="fas fa-table me-1"></i>
                            <span class="fw-semibold" id="incapacidades-totalRows">0</span> filas cargadas
                        </span>
                        <span>
                            <i class="fas fa-info-circle me-1"></i>
                            Haz clic en los campos de empleado o incapacidad para buscar
                        </span>
                    </div>
                </div>

                <div class="form-actions border-0 pt-0">
                    <button type="button" class="btn btn-secondary" id="incapacidades-btnCancelarPegar">
                        <i class="fas fa-times"></i> Cancelar
                    </button>
                    <button type="button" class="btn btn-info" id="incapacidades-btnLimpiarTodo">
                        <i class="fas fa-undo-alt"></i> Limpiar
                    </button>
                    <button type="button" class="btn btn-primary" id="incapacidades-btnProcesarPegar">
                        <i class="fas fa-upload"></i> Procesar Carga
                    </button>
                </div>
            </div>

            <!-- Loading Area -->
            <div id="incapacidades-loadingArea" class="loading-area" style="display: none;">
                <div class="loading-content">
                    <div class="spinner-custom"></div>
                    <div class="progress w-100 mt-3">
                        <div class="progress-bar progress-bar-striped progress-bar-animated" id="incapacidades-progressBar" style="width: 0%"></div>
                    </div>
                    <p class="loading-text mt-2" id="incapacidades-loadingText">Procesando incapacidades, por favor espere...</p>
                </div>
            </div>
        </div>
    </div>
</div>