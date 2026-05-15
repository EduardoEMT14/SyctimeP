<div class="empleados-container">
    <div class="form-card">
        <div class="card-header-global">
            <div class="card-header-content">
                <div class="card-header-icon">
                    <i class="fas fa-users"></i>
                </div>
                <div class="card-header-text">
                    <h2>Administrar Empleados</h2>
                    <p><i class="fas fa-user-tie"></i> Gestión de personal y colaboradores</p>
                </div>
            </div>
            <button class="btn-back" id="backToReportsFromTemplate">
                <i class="fas fa-arrow-left"></i>
                <span>Volver</span>
            </button>
        </div>

        <div class="card-body">
            <!-- Barra de herramientas con exportación y botón nuevo -->
            <div class="d-flex justify-content-between align-items-center mb-3">
                <div class="btn-group" role="group">
                    <button type="button" class="btn btn-success btn-sm" onclick="exportToExcel('#tablaEmpleados', 'Empleados', 'Catálogo de Empleados')">
                        <i class="fas fa-file-excel me-1"></i> Excel
                    </button>
                    <button type="button" class="btn btn-danger btn-sm" onclick="exportToPDF('#tablaEmpleados', 'Catálogo de Empleados', 'empleados')">
                        <i class="fas fa-file-pdf me-1"></i> PDF
                    </button>
                </div>
                <button type="button" class="btn-nuevo" id="btnAgregarEmpleado" onclick="window.abrirNuevoEmpleado()">
                    <i class="fas fa-user-plus"></i> Nuevo Empleado
                </button>
            </div>

            <!-- Tabla principal -->
            <div class="table-responsive">
                <table class="config-table" id="tablaEmpleados">
                    <thead>
                        <tr>
                            <th>USUARIO</th>
                            <th>NOMBRE COMPLETO</th>
                            <th>PUESTO</th>
                            <th>JEFE INMEDIATO</th>
                            <th>TURNO</th>
                            <th>FECHA INGRESO</th>
                            <th>ACCIONES</th>
                    </thead>
                    <tbody id="empleados-data">
                        <tr>
                            <td colspan="7" class="text-center py-5">
                                <i class="fas fa-spinner fa-pulse fa-2x text-muted mb-3"></i>
                                <p class="text-muted">Cargando empleados...</p>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    </div>
</div>

<!-- Modales con estructura igual a horarios -->
<div class="modal-custom" id="modalConfirmDeleteEmpleado">
    <div class="modal-content-custom">
        <div class="modal-header-custom">
            <h3>Confirmar Eliminación</h3>
            <button class="modal-close-custom" id="closeModalDeleteEmpleado">&times;</button>
        </div>
        <div class="modal-body-custom">
            <p>¿Está seguro que desea eliminar al empleado: <strong id="empleadoEliminar"></strong>?</p>
            <p class="text-muted small">Esta acción no se puede deshacer.</p>
        </div>
        <div class="modal-footer-custom">
            <button class="btn btn-secondary" id="cancelarEliminarEmpleado">
                <i class="fas fa-times"></i> Cancelar
            </button>
            <button class="btn btn-danger" id="confirmarEliminarEmpleado">
                <i class="fas fa-trash"></i> Eliminar
            </button>
        </div>
    </div>
</div>

<!-- Modal de baja de empleado -->
<div class="modal-custom" id="modalBajaEmpleado" style="display: none;">
    <div class="modal-content-custom modal-delete-content" style="max-width: 450px;">
        <div class="modal-delete-header">
            <div class="modal-delete-icon">
                <i class="fas fa-user-slash"></i>
            </div>
            <h3>Dar de Baja Empleado</h3>
        </div>
        <div class="modal-delete-body" style="text-align: left;">
            <p>¿Está seguro que desea dar de baja al empleado?</p>
            <strong id="empleadoBajaNombre" class="puesto-nombre" style="display: block; margin: 10px 0;"></strong>

            <div class="form-group mb-3">
                <label for="fechaBaja">Fecha de Baja <span class="required">*</span></label>
                <input type="date" id="fechaBaja" class="form-control" value="">
            </div>

            <div class="form-group mb-3">
                <label for="motivoBajaId">Motivo de Baja <span class="required">*</span></label>
                <select id="motivoBajaId" class="form-control">
                    <option value="">Cargando motivos...</option>
                </select>
            </div>

            <p class="advertencia" style="margin-top: 10px;">
                ⚠️ Esta acción no se puede deshacer.
            </p>
        </div>
        <div class="modal-delete-footer">
            <button type="button" class="btn btn-secondary" id="cancelarBajaEmpleado">Cancelar</button>
            <button type="button" class="btn btn-danger" id="confirmarBajaEmpleado">Dar de Baja</button>
        </div>
    </div>
</div>

<div class="modal-custom" id="modalResultadoEmpleado">
    <div class="modal-content-custom">
        <div class="modal-header-custom">
            <h3>Resultado</h3>
            <button class="modal-close-custom" id="closeModalResultadoEmpleado">&times;</button>
        </div>
        <div class="modal-body-custom" id="resultadoEmpleadoContent">
            <!-- Contenido dinámico -->
        </div>
        <div class="modal-footer-custom">
            <button class="btn btn-primary" id="cerrarResultadoEmpleado">
                <i class="fas fa-check"></i> Aceptar
            </button>
        </div>
    </div>
</div>

<!-- Loading overlay -->
<div id="empleadoLoading" class="loading-area" style="display: none;">
    <div class="loading-content">
        <div class="spinner-custom"></div>
        <p class="loading-text">Procesando...</p>
    </div>
</div>