<div class="modal fade" id="NuevaLicencia" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog modal-lg">
        <div class="modal-content">
            <div class="modal-header" style="background: #096893; color: white;">
                <h5 class="modal-title">
                    <i class="fas fa-id-card me-2"></i>Nueva Licencia
                </h5>
                <button type="button" class="btn-close btn-close-white" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <div class="modal-body">
                <div class="row g-3">
                    <div class="col-md-6">
                        <label class="form-label fw-semibold">Tipo de Licencia</label>
                        <select name="licencia" id="licencia" class="form-select form-select-lg" onchange="tipolicencia(this.value);">
                            <option value="">Seleccione...</option>
                        </select>
                    </div>
                    <div class="col-md-6">
                        <label class="form-label fw-semibold">Vigencia</label>
                        <input type="date" class="form-control form-control-lg" name="FechaLic" id="FechaLic">
                    </div>
                    <div class="col-md-6" id="RenglonServicioMedico">
                        <div class="form-check form-switch">
                            <input class="form-check-input" type="checkbox" name="servmedico" id="servmedico"
                                onchange="CheckServMed(this.checked);" value="1" style="transform: scale(1.5);">
                            <label class="form-check-label ms-2" for="servmedico">Apto Médico</label>
                        </div>
                    </div>
                    <div class="col-md-6">
                        <label class="form-label fw-semibold">Vigencia Apto Médico</label>
                        <input type="date" class="form-control form-control-lg" name="vigservmedico" id="vigservmedico" disabled>
                    </div>
                    <div class="col-md-12">
                        <label class="form-label fw-semibold">Número de Licencia</label>
                        <input type="text" class="form-control form-control-lg" name="numLicencia" id="numLicencia"
                            placeholder="Ingrese número de licencia">
                    </div>
                </div>
            </div>
            <div class="modal-footer">
                <button type="button" class="btn btn-lg" data-bs-dismiss="modal" style="background: #e9ecef;">
                    <i class="fas fa-times me-2"></i>Cancelar
                </button>
                <button type="button" class="btn btn-lg" id="bt_add_Licencia" data-bs-dismiss="modal"
                    style="background: #096893; color: white;">
                    <i class="fas fa-save me-2"></i>Guardar
                </button>
            </div>
        </div>
    </div>
</div>