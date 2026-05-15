<div class="campos-container">
    <div class="form-card">
        <div class="card-header-global">
            <div class="card-header-content">
                <div class="card-header-icon">
                    <i class="fas fa-cog"></i>
                </div>
                <div class="card-header-text">
                    <h2>Configuración de Campos</h2>
                    <p><i class="fas fa-edit"></i> Administrar campos obligatorios y visibilidad</p>
                </div>
            </div>
            <button class="btn-back" id="backToConfigFromCampos" onclick="window.goBackToReportsGrid()">
                <i class="fas fa-arrow-left"></i>
                <span>Volver</span>
            </button>
        </div>

        <div class="card-body">
            <!-- Barra de herramientas -->
            <div class="d-flex justify-content-between align-items-center mb-3">
                <div class="btn-group" role="group">
                    <button type="button" class="btn btn-success btn-sm" onclick="exportToExcel('#tablaCampos', 'Campos', 'Configuración de Campos')">
                        <i class="fas fa-file-excel me-1"></i> Excel
                    </button>
                    <button type="button" class="btn btn-danger btn-sm" onclick="exportToPDF('#tablaCampos', 'Configuración de Campos', 'campos')">
                        <i class="fas fa-file-pdf me-1"></i> PDF
                    </button>
                </div>
            </div>

            <!-- Selector de catálogos -->
            <div class="catalogos-selector mb-4">
                <div class="form-group">
                    <label>Seleccionar catálogo</label>
                    <select id="catalogoSelector" class="form-control" onchange="cargarCamposPorCatalogo()">
                        <option value="">Cargando catálogos...</option>
                    </select>
                </div>
            </div>

            <!-- Tabla de campos -->
            <div class="table-responsive">
                <table class="config-table" id="tablaCampos">
                    <thead>
                        <tr>
                            <th>NOMBRE DEL CAMPO</th>
                            <th>OBLIGATORIO</th>
                            <th>EDITABLE POR USUARIO</th>
                            <th>MOSTRAR AL USUARIO</th>
                            <th>ACCIONES</th>
                        </tr>
                    </thead>
                    <tbody id="campos-data">
                        <tr>
                            <td colspan="6" class="text-center py-5">
                                <i class="fas fa-cog fa-3x text-muted mb-3"></i>
                                <p class="text-muted">Seleccione un catálogo para ver los campos</p>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    </div>
</div>

<!-- Modal para editar campo -->
<div class="modal-custom" id="modalEditarCampo">
    <div class="modal-content-custom" style="max-width: 500px;">
        <div class="modal-header-custom">
            <h3>Editar Configuración de Campo</h3>
            <button class="modal-close-custom" id="closeModalEditarCampo">&times;</button>
        </div>
        <div class="modal-body-custom">
            <form id="formEditarCampo">
                <input type="hidden" id="editIdCampo" name="idCampo">
                
                <div class="form-group">
                    <label>Nombre del Campo</label>
                    <input type="text" id="editCampo" class="form-control" readonly disabled>
                </div>

                <div class="config-item mt-3">
                    <div class="config-item-header">
                        <div class="config-item-title">
                            <div class="config-item-icon">
                                <i class="fas fa-asterisk"></i>
                            </div>
                            <span class="config-item-text">Campo obligatorio</span>
                        </div>
                        <label class="switch">
                            <input type="checkbox" id="editObligatorio">
                            <span class="slider"></span>
                        </label>
                    </div>
                    <div class="config-item-description">
                        <small>Si está activo, el campo será requerido en el formulario</small>
                    </div>
                </div>

                <div class="config-item mt-3">
                    <div class="config-item-header">
                        <div class="config-item-title">
                            <div class="config-item-icon">
                                <i class="fas fa-user-edit"></i>
                            </div>
                            <span class="config-item-text">Editable por usuario</span>
                        </div>
                        <label class="switch">
                            <input type="checkbox" id="editEditableUsuario">
                            <span class="slider"></span>
                        </label>
                    </div>
                    <div class="config-item-description">
                        <small>Si está activo, el usuario podrá modificar este campo</small>
                    </div>
                </div>

                <div class="config-item mt-3">
                    <div class="config-item-header">
                        <div class="config-item-title">
                            <div class="config-item-icon">
                                <i class="fas fa-eye"></i>
                            </div>
                            <span class="config-item-text">Mostrar al usuario</span>
                        </div>
                        <label class="switch">
                            <input type="checkbox" id="editMostrarUsuario">
                            <span class="slider"></span>
                        </label>
                    </div>
                    <div class="config-item-description">
                        <small>Si está activo, el campo será visible para el usuario</small>
                    </div>
                </div>
            </form>
        </div>
        <div class="modal-footer-custom">
            <button class="btn btn-primary" id="guardarEdicionCampo">
                <i class="fas fa-save"></i> Guardar Cambios
            </button>
            <button class="btn btn-secondary" id="cancelarEdicionCampo">
                <i class="fas fa-times"></i> Cancelar
            </button>
        </div>
    </div>
</div>

<!-- Loading -->
<div id="camposLoading" class="loading-area" style="display: none;">
    <div class="loading-content">
        <div class="spinner-custom"></div>
        <p class="loading-text">Procesando...</p>
    </div>
</div>