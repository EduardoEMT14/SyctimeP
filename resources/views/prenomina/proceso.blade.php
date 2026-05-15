<div class="empleados-container">
    <div class="form-card">
        <div class="card-header-global">
            <div class="card-header-content">
                <div class="card-header-icon">
                    <i class="fas fa-cogs"></i>
                </div>
                <div class="card-header-text">
                    <h2>Envío de Pre Nómina</h2>
                    <p><i class="fas fa-paper-plane"></i> Filtros para el envío de la pre nómina</p>
                </div>
            </div>
            <button class="btn-back" id="envio-prenomina-backToPrenomina" onclick="window.goBackToPrenominaGrid()">
                <i class="fas fa-arrow-left"></i>
                <span>Volver</span>
            </button>
        </div>

        <div class="card-body">
            <!-- Filtros principales -->
            <div class="filtros-card mb-4">
                <div class="form-grid grid-cols-4">
                    <div class="form-group">
                        <label for="envio-prenomina-FechaDesde">
                            <i class="fas fa-calendar-alt"></i> Fecha Desde
                        </label>
                        <input type="date" class="form-control" name="FechaDesde" id="envio-prenomina-FechaDesde">
                    </div>

                    <div class="form-group">
                        <label for="envio-prenomina-FechaHasta">
                            <i class="fas fa-calendar-alt"></i> Fecha Hasta
                        </label>
                        <input type="date" class="form-control" name="FechaHasta" id="envio-prenomina-FechaHasta">
                    </div>

                    <div class="form-group">
                        <label for="envio-prenomina-Busqueda">
                            <i class="fas fa-search"></i> Buscar Por
                        </label>
                        <select id="envio-prenomina-Busqueda" name="Busqueda" class="form-control">
                            <option value="0">Selecciona una opción</option>
                            <option value="1">Agrupación</option>
                            <option value="2">Empleado</option>
                            <option value="3">Concepto</option>
                        </select>
                    </div>

                    <div class="form-group" id="envio-prenomina-btnAccionContainer">
                        <label>&nbsp;</label>
                        <button type="button" class="btn btn-primary w-100" id="envio-prenomina-btnAccionBuscar" style="display: none;">
                            <span id="envio-prenomina-btnAccionTexto">Buscar</span>
                        </button>
                    </div>
                </div>
                <div id="envio-prenomina-tagsContainer" class="tags-container" style="display: none; margin-top: 10px;">
                </div>
            </div>

            <!-- Tabla de resultados -->
            <div class="results-panel">
                <div class="results-header">
                    <div class="results-title">
                        <i class="fas fa-table"></i>
                        <h3>Resultado de consulta</h3>
                    </div>
                    <button class="btn btn-success" id="envio-prenomina-btnExportar" style="margin-left: 10px;">
                        <i class="fas fa-file-excel"></i>
                        <span>Exportar a Excel</span>
                    </button>
                </div>
                <div style="overflow-x: auto; width: 100%;">
                    <table class="config-table" id="envio-prenomina-tablaResultados" style="min-width: 800px;">
                        <thead>
                            <tr>
                                <th>NUMERO DE EMPLEADO</th>
                                <th>NOMBRE</th>
                                <th>CONCEPTO</th>
                                <th>CLAVE CONCEPTO</th>
                                <th>UNIDAD</th>
                                <th>FECHA DESDE</th>
                                <th>FECHA HASTA</th>
                            </tr>
                        </thead>
                        <tbody id="envio-prenomina-resultadosTbody">
                            <tr>
                                <td colspan="7" class="text-center py-4 text-muted">
                                    <i class="fas fa-info-circle"></i> Seleccione filtros y presione "Consultar"
                                </td>
                            </tr>
                        </tbody>
                    </table>
                    <div id="envio-prenomina-pagination" style="margin-top: 20px; margin-bottom: 20px; display: flex; justify-content: center; gap: 8px;"></div>
                </div>
            </div>
            <!-- Botones de acción -->
            <div class="form-actions">
                <button type="button" class="btn btn-secondary" id="envio-prenomina-btnCancelar">
                    <i class="fas fa-times"></i> Cancelar
                </button>
                <button type="button" class="btn btn-primary" id="envio-prenomina-btnConsultar">
                    <i class="fas fa-search"></i> Consultar
                </button>
            </div>
        </div>
    </div>
</div>

<!-- Modal de agrupaciones -->
<div class="modal-agrupaciones-overlay" id="envio-prenomina-modalAgrupaciones" style="display: none;">
    <div class="modal-agrupaciones-container">
        <div class="modal-agrupaciones-header">
            <h3><i class="fas fa-layer-group"></i> Seleccionar Agrupaciones</h3>
            <button class="modal-agrupaciones-close" id="envio-prenomina-closeAgrupacionesModal">
                <i class="fas fa-times"></i>
            </button>
        </div>

        <div class="modal-agrupaciones-body">
            <div class="modal-agrupaciones-search-wrapper">
                <i class="fas fa-search modal-agrupaciones-search-icon"></i>
                <input type="text" id="envio-prenomina-buscadorAgrupaciones" class="modal-agrupaciones-search-input" placeholder="Buscar agrupación por nombre o clave...">
            </div>

            <div class="modal-agrupaciones-select-all">
                <input type="checkbox" id="envio-prenomina-selectAllAgrupaciones">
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
                    <tbody id="envio-prenomina-listaAgrupaciones"></tbody>
                </table>
            </div>
        </div>

        <div class="modal-agrupaciones-footer">
            <button class="modal-agrupaciones-btn modal-agrupaciones-btn-secondary" id="envio-prenomina-cancelarAgrupaciones">
                <i class="fas fa-times"></i> Cancelar
            </button>
            <button class="modal-agrupaciones-btn modal-agrupaciones-btn-primary" id="envio-prenomina-aceptarAgrupaciones">
                <i class="fas fa-check"></i> Aceptar
            </button>
        </div>
    </div>
</div>

<!-- Modal de empleados -->
<div class="modal-agrupaciones-overlay" id="envio-prenomina-modalEmpleados" style="display: none;">
    <div class="modal-agrupaciones-container">
        <div class="modal-agrupaciones-header">
            <h3><i class="fas fa-users"></i> Seleccionar Empleado</h3>
            <button class="modal-agrupaciones-close" id="envio-prenomina-closeEmpleadosModal">
                <i class="fas fa-times"></i>
            </button>
        </div>

        <div class="modal-agrupaciones-body">
            <div class="modal-agrupaciones-search-wrapper">
                <i class="fas fa-search modal-agrupaciones-search-icon"></i>
                <input type="text" id="envio-prenomina-buscadorEmpleados" class="modal-agrupaciones-search-input" placeholder="Buscar por usuario o nombre...">
            </div>

            <div class="modal-agrupaciones-table-wrapper">
                <table class="modal-agrupaciones-table">
                    <thead>
                        <tr>
                            <th style="width: 50px;">&nbsp;</th>
                            <th>USUARIO</th>
                            <th>NOMBRE</th>
                        </tr>
                    </thead>
                    <tbody id="envio-prenomina-listaEmpleados"></tbody>
                </table>
            </div>
        </div>

        <div class="modal-agrupaciones-footer">
            <button class="modal-agrupaciones-btn modal-agrupaciones-btn-secondary" id="envio-prenomina-cancelarEmpleados">
                <i class="fas fa-times"></i> Cancelar
            </button>
            <button class="modal-agrupaciones-btn modal-agrupaciones-btn-primary" id="envio-prenomina-aceptarEmpleados">
                <i class="fas fa-check"></i> Aceptar
            </button>
        </div>
    </div>
</div>

<!-- Modal de conceptos -->
<div class="modal-agrupaciones-overlay" id="envio-prenomina-modalConceptos" style="display: none;">
    <div class="modal-agrupaciones-container">
        <div class="modal-agrupaciones-header">
            <h3><i class="fas fa-tags"></i> Seleccionar Concepto</h3>
            <button class="modal-agrupaciones-close" id="envio-prenomina-closeConceptosModal">
                <i class="fas fa-times"></i>
            </button>
        </div>

        <div class="modal-agrupaciones-body">
            <div class="modal-agrupaciones-search-wrapper">
                <i class="fas fa-search modal-agrupaciones-search-icon"></i>
                <input type="text" id="envio-prenomina-buscadorConceptos" class="modal-agrupaciones-search-input" placeholder="Buscar concepto por nombre o clave...">
            </div>

            <div class="modal-agrupaciones-table-wrapper">
                <table class="modal-agrupaciones-table">
                    <thead>
                        <tr>
                            <th style="width: 50px;">&nbsp;</th>
                            <th>CLAVE</th>
                            <th>CONCEPTO</th>
                        </tr>
                    </thead>
                    <tbody id="envio-prenomina-listaConceptos"></tbody>
                </table>
            </div>
        </div>

        <div class="modal-agrupaciones-footer">
            <button class="modal-agrupaciones-btn modal-agrupaciones-btn-secondary" id="envio-prenomina-cancelarConceptos">
                <i class="fas fa-times"></i> Cancelar
            </button>
            <button class="modal-agrupaciones-btn modal-agrupaciones-btn-primary" id="envio-prenomina-aceptarConceptos">
                <i class="fas fa-check"></i> Aceptar
            </button>
        </div>
    </div>
</div>

<!-- Loading overlay -->
<div id="envio-prenomina-loading" class="loading-area" style="display: none;">
    <div class="loading-content">
        <div class="spinner-custom"></div>
        <p class="loading-text">Procesando...</p>
    </div>
</div>