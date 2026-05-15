<div class="permisos-container">
    <div class="form-card">
        <div class="card-header-global">
            <div class="card-header-content">
                <div class="card-header-icon">
                    <i class="fas fa-undo-alt"></i>
                </div>
                <div class="card-header-text">
                    <h2>Reproceso de Pre Nómina</h2>
                    <p><i class="fas fa-calculator"></i> Reprocesa la pre nómina por empleado, puesto o agrupación</p>
                </div>
            </div>
            <button class="btn-back" onclick="window.goBackToPrenominaGrid()">
                <i class="fas fa-arrow-left"></i>
                <span>Volver</span>
            </button>
        </div>

        <div class="card-body">
            <!-- ==================== VISTA PRINCIPAL (SELECCIÓN) ==================== -->
            <div id="vistaSeleccionReproceso">
                <form id="formReproceso" autocomplete="off">
                    @csrf

                    <!-- Filtros principales -->
                    <div class="filtros-card mb-4">
                        <div class="form-grid grid-cols-4">
                            <div class="form-group">
                                <label for="FechaDesde"><i class="fas fa-calendar-alt"></i> Fecha Desde</label>
                                <input type="date" class="form-control" name="FechaDesde" id="FechaDesde">
                            </div>

                            <div class="form-group">
                                <label for="FechaHasta"><i class="fas fa-calendar-alt"></i> Fecha Hasta</label>
                                <input type="date" class="form-control" name="FechaHasta" id="FechaHasta">
                            </div>

                            <div class="form-group">
                                <label for="Busqueda"><i class="fas fa-search"></i> Tipo de Búsqueda</label>
                                <select id="Busqueda" name="Busqueda" class="form-control">
                                    <option value="0">Selecciona una opción</option>
                                    <option value="1">Por Empleado</option>
                                    <option value="2">Por Puesto</option>
                                    <option value="3">Por Agrupación</option>
                                </select>
                            </div>

                            <div class="form-group" id="btnAccionContainer">
                                <label>&nbsp;</label>
                                <button type="button" class="btn btn-primary w-100" id="btnAccionBuscar" style="display: none;">
                                    <span id="btnAccionTexto">Buscar</span>
                                </button>
                            </div>
                        </div>
                    </div>

                    <!-- Lista de selección dinámica -->
                    <div class="filtros-card mb-4" id="listaEmpleadosContainer" style="display: none;">
                        <div class="d-flex justify-content-between align-items-center">
                            <h4 class="form-section-title" id="tituloListaSeleccion">
                                <i class="fas fa-list"></i>
                                Lista de Elementos a Reprocesar
                            </h4>
                            <button type="button" class="btn btn-danger btn-sm" id="bt_all_FF">
                                <i class="fas fa-trash"></i> Borrar lista
                            </button>
                        </div>

                        <div class="table-responsive">
                            <table class="config-table" id="tablaSeleccionDinamica">
                                <thead id="tablaSeleccionHeader">
                                    <!-- Header dinámico -->
                                </thead>
                                <tbody id="tablaSeleccionBody">
                                    <tr>
                                        <td colspan="4" class="text-center py-3 text-muted">
                                            No hay elementos seleccionados
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <!-- Botones de acción -->
                    <div class="form-actions">
                        <button type="button" class="btn btn-secondary" id="btnCancelarReproceso">
                            <i class="fas fa-times"></i> Cancelar
                        </button>
                        <button type="button" class="btn btn-primary" id="btnProcesarReproceso">
                            <i class="fas fa-play"></i> Procesar
                        </button>
                    </div>
                </form>
            </div>
        </div>
    </div>
</div>

<!-- ==================== MODAL DE BÚSQUEDA DE EMPLEADOS ==================== -->
<div class="modal-custom" id="BusquedaPersona" style="display: none;">
    <div class="modal-content-custom" style="max-width: 950px; width: 90%;">
        <div class="modal-header-custom">
            <h3>Selecciona un empleado</h3>
            <button class="modal-close-custom" id="closeModalPersona">&times;</button>
        </div>
        <div class="modal-body-custom" style="padding: 15px; overflow-x: hidden;">
            <input type="text" id="buscarPersonaModal" class="form-control" placeholder="Buscar..." style="width: 100%; margin-bottom: 15px;">

            <div style="overflow-x: auto; overflow-y: auto; max-height: 500px;">
                <table class="config-table" style="width: 100%; border-collapse: collapse;">
                    <thead>
                        <tr>
                            <th style="text-align: left; padding: 8px;">USUARIO</th>
                            <th style="text-align: left; padding: 8px;">NOMBRE</th>
                            <th style="text-align: left; padding: 8px;">PUESTO</th>
                            <th style="text-align: center; padding: 8px; width: 80px;">ACCIÓN</th>
                        </tr>
                    </thead>
                    <tbody id="personas-modal-data">
                        <tr>
                            <td colspan="4" style="text-align: center; padding: 20px;">Cargando...</td>
                        </tr>
                    </tbody>
                </table>
            </div>
            <div id="paginationContainer" class="text-center mt-3"></div>
        </div>
        <div class="modal-footer-custom">
            <button class="btn btn-secondary" id="cerrarModalPersona">Cerrar</button>
        </div>
    </div>
</div>

<!-- ==================== TEMPLATE DE PROGRESO ACTUALIZADO ==================== -->
<template id="templateProgresoReproceso">
    <div class="form-container">
        <div class="form-card">
            <div class="card-header-global">
                <div class="card-header-content">
                    <div class="card-header-icon">
                        <i class="fas fa-spinner fa-spin"></i>
                    </div>
                    <div class="card-header-text">
                        <h2>Procesando Reproceso</h2>
                        <p><i class="fas fa-chart-line"></i> Ejecutando reproceso de pre nómina</p>
                    </div>
                </div>
                <button class="btn-back" onclick="window.volverAListaReprocesoWeb()">
                    <i class="fas fa-arrow-left"></i>
                    <span>Volver</span>
                </button>
            </div>

            <div class="card-body">
                <!-- Información del período (fondo blanco, texto oscuro) -->
                <div id="periodoInfo" style="background: white; padding: 10px 15px; border-radius: 8px; margin-bottom: 20px; text-align: center; font-size: 13px; border: 1px solid #dee2e6; color: #495057;">
                    <i class="fas fa-calendar-alt" style="color: #6c757d;"></i>
                    <span>Cargando período...</span>
                </div>

                <!-- Barra de progreso -->
                <div style="margin-bottom: 20px;">
                    <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
                        <span style="font-size: 13px;"><i class="fas fa-chart-simple"></i> <strong>Progreso General</strong></span>
                        <span id="progressText" style="font-weight: bold; font-size: 13px; color: #007bff;">0%</span>
                    </div>
                    <div class="progress" style="height: 20px; background-color: #e9ecef; border-radius: 10px; overflow: hidden;">
                        <div id="progressBar" class="progress-bar" role="progressbar"
                            style="width: 0%; background-color: #007bff; transition: width 0.3s ease; line-height: 20px; color: white; font-weight: bold; font-size: 11px;">
                        </div>
                    </div>
                </div>

                <!-- Tarjetas de métricas (más pequeñas) -->
                <div class="stats-grid" style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 20px;">
                    <div class="stat-card" style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 10px; border-radius: 10px; text-align: center; color: white;">
                        <div class="stat-icon"><i class="fas fa-tasks" style="font-size: 20px;"></i></div>
                        <div class="stat-info">
                            <span class="stat-label" style="display: block; font-size: 11px; opacity: 0.9;">Procesados</span>
                            <span class="stat-value" id="procesadosCount" style="font-size: 22px; font-weight: bold;">0</span>
                            <span style="font-size: 11px;">/ <span id="totalCount">0</span></span>
                        </div>
                    </div>

                    <div class="stat-card" style="background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%); padding: 10px; border-radius: 10px; text-align: center; color: white;">
                        <div class="stat-icon"><i class="fas fa-check-circle" style="font-size: 20px;"></i></div>
                        <div class="stat-info">
                            <span class="stat-label" style="display: block; font-size: 11px; opacity: 0.9;">Exitosos</span>
                            <span class="stat-value" id="exitososCount" style="font-size: 22px; font-weight: bold;">0</span>
                        </div>
                    </div>

                    <div class="stat-card" style="background: linear-gradient(135deg, #eb3349 0%, #f45c43 100%); padding: 10px; border-radius: 10px; text-align: center; color: white;">
                        <div class="stat-icon"><i class="fas fa-exclamation-triangle" style="font-size: 20px;"></i></div>
                        <div class="stat-info">
                            <span class="stat-label" style="display: block; font-size: 11px; opacity: 0.9;">Errores</span>
                            <span class="stat-value" id="erroresCount" style="font-size: 22px; font-weight: bold;">0</span>
                        </div>
                    </div>

                    <div class="stat-card" style="background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%); padding: 10px; border-radius: 10px; text-align: center; color: white;">
                        <div class="stat-icon"><i class="fas fa-chart-line" style="font-size: 20px;"></i></div>
                        <div class="stat-info">
                            <span class="stat-label" style="display: block; font-size: 11px; opacity: 0.9;">Tasa Éxito</span>
                            <span class="stat-value" id="tasaExito" style="font-size: 22px; font-weight: bold;">0%</span>
                        </div>
                    </div>
                </div>

                <!-- Último registro procesado (fondo blanco, texto oscuro) -->
                <div id="ultimoRegistro" style="background: white; padding: 10px 15px; border-radius: 8px; margin-bottom: 20px; border-left: 4px solid #28a745; border: 1px solid #dee2e6; color: #495057;">
                    <i class="fas fa-clock" style="color: #6c757d;"></i>
                    <span style="color: #6c757d;">Esperando inicio del reproceso...</span>
                </div>

                <!-- Tabla de resultados en tiempo real -->
                <div class="table-responsive" style="max-height: 350px; overflow-y: auto; border: 1px solid #dee2e6; border-radius: 8px;">
                    <table class="config-table" id="tablaResultadosReproceso" style="width: 100%; border-collapse: collapse;">
                        <thead style="position: sticky; top: 0; background: #f8f9fa; box-shadow: 0 2px 2px -1px rgba(0,0,0,0.1);">
                            <tr>
                                <th style="padding: 10px; text-align: center; font-size: 12px;">#</th>
                                <th style="padding: 10px; text-align: left; font-size: 12px;">Empleado</th>
                                <th style="padding: 10px; text-align: center; font-size: 12px;">Número</th>
                                <th style="padding: 10px; text-align: center; font-size: 12px;">Fecha</th>
                                <th style="padding: 10px; text-align: center; font-size: 12px;">Hora Ejecución</th>
                                <th style="padding: 10px; text-align: center; font-size: 12px;">Resultado</th>
                            </tr>
                        </thead>
                        <tbody id="resultadosTbody">
                            <tr>
                                <td colspan="6" class="text-center py-4 text-muted" style="font-size: 13px;">
                                    <i class="fas fa-spinner fa-spin"></i> Esperando inicio del reproceso...
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>

                <!-- Botones de acción (ocultos hasta que termine) -->
                <div id="progresoActions" style="display: none; margin-top: 20px; text-align: center; gap: 12px;">
                    <button type="button" class="btn btn-secondary btn-sm" id="btnRegresarListaReproceso">
                        <i class="fas fa-arrow-left"></i> Volver a selección
                    </button>
                    <button type="button" class="btn btn-success btn-sm" id="btnAceptarResultados">
                        <i class="fas fa-check"></i> Aceptar resultados
                    </button>
                </div>
            </div>
        </div>
    </div>
</template>

<!-- Loading -->
<div id="reprocesoLoading" class="loading-area" style="display: none;">
    <div class="loading-content">
        <div class="spinner-custom"></div>
        <p class="loading-text">Procesando reproceso...</p>
    </div>
</div>

<style>
    /* Estilos adicionales para mejorar la visualización */
    .stats-grid {
        animation: fadeInUp 0.5s ease;
    }

    .stat-card {
        transition: transform 0.2s ease, box-shadow 0.2s ease;
        cursor: default;
    }

    .stat-card:hover {
        transform: translateY(-2px);
        box-shadow: 0 5px 15px rgba(0, 0, 0, 0.1);
    }

    #progressBar {
        transition: width 0.5s cubic-bezier(0.4, 0, 0.2, 1);
    }

    @keyframes fadeInUp {
        from {
            opacity: 0;
            transform: translateY(20px);
        }

        to {
            opacity: 1;
            transform: translateY(0);
        }
    }

    .table-responsive::-webkit-scrollbar {
        width: 6px;
        height: 6px;
    }

    .table-responsive::-webkit-scrollbar-track {
        background: #f1f1f1;
        border-radius: 3px;
    }

    .table-responsive::-webkit-scrollbar-thumb {
        background: #c1c1c1;
        border-radius: 3px;
    }

    .table-responsive::-webkit-scrollbar-thumb:hover {
        background: #a8a8a8;
    }

    #ultimoRegistro {
        transition: all 0.3s ease;
        font-size: 13px;
    }

    #periodoInfo {
        font-size: 13px;
    }
</style>