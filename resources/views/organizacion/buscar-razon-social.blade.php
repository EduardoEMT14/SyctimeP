{{-- resources/views/organizacion/razon-social.blade.php --}}
<div class="conceptos-container">
    <div class="form-card">
        <div class="card-header-global">
            <div class="card-header-content">
                <div class="card-header-icon">
                    <i class="fas fa-building"></i>
                </div>
                <div class="card-header-text">
                    <h2>Administrar Razones Sociales</h2>
                    <p><i class="fas fa-file-contract"></i> Catálogo de razones sociales y registros patronales</p>
                </div>
            </div>
            <button class="btn-back" onclick="window.goBackToOrganizacionGrid()">
                <i class="fas fa-arrow-left"></i>
                <span>Volver</span>
            </button>
        </div>

        <div class="card-body">
            <div class="d-flex justify-content-between align-items-center mb-3">
                <div class="btn-group" role="group">
                    <button type="button" class="btn btn-success btn-sm" onclick="exportToExcel('#tablaRazonSocial', 'RazonesSociales', 'Catálogo de Razones Sociales')">
                        <i class="fas fa-file-excel me-1"></i> Excel
                    </button>
                    <button type="button" class="btn btn-danger btn-sm" onclick="exportToPDF('#tablaRazonSocial', 'Catálogo de Razones Sociales', 'razones_sociales')">
                        <i class="fas fa-file-pdf me-1"></i> PDF
                    </button>
                </div>
                <a href="#" class="btn-nuevo" id="btnNuevoRazonSocial">
                    <i class="fas fa-plus"></i> Nueva Razón Social
                </a>
            </div>

            <div class="table-responsive">
                <table class="config-table" id="tablaRazonSocial">
                    <thead>
                        <tr>
                            <th>RAZÓN SOCIAL</th>
                            <th>RFC</th>
                            <th>REPRESENTANTE LEGAL</th>
                            <th>REGISTROS PATRONALES</th>
                            <th>ACCIONES</th>
                        </tr>
                    </thead>
                    <tbody id="razon-social-data">
                        <tr>
                            <td colspan="5" class="text-center py-5">
                                <i class="fas fa-building fa-3x text-muted mb-3"></i>
                                <p class="text-muted">Cargando razones sociales...</p>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    </div>
</div>



<!-- Modal de confirmación para eliminar -->
<div class="modal-custom" id="modalConfirmDeleteRazonSocial">
    <div class="modal-content-custom">
        <div class="modal-header-custom">
            <h3>Confirmar Eliminación</h3>
            <button class="modal-close-custom" id="closeModalDeleteRazonSocial">&times;</button>
        </div>
        <div class="modal-body-custom">
            <p>¿Está seguro que desea eliminar la razón social: <strong id="razonSocialEliminar"></strong>?</p>
            <p class="text-muted small">Esta acción no se puede deshacer.</p>
        </div>
        <div class="modal-footer-custom">
            <button class="btn btn-danger" id="confirmarEliminarRazonSocial">Eliminar</button>
            <button class="btn btn-secondary" id="cancelarEliminarRazonSocial">Cancelar</button>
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
        </div>
        <div class="modal-footer-custom">
            <button class="btn btn-primary" id="aceptarResultado">Aceptar</button>
        </div>
    </div>
</div>

<!-- Loading -->
<div id="razonSocialLoadingGlobal" class="loading-area" style="display: none;">
    <div class="loading-content">
        <div class="spinner-custom"></div>
        <p class="loading-text">Procesando...</p>
    </div>
</div>