<div class="puestos-container">
    <!-- Header con botón de regreso (IDÉNTICO al de horarios) -->
    <div class="form-card">
        <div class="card-header-global">
            <div class="card-header-content">
                <div class="card-header-icon">
                    <i class="fas fa-briefcase"></i>
                </div>
                <div class="card-header-text">
                    <h2>Administrar Puestos</h2>
                    <p><i class="fas fa-sitemap"></i> Configuración de puestos y agrupaciones</p>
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
                    <button type="button" class="btn btn-success" onclick="exportToExcel('#tablaPuestos', 'Puestos', 'Catálogo de Puestos')">
                        <i class="fas fa-file-excel me-1"></i> Excel
                    </button>
                    <button type="button" class="btn btn-danger" onclick="exportToPDF('#tablaPuestos', 'Catálogo de Puestos', 'puestos')">
                        <i class="fas fa-file-pdf me-1"></i> PDF
                    </button>
                </div>
                <a href="#" class="btn-nuevo" id="btnNuevoPuesto">
                    <i class="fas fa-plus"></i> Nuevo Puesto
                </a>
            </div>
            <!-- Tabla con headers CORRECTOS para puestos -->
            <div class="table-responsive">
                <table class="config-table" id="tablaPuestos">
                    <thead>
                        <tr>
                            <th style="text-align: left;">CLAVE</th>
                            <th>NOMBRE</th>
                            <th>PUESTO PADRE</th>
                            <th>ACCIONES</th>
                        </tr>
                    </thead>
                    <tbody id="puestos-data">
                        <!-- Los datos se cargarán vía AJAX -->
                        <tr>
                            <td colspan="4" style="text-align: center; color: var(--text-muted);">
                                <i class="fas fa-briefcase" style="font-size: 25px; margin-bottom: 10px; display: block; opacity: 0.5;"></i>
                                <span>Cargando puestos...</span>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    </div>
</div>

<!-- Modal de confirmación para eliminar -->
<div class="modal-custom" id="modalConfirmDeletePuesto" style="display: none;">
    <div class="modal-content-custom modal-delete-content">
        <div class="modal-delete-header">
            <div class="modal-delete-icon">
                <i class="fas fa-trash-alt"></i>
            </div>
            <h3>Eliminar Puesto</h3>
        </div>
        <div class="modal-delete-body">
            <p>¿Está seguro que desea eliminar el puesto?</p>
            <strong id="puestoEliminar" class="puesto-nombre"></strong>
            <p class="advertencia">⚠️ Esta acción no se puede deshacer.</p>
        </div>
        <div class="modal-delete-footer">
            <button type="button" class="btn btn-secondary" id="cancelarEliminarPuesto">Cancelar</button>
            <button type="button" class="btn btn-danger" id="confirmarEliminarPuesto">Eliminar</button>
        </div>
    </div>
</div>