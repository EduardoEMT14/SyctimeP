<div class="empleados-container">
    <div class="form-card">
        <div class="card-header-global">
            <div class="card-header-content">
                <div class="card-header-icon">
                    <i class="fas fa-address-book"></i>
                </div>
                <div class="card-header-text">
                    <h2>Historial de Empleados</h2>
                    <p><i class="fas fa-history"></i> Consulta el historial completo de colaboradores</p>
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
                    <button type="button" class="btn btn-success btn-sm" onclick="exportToExcel('#tablaHistorialEmpleados', 'HistorialEmpleados', 'Historial de Empleados')">
                        <i class="fas fa-file-excel me-1"></i> Excel
                    </button>
                    <button type="button" class="btn btn-danger btn-sm" onclick="exportToPDF('#tablaHistorialEmpleados', 'Historial de Empleados', 'historial_empleados')">
                        <i class="fas fa-file-pdf me-1"></i> PDF
                    </button>
                </div>
            </div>

            <!-- Filtros -->
            <div class="filtros-card mb-4">
                <div class="form-grid grid-cols-3">
                    <div class="form-group">
                        <label for="buscarEmpleado">
                            <i class="fas fa-search"></i> Buscar
                        </label>
                        <input type="text" id="buscarEmpleado" class="form-control" placeholder="Usuario o nombre...">
                    </div>

                    <div class="form-group">
                        <label for="filtroEstado">
                            <i class="fas fa-toggle-on"></i> Estado
                        </label>
                        <select id="filtroEstado" class="form-control">
                            <option value="todos">Todos</option>
                            <option value="activo">Activos</option>
                            <option value="baja">De baja</option>
                        </select>
                    </div>

                    <div class="form-group">
                        <label>&nbsp;</label>
                        <button type="button" class="btn btn-primary w-100" id="btnFiltrar">
                            <i class="fas fa-filter"></i> Filtrar
                        </button>
                        
                    </div>
                    
                </div>
            </div>

            <!-- Tabla principal -->
            <div class="table-responsive">
                <table class="config-table" id="tablaHistorialEmpleados">
                    <thead>
                        <tr>
                            <th>USUARIO</th>
                            <th>NOMBRE COMPLETO</th>
                            <th>PUESTO</th>
                            <th>JEFE INMEDIATO</th>
                            <th>TURNO</th>
                            <th>FECHA INGRESO</th>
                            <th>FECHA BAJA</th>
                            <th class="text-center">ESTADO</th>
                            <th class="text-center">ACCIÓN</th>
                        </tr>
                    </thead>
                    <tbody id="historial-empleados-data">
                        <tr>
                            <td colspan="9" class="text-center py-5">
                                <i class="fas fa-spinner fa-pulse fa-2x text-muted mb-3"></i>
                                <p class="text-muted">Cargando historial de empleados...</p>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    </div>
</div>

<!-- Modal para ver historial detallado del empleado -->
<div class="modal-custom" id="modalHistorialEmpleado">
    <div class="modal-content-custom">
        <div class="modal-header-custom">
            <h3>Historial del Empleado</h3>
            <button class="modal-close-custom" id="closeModalHistorial">&times;</button>
        </div>
        <div class="modal-body-custom" id="historialEmpleadoContent">
            <!-- Contenido cargado dinámicamente -->
        </div>
        <div class="modal-footer-custom">
            <button class="btn btn-primary" id="cerrarHistorial">
                <i class="fas fa-check"></i> Cerrar
            </button>
        </div>
    </div>
</div>

<!-- Modal de resultado (para mensajes) -->
<div class="modal-custom" id="modalResultadoHistorial">
    <div class="modal-content-custom">
        <div class="modal-header-custom">
            <h3>Resultado</h3>
            <button class="modal-close-custom" id="closeModalResultadoHistorial">&times;</button>
        </div>
        <div class="modal-body-custom" id="resultadoHistorialContent">
            <!-- Contenido dinámico -->
        </div>
        <div class="modal-footer-custom">
            <button class="btn btn-primary" id="cerrarResultadoHistorial">
                <i class="fas fa-check"></i> Aceptar
            </button>
        </div>
    </div>
</div>

<!-- Loading overlay -->
<div id="historialLoading" class="loading-area" style="display: none;">
    <div class="loading-content">
        <div class="spinner-custom"></div>
        <p class="loading-text">Cargando historial...</p>
    </div>
</div>