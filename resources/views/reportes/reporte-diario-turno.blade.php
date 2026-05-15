<div class="form-container">
    <div class="form-card">
        <!-- Header -->
        <div class="card-header-global">
            <div class="card-header-content">
                <div class="card-header-icon">
                    <i class="fas fa-clock"></i>
                </div>
                <div class="card-header-text">
                    <h2>Reporte Diario por Turnos</h2>
                    <p><i class="fas fa-calendar-alt"></i> Consulta de asistencias por turno y período</p>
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
                                <input type="date" class="form-control" id="reporteTurnos-date1">
                            </div>
                        </div>

                        <div class="filter-group">
                            <label>Fecha hasta <span class="required">*</span></label>
                            <div class="input-with-icon">
                                <i class="fas fa-calendar-check"></i>
                                <input type="date" class="form-control" id="reporteTurnos-date2">
                            </div>
                        </div>

                        <div class="filter-actions">
                            <button class="btn btn-primary" id="reporteTurnos-btnBuscar">
                                <i class="fas fa-search"></i>
                                <span>Buscar</span>
                            </button>
                        </div>
                    </div>

                    <!-- Filtro de AGRUPACIONES -->
                    <div class="filter-row">
                        <div class="filter-group expanded">
                            <label>Agrupaciones</label>
                            <div class="input-with-button">
                                <div id="reporteTurnos-agrupacionesSeleccionadoDisplay" class="selected-items-display">
                                    <div class="placeholder-text">Ninguna agrupación seleccionada</div>
                                    <div class="selected-tags" id="reporteTurnos-selectedTags"></div>
                                </div>
                                <button type="button" class="btn btn-secondary" id="reporteTurnos-btnSeleccionarAgrupaciones">
                                    <i class="fas fa-layer-group"></i>
                                    <span>Elegir</span>
                                </button>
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
                        <h3>Registros diarios por turno</h3>
                    </div>
                    <button class="btn btn-success" id="reporteTurnos-btnExportar" style="margin-left: 10px;">
                        <i class="fas fa-file-excel"></i>
                        <span>Exportar a Excel</span>
                    </button>
                </div>

                <div id="reporteTurnos-loader" class="loader-container" style="display: none;">
                    <div class="spinner-custom"></div>
                    <span style="margin-top: 10px;">Cargando datos...</span>
                </div>
                <div style="overflow-x: auto; width: 100%;">
                    <table class="config-table" id="reporteTurnos-tabla" style="min-width: 800px;">
                        <thead id="reporteTurnos-cabecera"></thead>
                        <tbody id="reporteTurnos-cuerpo"></tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>
</div>

<!-- MODAL DE AGRUPACIONES -->
<div class="modal-agrupaciones-overlay" id="reporteTurnos-modalAgrupaciones" style="display: none;">
    <div class="modal-agrupaciones-container">
        <div class="modal-agrupaciones-header">
            <h3><i class="fas fa-layer-group"></i> Seleccionar Agrupaciones</h3>
            <button class="modal-agrupaciones-close" id="reporteTurnos-closeAgrupacionesModal">
                <i class="fas fa-times"></i>
            </button>
        </div>

        <div class="modal-agrupaciones-body">
            <div class="modal-agrupaciones-search-wrapper">
                <i class="fas fa-search modal-agrupaciones-search-icon"></i>
                <input type="text" id="reporteTurnos-buscadorAgrupaciones" class="modal-agrupaciones-search-input" placeholder="Buscar agrupación...">
            </div>

            <div class="modal-agrupaciones-select-all">
                <input type="checkbox" id="reporteTurnos-selectAllAgrupaciones">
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
                    <tbody id="reporteTurnos-listaAgrupaciones"></tbody>
                </table>
            </div>
        </div>

        <div class="modal-agrupaciones-footer">
            <button class="modal-agrupaciones-btn modal-agrupaciones-btn-secondary" id="reporteTurnos-cancelarAgrupaciones">
                <i class="fas fa-times"></i> Cancelar
            </button>
            <button class="modal-agrupaciones-btn modal-agrupaciones-btn-primary" id="reporteTurnos-aceptarAgrupaciones">
                <i class="fas fa-check"></i> Aceptar
            </button>
        </div>
    </div>
</div>