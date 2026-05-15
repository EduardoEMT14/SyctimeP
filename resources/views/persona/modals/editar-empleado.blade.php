<div class="form-container">
    <div class="form-card">
        <!-- Header con botón volver -->
        <div class="card-header-global">
            <div class="card-header-content">
                <div class="card-header-icon" style="width: 80px; height: 80px; overflow: hidden; border: 3px solid white;">
                    <img id="editFoto"
                        src="{{ asset('imagenes/fotos_usuarios/usuario.jpg') }}"
                        alt="Foto de perfil"
                        style="width: 100%; height: 100%; object-fit: cover;">
                </div>
                <div class="card-header-text">
                    <h2 id="editNombreCompleto">Editar Empleado</h2>
                    <p id="editEmail"><i class="fas fa-envelope"></i> Cargando...</p>
                </div>
            </div>
            <button class="btn-back" id="backToReportsFromTemplate">
                <i class="fas fa-arrow-left"></i>
                <span>Volver</span>
            </button>
        </div>

        <!-- Pestañas -->
        <div style="display: flex; gap: 10px; margin: 20px 20px 0 20px; border-bottom: 1px solid #dee2e6;">
            <button id="btn-personal" class="tab-btn active" data-tab="personal" style="padding: 10px 20px; border: none; background: none; cursor: pointer; border-bottom: 3px solid #096893; color: #096893; font-weight: 500;">
                <i class="fas fa-user"></i> Datos Personales
            </button>
            <button id="btn-laboral" class="tab-btn" data-tab="laboral" style="padding: 10px 20px; border: none; background: none; cursor: pointer; color: #666;">
                <i class="fas fa-briefcase"></i> Datos Laborales
            </button>
        </div>

        <!-- Contenido de pestañas -->
        <div class="card-body">
            <!-- Pestaña Datos Personales -->
            <div class="tab-pane active" id="tab-personal">
                <input type="hidden" name="editEmpleadoId" id="editEmpleadoId">
                <input type="hidden" name="editUserId" id="editUserId">

                {{-- DATOS PERSONALES --}}
                <div class="section-header">
                    <div class="section-icon">
                        <i class="fas fa-user-circle"></i>
                    </div>
                    <h5 class="section-title">INFORMACIÓN PERSONAL</h5>
                </div>

                <div class="form-grid">
                    <div class="col-span-4">
                        <div class="form-group">
                            <label>Primer Nombre <span class="required">*</span></label>
                            <input type="text"
                                class="form-control"
                                name="editPNombre"
                                id="editPNombre"
                                onkeyup="this.value=this.value.toUpperCase();"
                                onkeypress="return soloLetras(event)"
                                placeholder="Primer nombre"
                                required>
                        </div>
                    </div>

                    <div class="col-span-4">
                        <div class="form-group">
                            <label>Apellido Paterno <span class="required">*</span></label>
                            <input type="text"
                                class="form-control"
                                name="editApellidoPat"
                                id="editApellidoPat"
                                onkeyup="this.value=this.value.toUpperCase();"
                                onkeypress="return soloLetras(event)"
                                placeholder="Apellido paterno"
                                required>
                        </div>
                    </div>

                    <div class="col-span-4">
                        <div class="form-group">
                            <label>Apellido Materno <span class="required">*</span></label>
                            <input type="text"
                                class="form-control"
                                name="editApellidoMat"
                                id="editApellidoMat"
                                onkeyup="this.value=this.value.toUpperCase();"
                                onkeypress="return soloLetras(event)"
                                placeholder="Apellido materno"
                                required>
                        </div>
                    </div>

                    <div class="col-span-6">
                        <div class="form-group">
                            <label>Fecha de Nacimiento <span class="required">*</span></label>
                            <input type="date"
                                class="form-control"
                                name="editFechaNac"
                                id="editFechaNac"
                                required>
                        </div>
                    </div>

                    <div class="col-span-6">
                        <div class="form-group">
                            <label>Género</label>
                            <select name="editGeneroId" id="editGeneroId" class="form-select">
                                <option value="">Seleccione género</option>
                            </select>
                        </div>
                    </div>
                </div>

                {{-- DATOS DE CONTACTO --}}
                <div class="section-header" style="margin-top: 2rem;">
                    <div class="section-icon">
                        <i class="fas fa-address-card"></i>
                    </div>
                    <h5 class="section-title">INFORMACIÓN DE CONTACTO</h5>
                </div>

                <div class="form-grid" style="gap: 1rem;">
                    <div class="col-span-6">
                        <div class="form-group">
                            <label>Correo Personal</label>
                            <input type="email"
                                class="form-control"
                                name="editEmailPersonal"
                                id="editEmailPersonal"
                                placeholder="ejemplo@correo.com">
                        </div>
                    </div>

                    <div class="col-span-6">
                        <div class="form-group">
                            <label>Teléfono Celular</label>
                            <input type="tel"
                                class="form-control"
                                name="editNTCS"
                                id="editNTCS"
                                maxlength="10"
                                placeholder="10 dígitos"
                                onkeypress="return soloNumeros(event)">
                        </div>
                    </div>

                    <div class="col-span-4">
                        <div class="form-group">
                            <label>Contacto de Emergencia</label>
                            <input type="text"
                                class="form-control"
                                name="editNombreContactoEmergencia"
                                id="editNombreContactoEmergencia"
                                placeholder="Nombre completo">
                        </div>
                    </div>

                    <div class="col-span-4">
                        <div class="form-group">
                            <label>Parentesco</label>
                            <input type="text"
                                class="form-control"
                                name="editParentescoEmergencia"
                                id="editParentescoEmergencia"
                                placeholder="Parentesco">
                        </div>
                    </div>

                    <div class="col-span-4">
                        <div class="form-group">
                            <label>Teléfono de Emergencia</label>
                            <input type="tel"
                                class="form-control"
                                name="editNTC"
                                id="editNTC"
                                maxlength="10"
                                placeholder="10 dígitos"
                                onkeypress="return soloNumeros(event)">
                        </div>
                    </div>
                </div>

                {{-- DOCUMENTOS OFICIALES --}}
                <div class="section-header" style="margin-top: 2rem;">
                    <div class="section-icon">
                        <i class="fas fa-file-signature"></i>
                    </div>
                    <h5 class="section-title">DOCUMENTOS OFICIALES</h5>
                </div>

                <div class="form-grid" style="gap: 1rem;">
                    <div class="col-span-4">
                        <div class="form-group">
                            <label>CURP</label>
                            <input type="text"
                                class="form-control"
                                name="editCURP"
                                id="editCURP"
                                maxlength="20"
                                placeholder="CURP"
                                onkeyup="this.value=this.value.toUpperCase();">
                        </div>
                    </div>

                    <div class="col-span-4">
                        <div class="form-group">
                            <label>RFC</label>
                            <input type="text"
                                class="form-control"
                                name="editRFC"
                                id="editRFC"
                                maxlength="20"
                                placeholder="RFC"
                                onkeyup="this.value=this.value.toUpperCase();">
                        </div>
                    </div>

                    <div class="col-span-4">
                        <div class="form-group">
                            <label>NSS</label>
                            <input type="text"
                                class="form-control"
                                name="editNSS"
                                id="editNSS"
                                maxlength="11"
                                placeholder="11 dígitos"
                                onkeypress="return soloNumeros(event)">
                        </div>
                    </div>

                    <div class="col-span-4">
                        <div class="form-group">
                            <label>Estado Civil</label>
                            <select name="editEstadoCivilId" id="editEstadoCivilId" class="form-select">
                                <option value="">Seleccione estado civil</option>
                            </select>
                        </div>
                    </div>

                    <div class="col-span-4">
                        <div class="form-group">
                            <label>Tipo de Sangre</label>
                            <select name="editTipoSangreId" id="editTipoSangreId" class="form-select">
                                <option value="">Seleccione tipo de sangre</option>
                            </select>
                        </div>
                    </div>

                    <div class="col-span-4">
                        <div class="form-group">
                            <label>Escolaridad</label>
                            <select name="editEstudioId" id="editEstudioId" class="form-select">
                                <option value="">Seleccione escolaridad</option>
                            </select>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Pestaña Datos Laborales -->
            <div class="tab-pane" id="tab-laboral" style="display: none;">
                {{-- INFORMACIÓN LABORAL --}}
                <div class="section-header">
                    <div class="section-icon">
                        <i class="fas fa-briefcase"></i>
                    </div>
                    <h5 class="section-title">INFORMACIÓN LABORAL</h5>
                </div>

                <div class="form-grid" style="gap: 1rem;">
                    <div class="col-span-4">
                        <div class="form-group">
                            <label>Número de Empleado</label>
                            <input type="text"
                                class="form-control"
                                id="editNumeroEmpleado"
                                readonly>
                        </div>
                    </div>

                    <div class="col-span-4">
                        <div class="form-group">
                            <label>Correo Empresarial</label>
                            <input type="email"
                                class="form-control"
                                id="editCorreoEmpresa"
                                readonly>
                        </div>
                    </div>

                    <div class="col-span-4">
                        <div class="form-group">
                            <label>Fecha de Ingreso</label>
                            <input type="text"
                                class="form-control"
                                id="editFechaIngreso"
                                readonly>
                        </div>
                    </div>

                    <div class="col-span-4">
                        <div class="form-group">
                            <label>Razón Social</label>
                            <select class="form-select" id="editRazonSocialId" name="editRazonSocialId">
                                <option value="">Seleccione razón social</option>
                            </select>
                        </div>
                    </div>

                    <div class="col-span-4">
                        <div class="form-group">
                            <label>Registro Patronal</label>
                            <select class="form-select" id="editRegistroPatronalId" name="editRegistroPatronalId">
                                <option value="">Seleccione registro patronal</option>
                            </select>
                        </div>
                    </div>

                    <div class="col-span-4">
                        <div class="form-group">
                            <label>Puesto</label>
                            <select class="form-select" id="editPuestoId" name="editPuestoId">
                                <option value="">Seleccione puesto</option>
                            </select>
                        </div>
                    </div>

                    <div class="col-span-4">
                        <div class="form-group">
                            <label>Turno</label>
                            <select class="form-select" id="editTurnoId" name="editTurnoId">
                                <option value="">Seleccione turno</option>
                            </select>
                        </div>
                    </div>

                    <div class="col-span-4">
                        <div class="form-group">
                            <label>Jefe Inmediato</label>
                            <select class="form-select" id="editJefeId" name="editJefeId">
                                <option value="">Seleccione jefe</option>
                            </select>
                        </div>
                    </div>
                </div>

                {{-- INFORMACIÓN SALARIAL --}}
                <div class="section-header" style="margin-top: 2rem;">
                    <div class="section-icon">
                        <i class="fas fa-money-bill"></i>
                    </div>
                    <h5 class="section-title">INFORMACIÓN SALARIAL</h5>
                </div>

                <div class="form-grid" style="gap: 1rem;">
                    <div class="col-span-3">
                        <div class="form-group">
                            <label>Tipo de Nómina</label>
                            <select class="form-select" id="editTipoNominaId" name="editTipoNominaId">
                                <option value="">Seleccione tipo de nómina</option>
                            </select>
                        </div>
                    </div>

                    <div class="col-span-3">
                        <div class="form-group">
                            <label>Tipo de Empleado</label>
                            <select class="form-select" id="editTipoEmpleadoId" name="editTipoEmpleadoId">
                                <option value="">Seleccione tipo de empleado</option>
                            </select>
                        </div>
                    </div>

                    <div class="col-span-3">
                        <div class="form-group">
                            <label>Salario Diario</label>
                            <input type="number"
                                class="form-control"
                                id="editSalarioDiario"
                                name="editSalarioDiario"
                                step="0.01">
                        </div>
                    </div>

                    <div class="col-span-3">
                        <div class="form-group">
                            <label>Salario Mensual</label>
                            <input type="number"
                                class="form-control"
                                id="editSalarioMensual"
                                name="editSalarioMensual"
                                step="0.01"
                                readonly>
                        </div>
                    </div>
                </div>

                {{-- INFORMACIÓN BANCARIA --}}
                <div class="section-header" style="margin-top: 2rem;">
                    <div class="section-icon">
                        <i class="fas fa-credit-card"></i>
                    </div>
                    <h5 class="section-title">INFORMACIÓN BANCARIA</h5>
                </div>

                <div class="form-grid" style="gap: 1rem;">
                    <div class="col-span-4">
                        <div class="form-group">
                            <label>Forma de Pago</label>
                            <select class="form-select" id="editFormaPagoId" name="editFormaPagoId">
                                <option value="">Seleccione forma de pago</option>
                            </select>
                        </div>
                    </div>

                    <div class="col-span-4">
                        <div class="form-group">
                            <label>Banco</label>
                            <select class="form-select" id="editBancoId" name="editBancoId">
                                <option value="">Seleccione banco</option>
                            </select>
                        </div>
                    </div>

                    <div class="col-span-4">
                        <div class="form-group">
                            <label>CLABE</label>
                            <input type="text"
                                class="form-control"
                                name="editCuentaClabe"
                                id="editCuentaClabe"
                                maxlength="18"
                                placeholder="CLABE interbancaria">
                        </div>
                    </div>

                    <div class="col-span-6">
                        <div class="form-group">
                            <label>Número de Tarjeta</label>
                            <input type="text"
                                class="form-control"
                                name="editNumeroTarjeta"
                                id="editNumeroTarjeta"
                                maxlength="16"
                                placeholder="Número de tarjeta"
                                onkeypress="return soloNumeros(event)">
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <!-- Botones de acción -->
        <div class="card-footer" style="padding: 20px; display: flex; gap: 10px; justify-content: flex-end;">
            <button type="button" class="btn btn-secondary" id="cancelarEdicionEmpleado">
                <i class="fas fa-times"></i> Cancelar
            </button>
            <button type="button" class="btn btn-primary" id="guardarEdicionEmpleado">
                <i class="fas fa-save"></i> Guardar Cambios
            </button>
        </div>
    </div>
</div>

<!-- Loading -->
<div id="editLoading" class="loading-area" style="display: none;">
    <div class="loading-content">
        <div class="spinner-custom"></div>
        <p class="loading-text">Cargando información del empleado...</p>
    </div>
</div>

<script>
    // Funciones de validación
    window.soloLetras = (e) => {
        if (!/^[a-zA-Z\s]+$/.test(String.fromCharCode(e.keyCode))) e.preventDefault();
    };
    window.soloNumeros = (e) => {
        if (!/^[0-9]+$/.test(String.fromCharCode(e.keyCode))) e.preventDefault();
    };
</script>