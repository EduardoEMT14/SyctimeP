<div class="horarios-container">
    <div class="form-card">
        <!-- Header Global con tus estilos -->
        <div class="card-header-global">
            <div class="card-header-content">
                <div class="card-header-icon">
                    <i class="fas fa-briefcase"></i>
                </div>
                <div class="card-header-text">
                    <h2>Carga Masiva de Puestos</h2>
                    <p><i class="fas fa-sitemap"></i> Gestión de puestos y jerarquías</p>
                </div>
            </div>
            <button class="btn-back" onclick="cancelarCargaPuestos()">
                <i class="fas fa-arrow-left"></i>
                <span>Volver</span>
            </button>
        </div>

        <div class="card-body">
            <!-- Alert Info con tus estilos -->
            <div class="alert alert-info mb-4">
                <i class="fas fa-info-circle me-2"></i>
                <strong>Información:</strong> Puedes cargar datos de dos formas:
                <div class="d-flex gap-3 flex-wrap mt-2">
                    <small><i class="fas fa-file-excel text-success me-1"></i> Subir archivo Excel (.xlsx, .xls - Máx. 5MB)</small>
                    <small><i class="fas fa-paste text-info me-1"></i> Copiar y pegar directamente desde Excel</small>
                </div>
            </div>

            <!-- Pestañas para alternar entre métodos -->
            <div class="d-flex gap-2 mb-4">
                <button class="btn btn-primary" id="btnExcelPuestos" onclick="mostrarMetodoCargaPuestos('excel')">
                    <i class="fas fa-file-excel me-2"></i> Subir Archivo
                </button>
                <button class="btn btn-info" id="btnPegarPuestos" onclick="mostrarMetodoCargaPuestos('copypaste')">
                    <i class="fas fa-paste me-2"></i> Copiar y Pegar
                </button>
            </div>

            <!-- SECCIÓN 1: Subir Archivo -->
            <div id="metodoExcelPuestos" class="carga-section">
                <form action="#" method="post" name="frm" id="frmCargaPuestos" autocomplete="off" enctype="multipart/form-data">
                    @csrf
                    <div class="form-grid">
                        <div class="col-span-12">
                            <div class="form-group">
                                <label for="excelPuestos">
                                    Archivo Excel <span class="required">*</span>
                                    <small class="text-muted d-block fw-normal">Formatos permitidos: .xlsx, .xls (Máx. 5MB)</small>
                                </label>

                                <!-- File Upload con estilos existentes -->
                                <div class="file-upload-wrapper">
                                    <input type="file"
                                        name="archivo"
                                        id="excelPuestos"
                                        class="file-upload-input"
                                        accept=".xlsx,.xls"
                                        required>
                                    <div class="file-upload-info" id="fileInfoPuestos">
                                        <i class="fas fa-cloud-upload-alt"></i>
                                        <span>Arrastra tu archivo o haz clic para seleccionar</span>
                                    </div>
                                </div>

                                <!-- Detalles del archivo seleccionado -->
                                <div id="fileDetailsPuestos" class="file-details" style="display: none;">
                                    <i class="fas fa-file-excel text-success"></i>
                                    <span id="fileNamePuestos"></span>
                                    <span id="fileSizePuestos" class="text-muted ms-2"></span>
                                    <button type="button" class="btn-remove-file" id="removeFilePuestos" title="Quitar archivo">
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
                                                Descarga nuestro formato de ejemplo con los campos predefinidos para puestos
                                            </p>
                                            <div class="template-features">
                                                <span class="template-feature"><i class="fas fa-check-circle"></i> 4 columnas</span>
                                                <span class="template-feature"><i class="fas fa-check-circle"></i> Clave y nombre</span>
                                                <span class="template-feature"><i class="fas fa-check-circle"></i> Puesto jefe</span>
                                                <span class="template-feature"><i class="fas fa-check-circle"></i> Agrupaciones</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div class="template-actions">
                                        <button type="button" class="btn-template btn-template-primary" onclick="descargarPlantillaPuestos()">
                                            <i class="fas fa-download"></i> Descargar Plantilla
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <!-- Form Actions -->
                        <div class="col-span-12">
                            <div class="form-actions mt-0 pt-0 border-0">
                                <button type="button" class="btn btn-secondary" onclick="cancelarCargaPuestos()">
                                    <i class="fas fa-times"></i> Cancelar
                                </button>
                                <button type="button" class="btn btn-primary" onclick="procesarArchivoPuestos()">
                                    <i class="fas fa-upload"></i> Procesar Archivo
                                </button>
                            </div>
                        </div>
                    </div>
                </form>
            </div>

            <!-- SECCIÓN 2: Copiar y Pegar -->
            <div id="metodoCopypastePuestos" class="carga-section" style="display: none;">
                <!-- Label para la tabla-->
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
                    <!-- Barra de herramientas de la tabla -->
                    <div class="d-flex justify-content-between align-items-center p-3 bg-submenu border-bottom">
                        <div>
                            <span class="badge bg-primary" id="selectedCountPuestos">
                                <i class="fas fa-check-circle me-1"></i>
                                0 seleccionadas
                            </span>
                        </div>
                        <div class="d-flex gap-2">
                            <button type="button" class="btn btn-sm btn-accent" onclick="agregarFilaPuesto()">
                                <i class="fas fa-plus me-1"></i> Agregar fila
                            </button>
                            <button type="button" class="btn btn-sm btn-accent" onclick="eliminarSeleccionadasPuestos()">
                                <i class="fas fa-trash-alt me-1"></i> Eliminar seleccionadas
                            </button>
                            <button type="button" class="btn btn-sm btn-accent" onclick="eliminarTodasPuestos()">
                                <i class="fas fa-trash me-1"></i> Eliminar todas
                            </button>
                        </div>
                    </div>

                    <!-- Contenedor de la tabla -->
                    <div class="table-responsive" style="max-height: 350px;">
                        <table class="table-excel mb-0" style="min-width: 800px;">
                            <thead class="table-light sticky-top bg-card">
                                <tr>
                                    <th class="text-center" style="width: 40px;">
                                        <input type="checkbox" id="selectAllPuestos" class="cell-checkbox" onclick="seleccionarTodasPuestos(this)">
                                    </th>
                                    <th>Clave <span class="required text-danger">*</span></th>
                                    <th>Nombre <span class="required text-danger">*</span></th>
                                    <th>Puesto Jefe</th>
                                    <th>Agrupaciones <span class="required text-danger">*</span></th>
                                </tr>
                            </thead>
                            <tbody id="pasteTableBodyPuestos">
                                <tr>
                                    <td class="text-center">
                                        <input type="checkbox" class="cell-checkbox row-checkbox-puesto">
                                    </td>
                                    <td><input type="text" class="cell-input" placeholder="Clave..." required></td>
                                    <td><input type="text" class="cell-input" placeholder="Nombre..." required></td>
                                    <td class="catalogo-cell">
                                        <input type="text" class="cell-input catalogo-input-puesto"
                                            data-catalogo="PUESTO"
                                            data-field="puestoJefe"
                                            placeholder="Escribe el nombre del puesto jefe...">
                                        <div class="autocomplete-suggestions" style="display: none;"></div>
                                    </td>
                                    <td class="catalogo-cell">
                                        <div class="agrupaciones-container-puesto">
                                            <div class="agrupaciones-tags-puesto" style="display: flex; flex-wrap: wrap; gap: 5px; margin-bottom: 5px;"></div>
                                            <input type="text" class="cell-input catalogo-input-puesto"
                                                data-catalogo="agrupaciones"
                                                data-field="agrupaciones"
                                                placeholder="Buscar agrupación..."
                                                style="width: 100%;">
                                            <div class="autocomplete-suggestions" style="display: none;"></div>
                                        </div>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    <!-- Información de la tabla -->
                    <div class="d-flex justify-content-between align-items-center p-3 bg-submenu border-top">
                        <span>
                            <i class="fas fa-table me-1"></i>
                            <span class="fw-semibold" id="totalRowsPuestos">1</span> filas cargadas
                        </span>
                        <span>
                            <i class="fas fa-info-circle me-1"></i>
                            Presiona Tab para navegar entre celdas
                        </span>
                    </div>
                </div>

                <!-- Form Actions -->
                <div class="form-actions border-0 pt-0">
                    <button type="button" class="btn btn-secondary" onclick="cancelarCargaPuestos()">
                        <i class="fas fa-times"></i> Cancelar
                    </button>
                    <button type="button" class="btn btn-info" onclick="limpiarTodoPuestos()">
                        <i class="fas fa-undo-alt"></i> Limpiar
                    </button>
                    <button type="button" class="btn btn-primary" onclick="procesarCargaPegadaPuestos()">
                        <i class="fas fa-upload"></i> Procesar Carga
                    </button>
                </div>
            </div>

            <!-- Loading Area -->
            <div id="loadingAreaPuestos" class="loading-area" style="display: none;">
                <div class="loading-content">
                    <div class="spinner-custom"></div>
                    <p class="loading-text">Procesando, por favor espere...</p>
                </div>
            </div>
        </div>
    </div>
</div>