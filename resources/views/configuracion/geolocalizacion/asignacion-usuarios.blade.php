<template id="asignacionGeolocalizacionTemplate">
    <div class="form-container">
        <div class="form-card">
            <!-- Header -->
            <div class="card-header-global">
                <div class="card-header-content">
                    <div class="card-header-icon">
                        <i class="fas fa-map-marked-alt"></i>
                    </div>
                    <div class="card-header-text">
                        <h2>Geolocalización por Usuario</h2>
                        <p><i class="fas fa-street-view"></i> Configure las zonas de acceso permitido para cada empleado</p>
                    </div>
                </div>
                <button class="btn-back" id="btnVolverAsignacionTabla">
                    <i class="fas fa-arrow-left"></i>
                    <span>Volver</span>
                </button>
            </div>

            <div class="card-body">
                <!-- Panel de Filtros -->
                <div class="filters-panel">
                    <div class="filters-header">
                        <i class="fas fa-sliders-h"></i>
                        <h3>Filtros de búsqueda</h3>
                    </div>

                    <div class="filters-grid">
                        <div class="filter-row">
                            <div class="filter-group">
                                <label>Tipo de búsqueda</label>
                                <select class="form-control" id="tipoBusquedaGeo">
                                    <option value="0">Selecciona una opción</option>
                                    <option value="usuarios">👥 Por usuarios</option>
                                    <option value="TODOS">📋 Todos los usuarios</option>
                                    <option value="REGISTRADOS">✅ Usuarios con zonas asignadas</option>
                                    <option value="NO_REGISTRADOS">➕ Usuarios sin zonas asignadas</option>
                                </select>
                            </div>

                            <div class="filter-actions">
                                <button class="btn btn-primary" id="btnConsultarGeo">
                                    <i class="fas fa-search"></i>
                                    <span>Buscar</span>
                                </button>
                            </div>
                        </div>

                        <!-- Filtro Usuarios -->
                        <div id="filtrosUsuariosGeo" class="dynamic-filters" style="display: none;">
                            <div class="filter-row">
                                <div class="filter-group expanded">
                                    <label>Usuarios</label>
                                    <div class="input-with-button">
                                        <div id="usuariosSeleccionadosGeo" class="selected-items-display">
                                            <span class="placeholder-text">Ningún usuario seleccionado</span>
                                        </div>
                                        <button type="button" class="btn btn-secondary" id="btnAbrirModalUsuariosGeo">
                                            <i class="fas fa-user-plus"></i>
                                            <span>Agregar</span>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Tabla de resultados -->
                <div class="table-responsive">
                    <table class="config-table" id="tablaUsuariosGeo">
                        <thead>
                            <tr>
                                <th>NÚM. EMPLEADO</th>
                                <th>NOMBRE</th>
                                <th>PUESTO</th>
                                <th>CONFIGURACIÓN DE ACCESO</th>
                                <th>ACCIONES</th>
                            </tr>
                        </thead>
                        <tbody id="usuariosGeoData">
                            <tr>
                                <td colspan="5" class="py-4 text-muted" style="text-align: center;">
                                    <i class="fas fa-search" style="font-size: 24px; opacity: 0.5; margin-bottom: 8px; display: block; text-align: center; width: 100%;"></i>
                                    Seleccione un filtro para buscar usuarios
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    </div>
    <!-- Modal de Selección de Usuarios -->
    <div id="modalUsuariosGeo" class="modal-custom" style="display: none;">
        <div class="modal-content-custom" style="max-width: 650px;">
            <div class="modal-header-custom">
                <h5 class="modal-title"><i class="fas fa-users"></i> Seleccionar Usuario</h5>
                <button type="button" class="modal-close-custom" id="closeModalUsuariosGeoBtn">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="modal-body-custom" style="padding: 0; display: flex; flex-direction: column; flex: 1; overflow: hidden;">
                <div style="padding: 20px 24px;">
                    <div class="form-group mb-0">
                        <label>Buscar usuario</label>
                        <div class="input-with-icon">
                            <i class="fas fa-search"></i>
                            <input type="text" id="buscadorModalUsuariosGeo" class="form-control" placeholder="Nombre o número de empleado...">
                        </div>
                    </div>
                </div>
                <div style="overflow-y: auto; flex: 1; padding: 0 24px; min-height: 0;">
                    <table class="config-table" style="width: 100%;">
                        <thead style="position: sticky; top: 0; background: var(--card-bg); z-index: 10;">
                            <tr>
                                <th>USUARIO</th>
                                <th>NOMBRE COMPLETO</th>
                                <th style="width: 80px;">ACCIÓN</th>
                            </tr>
                        </thead>
                        <tbody id="listaModalUsuariosGeo">
                            <tr>
                                <td colspan="3" class="text-center py-4">Cargando...</td>
                            </tr>
                        </tbody>
                    </table>
                </div>
                <div id="paginacionUsuariosGeo" style="padding: 16px 24px; border-top: 1px solid var(--border-color);"></div>
            </div>
            <div class="modal-footer-custom">
                <button class="btn btn-secondary" id="cerrarModalUsuariosGeoBtn"><i class="fas fa-times"></i> Cerrar</button>
            </div>
        </div>
    </div>
</template>

<template id="editarGeolocalizacionTemplate">
    <div class="form-container">
        <div class="form-card">
            <!-- Header -->
            <div class="card-header-global">
                <div class="card-header-content">
                    <div class="card-header-icon">
                        <i class="fas fa-user-edit"></i>
                    </div>
                    <div class="card-header-text">
                        <h2>Configurar Acceso - <span id="nombreUsuarioEditGeo"></span></h2>
                        <p><i class="fas fa-map-pin"></i> Defina desde dónde puede iniciar sesión este empleado</p>
                    </div>
                </div>
                <button class="btn-back" id="btnVolverEdicionTabla">
                    <i class="fas fa-arrow-left"></i>
                    <span>Volver</span>
                </button>
            </div>

            <div class="card-body">
                <form id="formEdicionGeo">
                    <input type="hidden" id="editUsuarioIdGeo" value="">

                    <!-- Información del empleado -->
                    <div class="form-section">
                        <div class="form-section-title">
                            <i class="fas fa-user"></i> Información del Empleado
                        </div>

                        <div class="form-grid grid-cols-2">
                            <div class="form-group">
                                <label>Número de Empleado</label>
                                <input type="text" id="infoNumeroEmpleadoGeo" class="form-control" readonly disabled>
                            </div>
                            <div class="form-group">
                                <label>Puesto</label>
                                <input type="text" id="infoPuestoGeo" class="form-control" readonly disabled>
                            </div>
                        </div>
                    </div>

                    <!-- Permisos de Acceso -->
                    <div class="form-section">
                        <div class="form-section-title">
                            <i class="fas fa-shield-alt"></i> Permisos de Acceso
                        </div>

                        <div class="config-item">
                            <div class="config-item-header">
                                <div class="config-item-title">
                                    <div class="config-item-icon">
                                        <i class="fas fa-globe-americas"></i>
                                    </div>
                                    <span class="config-item-text">Acceso libre (cualquier ubicación)</span>
                                </div>
                                <label class="switch">
                                    <input type="checkbox" id="chkAccesoLibre">
                                    <span class="slider"></span>
                                </label>
                            </div>
                            <small style="color: var(--text-muted); display: block; margin-top: 8px; padding-left: 52px;">
                                Si está activado, el usuario podrá acceder desde cualquier ubicación sin restricciones
                            </small>
                        </div>
                    </div>

                    <!-- Zonas Permitidas -->
                    <div id="seccionZonasGeo" class="form-section">
                        <div class="form-section-title">
                            <i class="fas fa-map-marked-alt"></i> Zonas Permitidas
                        </div>

                        <!-- Puntos de Agrupaciones (solo lectura) -->
                        <div class="form-group">
                            <label><i class="fas fa-layer-group"></i> Puntos por Agrupaciones</label>
                            <div id="puntosAgrupacionesUsuario" class="selected-items-container" style="margin-bottom: 15px;">
                                <div class="selected-items-empty">Ningún punto de agrupación asignado</div>
                            </div>
                        </div>

                        <!-- Puntos Específicos del Usuario -->
                        <div class="form-group">
                            <label><i class="fas fa-map-pin"></i> Puntos Específicos del Usuario</label>
                            <div style="margin-bottom: 10px;">
                                <button type="button" class="btn btn-secondary btn-sm" id="btnAgregarPuntoEspecifico">
                                    <i class="fas fa-plus"></i> Agregar Punto Específico
                                </button>
                            </div>
                            <div class="table-responsive">
                                <table class="config-table">
                                    <thead>
                                        <tr>
                                            <th>NOMBRE</th>
                                            <th>COORDENADAS</th>
                                            <th>RADIO</th>
                                            <th style="width: 100px;">ACCIONES</th>
                                        </tr>
                                    </thead>
                                    <tbody id="puntosEspecificosEdicionGeo">
                                        <tr>
                                            <td colspan="4" class="text-center py-3 text-muted">No hay puntos específicos</td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>

                    <!-- Botones -->
                    <div class="form-actions">
                        <button type="button" class="btn btn-secondary" id="btnCancelarEdicionGeo">
                            <i class="fas fa-times"></i> Cancelar
                        </button>
                        <button type="button" class="btn btn-primary" id="btnGuardarConfiguracionGeo">
                            <i class="fas fa-save"></i> Guardar Configuración
                        </button>
                    </div>
                </form>
            </div>
        </div>
    </div>
</template>

<template id="nuevoPuntoUsuarioTemplate">
    <div class="form-container">
        <div class="form-card">
            <div class="card-header-global">
                <div class="card-header-content">
                    <div class="card-header-icon">
                        <i class="fas fa-map-pin"></i>
                    </div>
                    <div class="card-header-text">
                        <h2 id="tituloNuevoPuntoUsuario">Nuevo Punto Específico</h2>
                        <p><i class="fas fa-user"></i> Punto personalizado para: <span id="nombreUsuarioPunto"></span></p>
                    </div>
                </div>
                <button class="btn-back" id="btnVolverPuntoEdicion">
                    <i class="fas fa-arrow-left"></i>
                    <span>Volver</span>
                </button>
            </div>

            <div class="card-body">
                <form id="formNuevoPuntoUsuario">
                    <input type="hidden" id="editPuntoUsuarioId" value="">
                    <input type="hidden" id="editUsuarioIdPunto" value="">

                    <!-- Layout de 2 Columnas -->
                    <div class="geo-two-columns">
                        <div class="geo-left-col">
                            <div class="form-section">
                                <div class="form-section-title">
                                    <i class="fas fa-pen"></i> Datos del Punto
                                </div>

                                <div class="form-group">
                                    <label><i class="fas fa-tag"></i> Nombre del punto</label>
                                    <input type="text" id="editPuntoUsuarioNombre" class="form-control" placeholder="Ej: Casa del empleado">
                                </div>

                                <div class="form-group">
                                    <label><i class="fas fa-home"></i> Dirección del empleado</label>
                                    <input type="text" id="direccionEmpleadoTexto" class="form-control" readonly>
                                </div>

                                <div class="form-group">
                                    <label><i class="fas fa-arrows-alt-h"></i> Radio de Cobertura</label>
                                    <div class="geo-radio-compact">
                                        <input type="range" id="editPuntoUsuarioRadioRange" min="10" max="1000" value="100" step="10">
                                        <input type="number" id="editPuntoUsuarioRadio" class="form-control" value="100" min="10" max="1000">
                                        <span>metros</span>
                                    </div>
                                </div>
                            </div>

                            <div class="form-section">
                                <div class="form-section-title">
                                    <i class="fas fa-search-location"></i> Buscar Dirección
                                </div>
                                <div class="form-group">
                                    <div class="geo-search-wrapper">
                                        <div class="input-with-icon geo-search-input">
                                            <i class="fas fa-map"></i>
                                            <input type="text" id="editPuntoUsuarioDireccion" class="form-control" placeholder="Calle, colonia, código postal...">
                                        </div>
                                        <button type="button" class="btn btn-primary geo-search-btn" id="btnBuscarDireccionPunto">
                                            <i class="fas fa-search"></i> Buscar
                                        </button>
                                    </div>
                                </div>

                                <button type="button" class="btn btn-primary" id="btnUsarDireccionEmpleado" style="width: 100%;">
                                    <i class="fas fa-home"></i> Usar dirección del empleado
                                </button>
                                <button type="button" class="btn btn-secondary" id="btnUsarUbicacionActual" style="width: 100%; margin-top: 15px;">
                                    <i class="fas fa-location-arrow"></i> Usar mi ubicación actual
                                </button>
                            </div>
                        </div>

                        <div class="geo-right-col">
                            <div class="form-section">
                                <div class="form-section-title">
                                    <i class="fas fa-globe-americas"></i> Coordenadas GPS
                                </div>
                                <div class="form-group">
                                    <div class="geo-coords-inline">
                                        <div class="geo-coord-item">
                                            <div class="geo-coord-label">Latitud <span class="required">*</span></div>
                                            <input type="number" id="editPuntoUsuarioLat" class="form-control" placeholder="19.432608" step="0.000001" required>
                                        </div>
                                        <div class="geo-coord-item">
                                            <div class="geo-coord-label">Longitud <span class="required">*</span></div>
                                            <input type="number" id="editPuntoUsuarioLon" class="form-control" placeholder="-99.133209" step="0.000001" required>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div class="form-section">
                                <div class="form-section-title">
                                    <i class="fas fa-map"></i> Seleccionar en Mapa
                                </div>
                                <div class="form-group">
                                    <div id="mapaPuntoUsuarioGeo" class="geo-map-container" style="min-height: 300px;"></div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="form-actions">
                        <button type="button" class="btn btn-secondary" id="btnCancelarPuntoUsuario">
                            <i class="fas fa-times"></i> Cancelar
                        </button>
                        <button type="button" class="btn btn-primary" id="btnGuardarPuntoUsuario">
                            <i class="fas fa-save"></i> Guardar Punto
                        </button>
                    </div>
                </form>
            </div>
        </div>
    </div>

    <div id="formPuntoUsuarioLoading" class="loading-area" style="display: none;">
        <div class="loading-content">
            <div class="spinner-custom"></div>
            <p class="loading-text">Procesando...</p>
        </div>
    </div>
</template>