<div class="empleados-container">
    <div class="form-card">
        <div class="card-header-global">
            <div class="card-header-content">
                <div class="card-header-icon">
                    <i class="fas fa-user-minus"></i>
                </div>
                <div class="card-header-text">
                    <h2>Empleados de Baja</h2>
                    <p><i class="fas fa-history"></i> Historial de empleados dados de baja</p>
                </div>
            </div>
            <button class="btn-back" id="backToReportsFromTemplate">
                <i class="fas fa-arrow-left"></i>
                <span>Volver</span>
            </button>
        </div>
        <div class="card-body">
            <!-- Barra de herramientas con exportación -->
            <div class="d-flex justify-content-between align-items-center mb-3">
                <div class="btn-group" role="group">
                    <button type="button" class="btn btn-success btn-sm" onclick="exportToExcel('#tablaEmpleadosBaja', 'EmpleadosBaja', 'Empleados de Baja')">
                        <i class="fas fa-file-excel me-1"></i> Excel
                    </button>
                    <button type="button" class="btn btn-danger btn-sm" onclick="exportToPDF('#tablaEmpleadosBaja', 'Empleados de Baja', 'empleados-baja')">
                        <i class="fas fa-file-pdf me-1"></i> PDF
                    </button>
                </div>
            </div>

            <!-- Tabla principal -->
            <div class="table-responsive">
                <table class="config-table" id="tablaEmpleadosBaja">
                    <thead>
                        <tr>
                            <th>USUARIO</th>
                            <th>NOMBRE COMPLETO</th>
                            <th>FECHA INGRESO</th>
                            <th>FECHA BAJA</th>
                            <th>ACCIONES</th>
                    </thead>
                    <tbody id="empleados-baja-data">
                        <tr>
                            <td colspan="6" class="text-center py-5">
                                <i class="fas fa-spinner fa-pulse fa-2x text-muted mb-3"></i>
                                <p class="text-muted">Cargando empleados de baja...</p>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    </div>
</div>
<!-- Modal de búsqueda de jefe -->
<div class="modal-custom" id="modalBusquedaJefe" style="display: none;">
    <div class="modal-content-custom" style="max-width: 600px;">
        <div class="modal-header-custom">
            <h3>Seleccionar Jefe</h3>
            <button class="modal-close-custom" id="closeModalJefe">&times;</button>
        </div>
        <div class="modal-body-custom">
            <input type="text" id="buscarJefeInput" class="form-control" placeholder="Buscar por nombre o número...">
            <div style="max-height: 400px; overflow-y: auto; margin-top: 15px;">
                <table class="config-table" id="tablaJefesBusqueda">
                    <thead>
                        <tr>
                            <th>NÚMERO</th>
                            <th>NOMBRE</th>
                            <th>PUESTO</th>
                            <th>ACCIÓN</th>
                        </tr>
                    </thead>
                    <tbody id="jefesBusquedaBody">
                        <tr>
                            <td colspan="4">Cargando...</td< /tr>
                    </tbody>
                </table>
            </div>
        </div>
        <div class="modal-footer-custom">
            <button class="btn btn-secondary" id="cerrarModalJefe">Cerrar</button>
        </div>
    </div>
</div>

<!-- Modal de búsqueda de puestos -->
<div class="modal-custom" id="modalBusquedaPuesto" style="display: none;">
    <div class="modal-content-custom" style="max-width: 600px;">
        <div class="modal-header-custom">
            <h3><i class="fas fa-briefcase"></i> Seleccionar Puesto</h3>
            <button class="modal-close-custom" id="closeModalPuesto">&times;</button>
        </div>
        <div class="modal-body-custom">
            <div class="form-group mb-3">
                <input type="text" id="buscarPuestoInput" class="form-control" placeholder="Buscar puesto...">
            </div>
            <div style="max-height: 400px; overflow-y: auto;">
                <table class="config-table" id="tablaPuestosBusqueda">
                    <thead>
                        <tr>
                            <th>CLAVE</th>
                            <th>NOMBRE</th>
                            <th style="width: 80px;">ACCIÓN</th>
                        </tr>
                    </thead>
                    <tbody id="puestosBusquedaBody">
                        <tr>
                            <td colspan="3" class="text-center">Cargando...</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
        <div class="modal-footer-custom">
            <button class="btn btn-secondary" id="cerrarModalPuesto">Cerrar</button>
        </div>
    </div>
</div>

<!-- Modal de búsqueda de turnos -->
<div class="modal-custom" id="modalBusquedaTurno" style="display: none;">
    <div class="modal-content-custom" style="max-width: 600px;">
        <div class="modal-header-custom">
            <h3><i class="fas fa-clock"></i> Seleccionar Turno</h3>
            <button class="modal-close-custom" id="closeModalTurno">&times;</button>
        </div>
        <div class="modal-body-custom">
            <div class="form-group mb-3">
                <input type="text" id="buscarTurnoInput" class="form-control" placeholder="Buscar turno...">
            </div>
            <div style="max-height: 400px; overflow-y: auto;">
                <table class="config-table" id="tablaTurnosBusqueda">
                    <thead>
                        <tr>
                            <th>CLAVE</th>
                            <th>NOMBRE</th>
                            <th style="width: 80px;">ACCIÓN</th>
                        </tr>
                    </thead>
                    <tbody id="turnosBusquedaBody">
                        <tr>
                            <td colspan="3" class="text-center">Cargando...</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
        <div class="modal-footer-custom">
            <button class="btn btn-secondary" id="cerrarModalTurno">Cerrar</button>
        </div>
    </div>
</div>

<!-- Modal de resultado -->
<div class="modal-custom" id="modalResultadoBaja">
    <div class="modal-content-custom">
        <div class="modal-header-custom">
            <h3>Resultado</h3>
            <button class="modal-close-custom" id="closeModalResultadoBaja">&times;</button>
        </div>
        <div class="modal-body-custom" id="resultadoBajaContent">
            <!-- Contenido dinámico -->
        </div>
        <div class="modal-footer-custom">
            <button class="btn btn-primary" id="cerrarResultadoBaja">
                <i class="fas fa-check"></i> Aceptar
            </button>
        </div>
    </div>
</div>

<!-- Loading overlay -->
<div id="empleadoBajaLoading" class="loading-area" style="display: none;">
    <div class="loading-content">
        <div class="spinner-custom"></div>
        <p class="loading-text">Procesando...</p>
    </div>
</div>