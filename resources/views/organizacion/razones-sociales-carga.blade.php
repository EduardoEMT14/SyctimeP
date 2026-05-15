{{-- resources/views/organizacion/partidas/razones-sociales-carga-template.blade.php --}}
<div class="catalogos-container">
    <div class="form-card">
        <div class="card-header-global">
            <div class="card-header-content">
                <div class="card-header-icon">
                    <i class="fas fa-building"></i>
                </div>
                <div class="card-header-text">
                    <h2>Carga Masiva de Razones Sociales</h2>
                    <p><i class="fas fa-upload"></i> Sube archivo Excel o pega datos de razones sociales</p>
                </div>
            </div>
            <button class="btn-back" id="backToOrganizacionGrid">
                <i class="fas fa-arrow-left"></i>
                <span>Volver</span>
            </button>
        </div>

        <div class="card-body">
            <div class="alert alert-info mb-4">
                <i class="fas fa-info-circle me-2"></i>
                <strong>Información:</strong> Puedes cargar razones sociales de dos formas:
                <div class="d-flex gap-3 flex-wrap mt-2">
                    <small><i class="fas fa-file-excel text-success me-1"></i> Subir archivo Excel (.xlsx, .xls, .csv - Máx. 5MB)</small>
                    <small><i class="fas fa-paste text-info me-1"></i> Copiar y pegar directamente desde Excel</small>
                </div>
            </div>

            <div class="d-flex gap-2 mb-4">
                <button class="btn btn-primary" id="btnExcelRazonSocial">
                    <i class="fas fa-file-excel me-2"></i> Subir Archivo
                </button>
                <button class="btn btn-info" id="btnPegarRazonSocial">
                    <i class="fas fa-paste me-2"></i> Copiar y Pegar
                </button>
            </div>

            <!-- SECCIÓN 1: Subir Archivo -->
            <div id="metodoExcelRazonSocial" class="carga-section">
                <form action="#" method="post" id="frmCargaRazonSocial" autocomplete="off" enctype="multipart/form-data">
                    @csrf
                    <div class="form-grid">
                        <div class="col-span-12">
                            <div class="form-group">
                                <label for="excelInputRazonSocial">
                                    Archivo Excel <span class="required">*</span>
                                    <small class="text-muted d-block fw-normal">Formatos permitidos: .xlsx, .xls, .csv (Máx. 5MB)</small>
                                </label>

                                <div class="file-upload-wrapper">
                                    <input type="file" name="archivo" id="excelInputRazonSocial" class="file-upload-input" accept=".xlsx,.xls,.csv" required>
                                    <div class="file-upload-info" id="fileInfoRazonSocial">
                                        <i class="fas fa-cloud-upload-alt"></i>
                                        <span>Arrastra tu archivo o haz clic para seleccionar</span>
                                    </div>
                                </div>
                                <div id="fileDetailsRazonSocial" class="file-details" style="display: none;">
                                    <i class="fas fa-file-excel text-success"></i>
                                    <span id="fileNameRazonSocial"></span>
                                    <span id="fileSizeRazonSocial" class="text-muted ms-2"></span>
                                    <button type="button" class="btn-remove-file" id="removeFileRazonSocial" title="Quitar archivo">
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
                                            <i class="fas fa-file-excel"></i>
                                        </div>
                                        <div class="template-text">
                                            <div class="template-title">
                                                <strong>¿No tienes la plantilla?</strong>
                                                <span class="template-badge">Formato oficial</span>
                                            </div>
                                            <p class="template-description">
                                                Descarga nuestro formato de ejemplo con los campos predefinidos para razones sociales
                                            </p>
                                            <div class="template-features">
                                                <span class="template-feature"><i class="fas fa-check-circle"></i> Nombre</span>
                                                <span class="template-feature"><i class="fas fa-check-circle"></i> Clave</span>
                                                <span class="template-feature"><i class="fas fa-check-circle"></i> RFC</span>
                                                <span class="template-feature"><i class="fas fa-check-circle"></i> Representante Legal</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div class="template-actions">
                                        <button type="button" class="btn-template btn-template-primary" id="btnDescargarPlantillaRazonSocial">
                                            <i class="fas fa-download"></i> Descargar Plantilla
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div class="col-span-12">
                            <div class="form-actions mt-0 pt-0 border-0">
                                <button type="button" class="btn btn-secondary" id="btnCancelarExcelRazonSocial">
                                    <i class="fas fa-times"></i> Cancelar
                                </button>
                                <button type="button" class="btn btn-primary" id="btnProcesarExcelRazonSocial">
                                    <i class="fas fa-upload"></i> Procesar Archivo
                                </button>
                            </div>
                        </div>
                    </div>
                </form>
            </div>

            <!-- SECCIÓN 2: Copiar y Pegar -->
            <div id="metodoCopypasteRazonSocial" class="carga-section" style="display: none;">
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
                            <span class="badge bg-primary" id="selectedCountRazonSocial">
                                <i class="fas fa-check-circle me-1"></i>
                                0 seleccionadas
                            </span>
                        </div>
                        <div class="d-flex gap-2">
                            <button type="button" class="btn btn-sm btn-accent" id="btnAgregarFilaRazonSocial">
                                <i class="fas fa-plus me-1"></i> Agregar fila
                            </button>
                            <button type="button" class="btn btn-sm btn-accent" id="btnEliminarSeleccionadasRazonSocial">
                                <i class="fas fa-trash-alt me-1"></i> Eliminar seleccionadas
                            </button>
                            <button type="button" class="btn btn-sm btn-accent" id="btnEliminarTodasRazonSocial">
                                <i class="fas fa-trash me-1"></i> Eliminar todas
                            </button>
                        </div>
                    </div>

                    <div class="table-responsive" style="max-height: 350px;">
                        <table class="table-excel mb-0" style="min-width: 700px;">
                            <thead class="table-light sticky-top bg-card">
                                <tr>
                                    <th class="text-center" style="width: 40px;">
                                        <input type="checkbox" id="selectAllRazonSocial" class="cell-checkbox">
                                    </th>
                                    <th>Nombre <span class="required text-danger">*</span></th>
                                    <th>Clave <span class="required text-danger">*</span></th>
                                    <th>RFC</th>
                                    <th>Representante Legal</th>
                                    <th>Calle</th>
                                    <th>Núm. Exterior</th>
                                    <th>Núm. Interior</th>
                                    <th>Colonia</th>
                                    <th>Código Postal</th>
                                    <th>Estado</th>
                                    <th>Ciudad</th>
                                </tr>
                            </thead>
                            <tbody id="pasteTableBodyRazonSocial">
                                <!-- Filas dinámicas -->
                            </tbody>
                        </table>
                    </div>

                    <div class="d-flex justify-content-between align-items-center p-3 bg-submenu border-top">
                        <span>
                            <i class="fas fa-table me-1"></i>
                            <span class="fw-semibold" id="totalRowsRazonSocial">0</span> filas cargadas
                        </span>
                        <span>
                            <i class="fas fa-info-circle me-1"></i>
                            Presiona Tab para navegar entre celdas
                        </span>
                    </div>
                </div>

                <div class="form-actions border-0 pt-0">
                    <button type="button" class="btn btn-secondary" id="btnCancelarPegarRazonSocial">
                        <i class="fas fa-times"></i> Cancelar
                    </button>
                    <button type="button" class="btn btn-info" id="btnLimpiarTodoRazonSocial">
                        <i class="fas fa-undo-alt"></i> Limpiar
                    </button>
                    <button type="button" class="btn btn-primary" id="btnProcesarPegarRazonSocial">
                        <i class="fas fa-upload"></i> Procesar Carga
                    </button>
                </div>
            </div>

            <div id="loadingAreaRazonSocial" class="loading-area" style="display: none;">
                <div class="loading-content">
                    <div class="spinner-custom"></div>
                    <p class="loading-text" id="loadingTextRazonSocial">Procesando razones sociales, por favor espere...</p>
                </div>
            </div>
        </div>
    </div>
</div>