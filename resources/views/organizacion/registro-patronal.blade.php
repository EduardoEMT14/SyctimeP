<div class="modal-custom" id="modalRegistroPatronal" style="display: flex;">
    <div class="modal-content-custom" style="max-width: 700px;">
        <div class="modal-header-custom">
            <h3><i class="fas fa-registered"></i> Registro Patronal</h3>
            <button class="modal-close-custom" id="closeModalRegistroPatronal">&times;</button>
        </div>
        <div class="modal-body-custom">
            <div class="alert alert-info mb-3">
                <i class="fas fa-info-circle"></i>
                Puede seleccionar un registro patronal existente o crear uno nuevo
            </div>

            <!-- Selector de Registros Patronales Existentes -->
            <div class="form-group mb-3">
                <label for="selectRegistroPatronalExistente">Seleccionar registro existente</label>
                <div class="input-group">
                    <select id="selectRegistroPatronalExistente" class="form-control">
                        <option value="">-- Seleccionar registro patronal --</option>
                    </select>
                    <button type="button" class="btn btn-outline-primary" id="btnCargarRegistroSeleccionado">
                        <i class="fas fa-arrow-right"></i> Cargar
                    </button>
                </div>
            </div>

            <hr class="my-3">

            <h5 class="mb-3"><i class="fas fa-plus-circle"></i> O crear uno nuevo</h5>

            <form id="formNuevoRegistroPatronal">
                <input type="hidden" id="idRegistroPatronal" value="0">
                <input type="hidden" id="idRazonSocialRegistro" value="">

                <div class="form-grid">
                    <div class="col-span-6">
                        <div class="form-group">
                            <label for="nombreRegistroPatronal">
                                Nombre del Registro <span class="required">*</span>
                            </label>
                            <input type="text" class="form-control" id="nombreRegistroPatronal" placeholder="Ej: Registro Principal">
                        </div>
                    </div>
                    <div class="col-span-6">
                        <div class="form-group">
                            <label for="numeroRegistroPatronal">
                                Número de Registro <span class="required">*</span>
                                <small class="text-muted">(11 posiciones)</small>
                            </label>
                            <input type="text" class="form-control" id="numeroRegistroPatronal" placeholder="12345678901" maxlength="11">
                        </div>
                    </div>
                </div>

                <div class="form-grid">
                    <div class="col-span-4">
                        <div class="form-group">
                            <label for="calleRegistroPatronal">Calle</label>
                            <input type="text" class="form-control" id="calleRegistroPatronal" placeholder="Calle">
                        </div>
                    </div>
                    <div class="col-span-2">
                        <div class="form-group">
                            <label for="numExteriorRegistroPatronal">Núm. Exterior</label>
                            <input type="text" class="form-control" id="numExteriorRegistroPatronal" placeholder="No.">
                        </div>
                    </div>
                    <div class="col-span-2">
                        <div class="form-group">
                            <label for="numInteriorRegistroPatronal">Núm. Interior</label>
                            <input type="text" class="form-control" id="numInteriorRegistroPatronal" placeholder="Int.">
                        </div>
                    </div>
                    <div class="col-span-4">
                        <div class="form-group">
                            <label for="coloniaRegistroPatronal">Colonia</label>
                            <input type="text" class="form-control" id="coloniaRegistroPatronal" placeholder="Colonia">
                        </div>
                    </div>
                    <div class="col-span-2">
                        <div class="form-group">
                            <label for="codigoPostalRegistroPatronal">Código Postal</label>
                            <input type="text" class="form-control" id="codigoPostalRegistroPatronal" placeholder="CP">
                        </div>
                    </div>
                    <div class="col-span-3">
                        <div class="form-group">
                            <label for="estadoRegistroPatronal">Estado</label>
                            <input type="text" class="form-control" id="estadoRegistroPatronal" placeholder="Estado">
                        </div>
                    </div>
                    <div class="col-span-3">
                        <div class="form-group">
                            <label for="ciudadRegistroPatronal">Ciudad</label>
                            <input type="text" class="form-control" id="ciudadRegistroPatronal" placeholder="Ciudad">
                        </div>
                    </div>
                </div>

                <div class="form-group">
                    <label for="porcentajeRiesgoRegistroPatronal">
                        Porcentaje de Riesgo <span class="required">*</span>
                    </label>
                    <div class="input-group">
                        <input type="number" class="form-control" id="porcentajeRiesgoRegistroPatronal" placeholder="0.00" step="0.01">
                        <span class="input-group-text">%</span>
                    </div>
                </div>
            </form>
        </div>
        <div class="modal-footer-custom">
            <button class="btn btn-secondary" id="cancelarRegistroPatronal">Cancelar</button>
            <button class="btn btn-primary" id="guardarRegistroPatronal">
                <i class="fas fa-save"></i> Guardar Registro
            </button>
        </div>
    </div>
</div>