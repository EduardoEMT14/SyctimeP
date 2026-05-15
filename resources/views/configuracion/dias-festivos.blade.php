<div class="diasfestivos-container">
    <div class="form-card">
        <div class="card-header-global">
            <div class="card-header-content">
                <div class="card-header-icon">
                    <i class="fas fa-calendar-alt"></i>
                </div>
                <div class="card-header-text">
                    <h2>Administrar Días Festivos</h2>
                    <p><i class="fas fa-calendar-check"></i> Configuración de días festivos y no laborables</p>
                </div>
            </div>
            <button class="btn-back" onclick="window.goBackToAsistenciaGrid()">
                <i class="fas fa-arrow-left"></i>
                <span>Volver</span>
            </button>
        </div>

        <div class="card-body">
            <div class="d-flex justify-content-between align-items-center mb-3">
                <div class="btn-group" role="group">
                    <button type="button" class="btn btn-success btn-sm" onclick="exportToExcel('#tablaDiasFestivos', 'Días Festivos', 'Días Festivos')">
                        <i class="fas fa-file-excel me-1"></i> Excel
                    </button>
                    <button type="button" class="btn btn-danger btn-sm" onclick="exportToPDF('#tablaDiasFestivos', 'Días Festivos', 'dias-festivos')">
                        <i class="fas fa-file-pdf me-1"></i> PDF
                    </button>
                </div>
                <a href="#" class="btn-nuevo" id="btnNuevoDiaFestivo">
                    <i class="fas fa-plus"></i> Nuevo Día Festivo
                </a>
            </div>

            <div class="table-responsive">
                <table class="config-table" id="tablaDiasFestivos">
                    <thead>
                        <tr>
                            <th>DESCRIPCIÓN</th>
                            <th>FECHA / PERIODICIDAD</th>
                            <th>APLICA PARA</th>
                            <th>ESTATUS</th>
                            <th>ACCIONES</th>
                        </tr>
                    </thead>
                    <tbody id="diasfestivos-data">
                        <tr>
                            <td colspan="5" class="text-center py-5">
                                <i class="fas fa-calendar-alt fa-3x text-muted mb-3"></i>
                                <p class="text-muted">Cargando días festivos...</p>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    </div>
</div>

<template id="nuevoDiaFestivoTemplate">
    <div class="form-container">
        <div class="form-card">
            <div class="card-header-global">
                <div class="card-header-content">
                    <div class="card-header-icon">
                        <i class="fas fa-calendar-alt"></i>
                    </div>
                    <div class="card-header-text">
                        <h2 id="tituloPagina">Nuevo Día Festivo</h2>
                        <p>
                            <i class="fas fa-calendar-check"></i>
                            <span id="subtituloPagina">Complete los datos del día festivo</span>
                        </p>
                    </div>
                </div>
                <button class="btn-back" id="backToDiasFestivosFromTemplate">
                    <i class="fas fa-arrow-left"></i>
                    <span>Volver</span>
                </button>
            </div>

            <div class="card-body">
                <div id="formNuevoDiaFestivo">
                    @csrf
                    <input type="hidden" id="idDiaFestivo" name="idDiaFestivo" value="0">
                    <input type="hidden" id="recurrente" name="recurrente" value="true">

                    <!-- SECCIÓN 1: INFORMACIÓN BÁSICA -->
                    <div class="form-section">
                        <h4 class="form-section-title">
                            <i class="fas fa-info-circle"></i>
                            INFORMACIÓN DEL DÍA FESTIVO
                        </h4>

                        <div class="form-group">
                            <label for="nombreDiaFestivo">
                                Descripción <span class="required">*</span>
                            </label>
                            <input type="text"
                                class="form-control"
                                id="nombreDiaFestivo"
                                placeholder="Ej: AÑO NUEVO"
                                value=""
                                onkeyup="this.value=this.value.toUpperCase();">
                        </div>
                    </div>

                    <!-- SECCIÓN 2: TIPO DE FECHA -->
                    <div class="form-section">
                        <h4 class="form-section-title">
                            <i class="fas fa-calendar"></i>
                            TIPO DE FECHA
                        </h4>

                        <div class="config-item">
                            <div class="config-item-header">
                                <div class="config-item-title">
                                    <div class="config-item-icon">
                                        <i class="fas fa-calendar-check"></i>
                                    </div>
                                    <span class="config-item-text">Tipo de fecha</span>
                                </div>
                                <div style="display: flex; gap: 20px;">
                                    <label class="d-flex align-items-center gap-2">
                                        <input type="radio" name="tipoFecha" id="tipoFijo" value="fijo" checked>
                                        <span class="config-item-text">Fecha fija</span>
                                    </label>
                                    <label class="d-flex align-items-center gap-2">
                                        <input type="radio" name="tipoFecha" id="tipoVariable" value="variable">
                                        <span class="config-item-text">Fecha variable</span>
                                    </label>
                                    <label class="d-flex align-items-center gap-2">
                                        <input type="radio" name="tipoFecha" id="tipoUnica" value="unica">
                                        <span class="config-item-text">Fecha única</span>
                                    </label>
                                </div>
                            </div>
                        </div>

                        <!-- Campos para fecha fija -->
                        <div id="camposFechaFija" class="config-fields" style="display: block;">
                            <div class="form-grid">
                                <div>
                                    <div class="form-group">
                                        <label for="mesFijo">Mes <span class="required">*</span></label>
                                        <select id="mesFijo" class="form-control">
                                            <option value="">SELECCIONE MES</option>
                                            <option value="1">ENERO</option>
                                            <option value="2">FEBRERO</option>
                                            <option value="3">MARZO</option>
                                            <option value="4">ABRIL</option>
                                            <option value="5">MAYO</option>
                                            <option value="6">JUNIO</option>
                                            <option value="7">JULIO</option>
                                            <option value="8">AGOSTO</option>
                                            <option value="9">SEPTIEMBRE</option>
                                            <option value="10">OCTUBRE</option>
                                            <option value="11">NOVIEMBRE</option>
                                            <option value="12">DICIEMBRE</option>
                                        </select>
                                    </div>
                                </div>
                                <div>
                                    <div class="form-group">
                                        <label for="diaMes">Día del mes <span class="required">*</span></label>
                                        <input type="number" id="diaMes" class="form-control" min="1" max="31" value="1">
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- Campos para fecha variable -->
                        <div id="camposFechaVariable" class="config-fields" style="display: none;">
                            <div class="form-grid">
                                <div>
                                    <div class="form-group">
                                        <label for="mesVariable">Mes <span class="required">*</span></label>
                                        <select id="mesVariable" class="form-control">
                                            <option value="">SELECCIONE MES</option>
                                            <option value="1">ENERO</option>
                                            <option value="2">FEBRERO</option>
                                            <option value="3">MARZO</option>
                                            <option value="4">ABRIL</option>
                                            <option value="5">MAYO</option>
                                            <option value="6">JUNIO</option>
                                            <option value="7">JULIO</option>
                                            <option value="8">AGOSTO</option>
                                            <option value="9">SEPTIEMBRE</option>
                                            <option value="10">OCTUBRE</option>
                                            <option value="11">NOVIEMBRE</option>
                                            <option value="12">DICIEMBRE</option>
                                        </select>
                                    </div>
                                </div>
                                <div>
                                    <div class="form-group">
                                        <label for="ordinal">Semana del mes <span class="required">*</span></label>
                                        <select id="ordinal" class="form-control">
                                            <option value="">SELECCIONE</option>
                                            <option value="1">PRIMERA</option>
                                            <option value="2">SEGUNDA</option>
                                            <option value="3">TERCERA</option>
                                            <option value="4">CUARTA</option>
                                            <option value="5">ÚLTIMA</option>
                                        </select>
                                    </div>
                                </div>
                                <div>
                                    <div class="form-group">
                                        <label for="diaSemana">Día de la semana <span class="required">*</span></label>
                                        <select id="diaSemana" class="form-control">
                                            <option value="">SELECCIONE</option>
                                            <option value="1">LUNES</option>
                                            <option value="2">MARTES</option>
                                            <option value="3">MIÉRCOLES</option>
                                            <option value="4">JUEVES</option>
                                            <option value="5">VIERNES</option>
                                            <option value="6">SÁBADO</option>
                                            <option value="7">DOMINGO</option>
                                        </select>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <!-- Campos para fecha única -->
                        <div id="camposFechaUnica" class="config-fields" style="display: none;">
                            <div class="form-group">
                                <label for="fechaUnica">Seleccionar fecha <span class="required">*</span></label>
                                <input type="date" id="fechaUnica" class="form-control">
                            </div>
                        </div>
                    </div>


                    <!-- SECCIÓN 3: APLICACIÓN-->
                    <div class="folder-section">
                        <div class="folder-header" onclick="toggleFormSection('usuario')">
                            <div class="folder-title">
                                <i class="fas fa-user"></i>
                                <h3>APLICA PARA</h3>
                            </div>
                            <div class="folder-controls">
                                <i class="fas fa-chevron-down folder-arrow" id="arrow-usuario"></i>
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
                                            <button type="button" class="btn btn-info w-100" id="btnSeleccionarAgrupaciones" onclick="window.abrirModalAgrupaciones()">
                                                <i class="fas fa-layer-group"></i> SELECCIONAR
                                            </button>
                                        </div>
                                    </div>
                                    <div>
                                        <div class="form-group">
                                            <label>Personas</label>
                                            <button type="button" class="btn btn-primary w-100" id="btnSeleccionarPersonas" onclick="window.abrirModalPersonas()">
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

                    <!-- BOTONES DE ACCIÓN -->
                    <div class="form-actions">
                        <button type="button" class="btn btn-secondary" onclick="window.volverATablaDiasFestivos()">
                            <i class="fas fa-times"></i> Cancelar
                        </button>
                        <button type="button" class="btn btn-info" id="limpiarFormularioDiaFestivo">
                            <i class="fas fa-undo-alt"></i> Limpiar
                        </button>
                        <button type="button" class="btn btn-primary" id="btnGuardarDiaFestivo">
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
    <div id="diaFestivoLoading" class="loading-area" style="display: none;">
        <div class="loading-content">
            <div class="spinner-custom"></div>
            <p class="loading-text">Procesando...</p>
        </div>
    </div>
</template>

<!-- Modal de confirmación para eliminar -->
<div class="modal-custom" id="modalConfirmDeleteDiaFestivo">
    <div class="modal-content-custom">
        <div class="modal-header-custom">
            <h3>Confirmar Eliminación</h3>
            <button class="modal-close-custom" id="closeModalDeleteDiaFestivo">&times;</button>
        </div>
        <div class="modal-body-custom">
            <p>¿Está seguro que desea eliminar el día festivo: <strong id="diaFestivoEliminar"></strong>?</p>
            <p class="text-muted small">Esta acción no se puede deshacer.</p>
        </div>
        <div class="modal-footer-custom">
            <button class="btn btn-danger" id="confirmarEliminarDiaFestivo">Eliminar</button>
            <button class="btn btn-secondary" id="cancelarEliminarDiaFestivo">Cancelar</button>
        </div>
    </div>
</div>