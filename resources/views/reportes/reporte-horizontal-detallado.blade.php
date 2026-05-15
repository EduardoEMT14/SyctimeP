<div class="form-container">
    <div class="form-card">
        <!-- Header mejorado con diseño más limpio -->
        <div class="card-header-global">
            <div class="card-header-content">
                <div class="card-header-icon">
                    <i class="fas fa-chart-bar"></i>
                </div>
                <div class="card-header-text">
                    <h2>Reporte Tiempo Laborado Diario Detallado Horizontal</h2>
                    <p><i class="fas fa-calendar-alt"></i> Consulta detallada de tiempos por período</p>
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
                            <label>Fecha desde <span class="required">*</span></label>
                            <div class="input-with-icon">
                                <i class="fas fa-calendar-day"></i>
                                <input type="date" class="form-control" id="fechaInicio" name="fechaInicio">
                            </div>
                        </div>

                        <div class="filter-group">
                            <label>Fecha hasta <span class="required">*</span></label>
                            <div class="input-with-icon">
                                <i class="fas fa-calendar-check"></i>
                                <input type="date" class="form-control" id="fechaFin" name="fechaFin">
                            </div>
                        </div>

                        <div class="filter-group">
                            <label>Tipo de búsqueda</label>
                            <select class="form-control" id="tipoBusqueda" name="tipoBusqueda">
                                <option value="0">Selecciona una opción</option>
                                <option value="usuarios">Por usuarios</option>
                                <option value="razon_social_nomina">Por razón social y nómina</option>
                                <option value="agrupaciones">Por agrupaciones</option>
                            </select>
                        </div>

                        <div class="filter-actions">
                            <button class="btn btn-primary" id="btnConsultar" title="Buscar">
                                <i class="fas fa-search"></i>
                                <span>Buscar</span>
                            </button>
                        </div>
                    </div>
                    <!-- Filtros dinámicos con mejor presentación -->

                    <!-- Filtro Usuarios -->
                    <div id="filtrosUsuarios" class="dynamic-filters" style="display: none;">
                        <div class="filter-row">
                            <div class="filter-group expanded">
                                <label>Usuarios</label>
                                <div class="input-with-button">
                                    <div id="usuariosSeleccionados" class="selected-items-display">
                                        <span class="placeholder-text">Ningún usuario seleccionado</span>
                                    </div>
                                    <button type="button" class="btn btn-secondary" id="btnAbrirModalUsuarios">
                                        <i class="fas fa-user-plus"></i>
                                        <span>Agregar</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Filtro Razón Social y Nómina -->
                    <div id="filtrosRazonSocialNomina" class="dynamic-filters" style="display: none;">
                        <div class="filter-row">
                            <div class="filter-group">
                                <label>Razón social <span class="required">*</span></label>
                                <select class="form-control" id="selectRazonSocial" name="selectRazonSocial">
                                    <option value="">Selecciona una opción</option>
                                </select>
                            </div>
                            <div class="filter-group">
                                <label>Tipo de nómina <span class="required">*</span></label>
                                <select class="form-control" id="selectTipoNomina" name="selectTipoNomina">
                                    <option value="">Selecciona una opción</option>
                                </select>
                            </div>
                        </div>
                    </div>

                    <!-- Filtro Agrupaciones -->
                    <div id="filtrosAgrupaciones" class="dynamic-filters" style="display: none;">
                        <div class="filter-row">
                            <div class="filter-group expanded">
                                <label>Agrupaciones</label>
                                <div class="input-with-button">
                                    <div id="agrupacionesSeleccionadas" class="selected-items-display">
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

            <div class="d-flex justify-content-between align-items-center mb-3">
                <div class="btn-group" role="group">
                    <button type="button" class="btn btn-success" id="exportHorizontalExcel">
                        <i class="fas fa-file-excel me-1"></i> Excel
                    </button>
                </div>
            </div>
            <!-- Tabla de resultados con scroll horizontal -->
            <div class="table-responsive" id="tablaContainer">
                <table class="config-table" id="tablaReporteHorizontal">
                    <thead>
                        <tr>
                            <th>RAZÓN SOCIAL</th>
                            <th>PUESTO</th>
                            <th>AGRUPACIÓN 1</th>
                            <th>AGRUPACIÓN 2</th>
                            <th>TIPO NÓMINA</th>
                            <th>NÚM. EMPLEADO</th>
                            <th>NOMBRE</th>
                            <th>ENTRADA</th>
                            <th>COMEDOR</th>
                            <th>SALIDA</th>
                            <th>ESTATUS</th>
                        </tr>
                    </thead>
                    <tbody>
                        <!-- Loader mejorado -->
                        <div id="loader" class="loader-container" style="display: none;">
                            <div class="spinner-custom"></div>
                            <p>Cargando datos...</p>
                        </div>
                    </tbody>
                </table>
            </div>
        </div>
    </div>
</div>

<!-- MODAL USUARIOS -->
<div class="modal-custom" id="modalBusquedaUsuariosHorizontal" tabindex="-1" aria-hidden="true">
    <div class="modal-content-custom">
        <div class="modal-header-custom">
            <h5 class="modal-title">
                <i class="fas fa-users"></i>
                Agregar Usuario
            </h5>
            <button type="button" class="modal-close-custom" id="closeModalBusquedaUsuariosHorizontal">
                <i class="fas fa-times"></i>
            </button>
        </div>

        <!-- Body con altura fija pero flexible -->
        <div class="modal-body-custom" style="padding: 0; display: flex; flex-direction: column; flex: 1; overflow: hidden;">
            <!-- Buscador (siempre visible) -->
            <div style="padding: 20px 24px;">
                <div class="form-group mb-0">
                    <label>Buscar usuario</label>
                    <div class="input-with-icon">
                        <i class="fas fa-search"></i>
                        <input type="text" id="buscadorUsuariosHorizontal" class="form-control" placeholder="Nombre o número de empleado...">
                    </div>
                </div>
            </div>

            <!-- Tabla con scroll (solo esto scrollea) -->
            <div style="overflow-y: auto; flex: 1; padding: 0 24px; min-height: 0;">
                <table class="config-table" style="width: 100%;">
                    <thead style="position: sticky; top: 0; background: var(--card-bg); z-index: 10;">
                        <tr>
                            <th>NÚM. EMPLEADO</th>
                            <th>NOMBRE COMPLETO</th>
                            <th class="text-center">ACCIÓN</th>
                        </tr>
                    </thead>
                    <tbody id="usuariosModalBodyHorizontal">
                        <tr>
                            <td colspan="4" class="text-center py-4">Escriba para buscar...</td< /tr>
                    </tbody>
                </table>
            </div>
        </div>

        <!-- Footer siempre visible abajo -->
        <div class="modal-footer-custom">
            <button type="button" class="btn btn-secondary" id="cancelarBusquedaUsuariosHorizontal">
                Cerrar
            </button>
        </div>
    </div>
</div>

<!-- MODAL DE AGRUPACIONES PARA REPORTE HORIZONTAL -->
<div class="modal-agrupaciones-overlay" id="modalAgrupacionesOverlayHorizontal" style="display: none;">
    <div class="modal-agrupaciones-container">
        <div class="modal-agrupaciones-header">
            <h3>
                <i class="fas fa-layer-group"></i>
                Seleccionar Agrupaciones
            </h3>
            <button class="modal-agrupaciones-close" id="closeModalAgrupacionesHorizontal">
                <i class="fas fa-times"></i>
            </button>
        </div>

        <div class="modal-agrupaciones-body">
            <div class="modal-agrupaciones-search-wrapper">
                <i class="fas fa-search modal-agrupaciones-search-icon"></i>
                <input type="text"
                    id="modalAgrupacionesSearchInputHorizontal"
                    class="modal-agrupaciones-search-input"
                    placeholder="Buscar agrupación...">
            </div>

            <div class="modal-agrupaciones-select-all" id="modalAgrupacionesSelectAllHorizontal">
                <input type="checkbox" id="modalAgrupacionesSelectAllCheckboxHorizontal" class="modal-agrupaciones-checkbox">
                <span>Seleccionar todas las agrupaciones</span>
            </div>

            <div class="modal-agrupaciones-table-wrapper">
                <table class="modal-agrupaciones-table">
                    <thead>
                        <tr>
                            <th style="width: 50px;">&nbsp;</th>
                            <th>AGRUPACIÓN</th>
                        </tr>
                    </thead>
                    <tbody id="modalAgrupacionesListHorizontal">
                        <tr>
                            <td colspan="2" class="text-center py-4">Cargando...</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>

        <div class="modal-agrupaciones-footer">
            <button class="modal-agrupaciones-btn modal-agrupaciones-btn-secondary" id="modalAgrupacionesCancelBtnHorizontal">
                <i class="fas fa-times"></i> Cancelar
            </button>
            <button class="modal-agrupaciones-btn modal-agrupaciones-btn-primary" id="modalAgrupacionesAcceptBtnHorizontal">
                <i class="fas fa-check"></i> Aceptar
            </button>
        </div>
    </div>
</div>