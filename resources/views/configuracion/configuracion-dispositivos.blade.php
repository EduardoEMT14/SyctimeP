<div class="configuracion-dispositivos-container">
    <div class="form-card">
        <div class="card-header-global">
            <div class="card-header-content">
                <div class="card-header-icon">
                    <i class="fas fa-sliders-h"></i>
                </div>
                <div class="card-header-text">
                    <h2>Configuración de Dispositivos Biométricos</h2>
                    <p>
                        <i class="fas fa-clock"></i>
                        <span>Sincronización de fecha, hora y configuración de dispositivos</span>
                    </p>
                </div>
            </div>
            <button class="btn-back" onclick="window.goBackToAsistenciaGrid()">
                <i class="fas fa-arrow-left"></i>
                <span>Volver</span>
            </button>
        </div>

        <div class="card-body">

            <!-- Tarjetas de resumen -->
            <div class="stats-grid">
                <div class="stat-card">
                    <div class="stat-icon info">
                        <i class="fas fa-microchip"></i>
                    </div>
                    <div class="stat-info">
                        <span class="stat-label">Total Dispositivos</span>
                        <span class="stat-value" id="totalDispositivosConfig">0</span>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon success">
                        <i class="fas fa-check-circle"></i>
                    </div>
                    <div class="stat-info">
                        <span class="stat-label">Configurados</span>
                        <span class="stat-value" id="totalConfigurados">0</span>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon warning">
                        <i class="fas fa-clock"></i>
                    </div>
                    <div class="stat-info">
                        <span class="stat-label">Hora no sincronizada</span>
                        <span class="stat-value" id="totalHoraNoSinc">0</span>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon danger">
                        <i class="fas fa-exclamation-triangle"></i>
                    </div>
                    <div class="stat-info">
                        <span class="stat-label">Sin configurar</span>
                        <span class="stat-value" id="totalSinConfigurar">0</span>
                    </div>
                </div>
            </div>

            <!-- Barra de herramientas con exportación -->
            <div class="d-flex justify-content-between align-items-center mb-3">
                <div class="btn-group" role="group">
                    <button type="button" class="btn btn-success btn-sm" onclick="exportToExcel('#tablaConfiguracion', 'ConfiguracionDispositivos', 'Configuración de Dispositivos Biométricos')">
                        <i class="fas fa-file-excel me-1"></i> Excel
                    </button>
                    <button type="button" class="btn btn-danger btn-sm" onclick="exportToPDF('#tablaConfiguracion', 'Configuración de Dispositivos Biométricos', 'configuracion')">
                        <i class="fas fa-file-pdf me-1"></i> PDF
                    </button>
                </div>
            </div>
            <!-- Tabla principal -->
            <div class="table-responsive">
                <table class="config-table" id="tablaConfiguracion">
                    <thead>
                        <tr>
                            <th>NOMBRE</th>
                            <th>DIRECCIÓN IP</th>
                            <th>ESTADO</th>
                            <th>ACCIÓN</th>
                    </thead>
                    <tbody id="configuracion-data">
                        <tr>
                            <td colspan="5" class="text-center py-5">
                                <i class="fas fa-sliders-h fa-3x text-muted mb-3"></i>
                                <p class="text-muted">Cargando dispositivos...</p>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    </div>
</div>

<!-- Modal de configuración de fecha y hora -->
<div class="modal-custom" id="modalConfiguracionReloj">
    <div class="modal-content-custom">
        <div class="modal-header-custom">
            <h3>Configurar Fecha y Hora</h3>
            <button type="button" class="modal-close-custom" id="closeModalConfiguracion">&times;</button>
        </div>
        <div class="modal-body-custom">
            <form action="#" method="post" name="frm" id="formConfiguracionReloj" autocomplete="off">
                @csrf
                <input type="hidden" id="idReloj" name="idReloj">

                <div class="form-section">
                    <div class="config-info-card mb-4">
                        <i class="fas fa-info-circle text-primary me-2"></i>
                        <span>Configure la fecha y hora del dispositivo biométrico</span>
                    </div>

                    <div class="form-grid grid-cols-2">
                        <div class="form-group">
                            <label for="FechaReloj">
                                Fecha <span class="required">*</span>
                            </label>
                            <input type="date"
                                class="form-control"
                                id="FechaReloj"
                                name="FechaReloj"
                                required>
                        </div>

                        <div class="form-group">
                            <label for="HoraReloj">
                                Hora <span class="required">*</span>
                            </label>
                            <input type="time"
                                class="form-control"
                                id="HoraReloj"
                                name="HoraReloj"
                                required>
                        </div>
                    </div>
                </div>

                <!-- Área de carga -->
                <div id="loadingConfig" class="loading-area" style="display: none;">
                    <div class="loading-content">
                        <div class="spinner-custom"></div>
                        <p class="loading-text">Aplicando configuración...</p>
                    </div>
                </div>
            </form>
        </div>
        <div class="modal-footer-custom">
            <button type="button" class="btn btn-secondary" id="cancelarConfiguracion">
                <i class="fas fa-times"></i> Cancelar
            </button>
            <button type="button" class="btn btn-primary" id="guardarConfiguracion">
                <i class="fas fa-save"></i> Aplicar configuración
            </button>
        </div>
    </div>
</div>

<!-- Modal de confirmación -->
<div class="modal-custom" id="modalConfirmarConfig">
    <div class="modal-content-custom">
        <div class="modal-header-custom">
            <h3>Confirmar cambios</h3>
            <button class="modal-close-custom" id="closeModalConfirmar">&times;</button>
        </div>
        <div class="modal-body-custom" id="confirmarContent">
            <!-- Contenido dinámico -->
        </div>
        <div class="modal-footer-custom">
            <button class="btn btn-secondary" id="cancelarConfirmar">
                <i class="fas fa-times"></i> Cancelar
            </button>
            <button class="btn btn-primary" id="aceptarConfirmar">
                <i class="fas fa-check"></i> Aceptar
            </button>
        </div>
    </div>
</div>

<!-- Modal de resultados -->
<div class="modal-custom" id="modalResultadoConfig">
    <div class="modal-content-custom">
        <div class="modal-header-custom">
            <h3>Resultado de la configuración</h3>
            <button class="modal-close-custom" id="closeModalResultadoConfig">&times;</button>
        </div>
        <div class="modal-body-custom" id="resultadoConfigContent">
            <!-- Contenido dinámico -->
        </div>
        <div class="modal-footer-custom">
            <button class="btn btn-primary" id="cerrarResultadoConfig">
                <i class="fas fa-check"></i> Aceptar
            </button>
        </div>
    </div>
</div>

<!-- Loading overlay -->
<div id="configuracionLoading" class="loading-area" style="display: none;">
    <div class="loading-content">
        <div class="spinner-custom"></div>
        <p class="loading-text">Procesando configuración...</p>
    </div>
</div>