<div class="empleados-container">
    <div class="form-card">
        <!-- Header mejorado con diseño más limpio -->
        <div class="card-header-global">
            <div class="card-header-content">
                <div class="card-header-icon">
                    <i class="fas fa-fingerprint"></i>
                </div>
                <div class="card-header-text">
                    <h2>Registros de Biometrico</span></h2>
                    <p><i class="fas fa-clock"></i> Consulta de registros biométricos por período</p>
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
                                <input type="text" class="form-control" id="filtroEmpleado" placeholder="Buscar por usuario">
                            </div>
                        </div>
                        <div class="filter-group">
                            <label>Nombre</label>
                            <div class="input-with-icon">
                                <i class="fas fa-user-tag"></i>
                                <input type="text" class="form-control" id="filtroNombreEmpleado" placeholder="Buscar por nombre">
                            </div>
                        </div>
                        <div class="filter-actions">
                            <button class="btn btn-primary" id="btnBuscarEmpleados">
                                <i class="fas fa-search"></i> Buscar
                            </button>
                            <button class="btn btn-outline-secondary" id="btnLimpiarFiltrosEmpleados">
                                <i class="fas fa-undo-alt"></i> Limpiar
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Resultados -->
            <div class="results-panel">
                <div class="results-header">
                    <div class="results-title">
                        <i class="fas fa-users"></i>
                        <h3>Empleados</h3>
                    </div>
                    <span id="totalEmpleados" class="badge bg-primary">Total: 0</span>
                </div>
                <table class="config-table" id="tablaEmpleados">
                    <thead>
                        <tr>
                            <th>USUARIO</th>
                            <th>NOMBRE COMPLETO</th>
                            <th>NÚMERO EMPLEADO</th>
                            <th style="width: 80px;">ACCIONES</th>
                        </tr>
                    </thead>
                    <tbody id="load_data_empleados">
                        <tr>
                            <td colspan="4" class="text-center py-5">
                                <div class="spinner-custom" style="width: 40px; height: 40px; margin: 0 auto 16px;"></div>
                                <p class="text-muted">Cargando empleados...</p>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    </div>
</div>

<template id="registrosBiometricoDetalleTemplate">
    <div class="form-container">
        <div class="form-card">
            <!-- Header -->
            <div class="card-header-global">
                <div class="card-header-content">
                    <div class="card-header-icon">
                        <i class="fas fa-fingerprint"></i>
                    </div>
                    <div class="card-header-text">
                        <h2>Registros Biométricos</h2>
                        <p><i class="fas fa-user"></i> Empleado: <strong id="empleadoNombreBiometrico">---</strong></p>
                    </div>
                </div>
                <button class="btn-back" id="backToEmpleadosFromBiometrico">
                    <i class="fas fa-arrow-left"></i>
                    <span>Volver</span>
                </button>
            </div>

            <div class="card-body">
                <!-- Filtros de fechas -->
                <div class="filters-panel">
                    <div class="filters-header">
                        <i class="fas fa-calendar-alt"></i>
                        <h3>Período de consulta</h3>
                    </div>
                    <div class="filters-grid">
                        <div class="filter-row">
                            <div class="filter-group">
                                <label>Fecha Inicio</label>
                                <div class="input-with-icon">
                                    <i class="fas fa-calendar-day"></i>
                                    <input type="date" class="form-control" id="date1Biometrico">
                                </div>
                            </div>
                            <div class="filter-group">
                                <label>Fecha Fin</label>
                                <div class="input-with-icon">
                                    <i class="fas fa-calendar-week"></i>
                                    <input type="date" class="form-control" id="date2Biometrico">
                                </div>
                            </div>
                            <div class="filter-actions">
                                <button class="btn btn-primary" id="btnAplicarFechasBiometrico">
                                    <i class="fas fa-sync-alt"></i> Aplicar Fechas
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Resumen -->
                <div id="resumenRegistrosBiometrico" class="mb-4"></div>

                <!-- Panel de resultados -->
                <div class="results-panel">
                    <div class="results-header">
                        <div class="results-title">
                            <i class="fas fa-list-alt"></i>
                            <h3>Registros Biométricos</h3>
                        </div>
                        <span id="totalRegistrosBiometrico" class="badge bg-primary">Total: 0</span>
                    </div>
                    <table class="config-table" id="tablaRegistrosBiometrico">
                        <thead>
                            <tr>
                                <th>NÚMERO EMPLEADO</th>
                                <th>NOMBRE</th>
                                <th>FECHA</th>
                                <th>HORA</th>
                                <th>DISPOSITIVO</th>
                                <th>ESTADO</th>
                            </tr>
                        </thead>
                        <tbody id="load_data_registros_biometrico">
                            <tr>
                                <td colspan="6" class="text-center py-5">
                                    <div class="spinner-custom" style="width: 40px; height: 40px; margin: 0 auto 16px;"></div>
                                    <p class="text-muted">Cargando registros biométricos...</p>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>
</template>

<!-- Contenedor para errores -->
<div id="errorContainerBiometricoDetalle"></div>