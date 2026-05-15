<div class="form-container">
    <div class="form-card">
        <div class="card-header-global">
            <div class="card-header-content">
                <div class="card-header-icon">
                    <i class="fas fa-building"></i>
                </div>
                <div class="card-header-text">
                    <h2 id="tituloPagina">Nueva Razón Social</h2>
                    <p>
                        <i class="fas fa-file-contract"></i>
                        <span id="subtituloPagina">Complete los datos de la razón social</span>
                    </p>
                </div>
            </div>
            <button class="btn-back" onclick="window.goBackToOrganizacionGrid()">
                <i class="fas fa-arrow-left"></i>
                <span>Volver</span>
            </button>
        </div>

        <div class="card-body">
            <form id="formNuevoRazonSocial">
                @csrf
                <input type="hidden" id="idRazonSocial" name="idRazonSocial" value="0">

                <div class="form-section">
                    <h4 class="form-section-title">
                        <i class="fas fa-info-circle"></i>
                        DATOS DE LA RAZÓN SOCIAL
                    </h4>

                    <div class="form-grid">
                        <div class="col-span-6">
                            <div class="form-group">
                                <label for="nombreRazonSocial">
                                    Nombre de Razón Social <span class="required">*</span>
                                </label>
                                <input type="text" class="form-control" id="nombreRazonSocial" placeholder="Ej: Empresa ABC S.A. de C.V.">
                            </div>
                        </div>
                        <div class="col-span-6">
                            <div class="form-group">
                                <label for="rfcRazonSocial">
                                    RFC <span class="required">*</span>
                                </label>
                                <input type="text" class="form-control" id="rfcRazonSocial" placeholder="Ej: ABC123456DEF" onkeyup="this.value=this.value.toUpperCase();">
                            </div>
                        </div>
                    </div>

                    <div class="form-grid">
                        <div class="col-span-4">
                            <div class="form-group">
                                <label for="calleRazonSocial">Calle</label>
                                <input type="text" class="form-control" id="calleRazonSocial" placeholder="Calle">
                            </div>
                        </div>
                        <div class="col-span-2">
                            <div class="form-group">
                                <label for="numeroExteriorRazonSocial">Núm. Exterior</label>
                                <input type="text" class="form-control" id="numeroExteriorRazonSocial" placeholder="No.">
                            </div>
                        </div>
                        <div class="col-span-2">
                            <div class="form-group">
                                <label for="numeroInteriorRazonSocial">Núm. Interior</label>
                                <input type="text" class="form-control" id="numeroInteriorRazonSocial" placeholder="Int.">
                            </div>
                        </div>
                        <div class="col-span-4">
                            <div class="form-group">
                                <label for="coloniaRazonSocial">Colonia</label>
                                <input type="text" class="form-control" id="coloniaRazonSocial" placeholder="Colonia">
                            </div>
                        </div>
                        <div class="col-span-2">
                            <div class="form-group">
                                <label for="codigoPostalRazonSocial">Código Postal</label>
                                <input type="text" class="form-control" id="codigoPostalRazonSocial" placeholder="CP">
                            </div>
                        </div>
                        <div class="col-span-3">
                            <div class="form-group">
                                <label for="estadoRazonSocial">Estado</label>
                                <input type="text" class="form-control" id="estadoRazonSocial" placeholder="Estado">
                            </div>
                        </div>
                        <div class="col-span-3">
                            <div class="form-group">
                                <label for="ciudadRazonSocial">Ciudad</label>
                                <input type="text" class="form-control" id="ciudadRazonSocial" placeholder="Ciudad">
                            </div>
                        </div>
                    </div>

                    <div class="form-group">
                        <label for="representanteLegalRazonSocial">
                            Representante Legal <span class="required">*</span>
                        </label>
                        <input type="text" class="form-control" id="representanteLegalRazonSocial" placeholder="Nombre completo del representante legal">
                    </div>
                </div>

                <!-- SECCIÓN DE REGISTROS PATRONALES -->
                <div class="form-section">
                    <div class="d-flex justify-content-between align-items-center mb-3">
                        <h4 class="form-section-title mb-0">
                            <i class="fas fa-registered"></i>
                            REGISTROS PATRONALES
                        </h4>
                        <button type="button" class="btn btn-sm btn-primary" id="btnAgregarRegistroPatronal">
                            <i class="fas fa-plus"></i> Agregar Registro Patronal
                        </button>
                    </div>
                    <div class="table-responsive">
                        <table class="config-table" id="tablaRegistrosPatronales">
                            <thead>
                                <tr>
                                    <th>NOMBRE</th>
                                    <th>REGISTRO PATRONAL</th>
                                    <th>ESTADO</th>
                                    <th>RIESGO</th>
                                    <th>ACCIONES</th>
                                </tr>
                            </thead>
                            <tbody id="registrosPatronalesList">
                                <tr>
                                    <td colspan="5" class="text-center text-muted">No hay registros patronales agregados</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>

                <div class="form-actions">
                    <button type="button" class="btn btn-secondary" id="cancelarRazonSocial">
                        <i class="fas fa-times"></i> Cancelar
                    </button>
                    <button type="button" class="btn btn-info" id="limpiarFormularioRazonSocial">
                        <i class="fas fa-undo-alt"></i> Limpiar
                    </button>
                    <button type="button" class="btn btn-primary" id="btnGuardarRazonSocial">
                        <i class="fas fa-save"></i> Guardar Razón Social
                    </button>
                </div>
            </form>
        </div>
    </div>
</div>

<!-- Loading -->
<div id="razonSocialLoading" class="loading-area" style="display: none;">
    <div class="loading-content">
        <div class="spinner-custom"></div>
        <p class="loading-text">Procesando...</p>
    </div>
</div>