<div class="dispositivos-container">
    <div class="form-card">
        <div class="card-header-global">
            <div class="card-header-content">
                <div class="card-header-icon">
                    <i class="fas fa-network-wired"></i>
                </div>
                <div class="card-header-text">
                    <h2>Administrar Dispositivos</h2>
                    <p><i class="fas fa-ip"></i> Configuración de direcciones IP y dispositivos</p>
                </div>
            </div>
            <button class="btn-back" onclick="window.goBackToAsistenciaGrid()">
                <i class="fas fa-arrow-left"></i>
                <span>Volver</span>
            </button>
        </div>

        <div class="card-body">
            <!-- Barra de herramientas con exportación -->
            <div class="d-flex justify-content-between align-items-center mb-3">
                <div class="btn-group" role="group">
                    <button type="button" class="btn btn-success btn-sm" onclick="exportToExcel('#tablaDispositivos', 'Dispositivos', 'Catálogo de Dispositivos')">
                        <i class="fas fa-file-excel me-1"></i> Excel
                    </button>
                    <button type="button" class="btn btn-danger btn-sm" onclick="exportToPDF('#tablaDispositivos', 'Catálogo de Dispositivos', 'dispositivos')">
                        <i class="fas fa-file-pdf me-1"></i> PDF
                    </button>
                </div>
                <a href="#" class="btn-nuevo" id="btnNuevoDispositivo">
                    <i class="fas fa-plus"></i> Nuevo Dispositivo
                </a>
            </div>

            <!-- Tabla de Dispositivos -->
            <div class="table-responsive">
                <table class="config-table" id="tablaDispositivos">
                    <thead>
                        <tr>
                            <th>NOMBRE</th>
                            <th>DESCRIPCIÓN</th>
                            <th>DIRECCIÓN IP</th>
                            <th>ACCIONES</th>
                    </thead>
                    <tbody id="dispositivos-data">
                        <tr>
                            <td colspan="4" class="text-center py-5">
                                <i class="fas fa-network-wired fa-3x text-muted mb-3"></i>
                                <p class="text-muted">Cargando dispositivos...</p>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
    </div>
</div>

<!-- Template para Nuevo/Editar Dispositivo -->
<template id="nuevoDispositivoTemplate">
    <div class="form-container">
        <div class="form-card">
            <div class="card-header-global">
                <div class="card-header-content">
                    <div class="card-header-icon">
                        <i class="fas fa-network-wired"></i>
                    </div>
                    <div class="card-header-text">
                        <h2 id="tituloPagina">Nuevo Dispositivo</h2>
                        <p>
                            <i class="fas fa-ip"></i>
                            <span id="subtituloPagina">Complete los datos del dispositivo</span>
                        </p>
                    </div>
                </div>
                <button class="btn-back" id="backToDispositivosFromTemplate" onclick="window.cancelarEdicionDispositivo()">
                    <i class="fas fa-arrow-left"></i>
                    <span>Volver</span>
                </button>
            </div>

            <div class="card-body">
                <div id="formNuevoDispositivo">
                    @csrf
                    <input type="hidden" id="idDispositivo" name="idDispositivo" value="0">

                    <!-- SECCIÓN: INFORMACIÓN DEL DISPOSITIVO -->
                    <div class="form-section">
                        <h4 class="form-section-title">
                            <i class="fas fa-info-circle"></i>
                            INFORMACIÓN DEL DISPOSITIVO
                        </h4>

                        <div class="form-group">
                            <label for="nombreDispositivo">
                                Nombre <span class="required">*</span>
                            </label>
                            <input type="text"
                                class="form-control"
                                id="nombreDispositivo"
                                name="nombreDispositivo"
                                placeholder="Ej: CHECADOR ENTRADA"
                                value=""
                                onkeyup="this.value=this.value.toUpperCase();">
                        </div>

                        <div class="form-group">
                            <label for="descripcion">
                                Descripción
                            </label>
                            <input type="text"
                                class="form-control"
                                id="descripcion"
                                name="descripcion"
                                placeholder="Ej: DISPOSITIVO DE ENTRADA PRINCIPAL"
                                value="">
                        </div>

                        <div class="form-group">
                            <label for="ip">
                                Dirección IP <span class="required">*</span>
                            </label>
                            <input type="text"
                                class="form-control"
                                id="ip"
                                name="ip"
                                placeholder="Ej: 192.168.1.100"
                                value=""
                                style="font-family: monospace;">
                            <small class="form-text text-muted">
                                <i class="fas fa-info-circle"></i> Formato: xxx.xxx.xxx.xxx
                            </small>
                        </div>
                    </div>

                    <!-- BOTONES DE ACCIÓN -->
                    <div class="form-actions">
                        <button type="button" class="btn btn-secondary" onclick="window.cancelarEdicionDispositivo()">
                            <i class="fas fa-times"></i> Cancelar
                        </button>
                        <button type="button" class="btn btn-info" id="limpiarFormularioDispositivo">
                            <i class="fas fa-undo-alt"></i> Limpiar
                        </button>
                        <button type="button" class="btn btn-primary" id="btnGuardarDispositivo">
                            <i class="fas fa-save"></i> Guardar
                        </button>
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<!-- Modal de confirmación para eliminar -->
<div class="modal-custom" id="modalConfirmDeleteDispositivo">
    <div class="modal-content-custom">
        <div class="modal-header-custom">
            <h3>Confirmar Eliminación</h3>
            <button class="modal-close-custom" id="closeModalDeleteDispositivo">&times;</button>
        </div>
        <div class="modal-body-custom">
            <p>¿Está seguro que desea eliminar el dispositivo: <strong id="dispositivoEliminar"></strong>?</p>
            <p class="text-muted small">Esta acción no se puede deshacer.</p>
        </div>
        <div class="modal-footer-custom">
            <button class="btn btn-danger" id="confirmarEliminarDispositivo">Eliminar</button>
            <button class="btn btn-secondary" id="cancelarEliminarDispositivo">Cancelar</button>
        </div>
    </div>
</div>

<!-- Loading overlay -->
<div id="dispositivoLoading" class="loading-area" style="display: none;">
    <div class="loading-content">
        <div class="spinner-custom"></div>
        <p class="loading-text">Procesando...</p>
    </div>
</div>