<div class="vacaciones-container">
    <div class="form-card">
        <div class="card-header-global">
            <div class="card-header-content">
                <div class="card-header-icon">
                    <i class="fas fa-umbrella-beach"></i>
                </div>
                <div class="card-header-text">
                    <h2>Administrar Configuración de Vacaciones</h2>
                    <p><i class="fas fa-calendar-alt"></i> Configuración de políticas de vacaciones</p>
                </div>
            </div>
            <button class="btn-back" id="backToConfig" onclick="window.goBackToAsistenciaGrid()">
                <i class="fas fa-arrow-left"></i>
                <span>Volver</span>
            </button>
        </div>

        <div class="card-body">
            <div class="d-flex justify-content-between align-items-center mb-3">
                <div class="btn-group" role="group">
                    <button type="button" class="btn btn-success btn-sm" onclick="exportToExcel('#tablaVacaciones', 'Vacaciones', 'Configuración de Vacaciones')">
                        <i class="fas fa-file-excel me-1"></i> Excel
                    </button>
                    <button type="button" class="btn btn-danger btn-sm" onclick="exportToPDF('#tablaVacaciones', 'Configuración de Vacaciones', 'vacaciones')">
                        <i class="fas fa-file-pdf me-1"></i> PDF
                    </button>
                </div>
                <a href="#" class="btn-nuevo" id="btnNuevaVacacion">
                    <i class="fas fa-plus"></i> Nueva Configuración
                </a>
            </div>

            <div class="table-responsive">
                <table class="config-table" id="tablaVacaciones">
                    <thead>
                        <tr>
                            <th>CLAVE</th>
                            <th>DESCRIPCIÓN</th>
                            <th>RAZÓN SOCIAL</th>
                            <th>CONFIGURACIONES</th>
                            <th>ESTATUS</th>
                            <th>ACCIONES</th>
                        </tr>
                    </thead>
                    <tbody id="vacaciones-data">
                        <tr>
                            <td colspan="6" class="text-center py-5">
                                <i class="fas fa-umbrella-beach fa-3x text-muted mb-3"></i>
                                <p class="text-muted">Cargando configuraciones de vacaciones...</p>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    </div>
</div>

<template id="nuevaVacacionTemplate">
    <div class="form-container">
        <div class="form-card">
            <div class="card-header-global">
                <div class="card-header-content">
                    <div class="card-header-icon">
                        <i class="fas fa-umbrella-beach"></i>
                    </div>
                    <div class="card-header-text">
                        <h2 id="tituloPagina">Nueva Configuración de Vacaciones</h2>
                        <p>
                            <i class="fas fa-calendar-alt"></i>
                            <span id="subtituloPagina">Complete los datos de la configuración</span>
                        </p>
                    </div>
                </div>
                <button class="btn-back" id="backToVacacionesFromTemplate" onclick="window.cancelarEdicionVacacion()">
                    <i class="fas fa-arrow-left"></i>
                    <span>Volver</span>
                </button>
            </div>

            <div class="card-body">
                <div id="formNuevaVacacion">
                    @csrf
                    <input type="hidden" id="IdVacaciones" name="IdVacaciones" value="0">

                    <!-- SECCIÓN 1: INFORMACIÓN BÁSICA -->
                    <div class="form-section">
                        <h4 class="form-section-title">
                            <i class="fas fa-info-circle"></i>
                            INFORMACIÓN BÁSICA
                        </h4>

                        <div class="form-grid">
                            <div>
                                <div class="form-group">
                                    <label for="clave">
                                        Clave <span class="required">*</span>
                                    </label>
                                    <input type="text"
                                        class="form-control"
                                        id="clave"
                                        placeholder="Ej: VAC-001"
                                        value=""
                                        onkeyup="this.value=this.value.toUpperCase();">
                                </div>
                            </div>
                            <div>
                                <div class="form-group">
                                    <label for="descripcion">
                                        Descripción <span class="required">*</span>
                                    </label>
                                    <input type="text"
                                        class="form-control"
                                        id="descripcion"
                                        placeholder="Ej: Vacaciones estándar"
                                        value="">
                                </div>
                            </div>
                        </div>

                        <div class="form-group">
                            <label for="razonSocial">
                                Razón Social <span class="required">*</span>
                            </label>
                            <select id="razonSocial" class="form-control">
                                <option value="">CARGANDO...</option>
                            </select>
                        </div>
                    </div>

                    <!-- SECCIÓN 2: CONFIGURACIÓN DE DÍAS -->
                    <div class="form-section">
                        <h4 class="form-section-title">
                            <i class="fas fa-table"></i>
                            CONFIGURACIÓN DE DÍAS
                        </h4>

                        <div class="d-flex justify-content-end mb-3">
                            <button type="button" class="btn btn-info" id="btnAgregarRango" onclick="window.abrirModalConfigNuevo()">
                                <i class="fas fa-plus"></i> Agregar Rango
                            </button>
                        </div>

                        <div class="table-responsive">
                            <table class="config-table" id="tablaConfiguraciones" style="min-width: 600px;">
                                <thead>
                                    <tr>
                                        <th>AÑO INICIO</th>
                                        <th>AÑO FIN</th>
                                        <th>DÍAS</th>
                                        <th>DÍAS PRIMA</th>
                                        <th>PRIMA (%)</th>
                                        <th>ACCIONES</th>
                                    </tr>
                                </thead>
                                <tbody id="configuraciones-data">
                                    <tr>
                                        <td colspan="6" class="text-center py-4">
                                            <i class="fas fa-plus-circle text-muted"></i>
                                            <p class="text-muted mt-2">Agregue rangos de años</p>
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                        <div class="text-muted small mt-2">
                            <i class="fas fa-info-circle"></i> Configure los rangos de años y los días correspondientes
                        </div>
                    </div>

                    <!-- BOTONES DE ACCIÓN -->
                    <div class="form-actions">
                        <button type="button" class="btn btn-secondary" onclick="window.cancelarEdicionVacacion()">
                            <i class="fas fa-times"></i> Cancelar
                        </button>
                        <button type="button" class="btn btn-info" id="limpiarFormularioVacacion">
                            <i class="fas fa-undo-alt"></i> Limpiar
                        </button>
                        <button type="button" class="btn btn-primary" id="btnGuardarVacacion">
                            <i class="fas fa-save"></i> Guardar
                        </button>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <!-- Modal para editar configuración -->
    <div class="modal-custom" id="modalConfiguracion">
        <div class="modal-content-custom" style="max-width: 500px;">
            <div class="modal-header-custom">
                <h3 id="modalConfigTitulo">Agregar Rango</h3>
                <button class="modal-close-custom" id="closeModalConfig">&times;</button>
            </div>
            <div class="modal-body-custom">
                <input type="hidden" id="configIndex" value="-1">

                <div class="form-group">
                    <label for="modalInicio">Año inicio</label>
                    <input type="number" id="modalInicio" class="form-control" min="1" value="1">
                </div>

                <div class="form-group">
                    <label for="modalFin">Año fin</label>
                    <input type="number" id="modalFin" class="form-control" min="1" value="2">
                </div>

                <div class="form-group">
                    <label for="modalDias">Días de vacaciones</label>
                    <input type="number" id="modalDias" class="form-control" min="0" value="12">
                </div>

                <div class="form-group">
                    <label for="modalDiasPrima">Días de prima</label>
                    <input type="number" id="modalDiasPrima" class="form-control" min="0" value="12">
                </div>

                <div class="form-group">
                    <label for="modalPrima">Porcentaje de prima (%)</label>
                    <input type="number" id="modalPrima" class="form-control" min="0" max="100" value="50">
                </div>
            </div>
            <div class="modal-footer-custom">
                <button class="btn btn-primary" id="guardarConfig">Guardar</button>
                <button class="btn btn-secondary" id="cancelarConfig">Cancelar</button>
            </div>
        </div>
    </div>

    <!-- Loading -->
    <div id="vacacionLoading" class="loading-area" style="display: none;">
        <div class="loading-content">
            <div class="spinner-custom"></div>
            <p class="loading-text">Procesando...</p>
        </div>
    </div>
</template>

<!-- Modal de confirmación para eliminar -->
<div class="modal-custom" id="modalConfirmDeleteVacacion">
    <div class="modal-content-custom">
        <div class="modal-header-custom">
            <h3>Confirmar Eliminación</h3>
            <button class="modal-close-custom" id="closeModalDeleteVacacion">&times;</button>
        </div>
        <div class="modal-body-custom">
            <p>¿Está seguro que desea eliminar la configuración: <strong id="vacacionEliminar"></strong>?</p>
            <p class="text-muted small">Esta acción no se puede deshacer.</p>
        </div>
        <div class="modal-footer-custom">
            <button class="btn btn-danger" id="confirmarEliminarVacacion">Eliminar</button>
            <button class="btn btn-secondary" id="cancelarEliminarVacacion">Cancelar</button>
        </div>
    </div>
</div>

<!-- Loading overlay -->
<div id="vacacionLoadingGlobal" style="display: none; position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(255,255,255,0.8); z-index: 9999; justify-content: center; align-items: center;">
    <div class="text-center">
        <div class="spinner-border text-primary" style="width: 3rem; height: 3rem;" role="status">
            <span class="visually-hidden">Cargando...</span>
        </div>
        <p class="mt-2">Procesando...</p>
    </div>
</div>