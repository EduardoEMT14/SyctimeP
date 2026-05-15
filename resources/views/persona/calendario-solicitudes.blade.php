<!-- resources/views/persona/calendario-solicitudes.blade.php -->
<div class="form-container">
    <div class="form-card">
        <div class="card-header-global">
            <div class="card-header-content">
                <div class="card-header-icon">
                    <i class="fas fa-calendar-alt"></i>
                </div>
                <div class="card-header-text">
                    <h2>Calendario de Solicitudes</h2>
                    <p><i class="fas fa-calendar-check"></i> Visualiza tus solicitudes de permisos</p>
                </div>
            </div>
            <button class="btn-back" id="backToPersonaGrid">
                <i class="fas fa-arrow-left"></i>
                <span>Volver</span>
            </button>
        </div>

        <div class="card-body">
            <!-- Barra de herramientas -->
            <div class="toolbar-calendario">
                <div class="toolbar-filtros">
                    <div class="form-group">
                        <label>Tipo de solicitud</label>
                        <select class="form-control" id="calendarioTipoSolicitud">
                            <option value="todos">Todos</option>
                            <option value="permiso">Permisos</option>
                            <option value="vacacion">Vacaciones</option>
                            <option value="incapacidad">Incapacidades</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label>Fecha desde</label>
                        <input type="date" class="form-control" id="fechaDesde">
                    </div>
                    <div class="form-group">
                        <label>Fecha hasta</label>
                        <input type="date" class="form-control" id="fechaHasta">
                    </div>
                    <button class="btn btn-primary" id="btnAplicarFiltros">
                        <i class="fas fa-search"></i> Buscar
                    </button>
                    <button class="btn btn-secondary" id="btnLimpiarFiltros">
                        <i class="fas fa-eraser"></i> Limpiar
                    </button>
                </div>

                <div class="toolbar-vistas">
                    <div class="vista-buttons">
                        <button class="vista-btn" data-vista="12" title="Vista anual">
                            <i class="fas fa-calendar-alt"></i>
                            <span>Año</span>
                        </button>
                        <button class="vista-btn active" data-vista="3" title="Vista trimestral">
                            <i class="fas fa-calendar-week"></i>
                            <span>3 Meses</span>
                        </button>
                        <button class="vista-btn" data-vista="1" title="Vista mensual">
                            <i class="fas fa-calendar-day"></i>
                            <span>Mes</span>
                        </button>
                    </div>
                    <div class="nav-mes">
                        <button class="btn-icon" id="btnMesAnterior">
                            <i class="fas fa-chevron-left"></i>
                        </button>
                        <span id="periodoTitulo" class="periodo-titulo">Marzo - Mayo 2026</span>
                        <button class="btn-icon" id="btnMesSiguiente">
                            <i class="fas fa-chevron-right"></i>
                        </button>
                        <button class="btn-icon" id="btnHoy">
                            <i class="fas fa-calendar-check"></i>
                        </button>
                    </div>
                </div>
            </div>

            <!-- Leyenda de colores -->
            <div class="leyenda-calendario">
                <div class="leyenda-item">
                    <div class="color-box" style="background: var(--warning);"></div>
                    <span>Permiso</span>
                </div>
                <div class="leyenda-item">
                    <div class="color-box" style="background: var(--success);"></div>
                    <span>Vacaciones</span>
                </div>
                <div class="leyenda-item">
                    <div class="color-box" style="background: var(--danger);"></div>
                    <span>Incapacidad</span>
                </div>
                <div class="leyenda-item">
                    <div class="color-box" style="background: #ffc107;"></div>
                    <span>Pendiente</span>
                </div>
                <div class="leyenda-item">
                    <div class="color-box" style="background: #28a745;"></div>
                    <span>Aprobada</span>
                </div>
                <div class="leyenda-item">
                    <div class="color-box" style="background: #6c757d;"></div>
                    <span>Cancelada</span>
                </div>
            </div>

            <!-- Contenedor de calendarios -->
            <div class="calendarios-container" id="calendariosContainer">
                <!-- Los calendarios se generan dinámicamente -->
            </div>

            <!-- Estadísticas rápidas -->
            <div class="estadisticas-calendario" id="estadisticasCalendario" style="display: none;">
                <div class="estadistica-item">
                    <i class="fas fa-calendar-check"></i>
                    <span>Total solicitudes: <strong id="totalSolicitudes">0</strong></span>
                </div>
                <div class="estadistica-item">
                    <i class="fas fa-clock"></i>
                    <span>Pendientes: <strong id="totalPendientes">0</strong></span>
                </div>
                <div class="estadistica-item">
                    <i class="fas fa-check-circle"></i>
                    <span>Aprobadas: <strong id="totalAprobadas">0</strong></span>
                </div>
                <div class="estadistica-item">
                    <i class="fas fa-times-circle"></i>
                    <span>Canceladas: <strong id="totalCanceladas">0</strong></span>
                </div>
            </div>
        </div>
    </div>
</div>

<!-- Modal de detalle de solicitud -->
<div class="modal-custom" id="modalDetalleEvento">
    <div class="modal-content-custom" style="max-width: 500px;">
        <div class="modal-header-custom">
            <h3>Detalle de Solicitud</h3>
            <button class="modal-close-custom" id="closeModalEvento">&times;</button>
        </div>
        <div class="modal-body-custom" id="modalEventoBody">
            <!-- Contenido dinámico -->
        </div>
        <div class="modal-footer-custom">
            <button class="btn btn-secondary" id="btnCerrarEvento">Cerrar</button>
        </div>
    </div>
</div>