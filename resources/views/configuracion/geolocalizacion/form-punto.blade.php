<template id="formPuntoGeograficoTemplate">
    <div class="form-container">
        <div class="form-card">
            <!-- Header -->
            <div class="card-header-global">
                <div class="card-header-content">
                    <div class="card-header-icon">
                        <i class="fas fa-map-pin"></i>
                    </div>
                    <div class="card-header-text">
                        <h2 id="tituloFormPunto">Nuevo Punto Geográfico</h2>
                        <p><i class="fas fa-info-circle"></i> Complete los datos del punto de acceso</p>
                    </div>
                </div>
                <button class="btn-back" onclick="volverAListaPuntos()">
                    <i class="fas fa-arrow-left"></i>
                    <span>Volver</span>
                </button>
            </div>

            <div class="card-body">
                <form id="formPuntoGeo">
                    <input type="hidden" id="editPuntoId" value="">
                    <input type="hidden" id="editAgrupacionId" value="">

                    <!-- Layout de 2 Columnas -->
                    <div class="geo-two-columns">
                        
                        <!-- COLUMNA IZQUIERDA: Formulario -->
                        <div class="geo-left-col">
                            
                            <!-- SECCIÓN: Datos del Punto -->
                            <div class="form-section">
                                <div class="form-section-title">
                                    <i class="fas fa-pen"></i> Datos del Punto
                                </div>
                                
                                <!-- Nombre del punto -->
                                <div class="form-group">
                                    <label><i class="fas fa-tag"></i> Nombre del punto <span class="required">*</span></label>
                                    <input type="text" id="editPuntoNombre" class="form-control" placeholder="Ej: Oficina Central" required>
                                </div>

                                <!-- Agrupación de referencia -->
                                <div class="form-group">
                                    <label><i class="fas fa-layer-group"></i> Agrupación asignada</label>
                                    <input type="text" id="referenciaAgrupacionNombre" class="form-control" readonly disabled>
                                    <small style="color: var(--text-muted);">
                                        <i class="fas fa-info-circle"></i> El punto se guardará en esta agrupación
                                    </small>
                                </div>

                                <!-- Radio de Cobertura -->
                                <div class="form-group">
                                    <label><i class="fas fa-arrows-alt-h"></i> Radio de Cobertura</label>
                                    <div class="geo-radio-compact">
                                        <input type="range" id="editPuntoRadioRange" min="10" max="1000" value="100" step="10">
                                        <input type="number" id="editPuntoRadio" class="form-control" value="100" min="10" max="1000">
                                        <span>metros</span>
                                    </div>
                                </div>
                            </div>

                            <!-- SECCIÓN: Buscar Dirección -->
                            <div class="form-section">
                                <div class="form-section-title">
                                    <i class="fas fa-search-location"></i> Buscar Dirección
                                </div>
                                <div class="form-group">
                                    <div class="geo-search-wrapper">
                                        <div class="input-with-icon geo-search-input">
                                            <i class="fas fa-map"></i>
                                            <input type="text" id="editPuntoDireccion" class="form-control" placeholder="Calle, colonia, código postal...">
                                        </div>
                                        <button type="button" class="btn btn-primary geo-search-btn" onclick="buscarDireccionPunto()">
                                            <i class="fas fa-search"></i> Buscar
                                        </button>
                                    </div>
                                    <small class="geo-map-hint">
                                        <i class="fas fa-info-circle"></i> Busque una dirección para ubicarla en el mapa
                                    </small>
                                </div>
                                <button type="button" class="btn btn-secondary" onclick="usarUbicacionActualPuntoCatalogo()" style="width: 100%; margin-top: 15px;">
                                    <i class="fas fa-location-arrow"></i> Usar mi ubicación actual
                                </button>
                            </div>
                        </div>

                        <!-- COLUMNA DERECHA: Mapa y Coordenadas -->
                        <div class="geo-right-col">
                            
                            <!-- Coordenadas -->
                            <div class="form-section">
                                <div class="form-section-title">
                                    <i class="fas fa-globe-americas"></i> Coordenadas GPS
                                </div>
                                <div class="form-group">
                                    <div class="geo-coords-inline">
                                        <div class="geo-coord-item">
                                            <div class="geo-coord-label">Latitud <span class="required">*</span></div>
                                            <input type="number" id="editPuntoLatitud" class="form-control" placeholder="19.432608" step="0.000001" min="-90" max="90" required>
                                        </div>
                                        <div class="geo-coord-item">
                                            <div class="geo-coord-label">Longitud <span class="required">*</span></div>
                                            <input type="number" id="editPuntoLongitud" class="form-control" placeholder="-99.133209" step="0.000001" min="-180" max="180" required>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <!-- SECCIÓN: Mapa -->
                            <div class="form-section" style="flex: 1; display: flex; flex-direction: column;">
                                <div class="form-section-title">
                                    <i class="fas fa-map"></i> Seleccionar en Mapa
                                </div>
                                <div class="form-group" style="flex: 1; display: flex; flex-direction: column;">
                                    <div id="mapaPuntoGeografico" class="geo-map-container" style="flex: 1; min-height: 300px;"></div>
                                    <small class="geo-map-hint">
                                        <i class="fas fa-hand-pointer"></i> Haz clic en el mapa o arrastra el marcador
                                    </small>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Botones -->
                    <div class="form-actions">
                        <button type="button" class="btn btn-secondary" onclick="volverAListaPuntos()">
                            <i class="fas fa-times"></i> Cancelar
                        </button>
                        <button type="button" class="btn btn-primary" onclick="guardarPuntoGeografico()">
                            <i class="fas fa-save"></i> Guardar Punto
                        </button>
                    </div>
                </form>
            </div>
        </div>
    </div>

    <!-- Loading -->
    <div id="formPuntoLoading" class="loading-area" style="display: none;">
        <div class="loading-content">
            <div class="spinner-custom"></div>
            <p class="loading-text">Procesando...</p>
        </div>
    </div>
</template>