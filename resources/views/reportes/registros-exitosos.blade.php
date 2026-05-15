<div class="form-container">
    <div class="form-card">
        <!-- Header usando estilos globales -->
        <div class="card-header-global">
            <div class="card-header-content">
                <div class="card-header-icon">
                    <i class="fas fa-clipboard-list"></i>
                </div>
                <div class="card-header-text">
                    <h2>Todos los Registros Exitosos</h2>
                    <p><i class="fas fa-calendar-alt"></i> Consulta de registros de asistencia por período</p>
                </div>
            </div>
            <button class="btn-back" onclick="window.goBackToAsistenciaGrid()">
                <i class="fas fa-arrow-left"></i>
                <span>Volver</span>
            </button>
        </div>

        <div class="card-body">
            <!-- Panel de filtros usando estilos existentes -->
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
                                <input type="date" class="form-control" id="date1Exitosos">
                            </div>
                        </div>

                        <div class="filter-group">
                            <label>Fecha Hasta</label>
                            <div class="input-with-icon">
                                <i class="fas fa-calendar-check"></i>
                                <input type="date" class="form-control" id="date2Exitosos">
                            </div>
                        </div>

                        <div class="filter-actions">
                            <button class="btn btn-primary" id="btn_searchExitosos">
                                <i class="fas fa-search"></i> Buscar
                            </button>
                            <button type="button" class="btn btn-warning" id="btnAgrupacionExitosos">
                                <i class="fas fa-layer-group"></i> Agrupación
                            </button>
                        </div>
                    </div>
                </div>
                <div class="agrupaciones-seleccionadas-panel" id="agrupacionesSeleccionadasExitososDisplay">
                    <span class="placeholder-text">Ninguna agrupación seleccionada</span>
                </div>
            </div>

            <!-- Panel de resultados -->
            <div class="results-panel">
                <div class="results-header">
                    <div class="results-title">
                        <i class="fas fa-table"></i>
                        <h3>Registros</h3>
                    </div>
                    <div>
                        <button type="button" class="btn btn-success" id="btnExportExcelExitosos">
                            <i class="fas fa-file-excel"></i> Exportar Excel
                        </button>
                        <button type="button" class="btn btn-danger" id="btnExportPDFExitosos" style="margin-left: 10px;">
                            <i class="fas fa-file-pdf"></i> Exportar PDF
                        </button>
                    </div>
                </div>

                <!-- Tabla usando estilos config-table existentes -->
                <table class="config-table" id="tabla">
                    <thead>
                        <tr>
                            <th>USUARIO</th>
                            <th>NOMBRE</th>
                            <th>TURNO</th>
                            <th>AGRUPACIÓN</th>
                            <th>FECHA</th>
                            <th>ENTRADA</th>
                            <th>SALIDA</th>
                        </tr>
                    </thead>
                    <tbody id="load_data">
                        <tr>
                            <td colspan="9" class="text-center py-5">
                                <div class="spinner-custom" style="width: 40px; height: 40px; margin: 0 auto 16px;"></div>
                                <p class="text-muted">Cargando registros...</p>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    </div>
</div>

<!-- MODAL AGRUPACIONES usando estilos modales existentes -->
<div class="modal-agrupaciones-overlay" id="registrosExitosos-modalAgrupaciones">
    <div class="modal-agrupaciones-container">
        <div class="modal-agrupaciones-header">
            <h3><i class="fas fa-layer-group"></i> Seleccionar Agrupaciones</h3>
            <button class="modal-agrupaciones-close" id="registrosExitosos-closeAgrupacionesModal">
                <i class="fas fa-times"></i>
            </button>
        </div>

        <div class="modal-agrupaciones-body">
            <div class="modal-agrupaciones-search-wrapper">
                <i class="fas fa-search modal-agrupaciones-search-icon"></i>
                <input type="text" id="registrosExitosos-buscadorAgrupaciones" class="modal-agrupaciones-search-input" placeholder="Buscar agrupación por nombre o clave...">
            </div>

            <div class="modal-agrupaciones-select-all">
                <input type="checkbox" id="registrosExitosos-selectAllAgrupaciones">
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
                    <tbody id="registrosExitosos-listaAgrupaciones"></tbody>
                </table>
            </div>
        </div>

        <div class="modal-agrupaciones-footer">
            <button class="modal-agrupaciones-btn modal-agrupaciones-btn-secondary" id="registrosExitosos-cancelarAgrupaciones">
                <i class="fas fa-times"></i> Cancelar
            </button>
            <button class="modal-agrupaciones-btn modal-agrupaciones-btn-primary" id="registrosExitosos-aceptarAgrupaciones">
                <i class="fas fa-check"></i> Aceptar
            </button>
        </div>
    </div>
</div>