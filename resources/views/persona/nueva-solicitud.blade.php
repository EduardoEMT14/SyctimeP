<div class="form-container">
    <div class="form-card">
        <div class="card-header-global">
            <div class="card-header-content">
                <div class="card-header-icon">
                    <i class="fas fa-plus-circle"></i>
                </div>
                <div class="card-header-text">
                    <h2>Nueva Solicitud</h2>
                    <p><i class="fas fa-calendar-alt"></i> Solicitar permiso, vacaciones o incapacidad</p>
                </div>
            </div>
            <button class="btn-back" id="backToSolicitudes">
                <i class="fas fa-arrow-left"></i>
                <span>Volver</span>
            </button>
        </div>

        <div class="card-body">
            <form id="formNuevaSolicitud">
                @csrf

                <!-- Selector de Tipo de Solicitud -->
                <div class="folder-section">
                    <div class="folder-header" onclick="toggleFormSection('tipoSolicitudSection')">
                        <div class="folder-title">
                            <i class="fas fa-tag"></i>
                            <h3>TIPO DE SOLICITUD</h3>
                        </div>
                        <div class="folder-controls">
                            <i class="fas fa-chevron-down folder-arrow" id="arrow-tipoSolicitudSection"></i>
                        </div>
                    </div>
                    <div class="section-content" id="section-tipoSolicitudSection">
                        <div class="tipo-solicitud-group">
                            <div class="tipo-option">
                                <input type="radio" name="tipoSolicitud" id="tipoPermiso" value="permiso" checked>
                                <label for="tipoPermiso" class="tipo-label">
                                    <i class="fas fa-file-signature"></i>
                                    <span>Permiso</span>
                                    <small>Solicitud de permisos personales, enfermedad, etc.</small>
                                </label>
                            </div>
                            <div class="tipo-option">
                                <input type="radio" name="tipoSolicitud" id="tipoVacaciones" value="vacaciones">
                                <label for="tipoVacaciones" class="tipo-label">
                                    <i class="fas fa-umbrella-beach"></i>
                                    <span>Vacaciones</span>
                                    <small>Solicitud de días de vacaciones</small>
                                </label>
                            </div>
                            <div class="tipo-option">
                                <input type="radio" name="tipoSolicitud" id="tipoIncapacidad" value="incapacidad">
                                <label for="tipoIncapacidad" class="tipo-label">
                                    <i class="fas fa-notes-medical"></i>
                                    <span>Incapacidad</span>
                                    <small>Solicitud de incapacidad médica</small>
                                </label>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Datos de la Solicitud -->
                <div class="folder-section">
                    <div class="folder-header" onclick="toggleFormSection('datosSolicitud')">
                        <div class="folder-title">
                            <i class="fas fa-info-circle"></i>
                            <h3>DATOS DE LA SOLICITUD</h3>
                        </div>
                        <div class="folder-controls">
                            <i class="fas fa-chevron-down folder-arrow" id="arrow-datosSolicitud"></i>
                        </div>
                    </div>
                    <div class="section-content" id="section-datosSolicitud">

                        <!-- Sección para PERMISOS -->
                        <div id="seccionPermisos" class="tipo-seccion">
                            <div class="form-grid grid-cols-2">
                                <div class="form-group">
                                    <label>Tipo de Permiso <span class="required">*</span></label>
                                    <select id="tipoPermisoSelect" class="form-control" required>
                                        <option value="">Seleccione un tipo de permiso</option>
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label>Días máximos por solicitud</label>
                                    <input type="text" id="diasOtorgadosPermiso" class="form-control" readonly disabled>
                                    <small class="form-text text-muted">Máximo de días permitidos por solicitud</small>
                                </div>
                            </div>
                        </div>

                        <!-- Sección para VACACIONES -->
                        <div id="seccionVacaciones" class="tipo-seccion" style="display: none;">
                            <div class="alert alert-info vacaciones-info">
                                <i class="fas fa-info-circle"></i>
                                <div>
                                    <strong>Solicitud de Vacaciones</strong><br>
                                    Los días solicitados no deben exceder los días disponibles.
                                </div>
                            </div>
                            <div class="form-group">
                                <label>Días disponibles de vacaciones</label>
                                <div class="dias-disponibles-container">
                                    <i class="fas fa-calendar-check"></i>
                                    <span class="tipo-label-1" id="diasDisponiblesVacaciones">Cargando...</span>
                                </div>
                            </div>
                        </div>

                        <!-- Sección para INCAPACIDAD -->
                        <div id="seccionIncapacidad" class="tipo-seccion" style="display: none;">
                            <div class="alert alert-info">
                                <i class="fas fa-notes-medical"></i>
                                <div>
                                    <strong>Registrar Incapacidad</strong><br>
                                    Complete los datos para registrar una incapacidad a un empleado.
                                </div>
                            </div>

                            <div class="form-grid grid-cols-3">
                                <div class="form-group">
                                    <label>Empleado <span class="required">*</span></label>
                                    <select id="empleadoIncapacidad" class="form-control" required>
                                        <option value="">Seleccione un empleado</option>
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label>Tipo de Incapacidad <span class="required">*</span></label>
                                    <select id="tipoDeIncapacidad" class="form-control" required>
                                        <option value="">Seleccione un tipo</option>
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label>Folio</label>
                                    <input type="text" id="folioIncapacidad" class="form-control" placeholder="Se genera automáticamente" readonly>
                                </div>
                                <div class="form-group">
                                    <label>&nbsp;</label>
                                    <div></div>
                                </div>
                            </div>
                        </div>

                        <!-- Campos comunes a todos los tipos -->
                        <div class="form-grid grid-cols-2">
                            <div class="form-group">
                                <label>Fecha Desde <span class="required">*</span></label>
                                <input type="date" id="fechaDesde" class="form-control" required>
                            </div>
                            <div class="form-group" id="horaDesdeGroup">
                                <label>Hora Desde</label>
                                <input type="time" id="horaDesde" class="form-control" value="09:00">
                            </div>
                        </div>

                        <div class="form-grid grid-cols-2">
                            <div class="form-group">
                                <label>Fecha Hasta <span class="required">*</span></label>
                                <input type="date" id="fechaHasta" class="form-control" required>
                            </div>
                            <div class="form-group" id="horaHastaGroup">
                                <label>Hora Hasta</label>
                                <input type="time" id="horaHasta" class="form-control" value="18:00">
                            </div>
                        </div>

                        <div class="form-group">
                            <label>Comentario</label>
                            <textarea id="comentario" class="form-control" rows="3" placeholder="Motivo de la solicitud..."></textarea>
                        </div>

                        <!-- Mensaje de validación de días -->
                        <div id="validacionDias" class="validation-message" style="display: none;"></div>
                    </div>
                </div>

                <div class="form-actions">
                    <button type="button" class="btn btn-secondary" id="cancelarSolicitud">
                        <i class="fas fa-times"></i> Cancelar
                    </button>
                    <button type="submit" class="btn btn-primary" id="guardarSolicitud">
                        <i class="fas fa-save"></i> Enviar Solicitud
                    </button>
                </div>
            </form>
        </div>
    </div>
</div>

<!-- Loading -->
<div id="nuevaSolicitudLoading" class="loading-area" style="display: none;">
    <div class="loading-content">
        <div class="spinner-custom"></div>
        <p class="loading-text">Enviando solicitud...</p>
    </div>
</div>