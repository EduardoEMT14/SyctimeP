<div class="incapacidades-container">
    <div class="form-card">
        <div class="card-header-global">
            <div class="card-header-content">
                <div class="card-header-icon">
                    <i class="fas fa-notes-medical"></i>
                </div>
                <div class="card-header-text">
                    <h2>Administrar Tipos de Incapacidad</h2>
                    <p><i class="fas fa-tag"></i> Catálogo editable de incapacidades</p>
                </div>
            </div>
            <button class="btn-back" onclick="window.goBackToAsistenciaGrid()">
                <i class="fas fa-arrow-left"></i>
                <span>Volver</span>
            </button>
        </div>

        <div class="card-body">
            <div class="d-flex justify-content-between align-items-center mb-3">
                <div class="btn-group" role="group">
                    <button type="button" class="btn btn-success btn-sm" onclick="exportToExcel('#tablaIncapacidades', 'Incapacidades', 'Tipos de Incapacidad')">
                        <i class="fas fa-file-excel me-1"></i> Excel
                    </button>
                    <button type="button" class="btn btn-danger btn-sm" onclick="exportToPDF('#tablaIncapacidades', 'Tipos de Incapacidad', 'incapacidades')">
                        <i class="fas fa-file-pdf me-1"></i> PDF
                    </button>
                </div>
                <a href="#" class="btn-nuevo" id="btnNuevaIncapacidad">
                    <i class="fas fa-plus"></i> Nuevo Tipo de Incapacidad
                </a>
            </div>
            <div class="table-responsive">
                <table class="config-table" id="tablaIncapacidades">
                    <thead>
                        <tr>
                            <th>NOMBRE</th>
                            <th>CLAVE</th>
                            <th>ACCIONES</th>
                        </tr>
                    </thead>
                    <tbody id="incapacidades-data">
                        <tr>
                            <td colspan="3" class="text-center py-5">
                                <i class="fas fa-notes-medical fa-3x text-muted mb-3"></i>
                                <p class="text-muted">Cargando tipos de incapacidad...</p>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    </div>
</div>

<template id="nuevaIncapacidadTemplate">
    <div class="form-container">
        <div class="form-card">
            <div class="card-header-global">
                <div class="card-header-content">
                    <div class="card-header-icon">
                        <i class="fas fa-notes-medical"></i>
                    </div>
                    <div class="card-header-text">
                        <h2 id="tituloPagina">Nuevo Tipo de Incapacidad</h2>
                        <p>
                            <i class="fas fa-tag"></i>
                            <span id="subtituloPagina">Complete los datos del tipo de incapacidad</span>
                        </p>
                    </div>
                </div>
                <button class="btn-back" id="backToIncapacidadesFromTemplate" onclick="window.volverATablaIncapacidades()">
                    <i class="fas fa-arrow-left"></i>
                    <span>Volver</span>
                </button>
            </div>

            <div class="card-body">
                <div id="formNuevaIncapacidad">
                    @csrf
                    <input type="hidden" id="idIncapacidad" name="idIncapacidad" value="0">

                    <div class="form-section">
                        <h4 class="form-section-title">
                            <i class="fas fa-info-circle"></i>
                            INFORMACIÓN DEL TIPO DE INCAPACIDAD
                        </h4>

                        <div class="form-group">
                            <label for="nombreIncapacidad">
                                Nombre <span class="required">*</span>
                            </label>
                            <input type="text"
                                class="form-control"
                                id="nombreIncapacidad"
                                placeholder="Ej: INCAPACIDAD MATERNIDAD"
                                value="">
                        </div>

                        <div class="form-group">
                            <label for="claveIncapacidad">
                                Clave <span class="required">*</span>
                            </label>
                            <input type="text"
                                class="form-control"
                                id="claveIncapacidad"
                                placeholder="Ej: IM-01"
                                value=""
                                onkeyup="this.value=this.value.toUpperCase();">
                        </div>
                    </div>

                    <div class="form-actions">
                        <button type="button" class="btn btn-secondary" onclick="window.volverATablaIncapacidades()">
                            <i class="fas fa-times"></i> Cancelar
                        </button>
                        <button type="button" class="btn btn-info" id="limpiarFormularioIncapacidad">
                            <i class="fas fa-undo-alt"></i> Limpiar
                        </button>
                        <button type="button" class="btn btn-primary" id="btnGuardarIncapacidad">
                            <i class="fas fa-save"></i> Guardar
                        </button>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <!-- Loading -->
    <div id="incapacidadLoading" class="loading-area" style="display: none;">
        <div class="loading-content">
            <div class="spinner-custom"></div>
            <p class="loading-text">Procesando...</p>
        </div>
    </div>
</template>

<!-- Modal de confirmación para eliminar -->
<div class="modal-custom" id="modalConfirmDeleteIncapacidad">
    <div class="modal-content-custom">
        <div class="modal-header-custom">
            <h3>Confirmar Eliminación</h3>
            <button class="modal-close-custom" id="closeModalDeleteIncapacidad">&times;</button>
        </div>
        <div class="modal-body-custom">
            <p>¿Está seguro que desea eliminar el tipo de incapacidad: <strong id="incapacidadEliminar"></strong>?</p>
            <p class="text-muted small">Esta acción no se puede deshacer.</p>
        </div>
        <div class="modal-footer-custom">
            <button class="btn btn-danger" id="confirmarEliminarIncapacidad">Eliminar</button>
            <button class="btn btn-secondary" id="cancelarEliminarIncapacidad">Cancelar</button>
        </div>
    </div>
</div>

<!-- Loading overlay -->
<div id="incapacidadLoadingGlobal" style="display: none; position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(255,255,255,0.8); z-index: 9999; justify-content: center; align-items: center;">
    <div class="text-center">
        <div class="spinner-border text-primary" style="width: 3rem; height: 3rem;" role="status">
            <span class="visually-hidden">Cargando...</span>
        </div>
        <p class="mt-2">Procesando...</p>
    </div>
</div>