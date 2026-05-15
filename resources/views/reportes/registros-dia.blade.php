<div class="empleados-container">
    <div class="form-card">
        <!-- Header mejorado con diseño más limpio -->
        <div class="card-header-global">
            <div class="card-header-content">
                <div class="card-header-icon">
                    <i class="fas fa-check-circle"></i>
                </div>
                <div class="card-header-text">
                    <div class="card-header-text">
                        <h2>Registros Exitosos de Hoy</h2>
                        <p><i class="fas fa-calendar-alt"></i> {{ \Carbon\Carbon::now()->translatedFormat('l j \d\e F \d\e Y') }}</p>
                    </div>
                </div>
            </div>
            <button class="btn-back" onclick="window.goBackToAsistenciaGrid()">
                <i class="fas fa-arrow-left"></i>
                <span>Volver</span>
            </button>
        </div>

        <div class="card-body">
            <!-- Panel de filtros compacto y organizado -->
            <div class="filters-panel">
                <div class="filters-header">
                    <i class="fas fa-sliders-h"></i>
                    <h3>Filtros de búsqueda</h3>
                </div>

                <div class="filters-grid">
                    <!-- Fila de filtros principales -->
                    <div class="filter-row">
                        <div class="filter-group">
                            <label>Fecha desde</label>
                            <div class="input-with-icon">
                                <i class="fas fa-calendar-day"></i>
                                <input type="date" class="form-control" id="date1" name="date1" placeholder="Desde">
                            </div>
                        </div>

                        <div class="filter-group">
                            <label>Fecha hasta</label>
                            <div class="input-with-icon">
                                <i class="fas fa-calendar-check"></i>
                                <input type="date" class="form-control" id="date2" name="date2" placeholder="Hasta">
                            </div>
                        </div>

                        <div class="filter-actions">
                            <button type="button" class="btn btn-primary" id="btn_search" title="Buscar">
                                <i class="fas fa-search"></i>
                                <span>Buscar</span>
                            </button>
                        </div>
                    </div>

                    <!-- Filtro Agrupaciones -->
                    <div id="filtrosAgrupaciones" class="dynamic-filters">
                        <div class="filter-row">
                            <div class="filter-group expanded">
                                <label>Agrupaciones</label>
                                <div class="input-with-button">
                                    <div id="agrupacionesSeleccionadasDisplay" class="selected-items-display">
                                        <span class="placeholder-text">Ninguna agrupación seleccionada</span>
                                    </div>
                                    <button type="button" class="btn btn-secondary" id="btnAbrirModalAgrupaciones">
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
            <div class="table-responsive">
                <div class="results-panel">
                    <div class="results-header">
                        <div class="results-title">
                            <i class="fas fa-table"></i>
                            <h3>Resultados</h3>
                        </div>
                    </div>

                    <!-- Loader mejorado -->
                    <div id="loader" class="loader-container" style="display: none;">
                        <div class="spinner-custom"></div>
                        <p>Cargando datos...</p>
                    </div>

                    <span id="str"></span>

                    <table class="config-table" id="tabla">
                        <thead>
                            <tr>
                                <th style="width: 15%; text-align: left;">USUARIO</th>
                                <th style="width: 25%;">NOMBRE</th>
                                <th style="width: 20%;">TURNO</th>
                                <th style="width: 20%;">AGRUPACIÓN</th>
                                <th style="width: 15%;">FECHA</th>
                                <th style="width: 15%;">ENTRADA</th>
                                <th style="width: 15%;">SALIDA</th>
                            </tr>
                        </thead>
                        <tbody id="load_data"></tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>
</div>

<!-- ✅ MODAL DE AGRUPACIONES -->
<div class="modal-agrupaciones-overlay" id="registrosDia-modalAgrupaciones">
    <div class="modal-agrupaciones-container">
        <div class="modal-agrupaciones-header">
            <h3><i class="fas fa-layer-group"></i> Seleccionar Agrupaciones</h3>
            <button class="modal-agrupaciones-close" id="registrosDia-closeAgrupacionesModal">
                <i class="fas fa-times"></i>
            </button>
        </div>

        <div class="modal-agrupaciones-body">
            <div class="modal-agrupaciones-search-wrapper">
                <i class="fas fa-search modal-agrupaciones-search-icon"></i>
                <input type="text" id="registrosDia-buscadorAgrupaciones" class="modal-agrupaciones-search-input" placeholder="Buscar agrupación por nombre o clave...">
            </div>

            <div class="modal-agrupaciones-select-all">
                <input type="checkbox" id="registrosDia-selectAllAgrupaciones">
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
                    <tbody id="registrosDia-listaAgrupaciones"></tbody>
                </table>
            </div>
        </div>

        <div class="modal-agrupaciones-footer">
            <button class="modal-agrupaciones-btn modal-agrupaciones-btn-secondary" id="registrosDia-cancelarAgrupaciones">
                <i class="fas fa-times"></i> Cancelar
            </button>
            <button class="modal-agrupaciones-btn modal-agrupaciones-btn-primary" id="registrosDia-aceptarAgrupaciones">
                <i class="fas fa-check"></i> Aceptar
            </button>
        </div>
    </div>
</div>