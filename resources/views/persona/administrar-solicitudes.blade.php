<div class="form-container">
    <div class="form-card">
        <div class="card-header-global">
            <div class="card-header-content">
                <div class="card-header-icon">
                    <i class="fas fa-clipboard-list"></i>
                </div>
                <div class="card-header-text">
                    <h2 id="solicitudesTitulo">Administrar Solicitudes</h2>
                    <p id="solicitudesSubtitulo"><i class="fas fa-tasks"></i> Gestionar permisos, vacaciones y cambios de datos</p>
                </div>
            </div>
            <button class="btn-back" id="backToPersonaGrid">
                <i class="fas fa-arrow-left"></i>
                <span>Volver</span>
            </button>
        </div>

        <div class="card-body">
            <!-- PESTAÑAS PRINCIPALES (solo para Admin/Supervisor) -->
            <div id="tabsContainer" class="tabs-container" style="margin-bottom: 24px; display: none;">
                <div class="tabs-header">
                    <button type="button" class="tab-principal active" data-tab="permisos" onclick="switchSolicitudTab('permisos')">
                        <i class="fas fa-calendar-alt"></i>
                        Permisos y Vacaciones
                        <span class="badge" id="badgePermisos" style="margin-left: 8px; background: var(--primary); color: white; border-radius: 20px; padding: 2px 8px; font-size: 11px;">0</span>
                    </button>
                    <button type="button" class="tab-principal" data-tab="cambios" onclick="switchSolicitudTab('cambios')">
                        <i class="fas fa-user-edit"></i>
                        Cambios de Datos Personales
                        <span class="badge" id="badgeCambios" style="margin-left: 8px; background: var(--primary); color: white; border-radius: 20px; padding: 2px 8px; font-size: 11px;">0</span>
                    </button>
                </div>
            </div>

            <!-- Botón Nueva Solicitud (solo para empleados) -->
            <div id="btnNuevaSolicitudContainer" class="d-flex justify-content-end mb-3" style="display: none;">
                <button class="btn-nuevo" onclick="window.abrirNuevaSolicitud()">
                    <i class="fas fa-plus"></i> Nueva Solicitud
                </button>
            </div>

            <!-- CONTENIDO PESTAÑA: PERMISOS Y VACACIONES (Admin) -->
            <div id="contenidoPermisos" class="tab-content active">
                <div class="table-responsive">
                    <table class="config-table" id="tablaSolicitudesPermisos">
                        <thead>
                            <tr>
                                <th>USUARIO</th>
                                <th>EMPLEADO</th>
                                <th>PERMISO</th>
                                <th>FECHA DESDE</th>
                                <th>FECHA HASTA</th>
                                <th>DÍAS</th>
                                <th>ESTADO</th>
                                <th>ACCIONES</th>
                            </tr>
                        </thead>
                        <tbody id="solicitudes-permisos-data">
                            <tr>
                                <td class="text-center py-4">
                                    <i class="fas fa-spinner fa-spin"></i>
                                    <p>Cargando...</p>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- CONTENIDO PESTAÑA: CAMBIOS DE DATOS (Admin) -->
            <div id="contenidoCambios" class="tab-content" style="display: none;">
                <div class="table-responsive">
                    <table class="config-table" id="tablaSolicitudesCambios">
                        <thead>
                            <th>USUARIO</th>
                            <th>EMPLEADO</th>
                            <th>CAMPOS A MODIFICAR</th>
                            <th>FECHA SOLICITUD</th>
                            <th>ESTADO</th>
                            <th>ACCIONES</th>
                        </thead>
                        <tbody id="solicitudes-cambios-data">
                            <td colspan="6" class="text-center py-4"><i class="fas fa-spinner fa-spin"></i>
                                <p>Cargando...</p>
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- CONTENIDO EMPLEADO: MIS SOLICITUDES (unificado) -->
            <div id="contenidoMisSolicitudes" class="tab-content" style="display: none;">
                <div class="table-responsive">
                    <table class="config-table" id="tablaMisSolicitudes">
                        <thead>
                            <tr>
                                <th>TIPO</th>
                                <th>CONCEPTO / CAMPO</th>
                                <th>FECHA DESDE / SOLICITUD</th>
                                <th>FECHA HASTA</th>
                                <th>DÍAS</th>
                                <th>ESTADO</th>
                                <th>ACCIONES</th>
                            </tr>
                        </thead>
                        <tbody id="mis-solicitudes-tbody">
                            <tr>
                                <td colspan="7" class="text-center py-4"><i class="fas fa-spinner fa-spin"></i>
                                    <p>Cargando...</p>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>
</div>

<!-- Modal para ver detalle de solicitud de permiso/vacaciones -->
<div class="modal-custom" id="modalDetalleSolicitud">
    <div class="modal-content-custom" style="max-width: 600px;">
        <div class="modal-header-custom">
            <h3>Detalle de Solicitud</h3>
            <button class="modal-close-custom" onclick="cerrarModalDetalle()">&times;</button>
        </div>
        <div class="modal-body-custom">
            <div class="form-group">
                <label>Empleado:</label>
                <p><strong id="detalleEmpleado"></strong></p>
            </div>
            <div class="form-group">
                <label>Permiso:</label>
                <p><strong id="detallePermiso"></strong></p>
            </div>
            <div class="form-group">
                <label>Fechas:</label>
                <p><strong id="detalleFechas"></strong></p>
            </div>
            <div class="form-group">
                <label>Días:</label>
                <p><strong id="detalleDias"></strong></p>
            </div>
            <div class="form-group">
                <label>Estado:</label>
                <p><span id="detalleEstado" class="badge"></span></p>
            </div>
            <div class="form-group">
                <label>Comentario:</label>
                <p id="detalleComentario"></p>
            </div>
        </div>
        <div class="modal-footer-custom">
            <button class="btn btn-success" id="btnAprobarPermiso">
                <i class="fas fa-check"></i> Aprobar
            </button>
            <button class="btn btn-danger" id="btnRechazarPermiso">
                <i class="fas fa-times"></i> Rechazar
            </button>
            <button class="btn btn-secondary" onclick="cerrarModalDetalle()">Cerrar</button>
        </div>
    </div>
</div>

<!-- Modal para ver detalle de cambio de datos -->
<div class="modal-custom" id="modalDetalleCambio">
    <div class="modal-content-custom" style="max-width: 600px;">
        <div class="modal-header-custom">
            <h3>Detalle de Cambio de Datos</h3>
            <button class="modal-close-custom" onclick="cerrarModalDetalleCambio()">&times;</button>
        </div>
        <div class="modal-body-custom">
            <div class="form-group">
                <label>Empleado:</label>
                <p><strong id="detalleCambioEmpleado"></strong></p>
            </div>
            <div class="form-group">
                <label>Fecha Solicitud:</label>
                <p><strong id="detalleCambioFecha"></strong></p>
            </div>
            <div class="form-group">
                <label>Cambios solicitados:</label>
                <div id="detalleCambioCampos" style="margin-top: 8px;"></div>
            </div>
        </div>
        <div class="modal-footer-custom">
            <button class="btn btn-success" id="btnAprobarCambio">
                <i class="fas fa-check"></i> Aprobar
            </button>
            <button class="btn btn-danger" id="btnRechazarCambio">
                <i class="fas fa-times"></i> Rechazar
            </button>
            <button class="btn btn-secondary" onclick="cerrarModalDetalleCambio()">Cerrar</button>
        </div>
    </div>
</div>