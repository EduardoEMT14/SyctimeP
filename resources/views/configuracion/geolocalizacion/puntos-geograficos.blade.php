<template id="puntosGeograficosTemplate">
    <div class="form-container">
        <div class="form-card">
            <!-- Header -->
            <div class="card-header-global">
                <div class="card-header-content">
                    <div class="card-header-icon">
                        <i class="fas fa-map-marked-alt"></i>
                    </div>
                    <div class="card-header-text">
                        <h2>Catálogo de Puntos Geográficos por Agrupación</h2>
                        <p><i class="fas fa-map-pin"></i> Administre los puntos de acceso y su asignación a agrupaciones</p>
                    </div>
                </div>
                <button class="btn-back" onclick="window.goBackToAsistenciaGrid()">
                    <i class="fas fa-arrow-left"></i>
                    <span>Volver</span>
                </button>
            </div>

            <div class="card-body">
                <!-- Barra de acciones -->
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
                    <div style="display: flex; gap: 10px; align-items: center;">
                        <button class="btn btn-secondary" onclick="abrirModalSeleccionarAgrupacion()">
                            <i class="fas fa-layer-group"></i>
                            <span id="btnAgrupacionTexto">Seleccionar Agrupación</span>
                        </button>
                        <span id="agrupacionSeleccionadaBadge" class="badge bg-info" style="display: none; align-items: center; gap: 8px; padding: 8px 12px;">
                            <span id="agrupacionSeleccionadaTexto"></span>
                            <i class="fas fa-times" onclick="limpiarAgrupacionSeleccionada()" style="cursor: pointer; margin-left: 4px;"></i>
                        </span>
                    </div>
                    <button class="btn btn-primary" id="btnNuevoPunto" onclick="abrirFormularioNuevoPuntoCatalogo()" disabled>
                        <i class="fas fa-plus"></i>
                        <span>Nuevo Punto</span>
                    </button>
                </div>

                <!-- Tabla de Puntos -->
                <div class="table-responsive">
                    <table class="config-table" id="tablaPuntosGeograficos">
                        <thead>
                            <tr>
                                <th>NOMBRE DEL PUNTO</th>
                                <th>COORDENADAS</th>
                                <th>RADIO</th>
                                <th>ACCIONES</th>
                            </tr>
                        </thead>
                        <tbody id="puntosGeograficosData">
                            <tr>
                                <td colspan="4" class="text-center py-4 text-muted">
                                    <i class="fas fa-layer-group" style="font-size: 24px; opacity: 0.5; margin-bottom: 8px; display: block;"></i>
                                    Seleccione una agrupación para ver sus puntos
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>

    <!-- Loading -->
    <div id="puntosGeograficosLoading" class="loading-area" style="display: none;">
        <div class="loading-content">
            <div class="spinner-custom"></div>
            <p class="loading-text">Cargando puntos geográficos...</p>
        </div>
    </div>
</template>

<!-- Modal Seleccionar Agrupación -->
<template id="modalSeleccionarAgrupacionTemplate">
    <div class="modal-custom" id="modalSeleccionarAgrupacion" style="display: flex;">
        <div class="modal-content-custom" style="max-width: 500px;">
            <div class="modal-header-custom">
                <h5><i class="fas fa-layer-group"></i> Seleccionar Agrupación</h5>
                <button class="modal-close-custom" onclick="cerrarModalAgrupacion()">&times;</button>
            </div>
            <div class="modal-body-custom">
                <div class="form-group">
                    <div class="input-with-icon">
                        <i class="fas fa-search"></i>
                        <input type="text" id="buscarAgrupacionInput" class="form-control" placeholder="Buscar agrupación...">
                    </div>
                </div>
                <div style="max-height: 350px; overflow-y: auto;">
                    <div id="listaAgrupacionesRadio">
                        <!-- Se llena dinámicamente -->
                        <div class="text-center py-4 text-muted">
                            <div class="spinner-custom" style="width: 30px; height: 30px; margin: 0 auto 10px;"></div>
                            Cargando agrupaciones...
                        </div>
                    </div>
                </div>
            </div>
            <div class="modal-footer-custom">
                <button class="btn btn-secondary" onclick="cerrarModalAgrupacion()">Cancelar</button>
                <button class="btn btn-primary" onclick="confirmarSeleccionAgrupacion()">
                    <i class="fas fa-check"></i> Ver Puntos
                </button>
            </div>
        </div>
    </div>
    <div class="modal-overlay" onclick="cerrarModalAgrupacion()"></div>
</template>

<!-- Modal Confirmar Eliminación -->
<template id="modalEliminarPuntoTemplate">
    <div class="modal-custom" id="modalEliminarPunto" style="display: flex;">
        <div class="modal-content-custom modal-delete-content">
            <div class="modal-delete-header">
                <div class="modal-delete-icon">
                    <i class="fas fa-trash-alt"></i>
                </div>
                <h3>Eliminar Punto Geográfico</h3>
            </div>
            <div class="modal-delete-body">
                <p>¿Está seguro que desea eliminar este punto?</p>
                <strong id="puntoEliminarNombre" class="puesto-nombre"></strong>
                <p class="advertencia">⚠️ Esta acción no se puede deshacer.</p>
            </div>
            <div class="modal-delete-footer">
                <button type="button" class="btn btn-secondary" onclick="cerrarModalEliminarPunto()">Cancelar</button>
                <button type="button" class="btn btn-danger" id="confirmarEliminarPunto">Eliminar</button>
            </div>
        </div>
    </div>
    <div class="modal-overlay" onclick="cerrarModalEliminarPunto()"></div>
</template>