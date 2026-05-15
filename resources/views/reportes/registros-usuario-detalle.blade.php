<div class="form-container">
    <div class="form-card">
        <!-- Header -->
        <div class="card-header-global">
            <div class="card-header-content">
                <div class="card-header-text">
                    <h2 id="tituloUsuario">Registros de Usuario</h2>
                    <p><i class="fas fa-chart-line"></i> Periodo: <span id="periodoTexto"></span></p>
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
                    <i class="fas fa-filter"></i>
                    <h3>Filtros de búsqueda</h3>
                </div>
                <div class="filters-grid">
                    <div class="filter-row">
                        <div class="filter-group">
                            <label>Fecha Desde</label>
                            <div class="input-with-icon">
                                <i class="fas fa-calendar-day"></i>
                                <input type="date" class="form-control" id="date1Detalle">
                            </div>
                        </div>
                        <div class="filter-group">
                            <label>Fecha Hasta</label>
                            <div class="input-with-icon">
                                <i class="fas fa-calendar-check"></i>
                                <input type="date" class="form-control" id="date2Detalle">
                            </div>
                        </div>
                        <div class="filter-actions">
                            <button class="btn btn-primary" id="btnBuscarDetalle">
                                <i class="fas fa-search"></i> Buscar
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Panel de resultados con pestañas -->
            <div class="results-panel">
                <div id="reportesContainer">
                    <div class="text-center py-5">
                        <div class="spinner-custom" style="width: 40px; height: 40px; margin: 0 auto 16px;"></div>
                        <p class="text-muted">Cargando reportes...</p>
                    </div>
                </div>
            </div>
        </div>
    </div>
</div>