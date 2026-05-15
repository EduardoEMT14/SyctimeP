<div class="conceptos-container">
    <div class="form-card">
        <div class="card-header-global">
            <div class="card-header-content">
                <div class="card-header-icon">
                    <i class="fas fa-coins"></i>
                </div>
                <div class="card-header-text">
                    <h2>Administrar Conceptos</h2>
                    <p><i class="fas fa-tag"></i> Catálogo editable de conceptos</p>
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
                    <button type="button" class="btn btn-success btn-sm" onclick="exportToExcel('#tablaConceptos', 'Conceptos', 'Catálogo de Conceptos')">
                        <i class="fas fa-file-excel me-1"></i> Excel
                    </button>
                    <button type="button" class="btn btn-danger btn-sm" onclick="exportToPDF('#tablaConceptos', 'Catálogo de Conceptos', 'conceptos')">
                        <i class="fas fa-file-pdf me-1"></i> PDF
                    </button>
                </div>
                <a href="#" class="btn-nuevo" id="btnNuevoConcepto">
                    <i class="fas fa-plus"></i> Nuevo Concepto
                </a>
            </div>

            <div class="table-responsive">
                <table class="config-table" id="tablaConceptos">
                    <thead>
                        <tr>
                            <th>NOMBRE</th>
                            <th>CLAVE</th>
                            <th>ACCIONES</th>
                        </tr>
                    </thead>
                    <tbody id="conceptos-data">
                        <tr>
                            <td colspan="3" class="text-center py-5">
                                <i class="fas fa-coins fa-3x text-muted mb-3"></i>
                                <p class="text-muted">Cargando conceptos...</p>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    </div>
</div>

<template id="nuevoConceptoTemplate">
    <div class="form-container">
        <div class="form-card">
            <div class="card-header-global">
                <div class="card-header-content">
                    <div class="card-header-icon">
                        <i class="fas fa-coins"></i>
                    </div>
                    <div class="card-header-text">
                        <h2 id="tituloPagina">Nuevo Concepto</h2>
                        <p>
                            <i class="fas fa-tag"></i>
                            <span id="subtituloPagina">Complete los datos del concepto</span>
                        </p>
                    </div>
                </div>
                <button class="btn-back" id="backToConceptosFromTemplate" onclick="window.volverATablaConceptos()">
                    <i class="fas fa-arrow-left"></i>
                    <span>Volver</span>
                </button>
            </div>

            <div class="card-body">
                <div id="formNuevoConcepto">
                    @csrf
                    <input type="hidden" id="idConcepto" name="idConcepto" value="0">

                    <div class="form-section">
                        <h4 class="form-section-title">
                            <i class="fas fa-info-circle"></i>
                            INFORMACIÓN DEL CONCEPTO
                        </h4>

                        <div class="form-group">
                            <label for="nombreConcepto">
                                Nombre del concepto <span class="required">*</span>
                            </label>
                            <input type="text"
                                class="form-control"
                                id="nombreConcepto"
                                placeholder="Ej: HORAS EXTRAS"
                                value="">
                        </div>

                        <div class="form-group">
                            <label for="claveConcepto">
                                Clave del concepto <span class="required">*</span>
                            </label>
                            <input type="text"
                                class="form-control"
                                id="claveConcepto"
                                placeholder="Ej: HE-01"
                                value=""
                                onkeyup="this.value=this.value.toUpperCase();">
                        </div>
                    </div>

                    <div class="form-actions">
                        <button type="button" class="btn btn-secondary" id="cancelarConcepto">
                            <i class="fas fa-times"></i> Cancelar
                        </button>
                        <button type="button" class="btn btn-info" id="limpiarFormularioConcepto">
                            <i class="fas fa-undo-alt"></i> Limpiar
                        </button>
                        <button type="button" class="btn btn-primary" id="btnGuardarConcepto">
                            <i class="fas fa-save"></i> Guardar
                        </button>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <!-- Loading -->
    <div id="conceptoLoading" class="loading-area" style="display: none;">
        <div class="loading-content">
            <div class="spinner-custom"></div>
            <p class="loading-text">Procesando...</p>
        </div>
    </div>
</template>

<!-- Modal de confirmación para eliminar -->
<div class="modal-custom" id="modalConfirmDeleteConcepto">
    <div class="modal-content-custom">
        <div class="modal-header-custom">
            <h3>Confirmar Eliminación</h3>
            <button class="modal-close-custom" id="closeModalDeleteConcepto">&times;</button>
        </div>
        <div class="modal-body-custom">
            <p>¿Está seguro que desea eliminar el concepto: <strong id="conceptoEliminar"></strong>?</p>
            <p class="text-muted small">Esta acción no se puede deshacer.</p>
        </div>
        <div class="modal-footer-custom">
            <button class="btn btn-danger" id="confirmarEliminarConcepto">Eliminar</button>
            <button class="btn btn-secondary" id="cancelarEliminarConcepto">Cancelar</button>
        </div>
    </div>
</div>

<!-- Modal de resultado -->
<div class="modal-custom" id="modalResultado">
    <div class="modal-content-custom" style="max-width: 400px;">
        <div class="modal-header-custom">
            <h3 id="resultadoTitulo">Resultado</h3>
            <button class="modal-close-custom" id="closeModalResultado">&times;</button>
        </div>
        <div class="modal-body-custom text-center" id="resultadoContenido">
            <!-- Contenido dinámico -->
        </div>
        <div class="modal-footer-custom">
            <button class="btn btn-primary" id="aceptarResultado">Aceptar</button>
        </div>
    </div>
</div>

<div id="conceptoLoadingGlobal" class="loading-area" style="display: none;">
    <div class="loading-content">
        <div class="spinner-custom"></div>
        <p class="loading-text">Procesando...</p>
    </div>
</div>