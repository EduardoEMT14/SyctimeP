<div class="form-container">
    <div class="form-card">
        <!-- Header con gradiente -->
        <div class="card-header-global">
            <div class="card-header-content">
                <div class="card-header-icon">
                    <i class="fas fa-briefcase"></i>
                </div>
                <div class="card-header-text">
                    <h2 id="tituloPaginaPuesto">Nuevo Puesto</h2>
                    <p>
                        <i class="fas fa-sitemap"></i>
                        <span id="subtituloPaginaPuesto">Complete los datos del puesto</span>
                    </p>
                </div>
            </div>
            <button class="btn-back" id="backToPuestosFromTemplate" onclick="window.volverATablaPuestos()" type="button">
                <i class="fas fa-arrow-left"></i>
                <span>Volver</span>
            </button>
        </div>

        <div class="card-body">
            <div id="formNuevoPuesto">
                @csrf
                <input type="hidden" id="idPuesto" name="idPuesto" value="0">

                <!-- SECCIÓN 1: INFORMACIÓN BÁSICA -->
                <div class="form-section">
                    <h4 class="form-section-title">
                        <i class="fas fa-info-circle"></i>
                        INFORMACIÓN BÁSICA
                    </h4>

                    <div class="form-grid">
                        <div class="form-group">
                            <label for="clavePuesto">
                                Clave <span class="required">*</span>
                            </label>
                            <input type="text"
                                class="form-control"
                                id="clavePuesto"
                                placeholder="Ej: AN-1"
                                value=""
                                onkeyup="this.value=this.value.toUpperCase();">
                        </div>

                        <div class="form-group">
                            <label for="nombrePuesto">
                                Nombre del puesto <span class="required">*</span>
                            </label>
                            <input type="text"
                                class="form-control"
                                id="nombrePuesto"
                                placeholder="Ej: ANALISTA"
                                value=""
                                onkeyup="this.value=this.value.toUpperCase();">
                        </div>
                    </div>
                </div>

                <!-- SECCIÓN 2: PUESTO JEFE -->
                <div class="form-section">
                    <h4 class="form-section-title">
                        <i class="fas fa-user-tie"></i>
                        PUESTO JEFE (OPCIONAL)
                    </h4>

                    <div class="d-flex gap-2 align-items-center flex-wrap">
                        <select id="puestoJefe" class="form-control w-auto" style="min-width: 300px;">
                            <option value="0">SIN JEFE</option>
                            <!-- Opciones cargadas vía AJAX -->
                        </select>
                        <button type="button" class="btn btn-warning" onclick="window.abrirModalBusquedaJefe()">
                            <i class="fas fa-search"></i> Buscar jefe
                        </button>
                        <button type="button" class="btn btn-outline-secondary" onclick="window.seleccionarSinJefe()">
                            <i class="fas fa-times"></i> Sin jefe
                        </button>
                    </div>

                    <!-- Mostrar el nombre del jefe seleccionado -->
                    <div id="jefeSeleccionadoInfo" class="mt-2 small text-muted">
                        <span id="jefeSeleccionadoTexto"></span>
                    </div>
                </div>

                <!-- SECCIÓN 3: AGRUPACIONES -->
                <div class="form-section">
                    <h4 class="form-section-title">
                        <i class="fas fa-layer-group"></i>
                        AGRUPACIONES
                    </h4>

                    <div class="mb-3">
                        <button type="button" class="btn btn-primary" onclick="window.abrirModalAgrupacionesPuestos()">
                            <i class="fas fa-layer-group"></i> Seleccionar Agrupaciones
                        </button>
                    </div>

                    <!-- Contenedor para mostrar las agrupaciones seleccionadas -->
                    <div id="agrupacionesSeleccionadasPuestosContainer" class="seleccion-container" style="min-height: 60px;">
                        <div class="seleccion-empty">No hay agrupaciones seleccionadas</div>
                    </div>
                </div>

                <!-- BOTONES DE ACCIÓN -->
                <div class="form-actions">
                    <button type="button" class="btn btn-secondary" onclick="window.volverATablaPuestos()">
                        <i class="fas fa-times"></i> Cancelar
                    </button>
                    <button type="button" class="btn btn-info" id="limpiarFormularioPuesto">
                        <i class="fas fa-undo-alt"></i> Limpiar
                    </button>
                    <button type="button" class="btn btn-primary" id="btnGuardarPuesto">
                        <i class="fas fa-save"></i> Guardar
                    </button>
                </div>
            </div>
        </div>
    </div>
</div>

<!-- Loading -->
<div id="puestoLoading" class="loading-area" style="display: none;">
    <div class="loading-content">
        <div class="spinner-custom"></div>
        <p class="loading-text">Procesando...</p>
    </div>
</div>

<!-- MODAL DE BÚSQUEDA DE PUESTO JEFE -->
<div class="modal-custom" id="modalBusquedaPuestoJefe" style="display: none;">
    <div class="modal-content-custom">
        <div class="modal-header-custom">
            <h3><i class="fas fa-user-tie"></i> Seleccionar Puesto Jefe</h3>
            <button class="modal-close-custom" onclick="window.cerrarModalBusquedaJefe()" type="button">&times;</button>
        </div>

        <div class="modal-body-custom" style="overflow: visible;">
            <!-- BUSCADOR -->
            <div class="form-group mb-3">
                <div class="input-with-icon">
                    <i class="fas fa-search"></i>
                    <input type="text"
                        id="buscadorPuestosJefes"
                        class="form-control"
                        placeholder="Buscar por clave o nombre..."
                        onkeyup="window.filtrarPuestosJefes()"
                        autocomplete="off">
                </div>
            </div>

            <!-- CONTADOR DE RESULTADOS -->
            <div class="seleccion-info mb-3">
                <span class="seleccion-badge" id="contadorPuestosJefes">
                    <i class="fas fa-list"></i> Cargando...
                </span>
            </div>

            <!-- TABLA -->
            <div class="table-responsive" style="max-height: 300px; overflow-y: auto; overflow-x: hidden;">
                <table class="config-table" style="width: 100% !important; min-width: 0 !important; table-layout: fixed;">
                    <thead>
                        <tr>
                            <th style="width: 25%;">CLAVE</th>
                            <th style="width: 50%;">NOMBRE</th>
                            <th style="width: 25%;" class="text-center">ACCIÓN</th>
                        </tr>
                    </thead>
                    <tbody id="puestosJefes-data">
                    </tbody>
                </table>
            </div>
        </div>

        <div class="modal-footer-custom">
            <button class="btn btn-secondary" onclick="window.cerrarModalBusquedaJefe()">
                <i class="fas fa-times"></i> Cerrar
            </button>
            <button class="btn btn-warning" onclick="window.seleccionarSinJefe()">
                <i class="fas fa-user-slash"></i> Sin jefe
            </button>
        </div>
    </div>
</div>

<!-- MODAL DE AGRUPACIONES PARA PUESTOS (SELECTS) -->
<div class="modal-custom" id="modalAgrupacionesPuestos" style="display: none;">
    <div class="modal-content-custom" style="max-width: 700px;">
        <div class="modal-header-custom">
            <h3>Seleccionar Agrupaciones</h3>
            <button class="modal-close-custom" id="closeModalAgrupacionesPuestos">&times;</button>
        </div>
        <div class="modal-body-custom">
            <div class="form-group mb-3">
                <div class="input-with-icon">
                    <i class="fas fa-search"></i>
                    <input type="text" id="buscadorAgrupacionesPuestos" class="form-control" placeholder="Buscar agrupación...">
                </div>
            </div>
            <div id="modalAgrupacionesPuestosContainer" class="form-grid"></div>
        </div>
        <div class="modal-footer-custom">
            <button class="btn btn-primary" id="aceptarAgrupacionesPuestos">Aceptar</button>
            <button class="btn btn-secondary" id="cancelarAgrupacionesPuestos">Cancelar</button>
        </div>
    </div>
</div>