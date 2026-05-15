<div class="horarios-container">
    <div class="form-card">
        <div class="card-header-global">
            <div class="card-header-content">
                <div class="card-header-icon">
                    <i class="fas fa-calendar-alt"></i>
                </div>
                <div class="card-header-text">
                    <h2>Administrar Turnos</h2>
                    <p><i class="fas fa-users"></i> Configuración de turnos de trabajo</p>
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
                    <button type="button" class="btn btn-success" onclick="exportToExcel('#tablaTurnos', 'Turnos', 'Catálogo de Turnos')">
                        <i class="fas fa-file-excel me-1"></i> Excel
                    </button>
                    <button type="button" class="btn btn-danger" onclick="exportToPDF('#tablaTurnos', 'Catálogo de Turnos', 'turnos')">
                        <i class="fas fa-file-pdf me-1"></i> PDF
                    </button>
                </div>
                <a href="#" class="btn-nuevo" id="btnNuevoTurno">
                    <i class="fas fa-plus"></i> Nuevo Turno
                </a>
            </div>

            <!-- Tabla -->
            <div class="table-responsive">
                <table class="config-table w-100" id="tablaTurnos" style="width: 100%;">
                    <thead>
                        <tr>
                            <th style="text-align: left;">ID</th>
                            <th>NOMBRE</th>
                            <!--
                            <th>HORAS LABORABLES</th>
                            <th>TIEMPO EXTRA</th>
                            -->
                            <th>ACCIONES</th>

                        </tr>
                    </thead>
                    <tbody id="turnos-data">
                        <tr>
                            <td colspan="4" class="text-center py-5">
                                <i class="fas fa-calendar-alt fa-3x text-muted mb-3"></i>
                                <p class="text-muted">Cargando turnos...</p>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    </div>
</div>

<!-- Template para Nuevo/Editar Turno -->
<template id="nuevoTurnoTemplate">
    <div class="form-container">
        <div class="form-card">
            <!-- Header con gradiente -->
            <div class="card-header-global">
                <div class="card-header-content">
                    <div class="card-header-icon">
                        <i class="fas fa-calendar-alt"></i>
                    </div>
                    <div class="card-header-text">
                        <h2 id="tituloPagina">Nuevo Turno</h2>
                        <p>
                            <i class="fas fa-users"></i>
                            <span id="subtituloPagina">Complete los datos del turno</span>
                        </p>
                    </div>
                </div>
                <button class="btn-back" id="backToTurnosFromTemplate" onclick="window.cancelarEdicionTurno()">
                    <i class="fas fa-arrow-left"></i>
                    <span>Volver</span>
                </button>
            </div>

            <div class="card-body">
                <div id="formNuevoTurno">
                    @csrf
                    <input type="hidden" id="idTurno" name="idTurno" value="0">

                    <!-- SECCIÓN 1: INFORMACIÓN BÁSICA -->
                    <div class="form-section">
                        <h4 class="form-section-title">
                            <i class="fas fa-info-circle"></i>
                            INFORMACIÓN BÁSICA
                        </h4>

                        <div class="form-group">
                            <label for="nombreTurno">
                                Nombre del turno <span class="required">*</span>
                            </label>
                            <input type="text"
                                class="form-control"
                                id="nombreTurno"
                                placeholder="Ej: TURNO MATUTINO"
                                value=""
                                onkeyup="this.value=this.value.toUpperCase();">
                        </div>
                    </div>

                    <!-- SECCIÓN 2: CONFIGURACIÓN DE HORAS 
                    <div class="form-section">
                        <h4 class="form-section-title">
                            <i class="fas fa-clock"></i>
                            CONFIGURACIÓN DE HORAS
                        </h4>

                        <div class="form-grid">
                            <div class="form-group">
                                <label for="horasLab">
                                    <i class="fas fa-chart-line"></i>
                                    Horas laborables por semana <span class="required">*</span>
                                </label>
                                <input type="number"
                                    id="horasLab"
                                    class="form-control"
                                    min="0"
                                    max="168"
                                    value="40">
                            </div>
                            <div class="form-group">
                                <label for="tiempoExtra">
                                    <i class="fas fa-hourglass-half"></i>
                                    Tiempo extra autorizado
                                </label>
                                <div class="input-group">
                                    <input type="time"
                                        id="tiempoExtra"
                                        class="form-control"
                                        value="00:00">
                                    <span class="input-group-text">HRS</span>
                                </div>
                            </div>
                        </div>
                    </div>
                    -->
                    <!-- SECCIÓN 3: POLÍTICAS POR DÍA -->
                    <div class="form-section">
                        <h4 class="form-section-title">
                            <i class="fas fa-calendar-week"></i>
                            POLÍTICAS POR DÍA
                        </h4>

                        <div class="turno-dias-container p-4" style="background: var(--input-bg); border-radius: var(--radius); border: 1px solid var(--border-color);">

                            <!-- Domingo -->
                            <div class="dia-row d-flex align-items-center gap-3 p-3 border-bottom">
                                <div class="dia-label" style="min-width: 100px; font-weight: 500; color: var(--primary);">
                                    <i class="fas fa-sun" style="color: #ff6b6b;"></i> Domingo
                                </div>
                                <div class="dia-select flex-grow-1">
                                    <select id="idHorarioDom" class="form-control">
                                        <option value="">SIN POLÍTICA (DESCANSO)</option>
                                    </select>
                                </div>
                            </div>

                            <!-- Lunes -->
                            <div class="dia-row d-flex align-items-center gap-3 p-3 border-bottom">
                                <div class="dia-label" style="min-width: 100px; font-weight: 500; color: var(--primary);">
                                    <i class="fas fa-calendar-day" style="color: #4ecdc4;"></i> Lunes
                                </div>
                                <div class="dia-select flex-grow-1">
                                    <select id="idHorarioLun" class="form-control">
                                        <option value="">SIN POLÍTICA (DESCANSO)</option>
                                    </select>
                                </div>
                            </div>

                            <!-- Martes -->
                            <div class="dia-row d-flex align-items-center gap-3 p-3 border-bottom">
                                <div class="dia-label" style="min-width: 100px; font-weight: 500; color: var(--primary);">
                                    <i class="fas fa-calendar-day" style="color: #45b7d1;"></i> Martes
                                </div>
                                <div class="dia-select flex-grow-1">
                                    <select id="idHorarioMar" class="form-control">
                                        <option value="">SIN POLÍTICA (DESCANSO)</option>
                                    </select>
                                </div>
                            </div>

                            <!-- Miércoles -->
                            <div class="dia-row d-flex align-items-center gap-3 p-3 border-bottom">
                                <div class="dia-label" style="min-width: 100px; font-weight: 500; color: var(--primary);">
                                    <i class="fas fa-calendar-day" style="color: #96ceb4;"></i> Miércoles
                                </div>
                                <div class="dia-select flex-grow-1">
                                    <select id="idHorarioMie" class="form-control">
                                        <option value="">SIN POLÍTICA (DESCANSO)</option>
                                    </select>
                                </div>
                            </div>

                            <!-- Jueves -->
                            <div class="dia-row d-flex align-items-center gap-3 p-3 border-bottom">
                                <div class="dia-label" style="min-width: 100px; font-weight: 500; color: var(--primary);">
                                    <i class="fas fa-calendar-day" style="color: #ffeaa7;"></i> Jueves
                                </div>
                                <div class="dia-select flex-grow-1">
                                    <select id="idHorarioJue" class="form-control">
                                        <option value="">SIN POLÍTICA (DESCANSO)</option>
                                    </select>
                                </div>
                            </div>

                            <!-- Viernes -->
                            <div class="dia-row d-flex align-items-center gap-3 p-3 border-bottom">
                                <div class="dia-label" style="min-width: 100px; font-weight: 500; color: var(--primary);">
                                    <i class="fas fa-calendar-day" style="color: #dfe6e9;"></i> Viernes
                                </div>
                                <div class="dia-select flex-grow-1">
                                    <select id="idHorarioVie" class="form-control">
                                        <option value="">SIN POLÍTICA (DESCANSO)</option>
                                    </select>
                                </div>
                            </div>

                            <!-- Sábado -->
                            <div class="dia-row d-flex align-items-center gap-3 p-3">
                                <div class="dia-label" style="min-width: 100px; font-weight: 500; color: var(--primary);">
                                    <i class="fas fa-moon" style="color: #b2bec3;"></i> Sábado
                                </div>
                                <div class="dia-select flex-grow-1">
                                    <select id="idHorarioSab" class="form-control">
                                        <option value="">SIN POLÍTICA (DESCANSO)</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- BOTONES DE ACCIÓN -->
                    <div class="form-actions">
                        <button type="button" class="btn btn-secondary" onclick="window.cancelarEdicionTurno()">
                            <i class="fas fa-times"></i> Cancelar
                        </button>
                        <button type="button" class="btn btn-info" id="limpiarFormularioTurno">
                            <i class="fas fa-undo-alt"></i> Limpiar
                        </button>
                        <button type="button" class="btn btn-primary" id="btnGuardarTurno">
                            <i class="fas fa-save"></i> Guardar
                        </button>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<!-- Modal de confirmación para eliminar - VERSIÓN MEJORADA (como Puestos) -->
<div class="modal-custom" id="modalConfirmDeleteTurno" style="display: none;">
    <div class="modal-content-custom modal-delete-content">
        <div class="modal-delete-header">
            <div class="modal-delete-icon">
                <i class="fas fa-trash-alt"></i>
            </div>
            <h3>Eliminar Turno</h3>
        </div>
        <div class="modal-delete-body">
            <p>¿Está seguro que desea eliminar el turno?</p>
            <strong id="turnoEliminar" class="puesto-nombre"></strong>
            <p class="advertencia">⚠️ Esta acción no se puede deshacer.</p>
        </div>
        <div class="modal-delete-footer">
            <button type="button" class="btn btn-secondary" id="cancelarEliminarTurno">Cancelar</button>
            <button type="button" class="btn btn-danger" id="confirmarEliminarTurno">Eliminar</button>
        </div>
    </div>
</div>

<!-- Loading overlay -->
<div id="turnoLoading" class="loading-area" style="display: none;">
    <div class="loading-content">
        <div class="spinner-custom"></div>
        <p class="loading-text">Procesando...</p>
    </div>
</div>