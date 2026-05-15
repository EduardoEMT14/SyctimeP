<template id="bitacoraLoginTemplate">
    <div class="form-container">
        <div class="form-card">
            <!-- Header -->
            <div class="card-header-global">
                <div class="card-header-content">
                    <div class="card-header-icon">
                        <i class="fas fa-history"></i>
                    </div>
                    <div class="card-header-text">
                        <h2>Bitácora de Intentos de Login</h2>
                        <p><i class="fas fa-map-marker-alt"></i> Registro de accesos con geolocalización</p>
                    </div>
                </div>
                <button class="btn-back" onclick="window.goBackToAsistenciaGrid()">
                    <i class="fas fa-arrow-left"></i>
                    <span>Volver</span>
                </button>
            </div>

            <div class="card-body">
                <!-- Panel de Filtros -->
                <div class="filters-panel">
                    <div class="filters-header">
                        <i class="fas fa-sliders-h"></i>
                        <h3>Filtros de búsqueda</h3>
                    </div>

                    <div class="filters-grid">
                        <div class="filter-row">
                            <div class="filter-group">
                                <label>Fecha desde</label>
                                <div class="input-with-icon">
                                    <i class="fas fa-calendar-day"></i>
                                    <input type="date" class="form-control" id="filtroFechaDesde">
                                </div>
                            </div>

                            <div class="filter-group">
                                <label>Fecha hasta</label>
                                <div class="input-with-icon">
                                    <i class="fas fa-calendar-check"></i>
                                    <input type="date" class="form-control" id="filtroFechaHasta">
                                </div>
                            </div>

                            <div class="filter-actions">
                                <button class="btn btn-primary" id="btnConsultarBitacora">
                                    <i class="fas fa-search"></i>
                                    <span>Buscar</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
                <!-- Tabla -->
                <div class="table-responsive">
                    <table class="config-table" id="tablaBitacora">
                        <thead>
                            <tr>
                                <th>FECHA/HORA</th>
                                <th>USUARIO</th>
                                <th>COORDENADAS</th>
                                <th>RESULTADO</th>
                                <th>MOTIVO</th>
                                <th>ACCIONES</th>
                            </tr>
                        </thead>
                        <tbody id="bitacoraData">
                            <tr>
                                <td colspan="6" class="text-center py-4 text-muted">
                                    <i class="fas fa-search" style="font-size: 24px; opacity: 0.5; margin-bottom: 8px; display: block;"></i>
                                    Seleccione los filtros y haga clic en Buscar
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                <!-- Paginación -->
                <div id="bitacoraPaginacion" style="margin-top: 20px; display: flex; justify-content: center;"></div>
            </div>
        </div>
    </div>

    <!-- Loading -->
    <div id="bitacoraLoading" class="loading-area" style="display: none;">
        <div class="loading-content">
            <div class="spinner-custom"></div>
            <p class="loading-text">Cargando bitácora...</p>
        </div>
    </div>
</template>