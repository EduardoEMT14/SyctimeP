<div class="empleados-container">
    <div class="form-card">
        <div class="card-header-global">
            <div class="card-header-content">
                <div class="card-header-icon">
                    <i class="fas fa-undo-alt"></i>
                </div>
                <div class="card-header-text">
                    <h2>Reingreso de Empleado</h2>
                    <p><i class="fas fa-user-check"></i> Complete los datos para reingresar al colaborador</p>
                </div>
            </div>
            <button class="btn-back" id="backToEmpleadosBaja">
                <i class="fas fa-arrow-left"></i>
                <span>Volver</span>
            </button>
        </div>
        <form id="formReingresoEmpleado" autocomplete="off">
            <div class="card-body">
                @csrf
                <input type="hidden" id="reingresoIdPersona" name="idPersona">

                <!-- SECCIÓN: INFORMACIÓN PERSONAL -->
                <div class="folder-section">
                    <div class="folder-header" onclick="toggleFormSection('reingresoDatosPersonales')">
                        <div class="folder-title">
                            <i class="fas fa-id-card"></i>
                            <h3>INFORMACIÓN PERSONAL</h3>
                        </div>
                        <div class="folder-controls">
                            <i class="fas fa-chevron-down folder-arrow" id="arrow-reingresoDatosPersonales"></i>
                        </div>
                    </div>
                    <div class="section-content" id="section-reingresoDatosPersonales">
                        <div class="form-grid grid-cols-3">
                            <div class="form-group">
                                <label>Primer nombre <span class="required">*</span></label>
                                <input type="text" class="form-control" id="reingresoPNombre" name="pNombre" onkeypress="return soloLetras(event)" placeholder="Ingresa primer nombre">
                            </div>
                            <div class="form-group">
                                <label>Apellido paterno <span class="required">*</span></label>
                                <input type="text" class="form-control" id="reingresoApellidoPat" name="apellidoPat" onkeypress="return soloLetras(event)" placeholder="Ingresa apellido paterno">
                            </div>
                            <div class="form-group">
                                <label>Apellido materno</label>
                                <input type="text" class="form-control" id="reingresoApellidoMat" name="apellidoMat" onkeypress="return soloLetras(event)" placeholder="Ingresa apellido materno">
                            </div>
                        </div>
                    </div>
                </div>

                <!-- SECCIÓN: CREDENCIALES DE ACCESO -->
                <div class="folder-section">
                    <div class="folder-header" onclick="toggleFormSection('reingresoCredenciales')">
                        <div class="folder-title">
                            <i class="fas fa-key"></i>
                            <h3>CREDENCIALES DE ACCESO</h3>
                        </div>
                        <div class="folder-controls">
                            <i class="fas fa-chevron-down folder-arrow" id="arrow-reingresoCredenciales"></i>
                        </div>
                    </div>
                    <div class="section-content" id="section-reingresoCredenciales">
                        <div class="form-grid grid-cols-4">
                            <div class="form-group">
                                <label>Número de Empleado <span class="required">*</span></label>
                                <input type="text" class="form-control" id="reingresoUsuario" name="usuario" onkeypress="return soloNumeros(event)" placeholder="Ej: 001">
                            </div>
                            <div class="form-group">
                                <label>Correo electrónico</label>
                                <input type="email" class="form-control" id="reingresoEmail" name="email" placeholder="nombre@empresa.com">
                            </div>
                            <div class="form-group">
                                <label>Contraseña <span class="required">*</span></label>
                                <input type="password" class="form-control" id="reingresoPassword" name="password" placeholder="Ingresa contraseña">
                            </div>
                            <div class="form-group">
                                <label>Confirmar contraseña <span class="required">*</span></label>
                                <input type="password" class="form-control" id="reingresoConfirmPassword" name="confirmPassword" placeholder="Confirma contraseña">
                            </div>
                        </div>
                    </div>
                </div>

                <!-- SECCIÓN: ROL EN EL SISTEMA -->
                <div class="folder-section">
                    <div class="folder-header" onclick="toggleFormSection('reingresoTipoUsuarioSection')">
                        <div class="folder-title">
                            <i class="fas fa-user-tag"></i>
                            <h3>ROL EN EL SISTEMA</h3>
                        </div>
                        <div class="folder-controls">
                            <i class="fas fa-chevron-down folder-arrow" id="arrow-reingresoTipoUsuarioSection"></i>
                        </div>
                    </div>
                    <div class="section-content" id="section-reingresoTipoUsuarioSection">
                        <div class="form-grid grid-cols-3">
                            <div class="form-group">
                                <label>Tipo de usuario <span class="required">*</span></label>
                                <select class="form-control" id="reingresoTipoUsuario" name="tipoUsuario">
                                    <option value="">Seleccione un rol...</option>
                                    <option value="1">Administrador</option>
                                    <option value="2">Gerente</option>
                                    <option value="2">Supervisor</option>
                                    <option value="3">Empleado</option>
                                </select>
                            </div>
                            <div class="form-group">
                                <label>Fecha de baja anterior</label>
                                <input type="date" class="form-control" id="reingresoFechaBaja" name="fechaBaja" readonly disabled>
                                <small class="form-text text-muted">Registro histórico</small>
                            </div>
                            <div class="form-group">
                                <label>Fecha de ingreso <span class="required">*</span></label>
                                <input type="date" class="form-control" id="reingresoFechaIngreso" name="fechaIngreso">
                            </div>
                        </div>
                    </div>
                </div>

                <!-- SECCIÓN: PUESTO Y JEFATURA -->
                <div class="folder-section">
                    <div class="folder-header" onclick="toggleFormSection('reingresoPuestoJefe')">
                        <div class="folder-title">
                            <i class="fas fa-building"></i>
                            <h3>PUESTO Y JEFATURA</h3>
                        </div>
                        <div class="folder-controls">
                            <i class="fas fa-chevron-down folder-arrow" id="arrow-reingresoPuestoJefe"></i>
                        </div>
                    </div>
                    <div class="section-content" id="section-reingresoPuestoJefe">
                        <div class="form-grid grid-cols-3">
                            <div class="form-group">
                                <label>Puesto <span class="required">*</span></label>
                                <div class="input-group">
                                    <input type="text" class="form-control" id="reingresoPuestoNombre" placeholder="Buscar puesto..." readonly style="cursor: pointer; background-color: #f8f9fa;">
                                    <input type="hidden" id="reingresoPuestoId" name="puestoId">
                                    <button type="button" class="btn btn-warning" id="btnBuscarPuesto">
                                        <i class="fas fa-search"></i>
                                    </button>
                                </div>
                            </div>
                            <div class="form-group">
                                <label>Jefe inmediato</label>
                                <div class="input-group">
                                    <select class="form-control" id="reingresoJefeSelect">
                                        <option value="">Seleccione un jefe</option>
                                    </select>
                                    <input type="hidden" id="reingresoJefeId" name="jefeId">
                                    <input type="text" class="form-control" id="reingresoJefeNombre" placeholder="Nombre del jefe" readonly style="display:none;">
                                    <button type="button" class="btn btn-warning" id="btnBuscarJefe">
                                        <i class="fas fa-search"></i>
                                    </button>
                                </div>
                            </div>
                            <div class="form-group">
                                <label>Turno asignado <span class="required">*</span></label>
                                <div class="input-group">
                                    <input type="text" class="form-control" id="reingresoTurnoNombre" placeholder="Buscar turno..." readonly style="cursor: pointer; background-color: #f8f9fa;">
                                    <input type="hidden" id="reingresoTurnoId" name="turnoId">
                                    <button type="button" class="btn btn-warning" id="btnBuscarTurno">
                                        <i class="fas fa-search"></i>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="form-actions">
                    <button type="button" class="btn btn-secondary" id="cancelarReingresoBtn">
                        <i class="fas fa-times"></i>
                        Cancelar
                    </button>
                    <button type="button" class="btn btn-primary" id="confirmarReingresoBtn">
                        <i class="fas fa-undo-alt"></i>
                        Confirmar Reingreso
                    </button>
                </div>
            </div>
        </form>
    </div>
</div>
<!-- Loading -->
<div id="reingresoEmpleadoLoading" class="loading-area" style="display: none;">
    <div class="loading-content">
        <div class="spinner-custom"></div>
        <p class="loading-text">Procesando reingreso...</p>
    </div>
</div>