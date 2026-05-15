<!-- Modal Confirmar Eliminación -->
<template id="modalEliminarPuntoTemplate">
    <div class="modal-custom" id="modalEliminarPunto" style="display: flex;">
        <div class="modal-content-custom modal-delete-content">
            <div class="modal-delete-header">
                <div class="modal-delete-icon">
                    <i class="fas fa-trash-alt"></i>
                </div>
                <h3>Eliminar Punto Geográfico</h3>
            </div>
            <div class="modal-delete-body">
                <p>¿Está seguro que desea eliminar este punto?</p>
                <strong id="puntoEliminarNombre" class="puesto-nombre"></strong>
                <p class="advertencia">⚠️ Esta acción no se puede deshacer.</p>
            </div>
            <div class="modal-delete-footer">
                <button type="button" class="btn btn-secondary" onclick="cerrarModalEliminarPunto()">Cancelar</button>
                <button type="button" class="btn btn-danger" id="confirmarEliminarPunto">Eliminar</button>
            </div>
        </div>
    </div>
    <div class="modal-overlay" onclick="cerrarModalEliminarPunto()"></div>
</template>

<template id="modalPuntoEspecificoUsuarioTemplate">
    <div class="modal-custom" id="modalPuntoEspecificoUsuario" style="display: flex;">
        <div class="modal-content-custom" style="max-width: 700px; max-height: 90vh;">
            <div class="modal-header-custom">
                <h5 class="modal-title">
                    <i class="fas fa-map-pin"></i>
                    <span id="tituloModalPuntoUsuario">Agregar Punto Específico</span>
                </h5>
                <button type="button" class="modal-close-custom" onclick="cerrarModalPuntoEspecificoUsuario()">
                    <i class="fas fa-times"></i>
                </button>
            </div>

            <div class="modal-body-custom" style="overflow-y: auto;">
                <input type="hidden" id="editPuntoUsuarioId" value="">

                <div class="form-group">
                    <label>Nombre del punto (opcional)</label>
                    <input type="text" id="editPuntoUsuarioNombre" class="form-control" placeholder="Ej: Casa del empleado">
                </div>

                <div class="form-group">
                    <label>Buscar dirección</label>
                    <div class="input-with-icon">
                        <i class="fas fa-search"></i>
                        <input type="text" id="editPuntoUsuarioDireccion" class="form-control" placeholder="Calle, colonia, código postal...">
                    </div>
                    <button type="button" class="btn btn-secondary btn-sm" onclick="buscarDireccionPuntoUsuario()" style="margin-top: 8px;">
                        <i class="fas fa-search"></i> Buscar
                    </button>
                </div>

                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px;">
                    <div class="form-group">
                        <label>Latitud <span class="required">*</span></label>
                        <input type="number" id="editPuntoUsuarioLat" class="form-control" placeholder="19.432608" step="0.000001" required>
                    </div>
                    <div class="form-group">
                        <label>Longitud <span class="required">*</span></label>
                        <input type="number" id="editPuntoUsuarioLon" class="form-control" placeholder="-99.133209" step="0.000001" required>
                    </div>
                </div>

                <div class="form-group">
                    <label>Radio de cobertura (metros)</label>
                    <div style="display: flex; align-items: center; gap: 15px;">
                        <input type="range" id="editPuntoUsuarioRadioRange" min="10" max="1000" value="100" step="10" style="flex: 1;">
                        <input type="number" id="editPuntoUsuarioRadio" class="form-control" value="100" min="10" max="1000" style="width: 100px;">
                        <span>metros</span>
                    </div>
                </div>

                <div class="form-group">
                    <label>Seleccionar en mapa</label>
                    <div id="mapaPuntoUsuarioGeo" style="height: 280px; border-radius: var(--radius); border: 1px solid var(--border-color);"></div>
                    <button type="button" class="btn btn-secondary btn-sm" onclick="usarUbicacionActualPuntoUsuario()" style="margin-top: 10px;">
                        <i class="fas fa-location-arrow"></i> Usar mi ubicación actual
                    </button>
                </div>
            </div>

            <div class="modal-footer-custom">
                <button type="button" class="btn btn-secondary" onclick="cerrarModalPuntoEspecificoUsuario()">Cancelar</button>
                <button type="button" class="btn btn-primary" onclick="guardarPuntoEspecificoUsuario()">
                    <i class="fas fa-save"></i> Guardar Punto
                </button>
            </div>
        </div>
    </div>
    <div class="modal-overlay" onclick="cerrarModalPuntoEspecificoUsuario()"></div>
</template>