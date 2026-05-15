<div class="empleados-container">
    <div class="form-card">
        <div class="card-header-global">
            <div class="card-header-content">
                <div class="card-header-icon">
                    <i class="fas fa-history"></i>
                </div>
                <div class="card-header-text">
                    <h2>Mi Historial</h2>
                    <p><i class="fas fa-user-clock"></i> Consulta tu historial de movimientos y cambios</p>
                </div>
            </div>
            <button class="btn-back" id="backToReportsFromTemplate">
                <i class="fas fa-arrow-left"></i>
                <span>Volver</span>
            </button>
        </div>

        <div class="card-body">
            <!-- Barra de herramientas con exportación -->
            <div class="d-flex justify-content-between align-items-center mb-3">
                <div class="btn-group" role="group">
                    <button type="button" class="btn btn-success btn-sm" id="btnExportarHistorial">
                        <i class="fas fa-file-excel me-1"></i> Exportar
                    </button>
                </div>
            </div>

            <!-- Filtros de fecha -->
            <div class="filtros-card mb-4">
                <div class="form-grid grid-cols-4">
                    <div class="form-group">
                        <label for="date1">
                            <i class="fas fa-calendar-alt"></i> Fecha Desde
                        </label>
                        <input type="date" id="date1" class="form-control" value="{{ date('Y-m-d', strtotime('-30 days')) }}">
                    </div>

                    <div class="form-group">
                        <label for="date2">
                            <i class="fas fa-calendar-alt"></i> Fecha Hasta
                        </label>
                        <input type="date" id="date2" class="form-control" value="{{ date('Y-m-d') }}">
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

            <!-- Información del empleado (resumen) -->
            <div class="info-empleado-card mb-4" id="infoEmpleado" style="display: none;">
                <div class="info-grid grid-cols-4">
                    <div class="info-item">
                        <span class="info-label">Empleado:</span>
                        <span class="info-value" id="empNombre"></span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">Puesto:</span>
                        <span class="info-value" id="empPuesto"></span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">Turno:</span>
                        <span class="info-value" id="empTurno"></span>
                    </div>
                    <div class="info-item">
                        <span class="info-label">Fecha Ingreso:</span>
                        <span class="info-value" id="empFechaIngreso"></span>
                    </div>
                </div>
            </div>

            <!-- Tabla de historial -->
            <div class="table-responsive">
                <table class="config-table" id="tablaHistorial">
                    <thead>
                        <tr>
                            <th>NOMBRE</th>
                            <th>TIPO USUARIO</th>
                            <th>CORREO</th>
                            <th>PUESTO</th>
                            <th>JEFE INMEDIATO</th>
                            <th>TURNO</th>
                            <th>FECHA INGRESO</th>
                            <th>FECHA BAJA</th>
                            <th class="text-center">STATUS</th>
                            <th>FECHA MOVIMIENTO</th>
                            <th>USUARIO MOVIMIENTO</th>
                            <th class="text-center">ACCIÓN</th>
                        </tr>
                    </thead>
                    <tbody id="load_data">
                        <tr>
                            <td colspan="12" class="text-center py-5">
                                <i class="fas fa-info-circle fa-2x text-muted mb-3"></i>
                                <p class="text-muted">Seleccione fechas y presione buscar para ver el historial</p>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    </div>
</div>

<!-- Modal para ver detalles -->
<div class="modal-custom" id="modalDetalleHistorial">
    <div class="modal-content-custom">
        <div class="modal-header-custom">
            <h3>Detalles del Movimiento</h3>
            <button class="modal-close-custom" id="closeModalDetalle">&times;</button>
        </div>
        <div class="modal-body-custom" id="detalleHistorialContent">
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
<div id="historialPersonalLoading" class="loading-area" style="display: none;">
    <div class="loading-content">
        <div class="spinner-custom"></div>
        <p class="loading-text">Cargando historial...</p>
    </div>
</div>