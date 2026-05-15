<div class="form-container">
    <div class="form-card">
        <!-- Header -->
        <div class="card-header-global">
            <div class="card-header-content">
                <div class="card-header-icon">
                    <i class="fas fa-briefcase"></i>
                </div>
                <div class="card-header-text">
                    <h2>Reporte Diario por Puestos</h2>
                    <p><i class="fas fa-calendar-alt"></i> Consulta de asistencias por puesto y período</p>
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
                                <input type="date" class="form-control" id="reportePuestos-date1">
                            </div>
                        </div>

                        <div class="filter-group">
                            <label>Fecha hasta <span class="required">*</span></label>
                            <div class="input-with-icon">
                                <i class="fas fa-calendar-check"></i>
                                <input type="date" class="form-control" id="reportePuestos-date2">
                            </div>
                        </div>

                        <div class="filter-actions">
                            <button class="btn btn-primary" id="reportePuestos-btnBuscar">
                                <i class="fas fa-search"></i>
                                <span>Buscar</span>
                            </button>
                        </div>
                    </div>

                    <!-- ✅ NUEVO FILTRO: AGRUPACIONES -->
                    <div class="filter-row">
                        <div class="filter-group expanded">
                            <label>Agrupaciones</label>
                            <div class="input-with-button">
                                <div id="reportePuestos-agrupacionesSeleccionadoDisplay" class="selected-items-display">
                                    <div class="placeholder-text">Ninguna agrupación seleccionada</div>
                                    <div class="selected-tags" id="reportePuestos-selectedTags"></div>
                                </div>
                                <button type="button" class="btn btn-secondary" id="reportePuestos-btnSeleccionarAgrupaciones">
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
                        <h3>Registros diarios por puesto</h3>
                    </div>
                    <button class="btn btn-success" id="reportePuestos-btnExportar" style="margin-left: 10px;">
                        <i class="fas fa-file-excel"></i>
                        <span>Exportar a Excel</span>
                    </button>
                </div>

                <div id="reportePuestos-loader" class="loader-container" style="display: none;">
                    <div class="spinner-custom"></div>
                    <span style="margin-top: 10px;">Cargando datos...</span>
                </div>
                <div style="overflow-x: auto; width: 100%;">
                    <table class="config-table" id="reportePuestos-tabla" style="min-width: 800px;">
                        <thead id="reportePuestos-cabecera"></thead>
                        <tbody id="reportePuestos-cuerpo"></tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>
</div>

<div class="modal-agrupaciones-overlay" id="reportePuestos-modalAgrupaciones">
    <div class="modal-agrupaciones-container">
        <div class="modal-agrupaciones-header">
            <h3><i class="fas fa-layer-group"></i> Seleccionar Agrupaciones</h3>
            <button class="modal-agrupaciones-close" id="reportePuestos-closeAgrupacionesModal">
                <i class="fas fa-times"></i>
            </button>
        </div>

        <div class="modal-agrupaciones-body">
            <div class="modal-agrupaciones-search-wrapper">
                <i class="fas fa-search modal-agrupaciones-search-icon"></i>
                <input type="text" id="reportePuestos-buscadorAgrupaciones" class="modal-agrupaciones-search-input" placeholder="Buscar agrupación por nombre o clave...">
            </div>

            <div class="modal-agrupaciones-select-all">
                <input type="checkbox" id="reportePuestos-selectAllAgrupaciones">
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
                    <tbody id="reportePuestos-listaAgrupaciones"></tbody>
                </table>
            </div>
        </div>

        <div class="modal-agrupaciones-footer">
            <button class="modal-agrupaciones-btn modal-agrupaciones-btn-secondary" id="reportePuestos-cancelarAgrupaciones">
                <i class="fas fa-times"></i> Cancelar
            </button>
            <button class="modal-agrupaciones-btn modal-agrupaciones-btn-primary" id="reportePuestos-aceptarAgrupaciones">
                <i class="fas fa-check"></i> Aceptar
            </button>
        </div>
    </div>
</div>