<div class="cambio-turno-container">
    <div class="form-card">
        <!-- Header Global -->
        <div class="card-header-global">
            <div class="card-header-content">
                <div class="card-header-icon">
                    <i class="fas fa-exchange-alt"></i>
                </div>
                <div class="card-header-text">
                    <h2>Carga Masiva de Asignación de Turnos</h2>
                    <p><i class="fas fa-clock"></i> Asignación o cambio de turno para empleados</p>
                </div>
            </div>
            <button class="btn-back" id="backToReportsFromTemplate">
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
                    <small><i class="fas fa-file-excel text-success me-1"></i> Subir archivo Excel (.xlsx, .xls - Máx. 5MB)</small>
                    <small><i class="fas fa-paste text-info me-1"></i> Copiar y pegar directamente desde Excel</small>
                </div>
            </div>

            <!-- Pestañas -->
            <div class="d-flex gap-2 mb-4">
                <button class="btn btn-primary" id="btnExcel">
                    <i class="fas fa-file-excel me-2"></i> Subir Archivo
                </button>
                <button class="btn btn-info" id="btnPegar">
                    <i class="fas fa-paste me-2"></i> Copiar y Pegar
                </button>
            </div>

            <!-- SECCIÓN 1: Subir Archivo -->
            <div id="metodoExcel" class="carga-section">
                @csrf
                <div class="form-grid">
                    <div class="col-span-12">
                        <div class="form-group">
                            <label for="excelTurnos">
                                Archivo Excel <span class="required">*</span>
                                <small class="text-muted d-block fw-normal">Formatos permitidos: .xlsx, .xls, .csv (Máx. 5MB)</small>
                            </label>

                            <div class="file-upload-wrapper">
                                <input type="file"
                                    name="archivo"
                                    id="excelTurnos"
                                    class="file-upload-input"
                                    accept=".xlsx,.xls,.csv"
                                    required>
                                <div class="file-upload-info" id="fileInfo">
                                    <i class="fas fa-cloud-upload-alt"></i>
                                    <span>Arrastra tu archivo o haz clic para seleccionar</span>
                                </div>
                            </div>

                            <div id="fileDetails" class="file-details" style="display: none;">
                                <i class="fas fa-file-excel text-success"></i>
                                <span id="fileName"></span>
                                <span id="fileSize" class="text-muted ms-2"></span>
                                <button type="button" class="btn-remove-file" id="removeFile" title="Quitar archivo">
                                    <i class="fas fa-times"></i>
                                </button>
                            </div>
                        </div>
                    </div>

                    <!-- Plantilla -->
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
                                            Descarga nuestro formato de ejemplo con los campos predefinidos para cambios de turno
                                        </p>
                                        <div class="template-features">
                                            <span class="template-feature"><i class="fas fa-check-circle"></i> Número empleado</span>
                                            <span class="template-feature"><i class="fas fa-check-circle"></i> Nombre del turno</span>
                                        </div>
                                    </div>
                                </div>
                                <div class="template-actions">
                                    <button type="button" class="btn-template btn-template-primary" id="btnDescargarPlantilla">
                                        <i class="fas fa-download"></i> Descargar Plantilla
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="col-span-12">
                        <div class="form-actions mt-0 pt-0 border-0">
                            <button type="button" class="btn btn-secondary" id="btnCancelarExcel">
                                <i class="fas fa-times"></i> Cancelar
                            </button>
                            <button type="button" class="btn btn-primary" id="btnProcesarExcel">
                                <i class="fas fa-upload"></i> Procesar Archivo
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <!-- SECCIÓN 2: Copiar y Pegar -->
            <div id="metodoCopypaste" class="carga-section" style="display: none;">
                <div class="alert alert-warning mb-4">
                    <i class="fas fa-info-circle me-2"></i>
                    <strong>Instrucciones rápidas:</strong>
                    <div class="mt-2 mb-0" style="padding-left: 25px;">
                        <li>Copia los datos de Excel (Ctrl+C) - Formato: Número Empleado, Nombre del Nuevo Turno</li>
                        <li>Selecciona la primera celda y pega (Ctrl+V)</li>
                    </div>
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
                            <span class="badge bg-primary" id="selectedCount">
                                <i class="fas fa-check-circle me-1"></i> 0 seleccionadas
                            </span>
                        </div>
                        <div class="d-flex gap-2">
                            <button type="button" class="btn btn-sm btn-accent" id="btnAgregarFila">
                                <i class="fas fa-plus me-1"></i> Agregar fila
                            </button>
                            <button type="button" class="btn btn-sm btn-accent" id="btnEliminarSeleccionadas">
                                <i class="fas fa-trash-alt me-1"></i> Eliminar seleccionadas
                            </button>
                            <button type="button" class="btn btn-sm btn-accent" id="btnEliminarTodas">
                                <i class="fas fa-trash me-1"></i> Eliminar todas
                            </button>
                        </div>
                    </div>

                    <div class="table-responsive" style="max-height: 350px;">
                        <table class="table-excel mb-0" style="min-width: 600px;">
                            <thead class="table-light sticky-top bg-card">
                                <tr>
                                    <th class="text-center" style="width: 40px;">
                                        <input type="checkbox" id="selectAllTurnos" class="cell-checkbox">
                                    </th>
                                    <th>Número Empleado <span class="required text-danger">*</span></th>
                                    <th>Nombre del Nuevo Turno <span class="required text-danger">*</span></th>
                                </tr>
                            </thead>
                            <tbody id="pasteTableBodyTurnos">
                                <tr>
                                    <td class="text-center">
                                        <input type="checkbox" class="cell-checkbox row-checkbox">
                                    </td>
                                    <td class="empleado-cell">
                                        <input type="text" class="cell-input catalogo-input"
                                            data-catalogo="EMPLEADO"
                                            data-field="numeroEmpleado"
                                            placeholder="Buscar empleado...">
                                        <div class="autocomplete-suggestions" style="display: none;"></div>
                                    </td>
                                    <td class="turno-cell">
                                        <input type="text" class="cell-input catalogo-input"
                                            data-catalogo="TURNO"
                                            data-field="nombreTurno"
                                            placeholder="Buscar turno...">
                                        <div class="autocomplete-suggestions" style="display: none;"></div>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>

                    <div class="d-flex justify-content-between align-items-center p-3 bg-submenu border-top">
                        <span>
                            <i class="fas fa-table me-1"></i>
                            <span class="fw-semibold" id="totalRowsTurnos">1</span> filas cargadas
                        </span>
                        <span>
                            <i class="fas fa-info-circle me-1"></i>
                            Presiona Tab para navegar entre celdas
                        </span>
                    </div>
                </div>

                <div class="form-actions border-0 pt-0">
                    <button type="button" class="btn btn-secondary" id="btnCancelarPegado">
                        <i class="fas fa-times"></i> Cancelar
                    </button>
                    <button type="button" class="btn btn-info" id="btnLimpiar">
                        <i class="fas fa-undo-alt"></i> Limpiar
                    </button>
                    <button type="button" class="btn btn-primary" id="btnProcesarPegado">
                        <i class="fas fa-upload"></i> Procesar Carga
                    </button>
                </div>
            </div>

        </div>
    </div>
</div>

<!-- Modal de confirmación -->
<div class="modal" id="modalConfirmarTurno">
    <div class="modal-content">
        <div class="modal-header" style="background: #17a2b8;">
            <h3 style="color: white;"><i class="fas fa-exchange-alt me-2"></i>Confirmar Cambio de Turno</h3>
            <button class="modal-close" id="closeModalConfirmar" style="color: white;">&times;</button>
        </div>
        <div class="modal-body text-center">
            <i class="fas fa-clock" style="font-size: 4rem; margin-bottom: 1rem; color: #17a2b8;"></i>
            <h4>¿Está seguro de continuar?</h4>
            <p>Esta acción cambiará el turno de los empleados seleccionados.</p>
            <p class="text-muted" id="confirmarDetalle">Registros a procesar: <span id="confirmarTotalRegistros">0</span></p>
            <div class="alert alert-warning mt-3">
                <i class="fas fa-info-circle me-2"></i>
                <strong>Nota:</strong> Si el empleado no tiene turno asignado, se le asignará el nuevo. Si ya tiene, se reemplazará.
            </div>
        </div>
        <div class="modal-footer">
            <button class="btn btn-secondary" id="cancelarConfirmar">Cancelar</button>
            <button class="btn btn-info" id="aceptarConfirmar">
                <i class="fas fa-check"></i> Sí, cambiar turno
            </button>
        </div>
    </div>
</div>

<!-- Modal de resultados - Versión compacta -->
<div class="modal" id="modalResultadosTurnos" style="display: none;">
    <div class="modal-content" style="width: 90%; max-width: 900px; max-height: 85vh; display: flex; flex-direction: column;">
        <div class="modal-header">
            <h3 style="color: white;"><i class="fas fa-exchange-alt me-2"></i>Resultados del Cambio de Turno</h3>
            <button class="modal-close" id="closeModalResultados" style="color: white;">&times;</button>
        </div>
        <div class="modal-body" style="flex: 1; overflow-y: auto; padding: 15px;">
            <div class="table-responsive">
                <table class="config-table" style="font-size: 13px; width: 100%;">
                    <thead>
                        <tr>
                            <th style="width: 50px;">#</th>
                            <th style="width: 120px;">EMPLEADO</th>
                            <th>TURNO NUEVO</th>
                            <th style="width: 100px;">ESTADO</th>
                            <th>MENSAJE</th>
                        </tr>
                    </thead>
                    <tbody id="resultadosTablaBody">
                    </tbody>
                </table>
            </div>
        </div>
        <div class="modal-footer">
            <button class="btn btn-primary" id="cerrarResultados">Cerrar</button>
        </div>
    </div>
</div>

<!-- Loading Area - Mejorado -->
<div id="loadingArea" class="loading-area" style="display: none;">
    <div class="loading-content">
        <div class="spinner-custom"></div>
        <div class="progress-bar-container" style="width: 80%; margin-top: 15px;">
            <div class="progress-bar" style="width: 0%; height: 8px; border-radius: 4px; transition: width 0.3s;"></div>
        </div>
        <p class="loading-text mt-3">Procesando, por favor espere...</p>
    </div>
</div>