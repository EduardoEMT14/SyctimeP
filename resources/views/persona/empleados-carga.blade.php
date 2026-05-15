<div class="empleados-container">
    <div class="form-card">
        <!-- Header Global -->
        <div class="card-header-global">
            <div class="card-header-content">
                <div class="card-header-icon">
                    <i class="fas fa-users"></i>
                </div>
                <div class="card-header-text">
                    <h2>Carga Masiva de Empleados</h2>
                    <p><i class="fas fa-user-plus"></i> Registro rápido de múltiples colaboradores con múltiples relaciones laborales</p>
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

            <!-- Pestañas para alternar entre métodos -->
            <div class="d-flex gap-2 mb-4">
                <button class="btn btn-primary" id="btnExcel" onclick="mostrarMetodoCargaEmpleados('excel')">
                    <i class="fas fa-file-excel me-2"></i> Subir Archivo
                </button>
                <button class="btn btn-info" id="btnPegar" onclick="mostrarMetodoCargaEmpleados('copypaste')">
                    <i class="fas fa-paste me-2"></i> Copiar y Pegar
                </button>
            </div>

            <!-- SECCIÓN 1: Subir Archivo -->
            <div id="metodoExcelEmpleados" class="carga-section">
                <form action="#" method="post" name="frm" id="frmCargaEmpleados" autocomplete="off" enctype="multipart/form-data">
                    @csrf
                    <div class="form-grid">
                        <div class="col-span-12">
                            <div class="form-group">
                                <label for="excelEmpleados">
                                    Archivo Excel <span class="required">*</span>
                                    <small class="text-muted" style="display: block; font-weight: normal;">Formatos permitidos: .xlsx, .xls (Máx. 5MB)</small>
                                </label>

                                <div class="file-upload-wrapper">
                                    <input type="file"
                                        name="archivo"
                                        id="excelEmpleados"
                                        class="file-upload-input"
                                        accept=".xlsx,.xls"
                                        required>
                                    <div class="file-upload-info" id="fileInfoEmpleados">
                                        <i class="fas fa-cloud-upload-alt"></i>
                                        <span>Arrastra tu archivo o haz clic para seleccionar</span>
                                    </div>
                                </div>

                                <div id="fileDetailsEmpleados" class="file-details" style="display: none;">
                                    <i class="fas fa-file-excel text-success"></i>
                                    <span id="fileNameEmpleados"></span>
                                    <span id="fileSizeEmpleados" class="text-muted ms-2"></span>
                                    <button type="button" class="btn-remove-file" id="removeFileEmpleados" title="Quitar archivo">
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
                                                Descarga nuestro formato de ejemplo con los catálogos prevalidados
                                            </p>
                                            <div class="template-features">
                                                <span class="template-feature"><i class="fas fa-check-circle"></i> 24 columnas</span>
                                                <span class="template-feature"><i class="fas fa-check-circle"></i> Catálogos validados</span>
                                                <span class="template-feature"><i class="fas fa-check-circle"></i> Formato .xlsx</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div class="template-actions">
                                        <button type="button" class="btn-template btn-template-primary" onclick="descargarPlantillaEmpleados()">
                                            <i class="fas fa-download"></i> Descargar Plantilla
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div class="col-span-12">
                            <div class="form-actions mt-0 pt-0 border-0">
                                <button type="button" class="btn btn-secondary" onclick="cancelarCargaEmpleados()">
                                    <i class="fas fa-times"></i> Cancelar
                                </button>
                                <button type="button" class="btn btn-primary" onclick="procesarArchivoEmpleados()">
                                    <i class="fas fa-upload"></i> Procesar Archivo
                                </button>
                            </div>
                        </div>
                    </div>
                </form>
            </div>

            <!-- SECCIÓN 2: Copiar y Pegar con Autocompletado -->
            <div id="metodoCopypasteEmpleados" class="carga-section" style="display: none;">
                <!-- Instrucciones -->
                <div class="alert alert-warning mb-4">
                    <i class="fas fa-info-circle me-2"></i>
                    <strong>Instrucciones rápidas:</strong>
                    <ol class="mt-2 mb-0 ps-4">
                        <li>Copia los datos de Excel (Ctrl+C)</li>
                        <li class="mt-1">Datos Personales
                        <li class="mt-1">Datos Laborales
                        <li class="mt-1">✨ Autocompletado: Los campos de catálogos te sugerirán opciones</li>
                        <li class="mt-1">⚠️ Validación: Al procesar, verificaremos que todos los catálogos existan en el sistema</li>
                        <li>Selecciona la primera celda y pega (Ctrl+V)</li>
                    </ol>
                </div>

                <!-- Tabla Excel-like con Autocompletado -->
                <div class="table-excel-container mb-3">
                    <!-- Barra de herramientas -->
                    <div class="d-flex justify-content-between align-items-center p-3 bg-submenu border-bottom flex-wrap gap-2">
                        <div>
                            <span class="badge bg-primary" id="selectedCountEmpleados">
                                <i class="fas fa-check-circle me-1"></i>
                                0 seleccionadas
                            </span>
                        </div>
                        <div class="d-flex gap-2">
                            <button type="button" class="btn btn-sm btn-accent" onclick="agregarFilaEmpleado()">
                                <i class="fas fa-plus me-1"></i> Agregar fila
                            </button>
                            <button type="button" class="btn btn-sm btn-accent" onclick="eliminarSeleccionadasEmpleados()">
                                <i class="fas fa-trash-alt me-1"></i> Eliminar seleccionadas
                            </button>
                            <button type="button" class="btn btn-sm btn-accent" onclick="eliminarTodasEmpleados()">
                                <i class="fas fa-trash me-1"></i> Eliminar todas
                            </button>
                        </div>
                    </div>

                    <!-- Contenedor de la tabla con scroll -->
                    <div class="table-responsive" style="max-height: 500px; overflow-x: auto;">
                        <table class="table-excel mb-0" style="min-width: 2800px; font-size: 0.85rem;">
                            <thead class="table-light sticky-top bg-card">
                                <tr>
                                    <th class="text-center" style="width: 40px; position: sticky; left: 0; background: #f8f9fa;">
                                        <input type="checkbox" id="selectAllEmpleados" class="cell-checkbox">
                                    </th>
                                    <!-- Datos Personales -->
                                    <th colspan="11" class="bg-primary bg-opacity-10 text-center">DATOS PERSONALES</th>
                                    <!-- Datos Laborales con catálogos -->
                                    <th colspan="7" class="bg-warning bg-opacity-10 text-center">📋 CATÁLOGOS (escribe y te sugerirá)</th>
                                    <th colspan="6" class="bg-success bg-opacity-10 text-center">💰 DATOS FINANCIEROS Y FECHAS</th>
                                </tr>
                                <tr>
                                    <th style="position: sticky; left: 0; background: #f8f9fa;"></th>
                                    <th style="min-width: 120px;">Nombre *</th>
                                    <th style="min-width: 120px;">Apellido Paterno *</th>
                                    <th style="min-width: 120px;">Apellido Materno</th>
                                    <th style="min-width: 110px;">Fecha Nacimiento *</th>
                                    <th style="min-width: 150px;">CURP *</th>
                                    <th style="min-width: 130px;">RFC</th>
                                    <th style="min-width: 110px;">NSS</th>
                                    <th style="min-width: 180px;">Correo Personal</th>
                                    <th style="min-width: 100px;">Teléfono</th>
                                    <th>Género *<br><small class="text-muted">🔍 Escribe para buscar</small></th>
                                    <th>Estado Civil *<br><small class="text-muted">🔍 Escribe para buscar</small></th>
                                    <!-- Campos de catálogos con indicador -->
                                    <th style="min-width: 160px;">Razón Social *<br><small class="text-muted">🔍 Escribe para buscar</small></th>
                                    <th style="min-width: 160px;">Registro Patronal *<br><small class="text-muted">🔍 Escribe para buscar</small></th>
                                    <th style="min-width: 150px;">Puesto *<br><small class="text-muted">🔍 Escribe para buscar</small></th>
                                    <th style="min-width: 130px;">Turno *<br><small class="text-muted">🔍 Escribe para buscar</small></th>
                                    <th style="min-width: 140px;">Tipo Nómina *<br><small class="text-muted">🔍 Escribe para buscar</small></th>
                                    <th style="min-width: 140px;">Tipo Empleado *<br><small class="text-muted">🔍 Escribe para buscar</small></th>
                                    <th style="min-width: 160px;">Política Vacaciones *<br><small class="text-muted">🔍 Escribe para buscar</small></th>
                                    <!-- Datos numéricos y fechas -->
                                    <th style="min-width: 110px;">Salario Diario *</th>
                                    <th style="min-width: 110px;">Fecha Ingreso *</th>
                                    <th>Forma Pago *<br><small class="text-muted">🔍 Escribe para buscar</small></th>
                                    <th style="min-width: 120px;">Banco</th>
                                    <th style="min-width: 150px;">CLABE</th>
                                    <th style="min-width: 130px;">Número Tarjeta</th>
                                </tr>
                            </thead>
                            <tbody id="pasteTableBodyEmpleados">
                                <tr>
                                    <td class="text-center" style="position: sticky; left: 0; background: white;">
                                        <input type="checkbox" class="cell-checkbox row-checkbox">
                                    </td>
                                    <!-- Datos Personales -->
                                    <td><input type="text" class="cell-input" placeholder="Nombre..." required></td>
                                    <td><input type="text" class="cell-input" placeholder="Apellido Paterno..." required></td>
                                    <td><input type="text" class="cell-input" placeholder="Apellido Materno..."></td>
                                    <td><input type="date" class="cell-input" required></td>
                                    <td><input type="text" class="cell-input" placeholder="CURP..." maxlength="18" required></td>
                                    <td><input type="text" class="cell-input" placeholder="RFC..." maxlength="13"></td>
                                    <td><input type="text" class="cell-input" placeholder="NSS..." maxlength="11"></td>
                                    <td><input type="email" class="cell-input" placeholder="correo@ejemplo.com"></td>
                                    <td><input type="tel" class="cell-input" placeholder="Teléfono..." maxlength="10"></td>
                                    <!-- ... -->
                                    <td class="catalogo-cell">
                                        <input type="text" class="cell-input catalogo-input"
                                            data-catalogo="GENERO"
                                            placeholder="Escribe el nombre exacto..."
                                            autocomplete="off">
                                        <div class="autocomplete-suggestions" style="display: none;"></div>
                                    </td>
                                    <td class="catalogo-cell">
                                        <input type="text" class="cell-input catalogo-input"
                                            data-catalogo="ESTADOCIVIL"
                                            placeholder="Escribe el nombre exacto..."
                                            autocomplete="off">
                                        <div class="autocomplete-suggestions" style="display: none;"></div>
                                    </td>
                                    <!-- Campos de catálogos con autocompletado -->
                                    <td class="catalogo-cell">
                                        <input type="text" class="cell-input catalogo-input" data-catalogo="razonSocial" placeholder="Escribe el nombre exacto..." autocomplete="off">
                                        <div class="autocomplete-suggestions" style="display: none;"></div>
                                    </td>
                                    <td class="catalogo-cell">
                                        <input type="text" class="cell-input catalogo-input" data-catalogo="registroPatronal" placeholder="Escribe el nombre exacto..." autocomplete="off">
                                        <div class="autocomplete-suggestions" style="display: none;"></div>
                                    </td>
                                    <td class="catalogo-cell">
                                        <input type="text" class="cell-input catalogo-input" data-catalogo="puesto" placeholder="Escribe el nombre exacto..." autocomplete="off">
                                        <div class="autocomplete-suggestions" style="display: none;"></div>
                                    </td>
                                    <td class="catalogo-cell">
                                        <input type="text" class="cell-input catalogo-input" data-catalogo="turno" placeholder="Escribe el nombre exacto..." autocomplete="off">
                                        <div class="autocomplete-suggestions" style="display: none;"></div>
                                    </td>
                                    <td class="catalogo-cell">
                                        <input type="text" class="cell-input catalogo-input" data-catalogo="tipoNomina" placeholder="Ej: Semanal, Quincenal..." autocomplete="off">
                                        <div class="autocomplete-suggestions" style="display: none;"></div>
                                    </td>
                                    <td class="catalogo-cell">
                                        <input type="text" class="cell-input catalogo-input" data-catalogo="tipoEmpleado" placeholder="Ej: Base, Temporal..." autocomplete="off">
                                        <div class="autocomplete-suggestions" style="display: none;"></div>
                                    </td>
                                    <td class="catalogo-cell">
                                        <input type="text" class="cell-input catalogo-input" data-catalogo="vacaciones" placeholder="Política de vacaciones..." autocomplete="off">
                                        <div class="autocomplete-suggestions" style="display: none;"></div>
                                    </td>
                                    <!-- Datos financieros -->
                                    <td><input type="number" class="cell-input" placeholder="0.00" step="0.01" required></td>
                                    <td><input type="date" class="cell-input" required></td>
                                    <td class="catalogo-cell">
                                        <input type="text" class="cell-input catalogo-input"
                                            data-catalogo="FORMAPAGO"
                                            placeholder="Escribe el nombre exacto..."
                                            autocomplete="off">
                                        <div class="autocomplete-suggestions" style="display: none;"></div>
                                    </td>
                                    <td><input type="text" class="cell-input" placeholder="Banco..."></td>
                                    <td><input type="text" class="cell-input" placeholder="CLABE..." maxlength="18"></td>
                                    <td><input type="text" class="cell-input" placeholder="Número Tarjeta..." maxlength="16"></td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>

                <!-- Form Actions -->
                <div class="form-actions border-0 pt-0">
                    <button type="button" class="btn btn-secondary" onclick="cancelarCargaEmpleados()">
                        <i class="fas fa-times"></i> Cancelar
                    </button>
                    <button type="button" class="btn btn-info" onclick="limpiarTodoEmpleados()">
                        <i class="fas fa-undo-alt"></i> Limpiar
                    </button>
                    <button type="button" class="btn btn-primary" onclick="validarYProcesarCargaEmpleados()" id="btnProcesarCarga">
                        <i class="fas fa-upload me-1"></i>Procesar Carga
                    </button>
                </div>

                <!-- Panel de errores de validación -->
                <div id="erroresValidacionPanel" class="alert alert-danger mt-3" style="display: none;">
                    <i class="fas fa-times-circle me-2"></i>
                    <strong>Errores de validación encontrados:</strong>
                    <ul id="listaErroresValidacion" class="mt-2 mb-0"></ul>
                    <small class="d-block mt-2">Por favor corrige los valores marcados en amarillo antes de continuar.</small>
                </div>
            </div>

            <!-- Loading Area -->
            <div id="loadingAreaEmpleados" class="loading-area" style="display: none;">
                <div class="loading-content">
                    <div class="spinner-custom"></div>
                    <p class="loading-text">Validando catálogos y procesando carga masiva...</p>
                    <p class="loading-text small mt-2">Buscando coincidencias en Razones Sociales, Puestos, Turnos, etc.</p>
                </div>
            </div>
        </div>
    </div>
</div>