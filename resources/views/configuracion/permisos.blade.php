<div class="permisos-container">
    <div class="form-card">
        <div class="card-header-global">
            <div class="card-header-content">
                <div class="card-header-icon">
                    <i class="fas fa-key"></i>
                </div>
                <div class="card-header-text">
                    <h2>Administrar Políticas de Permiso</h2>
                    <p><i class="fas fa-calendar-check"></i> Configuración de políticas de permisos</p>
                </div>
            </div>
            <button class="btn-back" onclick="window.goBackToAsistenciaGrid()">
                <i class="fas fa-arrow-left"></i>
                <span>Volver</span>
            </button>
        </div>

        <div class="card-body">
            <!-- Barra de herramientas con botones de exportación -->
            <div class="d-flex justify-content-between align-items-center mb-3">
                <div class="btn-group" role="group">
                    <button type="button" class="btn btn-success" onclick="exportToExcel('#tablaPermisos', 'Permisos', 'Políticas de Permiso')">
                        <i class="fas fa-file-excel me-1"></i> Excel
                    </button>
                    <button type="button" class="btn btn-danger" onclick="exportToPDF('#tablaPermisos', 'Políticas de Permiso', 'permisos')">
                        <i class="fas fa-file-pdf me-1"></i> PDF
                    </button>
                </div>
                <a href="#" class="btn-nuevo" id="btnNuevaPoliticaPermiso">
                    <i class="fas fa-plus"></i> Nuevo Permiso
                </a>
            </div>

            <div class="table-responsive">
                <table class="config-table" id="tablaPermisos">
                    <thead>
                        <tr>
                            <th>NOMBRE</th>
                            <th>DIAS OTORGADOS</th>
                            <th>APLICA PARA</th>
                            <th>RECURRENTE</th>
                            <th>PRE-NÓMINA</th>
                            <th>CLAVE CONCEPTO</th>
                            <th>ESTATUS</th>
                            <th>ACCIONES</th>
                        </tr>
                    </thead>
                    <tbody id="permisos-data">
                        <tr>
                            <td colspan="8" class="text-center py-5">
                                <i class="fas fa-key fa-3x text-muted mb-3"></i>
                                <p class="text-muted">Cargando políticas de permiso...</p>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    </div>
</div>

<template id="nuevaPoliticaPermisoTemplate">
    <div class="form-container">
        <div class="form-card">
            <div class="card-header-global">
                <div class="card-header-content">
                    <div class="card-header-icon">
                        <i class="fas fa-key"></i>
                    </div>
                    <div class="card-header-text">
                        <h2 id="tituloPagina">Nueva Política de Permiso</h2>
                        <p>
                            <i class="fas fa-calendar-check"></i>
                            <span id="subtituloPagina">Complete los datos de la política de permiso</span>
                        </p>
                    </div>
                </div>
                <button class="btn-back" id="backToPermisosFromTemplate" onclick="window.cancelarEdicionPermiso()">
                    <i class="fas fa-arrow-left"></i>
                    <span>Volver</span>
                </button>
            </div>

            <div class="card-body">
                <div id="formNuevaPoliticaPermiso">
                    @csrf
                    <input type="hidden" id="idPermiso" name="idPermiso" value="0">

                    <!-- SECCIÓN 1: INFORMACIÓN BÁSICA (colapsable) -->
                    <div class="folder-section">
                        <div class="folder-header" onclick="toggleFormSection('basica')">
                            <div class="folder-title">
                                <i class="fas fa-info-circle"></i>
                                <h3>INFORMACIÓN BÁSICA</h3>
                            </div>
                            <div class="folder-controls">
                                <i class="fas fa-chevron-down folder-arrow" id="arrow-basica"></i>
                            </div>
                        </div>
                        <div id="section-basica" class="section-content">
                            <div class="form-grid grid-cols-3 ">
                                <div class="form-group">
                                    <label for="nombrePermiso">
                                        Nombre de la política <span class="required">*</span>
                                    </label>
                                    <input type="text"
                                        class="form-control"
                                        id="nombrePermiso"
                                        placeholder="Ej: PERMISO POR ENFERMEDAD"
                                        value=""
                                        onkeyup="this.value=this.value.toUpperCase();">
                                </div>
                                <div class="form-group">
                                    <label for="diasOtorgados">
                                        <i class="fas fa-calendar-day"></i>
                                        Días otorgados <span class="required">*</span>
                                    </label>
                                    <input type="number" id="diasOtorgados" class="form-control" min="0" value="0">
                                </div>
                                <div class="form-group">
                                    <label for="requiereAutorizacion">
                                        <i class="fas fa-check-circle"></i>
                                        Requiere autorización
                                    </label>
                                    <select id="requiereAutorizacion" class="form-control">
                                        <option value="1">SÍ</option>
                                        <option value="0">NO</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- SECCIÓN 2: APLICA PARA (colapsable) -->
                    <div class="folder-section" style="margin-bottom: 16px;">
                        <div class="folder-header" onclick="toggleFormSection('aplica')">
                            <div class="folder-title">
                                <i class="fas fa-users"></i>
                                <h3>APLICA PARA</h3>
                            </div>
                            <div class="folder-controls">
                                <i class="fas fa-chevron-down folder-arrow" id="arrow-aplica"></i>
                            </div>
                        </div>
                        <div id="section-aplica" class="section-content">
                            <div class="config-item">
                                <div class="config-item-header">
                                    <div class="config-item-title">
                                        <div class="config-item-icon">
                                            <i class="fas fa-globe"></i>
                                        </div>
                                        <span class="config-item-text">Aplicar para todos los usuarios</span>
                                    </div>
                                    <label class="switch">
                                        <input type="checkbox" id="paraTodosUsuarios">
                                        <span class="slider"></span>
                                    </label>
                                </div>
                            </div>

                            <div id="aplicaFields" class="config-fields" style="display: block;">
                                <div class="form-grid" style="grid-template-columns: repeat(3, 1fr);">
                                    <div>
                                        <div class="form-group">
                                            <label for="genero">Género</label>
                                            <select id="genero" class="form-control">
                                                <option value="">CARGANDO...</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div>
                                        <div class="form-group">
                                            <label>Agrupaciones</label>
                                            <button type="button" class="btn btn-info w-100" id="btnSeleccionarAgrupaciones" onclick="window.abrirModalAgrupacionesPermiso()">
                                                <i class="fas fa-layer-group"></i> SELECCIONAR
                                            </button>
                                        </div>
                                    </div>
                                    <div>
                                        <div class="form-group">
                                            <label>Personas</label>
                                            <button type="button" class="btn btn-primary w-100" id="btnSeleccionarPersonas" onclick="window.abrirModalPersonasPermiso()">
                                                <i class="fas fa-user"></i> SELECCIONAR
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                <div id="agrupacionesSeleccionadasContainer" class="seleccion-container"></div>
                                <div id="personasSeleccionadasContainer" class="seleccion-container"></div>
                            </div>
                        </div>
                    </div>

                    <!-- SECCIÓN 3: CONFIGURACIÓN AVANZADA (colapsable) -->
                    <div class="folder-section" style="margin-bottom: 16px;">
                        <div class="folder-header" onclick="toggleFormSection('avanzada')">
                            <div class="folder-title">
                                <i class="fas fa-cog"></i>
                                <h3>CONFIGURACIÓN AVANZADA</h3>
                            </div>
                            <div class="folder-controls">
                                <i class="fas fa-chevron-down folder-arrow" id="arrow-avanzada"></i>
                            </div>
                        </div>
                        <div id="section-avanzada" class="section-content">
                            <!-- Permiso Recurrente -->
                            <div class="config-item">
                                <div class="config-item-header">
                                    <div class="config-item-title">
                                        <div class="config-item-icon">
                                            <i class="fas fa-redo-alt"></i>
                                        </div>
                                        <span class="config-item-text">Permiso recurrente</span>
                                    </div>
                                    <label class="switch">
                                        <input type="checkbox" id="esRecurrente">
                                        <span class="slider"></span>
                                    </label>
                                </div>

                                <div id="recurrenciaFields" class="config-fields" style="display: none;">
                                    <div class="form-grid">
                                        <div>
                                            <div class="form-group">
                                                <label>Recurrencia</label>
                                                <select id="recurrencia" class="form-control">
                                                    <option value="1">ANUAL</option>
                                                    <option value="2">MENSUAL</option>
                                                    <option value="3">SEMANAL</option>
                                                </select>
                                            </div>
                                        </div>
                                        <div>
                                            <div class="form-group">
                                                <label>Días que aumenta</label>
                                                <input type="number" id="diasAumenta" class="form-control" min="0" value="0">
                                            </div>
                                        </div>
                                        <div>
                                            <div class="form-group">
                                                <label>Recurrencias a saltar</label>
                                                <input type="number" id="recurrenciasSaltar" class="form-control" min="0" value="0">
                                            </div>
                                        </div>
                                        <div>
                                            <div class="form-group">
                                                <label>Días máximos</label>
                                                <input type="number" id="diasMaximos" class="form-control" min="0" value="0">
                                            </div>
                                        </div>
                                    </div>
                                    <div class="config-checkbox mt-3">
                                        <input type="checkbox" id="acumulable">
                                        <span class="checkbox-text">Es acumulable para el usuario</span>
                                    </div>
                                </div>
                            </div>

                            <!-- Pre-Nómina -->
                            <div class="config-item">
                                <div class="config-item-header">
                                    <div class="config-item-title">
                                        <div class="config-item-icon">
                                            <i class="fas fa-file-invoice"></i>
                                        </div>
                                        <span class="config-item-text">Aplica en pre-nómina</span>
                                    </div>
                                    <label class="switch">
                                        <input type="checkbox" id="preNomina">
                                        <span class="slider"></span>
                                    </label>
                                </div>

                                <div id="claveConceptoField" class="config-fields" style="display: none;">
                                    <div class="form-group">
                                        <label>Clave del concepto</label>
                                        <input type="text" id="claveConcepto" class="form-control" placeholder="Clave del concepto">
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="form-actions">
                        <button type="button" class="btn btn-secondary" onclick="window.volverATablaPermisos()">
                            <i class="fas fa-times"></i> Cancelar
                        </button>
                        <button type="button" class="btn btn-info" id="limpiarFormularioPermiso">
                            <i class="fas fa-undo-alt"></i> Limpiar
                        </button>
                        <button type="button" class="btn btn-primary" id="btnGuardarPermiso">
                            <i class="fas fa-save"></i> Guardar
                        </button>
                    </div>
                </div>
            </div>
        </div>
    </div>

<!-- MODAL DE AGRUPACIONES -->
    <div class="modal-custom" id="modalAgrupaciones">
        <div class="modal-content-custom" style="max-width: 700px;">
            <div class="modal-header-custom">
                <h3>Seleccionar Agrupaciones</h3>
                <button class="modal-close-custom" id="closeModalAgrupaciones">&times;</button>
            </div>
            <div class="modal-body-custom">
                <div class="form-group mb-3">
                    <div class="input-with-icon">
                        <i class="fas fa-search"></i>
                        <input type="text" id="buscadorAgrupaciones" class="form-control" placeholder="Buscar agrupación...">
                    </div>
                </div>
                <div id="modalAgrupacionesContainer" class="form-grid"></div>
            </div>
            <div class="modal-footer-custom">
                <button class="btn btn-primary" id="aceptarAgrupaciones">Aceptar</button>
                <button class="btn btn-secondary" id="cancelarAgrupaciones">Cancelar</button>
            </div>
        </div>
    </div>

    <!-- MODAL DE PERSONAS -->
    <div class="modal-custom" id="modalPersonas">
        <div class="modal-content-custom" style="max-width: 700px;">
            <div class="modal-header-custom">
                <h3>Seleccionar Personas</h3>
                <button class="modal-close-custom" id="closeModalPersonas">&times;</button>
            </div>
            <div class="modal-body-custom">
                <div class="form-group mb-3">
                    <div class="input-with-icon">
                        <i class="fas fa-search"></i>
                        <input type="text" id="buscadorPersonas" class="form-control" placeholder="Buscar por nombre, usuario o rol...">
                    </div>
                </div>
                <div class="table-responsive" style="max-height: 300px; overflow-y: auto;">
                    <table class="config-table" style="min-width: 500px;">
                        <thead>
                            <tr>
                                <th style="width: 50px;">
                                    <input type="checkbox" id="seleccionarTodasPersonas" class="form-check-input">
                                </th>
                                <th>USUARIO</th>
                                <th>NOMBRE</th>
                                <th>ROL</th>
                            </tr>
                        </thead>
                        <tbody id="personas-list">
                            <tr>
                                <td colspan="4" class="text-center py-4">
                                    <i class="fas fa-spinner fa-spin fa-2x text-muted"></i>
                                    <p class="text-muted mt-2">Cargando personas...</p>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
                <div class="mt-2 text-muted small">
                    <i class="fas fa-info-circle"></i> Seleccione las personas que tendrán este permiso
                </div>
            </div>
            <div class="modal-footer-custom">
                <button class="btn btn-primary" id="aceptarPersonas">Aceptar</button>
                <button class="btn btn-secondary" id="cancelarPersonas">Cancelar</button>
            </div>
        </div>
    </div>
    <!-- Loading -->
    <div id="permisoLoading" class="loading-area" style="display: none;">
        <div class="loading-content">
            <div class="spinner-custom"></div>
            <p class="loading-text">Procesando...</p>
        </div>
    </div>
</template>