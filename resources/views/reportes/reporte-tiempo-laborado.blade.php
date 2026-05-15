<div class="form-container">
    <div class="form-card">
        <!-- Header -->
        <div class="card-header-global">
            <div class="card-header-content">
                <div class="card-header-icon">
                    <i class="fas fa-hourglass-half"></i>
                </div>
                <div class="card-header-text">
                    <h2>Reporte Tiempo Laborado Diario</h2>
                    <p><i class="fas fa-calendar-alt"></i> Consulta de horas trabajadas por período</p>
                </div>
            </div>
            <button class="btn-back" onclick="window.goBackToAsistenciaGrid()">
                <i class="fas fa-arrow-left"></i>
                <span>Volver</span>
            </button>
        </div>

        <div class="card-body">
            <!-- Panel de filtros -->
            <div class="filters-panel">
                <div class="filters-header">
                    <i class="fas fa-sliders-h"></i>
                    <h3>Filtros de búsqueda</h3>
                </div>

                <div class="filters-grid">
                    <!-- Fila de filtros principales -->
                    <div class="filter-row">
                        <div class="filter-group">
                            <label>Fecha desde <span class="required">*</span></label>
                            <div class="input-with-icon">
                                <i class="fas fa-calendar-day"></i>
                                <input type="date" class="form-control" id="reporteTiempo-date1">
                            </div>
                        </div>

                        <div class="filter-group">
                            <label>Fecha hasta <span class="required">*</span></label>
                            <div class="input-with-icon">
                                <i class="fas fa-calendar-check"></i>
                                <input type="date" class="form-control" id="reporteTiempo-date2">
                            </div>
                        </div>
                        <!-- Tipo de búsqueda -->
                        <div class="filter-row">
                            <div class="filter-group">
                                <label>Tipo de búsqueda</label>
                                <select class="form-control" id="reporteTiempo-tipoBusqueda">
                                    <option value="">Selecciona una opción</option>
                                    <option value="usuarios">Por usuarios</option>
                                    <option value="agrupaciones">Por agrupaciones</option>
                                </select>
                            </div>
                        </div>

                        <div class="filter-actions">
                            <button class="btn btn-primary" id="reporteTiempo-btnBuscar">
                                <i class="fas fa-search"></i>
                                <span>Buscar</span>
                            </button>
                        </div>
                    </div>
                    <!-- Filtro Usuarios (dinámico) -->
                    <div id="reporteTiempo-filtrosUsuarios" class="dynamic-filters" style="display: none;">
                        <div class="filter-row">
                            <div class="filter-group expanded">
                                <label>Usuarios</label>
                                <div class="input-with-button">
                                    <div id="reporteTiempo-usuariosSeleccionadoDisplay" class="selected-items-display">
                                        <div class="placeholder-text">Ningún usuario seleccionado</div>
                                        <div class="selected-tags" id="reporteTiempo-usuariosSelectedTags"></div>
                                    </div>
                                    <button type="button" class="btn btn-secondary" id="reporteTiempo-btnSeleccionarUsuarios">
                                        <i class="fas fa-user-plus"></i>
                                        <span>Agregar</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Filtro Agrupaciones (dinámico) -->
                    <div id="reporteTiempo-filtrosAgrupaciones" class="dynamic-filters" style="display: none;">
                        <div class="filter-row">
                            <div class="filter-group expanded">
                                <label>Agrupaciones</label>
                                <div class="input-with-button">
                                    <div id="reporteTiempo-agrupacionesSeleccionadoDisplay" class="selected-items-display">
                                        <div class="placeholder-text">Ninguna agrupación seleccionada</div>
                                        <div class="selected-tags" id="reporteTiempo-agrupacionesSelectedTags"></div>
                                    </div>
                                    <button type="button" class="btn btn-secondary" id="reporteTiempo-btnSeleccionarAgrupaciones">
                                        <i class="fas fa-layer-group"></i>
                                        <span>Elegir</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Tabla de resultados -->
            <div class="results-panel">
                <div class="results-header">
                    <div class="results-title">
                        <i class="fas fa-table"></i>
                        <h3>Horas trabajadas por período</h3>
                    </div>
                    <button class="btn btn-success" id="reporteTiempo-btnExportar" style="margin-left: 10px;">
                        <i class="fas fa-file-excel"></i>
                        <span>Exportar a Excel</span>
                    </button>
                </div>

                <div id="reporteTiempo-loader" class="loader-container" style="display: none;">
                    <div class="spinner-custom"></div>
                    <span style="margin-top: 10px;">Cargando datos...</span>
                </div>
                <div style="overflow-x: auto; width: 100%;">
                    <table class="config-table" id="reporteTiempo-tabla" style="min-width: 800px;">
                        <thead id="reporteTiempo-cabecera"></thead>
                        <tbody id="reporteTiempo-cuerpo"></tbody>
                    </table>
                    <div id="reporteTiempo-paginacion" style="margin-top: 20px; margin-bottom: 20px; display: flex; justify-content: center; gap: 8px;"></div>
                </div>
            </div>
        </div>
    </div>
</div>

<!-- MODAL DE USUARIOS -->
<div class="modal-agrupaciones-overlay" id="reporteTiempo-modalUsuarios" style="display: none;">
    <div class="modal-agrupaciones-container" style="max-width: 750px;">
        <div class="modal-agrupaciones-header">
            <h3><i class="fas fa-users"></i> Agregar Usuario</h3>
            <button class="modal-agrupaciones-close" id="reporteTiempo-closeUsuariosModal">
                <i class="fas fa-times"></i>
            </button>
        </div>

        <div class="modal-agrupaciones-body" style="padding: 0; display: flex; flex-direction: column;">
            <div style="padding: 20px 24px;">
                <div class="form-group mb-0">
                    <label>Buscar usuario</label>
                    <div class="input-with-icon">
                        <i class="fas fa-search"></i>
                        <input type="text" id="reporteTiempo-buscadorUsuarios" class="form-control" placeholder="Nombre o número de empleado...">
                    </div>
                </div>
            </div>

            <div style="overflow-y: auto; max-height: 400px; padding: 0 24px;">
                <table class="config-table" style="width: 100%;">
                    <thead style="position: sticky; top: 0; background: white;">
                        <tr>
                            <th>NÚM. EMPLEADO</th>
                            <th>NOMBRE COMPLETO</th>
                            <th class="text-center">ACCIÓN</th>
                        </tr>
                    </thead>
                    <tbody id="reporteTiempo-listaUsuarios">
                        <tr>
                            <td colspan="3" class="text-center py-4">Escriba para buscar...</td\(^3)
                                    </tbody>
                </table>
            </div>
        </div>

        <div class="modal-agrupaciones-footer">
            <button class="modal-agrupaciones-btn modal-agrupaciones-btn-secondary" id="reporteTiempo-cancelarUsuariosModal">Cerrar</button>
        </div>
    </div>
</div>

<!-- MODAL DE AGRUPACIONES -->
<div class="modal-agrupaciones-overlay" id="reporteTiempo-modalAgrupaciones" style="display: none;">
    <div class="modal-agrupaciones-container">
        <div class="modal-agrupaciones-header">
            <h3><i class="fas fa-layer-group"></i> Seleccionar Agrupaciones</h3>
            <button class="modal-agrupaciones-close" id="reporteTiempo-closeAgrupacionesModal">
                <i class="fas fa-times"></i>
            </button>
        </div>

        <div class="modal-agrupaciones-body">
            <div class="modal-agrupaciones-search-wrapper">
                <i class="fas fa-search modal-agrupaciones-search-icon"></i>
                <input type="text" id="reporteTiempo-buscadorAgrupaciones" class="modal-agrupaciones-search-input" placeholder="Buscar agrupación...">
            </div>

            <div class="modal-agrupaciones-select-all">
                <input type="checkbox" id="reporteTiempo-selectAllAgrupaciones">
                <span>Seleccionar todas las agrupaciones</span>
            </div>

            <div class="modal-agrupaciones-table-wrapper">
                <table class="modal-agrupaciones-table">
                    <thead>
                        <tr>
                            <th style="width: 50px;">&nbsp;</th>
                            <th>CLAVE</th>
                            <th>AGRUPACIÓN</th>
                        </tr>
                    </thead>
                    <tbody id="reporteTiempo-listaAgrupaciones"></tbody>
                </table>
            </div>
        </div>

        <div class="modal-agrupaciones-footer">
            <button class="modal-agrupaciones-btn modal-agrupaciones-btn-secondary" id="reporteTiempo-cancelarAgrupaciones">Cancelar</button>
            <button class="modal-agrupaciones-btn modal-agrupaciones-btn-primary" id="reporteTiempo-aceptarAgrupaciones">Aceptar</button>
        </div>
    </div>
</div>