<div class="form-container">
    <div class="form-card">
        <!-- Header -->
        <div class="card-header-global">
            <div class="card-header-content">
                <div class="card-header-icon">
                    <i class="fas fa-users"></i>
                </div>
                <div class="card-header-text">
                    <h2>Registros de Usuarios</h2>
                    <p><i class="fas fa-user-clock"></i> Consulta de empleados y sus registros</p>
                </div>
            </div>
            <button class="btn-back" onclick="window.goBackToAsistenciaGrid()">
                <i class="fas fa-arrow-left"></i>
                <span>Volver</span>
            </button>
        </div>

        <div class="card-body">
            <!-- Filtros -->
            <div class="filters-panel">
                <div class="filters-header">
                    <i class="fas fa-filter"></i>
                    <h3>Filtros de búsqueda</h3>
                </div>
                <div class="filters-grid">
                    <div class="filter-row">
                        <div class="filter-group">
                            <label>Usuario</label>
                            <div class="input-with-icon">
                                <i class="fas fa-user"></i>
                                <input type="text" class="form-control" id="filtroUsuario" placeholder="Buscar por usuario">
                            </div>
                        </div>
                        <div class="filter-group">
                            <label>Nombre</label>
                            <div class="input-with-icon">
                                <i class="fas fa-user-tag"></i>
                                <input type="text" class="form-control" id="filtroNombre" placeholder="Buscar por nombre">
                            </div>
                        </div>
                        <div class="filter-actions">
                            <button class="btn btn-primary" id="btnBuscarUsuarios">
                                <i class="fas fa-search"></i> Buscar
                            </button>
                            <button class="btn btn-outline-secondary" id="btnLimpiarFiltros">
                                <i class="fas fa-undo-alt"></i> Limpiar
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Panel de resultados -->
            <div class="results-panel">
                <div class="results-header">
                    <div class="results-title">
                        <i class="fas fa-table"></i>
                        <h3>Usuarios</h3>
                    </div>
                    <span id="totalUsuarios" class="badge bg-primary">Total: 0</span>
                </div>
                <table class="config-table" id="tablaUsuarios">
                    <thead>
                        <tr>
                            <th>USUARIO</th>
                            <th>NOMBRE COMPLETO</th>
                            <th>ROL</th>
                            <th>NÚMERO EMPLEADO</th>
                            <th style="width: 80px;">ACCIONES</th>
                        </tr>
                    </thead>
                    <tbody id="load_data_usuarios">
                        <tr>
                            <td colspan="5" class="text-center py-5">
                                <div class="spinner-custom" style="width: 40px; height: 40px; margin: 0 auto 16px;"></div>
                                <p class="text-muted">Cargando usuarios...</p>
                            </td>
                        </tr>
                    </tbody>
                </table>
                <!-- Paginación -->
                <div id="paginacionContainer" class="mt-3"></div>
            </div>
        </div>
    </div>
</div>

<!-- Modal de detalle de usuario (simple por ahora) -->
<div class="modal fade" id="modalDetalleUsuario" tabindex="-1">
    <div class="modal-dialog modal-lg">
        <div class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title" id="modalDetalleTitulo">Detalle de Usuario</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body" id="modalDetalleBody">
                <p>Cargando...</p>
            </div>
            <div class="modal-footer">
                <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cerrar</button>
            </div>
        </div>
    </div>
</div>