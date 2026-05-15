<div class="horarios-container">
    <div class="form-card">
        <div class="card-header-global">
            <div class="card-header-content">
                <div class="card-header-icon">
                    <i class="fas fa-clock"></i>
                </div>
                <div class="card-header-text">
                    <h2>Administrar Políticas de Horario</h2>
                    <p><i class="fas fa-calendar-alt"></i> Configuración de horarios y políticas de tiempo</p>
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
                    <button type="button" class="btn btn-success" onclick="exportToExcel('#tablaHorarios', 'Horarios', 'Catálogo de Políticas de Horario')">
                        <i class="fas fa-file-excel me-1"></i> Excel
                    </button>
                    <button type="button" class="btn btn-danger" onclick="exportToPDF('#tablaHorarios', 'Catálogo de Políticas de Horario', 'horarios')">
                        <i class="fas fa-file-pdf me-1"></i> PDF
                    </button>
                </div>
                <a href="#" class="btn-nuevo" id="btnNuevaPoliticaHorario">
                    <i class="fas fa-plus"></i> Nuevo Horario
                </a>
            </div>

            <!-- Tabla -->
            <div class="table-responsive">
                <table class="config-table" id="tablaHorarios">
                    <thead>
                        <tr>
                            <th>NOMBRE</th>
                            <th>ENTRADA</th>
                            <th>SALIDA</th>
                            <th>TOLERANCIA</th>
                            <th>TIEMPO COMIDA</th>
                            <th>ACCIONES</th>
                        </tr>
                    </thead>
                    <tbody id="horarios-data"></tbody>
                </table>
            </div>
        </div>
    </div>
</div>

<!-- Template para Nueva/Editar Política de Horario -->
<template id="nuevaPoliticaHorarioTemplate">
    <div class="form-container">
        <div class="form-card">
            <!-- Header con gradiente -->
            <div class="card-header-global">
                <div class="card-header-content">
                    <div class="card-header-icon">
                        <i class="fas fa-clock"></i>
                    </div>
                    <div class="card-header-text">
                        <h2 id="tituloPagina">Nueva Política de Horario</h2>
                        <p>
                            <i class="fas fa-calendar-alt"></i>
                            <span id="subtituloPagina">Complete los datos de la política de horario</span>
                        </p>
                    </div>
                </div>
                <button class="btn-back" onclick="window.cancelarEdicionHorario()">
                    <i class="fas fa-arrow-left"></i>
                    <span>Volver</span>
                </button>
            </div>

            <div class="card-body">
                <div id="formNuevaPoliticaHorario">
                    @csrf
                    <input type="hidden" id="idPoliticaHorario" name="idPoliticaHorario" value="0">

                    <!-- SECCIÓN 1: INFORMACIÓN BÁSICA -->
                    <div class="form-section">
                        <h4 class="form-section-title">
                            <i class="fas fa-info-circle"></i>
                            INFORMACIÓN BÁSICA
                        </h4>

                        <div class="form-group">
                            <label for="nombrePolitica">
                                Nombre de la política <span class="required">*</span>
                            </label>
                            <input type="text"
                                class="form-control"
                                id="nombrePolitica"
                                placeholder="Ej: HORARIO MATUTINO"
                                value=""
                                onkeyup="this.value=this.value.toUpperCase();">
                        </div>
                    </div>

                    <!-- SECCIÓN 2: HORARIO PRINCIPAL -->
                    <div class="form-section">
                        <h4 class="form-section-title">
                            <i class="fas fa-clock"></i>
                            HORARIO PRINCIPAL
                        </h4>

                        <div class="form-grid">
                            <div class="form-group">
                                <label for="horaEntrada">
                                    <i class="fas fa-sun"></i>
                                    Hora de entrada <span class="required">*</span>
                                </label>
                                <input type="time" id="horaEntrada" class="form-control" required>
                            </div>
                            <div class="form-group">
                                <label for="horaSalida">
                                    <i class="fas fa-moon"></i>
                                    Hora de salida <span class="required">*</span>
                                </label>
                                <input type="time" id="horaSalida" class="form-control" required>
                            </div>
                        </div>
                    </div>

                    <!-- SECCIÓN 3: CONFIGURACIÓN AVANZADA -->
                    <div class="form-section">
                        <h4 class="form-section-title">
                            <i class="fas fa-cog"></i>
                            CONFIGURACIÓN AVANZADA
                        </h4>

                        <!-- Tolerancia -->
                        <div class="config-option-card">
                            <div class="config-option-header">
                                <input type="checkbox" id="tieneTolerancia" class="config-checkbox">
                                <label for="tieneTolerancia" class="config-label">
                                    <i class="fas fa-hourglass-half"></i>
                                    Aplicar tolerancia
                                </label>
                            </div>
                            <div id="toleranciaField" class="config-option-content">
                                <div class="input-group">
                                    <input type="number" id="tiempoTolerancia" class="form-control" placeholder="Minutos de tolerancia" min="0" max="60" value="0">
                                    <span class="input-group-text">minutos</span>
                                </div>
                            </div>
                        </div>

                        <!-- Redondeo -->
                        <div class="config-option-card">
                            <div class="config-option-header">
                                <input type="checkbox" id="tieneRedondeo" class="config-checkbox">
                                <label for="tieneRedondeo" class="config-label">
                                    <i class="fas fa-clock"></i>
                                    Aplicar redondeo
                                </label>
                            </div>
                            <div id="redondeoField" class="config-option-content">
                                <div class="input-group">
                                    <input type="number" id="tiempoRedondeo" class="form-control" placeholder="Minutos de redondeo" min="0" max="60" value="0">
                                    <span class="input-group-text">minutos</span>
                                </div>
                            </div>
                        </div>

                        <!-- Tiempo de comida -->
                        <div class="config-option-card">
                            <div class="config-option-header">
                                <input type="checkbox" id="tieneHoraComida" class="config-checkbox">
                                <label for="tieneHoraComida" class="config-label">
                                    <i class="fas fa-utensils"></i>
                                    Incluir tiempo de comida
                                </label>
                            </div>
                            <div id="comidaFields" class="config-option-content">
                                <div class="form-grid grid-cols-3">
                                    <div class="form-group">
                                        <label for="inicioComida" class="small-label">Inicio</label>
                                        <input type="time" id="inicioComida" class="form-control">
                                    </div>
                                    <div class="form-group">
                                        <label for="finComida" class="small-label">Fin</label>
                                        <input type="time" id="finComida" class="form-control">
                                    </div>
                                    <div class="form-group">
                                        <label for="tiempoComida" class="small-label">Duración</label>
                                        <div class="input-group">
                                            <input type="number" id="tiempoComida" class="form-control" min="0" max="120" value="0">
                                            <span class="input-group-text">min</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- BOTONES DE ACCIÓN -->
                    <div class="form-actions">
                        <button type="button" class="btn btn-secondary" onclick="window.cancelarEdicionHorario()">
                            <i class="fas fa-times"></i> Cancelar
                        </button>
                        <button type="button" class="btn btn-info" id="limpiarFormularioHorario">
                            <i class="fas fa-undo-alt"></i> Limpiar
                        </button>
                        <button type="button" class="btn btn-primary" id="btnGuardarHorario">
                            <i class="fas fa-save"></i> Guardar
                        </button>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<!-- Modal de confirmación para eliminar -->
<div class="modal-custom" id="modalConfirmDeleteHorario">
    <div class="modal-content-custom">
        <div class="modal-header-custom">
            <h3>Confirmar Eliminación</h3>
            <button class="modal-close-custom" id="closeModalDeleteHorario">&times;</button>
        </div>
        <div class="modal-body-custom">
            <p>¿Está seguro que desea eliminar la política de horario: <strong id="horarioEliminar"></strong>?</p>
            <p class="text-muted small">Esta acción no se puede deshacer.</p>
        </div>
        <div class="modal-footer-custom">
            <button class="btn btn-danger" id="confirmarEliminarHorario">Eliminar</button>
            <button class="btn btn-secondary" id="cancelarEliminarHorario">Cancelar</button>
        </div>
    </div>
</div>

<!-- Loading overlay -->
<div id="horarioLoading" class="loading-area" style="display: none;">
    <div class="loading-content">
        <div class="spinner-custom"></div>
        <p class="loading-text">Procesando...</p>
    </div>
</div>