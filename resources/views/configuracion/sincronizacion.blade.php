<div class="sincronizacion-container">
    <div class="form-card">
        <div class="card-header-global">
            <div class="card-header-content">
                <div class="card-header-icon">
                    <i class="fas fa-sync-alt"></i>
                </div>
                <div class="card-header-text">
                    <h2>Sincronización de Registros</h2>
                    <p>
                        <i class="fas fa-exchange-alt"></i>
                        <span>Sincroniza los registros biométricos desde los dispositivos</span>
                    </p>
                </div>
            </div>
            <button class="btn-back" onclick="window.goBackToAsistenciaGrid()">
                <i class="fas fa-arrow-left"></i>
                <span>Volver</span>
            </button>
        </div>

        <div class="card-body">
            <!-- Barra de herramientas con exportación -->
            <div class="d-flex justify-content-end align-items-center mb-3">
                <button class="btn-nuevo" id="btnSincronizarTodos">
                    <i class="fas fa-sync-alt"></i> Sincronizar Todos
                </button>
            </div>

            <!-- Tarjetas de resumen -->
            <div class="stats-grid">
                <div class="stat-card">
                    <div class="stat-icon info">
                        <i class="fas fa-microchip"></i>
                    </div>
                    <div class="stat-info">
                        <span class="stat-label">Total Dispositivos</span>
                        <span class="stat-value" id="totalDispositivos">0</span>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon success">
                        <i class="fas fa-check-circle"></i>
                    </div>
                    <div class="stat-info">
                        <span class="stat-label">En línea</span>
                        <span class="stat-value" id="totalEnLinea">0</span>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon danger">
                        <i class="fas fa-exclamation-circle"></i>
                    </div>
                    <div class="stat-info">
                        <span class="stat-label">Fuera de línea</span>
                        <span class="stat-value" id="totalFueraLinea">0</span>
                    </div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon warning">
                        <i class="fas fa-clock"></i>
                    </div>
                    <div class="stat-info">
                        <span class="stat-label">Pendientes</span>
                        <span class="stat-value" id="totalPendientes">0</span>
                    </div>
                </div>
            </div>
            <div class="d-flex justify-content-between align-items-center mb-3">
                <div class="btn-group" role="group">
                    <button type="button" class="btn btn-success btn-sm" onclick="exportToExcel('#tablaSincronizacion', 'Sincronizacion', 'Estado de Sincronización de Dispositivos')">
                        <i class="fas fa-file-excel me-1"></i> Excel
                    </button>
                    <button type="button" class="btn btn-danger btn-sm" onclick="exportToPDF('#tablaSincronizacion', 'Estado de Sincronización de Dispositivos', 'sincronizacion')">
                        <i class="fas fa-file-pdf me-1"></i> PDF
                    </button>
                </div>
            </div>
            <!-- Tabla principal -->
            <div class="table-responsive">
                <table class="config-table" id="tablaSincronizacion">
                    <thead>
                        <tr>
                            <th>NOMBRE</th>
                            <th>DIRECCIÓN IP</th>
                            <th>ÚLTIMA SINCRONIZACIÓN</th>
                            <th>ESTADO</th>
                            <th>ACCIÓN</th>
                    </thead>
                    <tbody id="sincronizacion-data">
                        <tr>
                            <td colspan="5" class="text-center py-5">
                                <i class="fas fa-sync-alt fa-3x text-muted mb-3"></i>
                                <p class="text-muted">Cargando dispositivos...</p>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    </div>
</div>

<!-- Modal de progreso de sincronización -->
<div class="modal-custom" id="modalSincronizacion">
    <div class="modal-content-custom">
        <div class="modal-header-custom">
            <h3>Sincronizando dispositivo</h3>
            <button class="modal-close-custom" id="closeModalSincronizacion">&times;</button>
        </div>
        <div class="modal-body-custom">
            <div class="sincronizacion-progreso">
                <div class="text-center mb-4">
                    <div class="spinner-border text-primary" style="width: 3rem; height: 3rem;" role="status">
                        <span class="visually-hidden"></span>
                    </div>
                </div>

                <div class="progress mb-3">
                    <div class="progress-bar progress-bar-striped progress-bar-animated"
                        id="barraProgreso"
                        role="progressbar"
                        style="width: 0%">0%</div>
                </div>

                <div class="sincronizacion-info">
                    <p><strong>Dispositivo:</strong> <span id="dispositivoActual">-</span></p>
                    <p><strong>Estado:</strong> <span id="estadoSincronizacion">Iniciando...</span></p>
                    <p><strong>Registros procesados:</strong> <span id="registrosProcesados">0</span></p>
                    <p><strong>Tiempo estimado:</strong> <span id="tiempoEstimado">Calculando...</span></p>
                </div>

                <div class="sincronizacion-log">
                    <h6>Registro de actividad:</h6>
                    <div class="log-container">
                        <!-- Los logs se insertarán aquí -->
                    </div>
                </div>
            </div>
        </div>
        <div class="modal-footer-custom">
            <button class="btn btn-secondary" id="cancelarSincronizacion">Cancelar</button>
            <button class="btn btn-primary" id="sincronizarEnSegundoPlano" style="display: none;">
                <i class="fas fa-arrow-right"></i> Ejecutar en segundo plano
            </button>
        </div>
    </div>
</div>

<!-- Modal de resultados -->
<div class="modal-custom" id="modalResultados">
    <div class="modal-content-custom">
        <div class="modal-header-custom">
            <h3>Resultados de la sincronización</h3>
            <button class="modal-close-custom" id="closeModalResultados">&times;</button>
        </div>
        <div class="modal-body-custom" id="resultadosContent">
            <!-- Contenido dinámico -->
        </div>
        <div class="modal-footer-custom">
            <button class="btn btn-primary" id="cerrarResultados">Aceptar</button>
        </div>
    </div>
</div>

<!-- Loading overlay -->
<div id="sincronizacionLoading" class="loading-area" style="display: none;">
    <div class="loading-content">
        <div class="spinner-custom"></div>
        <p class="loading-text">Procesando sincronización...</p>
    </div>
</div>