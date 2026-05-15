<div class="form-container">
    <div class="form-card">
        <div class="card-header-global">
            <div class="card-header-content">
                <div class="card-header-icon">
                    <i class="fas fa-face-smile"></i>
                </div>
                <div class="card-header-text">
                    <h2>Registro de Rostro</h2>
                    <p>Registro facial para reconocimiento en checadas</p>
                </div>
            </div>
            <button class="btn-back" onclick="window.goBackToAsistenciaGrid()">
                <i class="fas fa-arrow-left"></i> Volver
            </button>
        </div>

        <div class="card-body">
            <!-- Layout de 2 columnas como en geolocalización -->
            <div class="geo-two-columns">
                <!-- Columna Izquierda -->
                <div class="geo-left-col">
                    <div class="form-section">
                        <div class="form-section-title">
                            <i class="fas fa-user"></i> Selección de Empleado
                        </div>
                        <div class="form-group">
                            <div class="input-with-button">
                                <div id="empleadoDisplayFacial" class="selected-items-display">
                                    <span class="placeholder-text">Ningún empleado seleccionado</span>
                                </div>
                                <button type="button" class="btn btn-secondary" id="btnAbrirModalEmpleadoFacial">
                                    <i class="fas fa-user-plus"></i> Seleccionar
                                </button>
                            </div>
                        </div>
                    </div>

                    <div id="infoEmpleadoFacial" class="form-section" style="display: none;">
                        <div class="form-section-title">
                            <i class="fas fa-id-card"></i> Datos del Empleado
                        </div>
                        <div class="empleado-info-card">
                            <div class="empleado-avatar">
                                <i class="fas fa-user-circle"></i>
                            </div>
                            <div class="empleado-detalles">
                                <h3 id="empleadoNombreFacial">-</h3>
                                <div class="empleado-meta">
                                    <span class="meta-item">
                                        <i class="fas fa-id-badge"></i>
                                        <strong>Número:</strong> <span id="empleadoNumeroFacial">-</span>
                                    </span>
                                    <span class="meta-item">
                                        <i class="fas fa-briefcase"></i>
                                        <strong>Puesto:</strong> <span id="empleadoPuestoFacial">-</span>
                                    </span>
                                </div>
                            </div>
                        </div>
                        <div class="empleado-estado">
                            <span id="estadoFacialBadge" class="estado-badge sin-registro">
                                <i class="fas fa-circle"></i> Sin registro facial
                            </span>
                        </div>
                    </div>

                    <div id="btnIniciarFacial" style="display: none; margin-top: 15px;">
                        <button class="btn btn-primary" style="width: 100%;" onclick="iniciarRegistroFacial()">
                            <i class="fas fa-play"></i> Iniciar Registro Facial
                        </button>
                    </div>
                </div>

                <!-- Columna Derecha - Cámara -->
                <div class="geo-right-col">
                    <div class="form-section">
                        <div class="form-section-title">
                            <i class="fas fa-video"></i> Captura de Rostro
                            <span class="badge badge-info" id="progresoFacialBadge" style="display: none;">Progreso: 0%</span>
                        </div>

                        <div class="camara-facial-moderno">
                            <div class="camara-wrapper">
                                <div id="camaraPlaceholderFacial" class="camara-placeholder-moderno">
                                    <div class="placeholder-content">
                                        <div class="placeholder-animation">
                                            <i class="fas fa-camera"></i>
                                        </div>
                                        <h4>Cámara lista</h4>
                                        <p>Seleccione un empleado para comenzar el registro facial</p>
                                    </div>
                                </div>
                                <video id="videoFacial" class="camara-video-moderno" style="display: none;" autoplay muted playsinline></video>
                                <canvas id="canvasFacial" style="display: none;"></canvas>
                                <div id="camaraOverlayFacial" class="camara-overlay-moderno" style="display: none;">
                                    <div class="guia-rostro">
                                        <div class="circulo-guia"></div>
                                        <p class="texto-guia" id="guiaTextoFacial">Coloca tu rostro dentro del círculo</p>
                                    </div>
                                </div>
                                <button id="cerrarCamaraBtn" class="btn-cerrar-camara" style="display: none;" onclick="detenerCamaraFacial()">
                                    <i class="fas fa-times"></i>
                                </button>
                            </div>

                            <div id="progresoContainerFacial" class="progreso-facial" style="display: none;">
                                <div class="progreso-bar-container">
                                    <div id="progresoBarFacial" class="progreso-bar"></div>
                                </div>
                                <span id="progresoTextoFacial" class="progreso-texto">0%</span>
                            </div>

                            <div id="camaraControlsFacial" class="camara-controls-moderno" style="display: none;">
                                <div id="estadoCamaraFacial" class="estado-camara-moderno">
                                    <i class="fas fa-spinner fa-pulse"></i>
                                    <span>Selecciona un empleado para comenzar</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</div>

<div class="modal-agrupaciones-overlay" id="modalEmpleadosFacial" style="display: none;">
    <div class="modal-agrupaciones-container" style="max-width: 700px;">
        <div class="modal-agrupaciones-header">
            <h3><i class="fas fa-users"></i> Seleccionar Empleado</h3>
            <button class="modal-agrupaciones-close" id="closeModalEmpleadosFacialBtn">
                <i class="fas fa-times"></i>
            </button>
        </div>
        <div class="modal-agrupaciones-body">
            <div class="modal-agrupaciones-search-wrapper">
                <i class="fas fa-search modal-agrupaciones-search-icon"></i>
                <input type="text" id="buscadorEmpleadosFacial" class="modal-agrupaciones-search-input" placeholder="Buscar por nombre o número de empleado...">
            </div>
            <div class="modal-agrupaciones-table-wrapper">
                <table class="modal-agrupaciones-table">
                    <thead>
                        <tr>
                            <th>USUARIO</th>
                            <th>NOMBRE COMPLETO</th>
                            <th style="width: 100px;">ACCIÓN</th>
                        </tr>
                    </thead>
                    <tbody id="tablaEmpleadosFacial">
                        <tr>
                            <td colspan="3" class="text-center py-4">Cargando...</td>
                            <td style="display: none;"></td>
                            <td style="display: none;"></td>
                        </tr>
                    </tbody>
                </table>
            </div>
            <!-- Paginación -->
            <div id="paginacionEmpleadosFacial" class="paginacion-facial" style="display: none;">
                <div class="paginacion-info">
                    Mostrando <span id="paginacionDesde">0</span> - <span id="paginacionHasta">0</span> de <span id="paginacionTotal">0</span> empleados
                </div>
                <div class="paginacion-botones">
                    <button class="btn-paginacion" id="btnPaginaAnterior" onclick="paginaAnteriorEmpleados()">
                        <i class="fas fa-chevron-left"></i> Anterior
                    </button>
                    <span class="paginacion-actual" id="paginacionActual">Página 1</span>
                    <button class="btn-paginacion" id="btnPaginaSiguiente" onclick="paginaSiguienteEmpleados()">
                        Siguiente <i class="fas fa-chevron-right"></i>
                    </button>
                </div>
            </div>
        </div>
        <div class="modal-agrupaciones-footer">
            <button class="modal-agrupaciones-btn modal-agrupaciones-btn-secondary" id="cancelarEmpleadosFacialBtn">Cancelar</button>
        </div>
    </div>
</div>