<div class="empleados-container">
    <div class="form-card">
        <div class="card-header-global">
            <div class="card-header-content">
                <div class="card-header-icon">
                    <i class="fas fa-user-plus"></i>
                </div>
                <div class="card-header-text">
                    <h2>Nuevo Empleado</h2>
                    <p><i class="fas fa-user-tie"></i> Registro de nuevo colaborador</p>
                </div>
            </div>
            <button class="btn-back" id="backToReportsFromTemplate">
                <i class="fas fa-arrow-left"></i>
                <span>Volver</span>
            </button>
        </div>

        <div class="card-body">
            <form id="formNuevoEmpleado">
                @csrf
                <input type="hidden" id="empleadoId" name="empleadoId" value="0">

                <!-- PESTAÑAS PRINCIPALES -->
                <div class="tabs-container">
                    <div class="tabs-header">
                        <button type="button" class="tab-principal active" data-tab="datosPersonalesTab" onclick="switchMainTab('datosPersonales')">
                            <i class="fas fa-user-circle"></i>
                            Datos Personales
                        </button>
                        <button type="button" class="tab-principal" data-tab="datosLaboralesTab" onclick="switchMainTab('datosLaborales')">
                            <i class="fas fa-briefcase"></i>
                            Datos Laborales
                        </button>
                    </div>
                </div>

                <!-- CONTENIDO DE PESTAÑAS -->
                <div id="datosPersonalesTab" class="tab-content active">
                    <div class="relaciones-header"></div>
                    <!-- SECCIÓN: DATOS PERSONALES -->
                    <div class="folder-section">
                        <div class="folder-header" onclick="toggleFormSection('datosPersonales')">
                            <div class="folder-title">
                                <i class="fas fa-user-circle"></i>
                                <h3>INFORMACIÓN PERSONAL</h3>
                            </div>
                            <div class="folder-controls">
                                <i class="fas fa-chevron-down folder-arrow" id="arrow-datosPersonales"></i>
                            </div>
                        </div>
                        <div class="section-content" id="section-datosPersonales">
                            <div class="form-grid grid-cols-3">
                                <div class="form-group">
                                    <label>Nombre(s)</label>
                                    <input type="text" class="form-control" name="nombre" id="nombre" onkeyup="this.value=this.value.toUpperCase();" onkeypress="return soloLetras(event)" placeholder="Nombre(s)">
                                </div>
                                <div class="form-group">
                                    <label>Apellido Paterno</label>
                                    <input type="text" class="form-control" name="apellidoPaterno" id="apellidoPaterno" onkeyup="this.value=this.value.toUpperCase();" onkeypress="return soloLetras(event)" placeholder="Apellido paterno">
                                </div>
                                <div class="form-group">
                                    <label>Apellido Materno</label>
                                    <input type="text" class="form-control" name="apellidoMaterno" id="apellidoMaterno" onkeyup="this.value=this.value.toUpperCase();" onkeypress="return soloLetras(event)" placeholder="Apellido materno">
                                </div>
                                <div class="form-group">
                                    <label>Fecha de Nacimiento</label>
                                    <input type="date" class="form-control" name="fechaNacimiento" id="fechaNacimiento">
                                </div>
                                <div class="form-group">
                                    <label>Género</label>
                                    <select name="generoId" id="generoId" class="form-control">
                                        <option value="">Cargando...</option>
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label>Estado Civil</label>
                                    <select name="estadoCivilId" id="estadoCivilId" class="form-control">
                                        <option value="">Cargando...</option>
                                    </select>
                                </div>
                            </div>
                            <div class="form-grid grid-cols-2">
                                <div class="form-group">
                                    <label>Tipo Sanguíneo</label>
                                    <select name="tipoSangreId" id="tipoSangreId" class="form-control">
                                        <option value="">Cargando...</option>
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label>Escolaridad</label>
                                    <select name="estudioId" id="estudioId" class="form-control">
                                        <option value="">Cargando...</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- SECCIÓN: LUGAR DE NACIMIENTO (NUEVA) -->
                    <div class="folder-section">
                        <div class="folder-header" onclick="toggleFormSection('lugarNacimiento')">
                            <div class="folder-title">
                                <i class="fas fa-baby-carriage"></i>
                                <h3>LUGAR DE NACIMIENTO</h3>
                            </div>
                            <div class="folder-controls">
                                <i class="fas fa-chevron-down folder-arrow" id="arrow-lugarNacimiento"></i>
                            </div>
                        </div>
                        <div class="section-content" id="section-lugarNacimiento">
                            <div class="form-grid grid-cols-3">
                                <div class="form-group">
                                    <label>País de Nacimiento</label>
                                    <select name="paisNacimientoId" id="paisNacimientoId" class="form-control">
                                        <option value="">Seleccione país</option>
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label>Estado de Nacimiento</label>
                                    <select name="estadoNacimientoId" id="estadoNacimientoId" class="form-control" disabled>
                                        <option value="">Primero seleccione país</option>
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label>Ciudad de Nacimiento</label>
                                    <select name="ciudadNacimientoId" id="ciudadNacimientoId" class="form-control" disabled>
                                        <option value="">Primero seleccione estado</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- SECCIÓN: DATOS DE CONTACTO -->
                    <div class="folder-section">
                        <div class="folder-header" onclick="toggleFormSection('datosContacto')">
                            <div class="folder-title">
                                <i class="fas fa-address-card"></i>
                                <h3>DATOS DE CONTACTO</h3>
                            </div>
                            <div class="folder-controls">
                                <i class="fas fa-chevron-down folder-arrow" id="arrow-datosContacto"></i>
                            </div>
                        </div>
                        <div class="section-content" id="section-datosContacto">
                            <div class="form-grid grid-cols-2">
                                <div class="form-group">
                                    <label>Correo Personal</label>
                                    <input type="email" class="form-control" name="correoPersonal" id="correoPersonal" placeholder="ejemplo@correo.com">
                                </div>
                                <div class="form-group">
                                    <label>Teléfono Celular</label>
                                    <input type="tel" class="form-control" name="telefonoCelular" id="telefonoCelular" maxlength="10" placeholder="10 dígitos" onkeypress="return soloNumeros(event)">
                                </div>
                            </div>
                            <div class="form-grid grid-cols-3">
                                <div class="form-group">
                                    <label>Contacto Emergencia</label>
                                    <input type="text" class="form-control" name="nombreContactoEmergencia" id="nombreContactoEmergencia" placeholder="Nombre completo">
                                </div>
                                <div class="form-group">
                                    <label>Parentesco</label>
                                    <input type="text" class="form-control" name="parentescoEmergencia" id="parentescoEmergencia" placeholder="Parentesco">
                                </div>
                                <div class="form-group">
                                    <label>Teléfono Emergencia</label>
                                    <input type="tel" class="form-control" name="telefonoEmergencia" id="telefonoEmergencia" maxlength="10" placeholder="10 dígitos" onkeypress="return soloNumeros(event)">
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- SECCIÓN: DOCUMENTOS OFICIALES -->
                    <div class="folder-section">
                        <div class="folder-header" onclick="toggleFormSection('documentosOficiales')">
                            <div class="folder-title">
                                <i class="fas fa-file-signature"></i>
                                <h3>DOCUMENTOS OFICIALES</h3>
                            </div>
                            <div class="folder-controls">
                                <i class="fas fa-chevron-down folder-arrow" id="arrow-documentosOficiales"></i>
                            </div>
                        </div>
                        <div class="section-content" id="section-documentosOficiales">
                            <div class="form-grid grid-cols-3">
                                <div class="form-group">
                                    <label>CURP</label>
                                    <input type="text" class="form-control" name="curp" id="curp" maxlength="20" placeholder="CURP" onkeyup="this.value=this.value.toUpperCase();">
                                </div>
                                <div class="form-group">
                                    <label>RFC</label>
                                    <input type="text" class="form-control" name="rfc" id="rfc" maxlength="20" placeholder="RFC" onkeyup="this.value=this.value.toUpperCase();">
                                </div>
                                <div class="form-group">
                                    <label>NSS</label>
                                    <input type="text" class="form-control" name="nss" id="nss" maxlength="11" placeholder="11 dígitos" onkeypress="return soloNumeros(event)">
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- SECCIÓN: DOMICILIO (ACTUALIZADA) -->
                    <div class="folder-section">
                        <div class="folder-header" onclick="toggleFormSection('domicilio')">
                            <div class="folder-title">
                                <i class="fas fa-home"></i>
                                <h3>DOMICILIO</h3>
                            </div>
                            <div class="folder-controls">
                                <i class="fas fa-chevron-down folder-arrow" id="arrow-domicilio"></i>
                            </div>
                        </div>
                        <div class="section-content" id="section-domicilio">
                            <!-- Fila 1: Código Postal y Calle -->
                            <div class="form-grid grid-cols-2">
                                <div class="form-group">
                                    <label>País</label>
                                    <select name="paisId" id="paisId" class="form-control">
                                        <option value="">Seleccione país</option>
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label>Estado</label>
                                    <select name="estadoId" id="estadoId" class="form-control" disabled>
                                        <option value="">Primero seleccione país</option>
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label>Ciudad</label>
                                    <select name="ciudadId" id="ciudadId" class="form-control" disabled>
                                        <option value="">Primero seleccione estado</option>
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label>Código Postal</label>
                                    <div class="input-group">
                                        <input type="text" class="form-control" name="codigoPostal" id="codigoPostal" maxlength="5" placeholder="CP" onkeypress="return soloNumeros(event)">
                                    </div>
                                </div>
                                <div class="form-group">
                                    <label>Colonia</label>
                                    <select name="coloniaId" id="coloniaId" class="form-control" disabled>
                                        <option value="">Primero seleccione ciudad</option>
                                    </select>
                                </div>
                                <div class="form-group">
                                    <label>Calle y número</label>
                                    <input type="text" class="form-control" name="calleDomicilio" id="calleDomicilio" placeholder="Calle y número">
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- SECCIÓN: FOTOGRAFÍA 
                    <div class="folder-section">
                        <div class="folder-header" onclick="toggleFormSection('fotografia')">
                            <div class="folder-title">
                                <i class="fas fa-camera"></i>
                                <h3>FOTOGRAFÍA</h3>
                            </div>
                            <div class="folder-controls">
                                <i class="fas fa-chevron-down folder-arrow" id="arrow-fotografia"></i>
                            </div>
                        </div>
                        <div class="section-content" id="section-fotografia">
                            <div class="photo-upload-container">
                                <div class="photo-preview">
                                    <img id="preFoto" src="{{ asset('imagenes/fotos_usuarios/usuario.jpg') }}" alt="Vista previa">
                                </div>
                                <div class="photo-upload">
                                    <label for="usuarioFoto" class="btn btn-sm btn-primary">
                                        <i class="fas fa-camera"></i>
                                        Seleccionar
                                    </label>
                                    <input type="file" accept="image/*" name="usuarioFoto" id="usuarioFoto" class="d-none" onchange="previewFoto(this)">
                                    <small class="form-text text-muted">JPG, PNG · Máx 2MB</small>
                                </div>
                            </div>
                        </div>
                    </div>
                    -->
                </div>

                <div id="datosLaboralesTab" class="tab-content" style="display: none;">
                    <!-- PESTAÑAS DE RELACIONES LABORALES -->
                    <div class="relaciones-header">
                        <button type="button" class="btn-agregar-relacion" id="btnAgregarRelacion">
                            <i class="fas fa-plus"></i>
                            Agregar Relación
                        </button>
                    </div>


                    <div class="folder-section">
                        <div class="folder-header" onclick="toggleFormSection('datosEmpleado')">
                            <div class="folder-title">
                                <i class="fas fa-id-badge"></i>
                                <h3>DATOS DEL EMPLEADO</h3>
                            </div>
                            <div class="folder-controls">
                                <i class="fas fa-chevron-down folder-arrow" id="arrow-datosEmpleado"></i>
                            </div>
                        </div>
                        <div class="section-content" id="section-datosEmpleado">
                            <div class="form-grid grid-cols-2">
                                <input type="hidden" class="form-control" name="usuario" id="usuario" readonly disabled>
                                <div class="form-group">
                                    <label>Número de Empleado</label>
                                    <input type="text" class="form-control" name="numeroEmpleado" id="numeroEmpleado" placeholder="Ej: 001">
                                </div>
                                <div class="form-group">
                                    <label>Correo Corporativo</label>
                                    <input type="email" class="form-control" name="correoEmpresa" id="correoEmpresa" placeholder="nombre@empresa.com">
                                </div>
                            </div>
                            <div class="form-grid grid-cols-2">
                                <div class="form-group">
                                    <label>Teléfono Trabajo</label>
                                    <input type="tel" class="form-control" id="telefonoTrabajo" placeholder="Teléfono de trabajo">
                                </div>
                                <div class="form-group">
                                    <label>Turno</label>
                                    <select name="turnoId" id="turnoId" class="form-control">
                                        <option value="">Cargando turnos...</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                    </div>
                    <!-- PESTAÑAS INTERNAS DE RELACIONES -->
                    <div class="relaciones-tabs-container">
                        <div class="relaciones-tabs-header" id="relacionesTabsHeader">
                            <!-- Las pestañas se generarán dinámicamente -->
                        </div>
                        <div class="relaciones-tabs-content" id="relacionesTabsContent">
                            <!-- El contenido de las relaciones se generará dinámicamente -->
                        </div>
                    </div>
                </div>
            </form>

            <div class="form-actions">
                <button type="button" class="btn btn-secondary" id="cancelarNuevoEmpleado">
                    <i class="fas fa-times"></i>
                    Cancelar
                </button>
                <button type="button" class="btn btn-info" id="limpiarFormularioEmpleado">
                    <i class="fas fa-undo-alt"></i>
                    Limpiar
                </button>
                <button type="submit" class="btn btn-primary" id="guardarNuevoEmpleado">
                    <i class="fas fa-save"></i>
                    Guardar
                </button>
            </div>
        </div>
    </div>
</div>

<!-- Loading -->
<div id="nuevoEmpleadoLoading" class="loading-area" style="display: none;">
    <div class="loading-content">
        <div class="spinner-custom"></div>
        <p class="loading-text">Cargando...</p>
    </div>
</div>