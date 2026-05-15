<div class="empleados-container">
    <div class="form-card">
        <div class="card-header-global">
            <div class="card-header-content">
                <div class="card-header-icon">
                    <i class="fas fa-stopwatch"></i>
                </div>
                <div class="card-header-text">
                    <h2>Mis Tiempos</h2>
                    <p><i class="fas fa-chart-line"></i> Consulta tus horas laboradas, retardos y asistencia</p>
                </div>
            </div>
            <button class="btn-back" id="backToReportsFromTemplate">
                <i class="fas fa-arrow-left"></i>
                <span>Volver</span>
            </button>
        </div>

        <div class="card-body">
            <!-- Filtros de fecha -->
            <div class="filtros-card mb-4">
                <div class="form-grid grid-cols-4">
                    <div class="form-group">
                        <label for="date1">
                            <i class="fas fa-calendar-alt"></i> Fecha Desde
                        </label>
                        <input type="date" id="date1" class="form-control">
                    </div>

                    <div class="form-group">
                        <label for="date2">
                            <i class="fas fa-calendar-alt"></i> Fecha Hasta
                        </label>
                        <input type="date" id="date2" class="form-control">
                    </div>

                    <div class="form-group">
                        <label>&nbsp;</label>
                        <button type="button" class="btn btn-primary w-100" id="btn_search">
                            <i class="fas fa-search"></i> Buscar
                        </button>
                    </div>

                    <div class="form-group">
                        <label>&nbsp;</label>
                        <button type="button" class="btn btn-secondary w-100" id="btnReset">
                            <i class="fas fa-redo-alt"></i> Reset
                        </button>
                    </div>
                </div>
            </div>

            <!-- PESTAÑAS DE ESTADÍSTICAS -->
            <div class="stats-tabs-container">
                <div class="stats-tabs">
                    <button class="stat-tab active" data-tab="exitosos" onclick="MisTiempos.cambiarPestania('exitosos')">
                        <i class="fas fa-check-circle"></i>
                        <span>Registros Exitosos</span>
                        <span class="stat-count" id="countExitosos">0</span>
                    </button>
                    <button class="stat-tab" data-tab="faltas" onclick="MisTiempos.cambiarPestania('faltas')">
                        <i class="fas fa-times-circle"></i>
                        <span>Faltas</span>
                        <span class="stat-count" id="countFaltas">0</span>
                    </button>
                    <button class="stat-tab" data-tab="retardos" onclick="MisTiempos.cambiarPestania('retardos')">
                        <i class="fas fa-clock"></i>
                        <span>Retardos</span>
                        <span class="stat-count" id="countRetardos">0</span>
                    </button>
                </div>
            </div>

            <!-- Tabla de registros (normal, sin DataTable) -->
            <div class="table-responsive">
                <table class="config-table" id="tablaTiempos">
                    <thead>
                        <tr>
                            <th class="text-center">FECHA</th>
                            <th class="text-center">ENTRADA</th>
                            <th class="text-center">SALIDA</th>
                            <th class="text-center">TIEMPO RETARDO</th>
                            <th class="text-center">ESTATUS</th>
                            <th class="text-center">HORAS LABORADAS</th>
                            <th class="text-center">ACCIÓN</th>
                        </tr>
                    </thead>
                    <tbody id="load_data">
                        <tr>
                            <td colspan="7" class="text-center py-5">
                                <i class="fas fa-info-circle fa-2x text-muted mb-3"></i>
                                <p class="text-muted">Cargando datos...</p>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    </div>
</div>

<!-- Modal para ver detalles del registro -->
<div class="modal-custom" id="modalDetalleRegistro" style="display: none;">
    <div class="modal-content-custom">
        <div class="modal-header-custom">
            <h3>Detalle del Registro</h3>
            <button class="modal-close-custom" id="closeModalDetalle">&times;</button>
        </div>
        <div class="modal-body-custom" id="detalleRegistroContent">
            <!-- Contenido dinámico -->
        </div>
        <div class="modal-footer-custom">
            <button class="btn btn-primary" id="cerrarDetalle">
                <i class="fas fa-check"></i> Aceptar
            </button>
        </div>
    </div>
</div>

<!-- Loading overlay -->
<div id="tiemposLoading" class="loading-area" style="display: none;">
    <div class="loading-content">
        <div class="spinner-custom"></div>
        <p class="loading-text">Cargando tiempos...</p>
    </div>
</div>

<style>
    .stats-tabs-container {
        margin-bottom: 20px;
        border-bottom: 1px solid #e5e7eb;
    }

    .stats-tabs {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
    }

    .stat-tab {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 10px 20px;
        background: #f9fafb;
        border: none;
        border-radius: 8px 8px 0 0;
        cursor: pointer;
        font-size: 14px;
        font-weight: 500;
        color: #6b7280;
        transition: all 0.3s ease;
    }

    .stat-tab i {
        font-size: 16px;
    }

    .stat-tab .stat-count {
        background: #e5e7eb;
        padding: 2px 8px;
        border-radius: 20px;
        font-size: 12px;
        font-weight: 600;
        color: #4b5563;
    }

    .stat-tab.active {
        background: #ffffff;
        color: #2563eb;
        border-bottom: 2px solid #2563eb;
    }

    .stat-tab.active .stat-count {
        background: #dbeafe;
        color: #2563eb;
    }

    .stat-tab:hover:not(.active) {
        background: #f3f4f6;
        color: #374151;
    }

    .detalle-registro {
        padding: 10px;
    }

    .detalle-header {
        display: flex;
        align-items: center;
        gap: 10px;
        margin-bottom: 20px;
        padding-bottom: 10px;
        border-bottom: 1px solid #e5e7eb;
    }

    .detalle-header i {
        font-size: 24px;
        color: #2563eb;
    }

    .detalle-grid {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 15px;
        margin-bottom: 20px;
    }

    .detalle-item {
        display: flex;
        flex-direction: column;
        gap: 5px;
    }

    .detalle-item label {
        font-weight: 600;
        color: #4b5563;
        font-size: 12px;
    }

    .detalle-item label i {
        margin-right: 5px;
    }

    .detalle-seccion {
        margin-top: 20px;
        padding-top: 15px;
        border-top: 1px solid #e5e7eb;
    }

    .detalle-seccion h5 {
        margin-bottom: 15px;
        color: #374151;
        font-size: 14px;
    }

    .text-success {
        color: #10b981;
    }

    .text-danger {
        color: #ef4444;
    }

    .text-warning {
        color: #f59e0b;
    }

    @media (max-width: 768px) {
        .detalle-grid {
            grid-template-columns: 1fr;
        }

        .stat-tab {
            padding: 8px 12px;
            font-size: 12px;
        }
    }
</style>