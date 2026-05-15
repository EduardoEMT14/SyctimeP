<div class="agrupaciones-container">
    <div class="form-card">
        <div class="card-header-global">
            <div class="card-header-content">
                <div class="card-header-icon">
                    <i class="fas fa-layer-group"></i>
                </div>
                <div class="card-header-text">
                    <h2>Administrar Agrupaciones</h2>
                    <p><i class="fas fa-tags"></i> Catálogo de agrupaciones del sistema</p>
                </div>
            </div>
            <button class="btn-back" onclick="window.goBackToOrganizacionGrid()">
                <i class="fas fa-arrow-left"></i>
                <span>Volver</span>
            </button>
        </div>

        <div class="card-body" style="padding: 20px;">
            <div style="display: flex; justify-content: flex-end; margin-bottom: 20px;">
                <button onclick="nuevaAgrupacion()" class="btn btn-primary" id="btnNuevaAgrupacion" style="padding: 8px 16px; font-size: 13px; border-radius: 20px; display: inline-flex; align-items: center; gap: 8px;">
                    <i class="fas fa-plus"></i>
                    Nueva Agrupación
                </button>
            </div>

            <div class="table-responsive">
                <table class="config-table" id="tablaAgrupaciones">
                    <thead>
                        <tr>
                            <th>NOMBRE</th>
                            <th>ELEMENTOS</th>
                            <th>ACCIONES</th>
                        </tr>
                    </thead>
                    <tbody id="agrupaciones-data">
                    </tbody>
                </table>
            </div>
        </div>
    </div>
</div>


<!-- Loading -->
<div id="nuevaAgrupacionLoading" class="loading-area" style="display: none;">
    <div class="loading-content" style="padding: 20px;">
        <div class="spinner-custom" style="width: 50px; height: 50px;"></div>
        <p class="loading-text" style="font-size: 13px; margin-top: 10px;">Guardando información...</p>
    </div>
</div>

<!-- Modal de confirmación para eliminar agrupación -->
<div class="modal-custom" id="modalConfirmDeleteAgrupacion" style="display: none;">
    <div class="modal-content-custom modal-delete-content">
        <div class="modal-delete-header">
            <div class="modal-delete-icon">
                <i class="fas fa-trash-alt"></i>
            </div>
            <h3>Eliminar Agrupación</h3>
        </div>
        <div class="modal-delete-body">
            <p>¿Está seguro que desea eliminar la agrupación?</p>
            <strong id="agrupacionEliminar" class="puesto-nombre"></strong>
            <p class="advertencia">⚠️ Esta acción no se puede deshacer.</p>
        </div>
        <div class="modal-delete-footer">
            <button type="button" class="btn btn-secondary" id="cancelarEliminarAgrupacion">Cancelar</button>
            <button type="button" class="btn btn-danger" id="confirmarEliminarAgrupacion">Eliminar</button>
        </div>
    </div>
</div>