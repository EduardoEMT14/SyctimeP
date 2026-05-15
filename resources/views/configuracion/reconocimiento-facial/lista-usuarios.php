<div class="reconocimiento-facial-container">
    <div class="form-card">
        <div class="card-header-global">
            <div class="card-header-content">
                <div class="card-header-icon">
                    <i class="fas fa-users-viewfinder"></i>
                </div>
                <div class="card-header-text">
                    <h2>Administración de Reconocimiento Facial</h2>
                    <p><i class="fas fa-face-smile"></i> Gestión de usuarios con registro facial</p>
                </div>
            </div>
            <button class="btn-back" onclick="window.goBackToAsistenciaGrid()">
                <i class="fas fa-arrow-left"></i>
                <span>Volver</span>
            </button>
        </div>

        <div class="card-body">
            <!-- Filtros de búsqueda -->
            <div class="filter-row" style="margin-bottom: 20px;">
                <div class="filter-group">
                    <label>Tipo de búsqueda</label>
                    <select class="form-control" id="tipoBusquedaFacial">
                        <option value="REGISTRADOS">✅ Usuarios con rostro registrado</option>
                        <option value="NO_REGISTRADOS">➕ Usuarios sin rostro registrado</option>
                        <option value="TODOS">📋 Todos los usuarios</option>
                        <option value="USUARIO">👤 Buscar por usuario específico</option>
                    </select>
                </div>

                <div class="filter-actions">
                    <button class="btn btn-primary" id="btnConsultarFacial">
                        <i class="fas fa-search"></i>
                        <span>Buscar</span>
                    </button>
                </div>
            </div>

            <!-- Filtro Usuarios -->
            <div id="filtrosUsuariosFacial" class="dynamic-filters" style="display: none;">
                <div class="filter-row">
                    <div class="filter-group expanded">
                        <label>Usuarios</label>
                        <div class="input-with-button">
                            <div id="usuariosSeleccionadosFacial" class="selected-items-display">
                                <span class="placeholder-text">Ningún usuario seleccionado</span>
                            </div>
                            <button type="button" class="btn btn-secondary" id="btnAbrirModalUsuariosFacial">
                                <i class="fas fa-user-plus"></i>
                                <span>Agregar</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
            <!-- Tabla de usuarios -->
            <div class="table-responsive">
                <table class="config-table" id="tablaUsuariosFacial">
                    <thead>
                        <tr>
                            <th>NOMBRE</th>
                            <th>NÚM. EMPLEADO</th>
                            <th>PUESTO</th>
                            <th>RECONOCIMIENTO</th>
                            <th>ESTADO</th>
                            <th>ACCIONES</th>
                        </tr>
                    </thead>
                    <tbody id="usuariosFacialData">
                        <tr>
                            <td colspan="7" class="text-center py-5">
                                <i class="fas fa-spinner fa-pulse fa-2x text-muted mb-3"></i>
                                <p class="text-muted">Seleccione una opción de búsqueda</p>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <!-- Paginación -->
            <div class="pagination-container" id="paginacionFacial" style="display: none;">
                <button class="btn-pagination" id="btnAnteriorFacial" onclick="paginaAnteriorFacial()">
                    <i class="fas fa-chevron-left"></i> Anterior
                </button>
                <span class="pagination-info" id="paginacionInfoFacial">Página 1 de 1</span>
                <button class="btn-pagination" id="btnSiguienteFacial" onclick="paginaSiguienteFacial()">
                    Siguiente <i class="fas fa-chevron-right"></i>
                </button>
            </div>
        </div>
    </div>
</div>

<!-- Modal para ver detalles del rostro -->
<div class="modal-custom" id="modalDetalleRostro">
    <div class="modal-content-custom" style="max-width: 500px;">
        <div class="modal-header-custom">
            <h3>Detalle del Registro Facial</h3>
            <button class="modal-close-custom" id="closeModalDetalleRostro">&times;</button>
        </div>
        <div class="modal-body-custom">
            <div class="detalle-rostro-container">
                <div class="detalle-foto">
                    <img id="detalleFotoRostro" src="" alt="Foto del rostro" style="width: 100%; border-radius: 10px;">
                </div>
                <div class="detalle-info" style="margin-top: 20px;">
                    <p><strong><i class="fas fa-user"></i> Nombre:</strong> <span id="detalleNombre"></span></p>
                    <p><strong><i class="fas fa-id-badge"></i> Núm. Empleado:</strong> <span id="detalleNumero"></span></p>
                    <p><strong><i class="fas fa-briefcase"></i> Puesto:</strong> <span id="detallePuesto"></span></p>
                    <p><strong><i class="fas fa-clock"></i> Turno:</strong> <span id="detalleTurno"></span></p>
                    <p><strong><i class="fas fa-calendar"></i> Fecha registro:</strong> <span id="detalleFecha"></span></p>
                    <p><strong><i class="fas fa-check-circle"></i> Reconocimiento Obligatorio:</strong> <span id="detalleObligatorio"></span></p>
                </div>
            </div>
        </div>
        <div class="modal-footer-custom">
            <button class="btn btn-danger" id="btnEliminarRostro" onclick="eliminarRostroUsuario()">
                <i class="fas fa-trash"></i> Eliminar registro
            </button>
            <button class="btn btn-secondary" id="closeModalDetalleRostroFooter">Cerrar</button>
        </div>
    </div>
</div>

<!-- Modal de Selección de Usuarios (con estilo agrupaciones y tus IDs) -->
<div id="modalSeleccionUsuarioFacial" class="modal-agrupaciones-overlay" style="display: none;">
    <div class="modal-agrupaciones-container">
        <div class="modal-agrupaciones-header">
            <h3><i class="fas fa-users"></i> Seleccionar Usuario</h3>
            <button class="modal-agrupaciones-close" id="closeModalSeleccionUsuarioFacial">
                <i class="fas fa-times"></i>
            </button>
        </div>

        <div class="modal-agrupaciones-body">
            <div class="modal-agrupaciones-search-wrapper">
                <i class="fas fa-search modal-agrupaciones-search-icon"></i>
                <input type="text" id="buscadorModalUsuariosFacial" class="modal-agrupaciones-search-input" placeholder="Buscar por nombre o número de empleado...">
            </div>

            <div class="modal-agrupaciones-table-wrapper">
                <table class="modal-agrupaciones-table">
                    <thead>
                        <tr>
                            <th>NÚM. EMPLEADO</th>
                            <th>NOMBRE COMPLETO</th>
                            <th style="width: 100px;">ACCIÓN</th>
                        </tr>
                    </thead>
                    <tbody id="listaModalUsuariosFacial">
                        <tr>
                            <td colspan="4" class="text-center py-4">
                                <div class="spinner-custom"></div>
                                Cargando empleados...
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>

            <!-- Paginación integrada -->
            <div id="paginacionUsuariosFacial" class="modal-agrupaciones-pagination"></div>
        </div>

        <div class="modal-agrupaciones-footer">
            <button class="modal-agrupaciones-btn modal-agrupaciones-btn-secondary" id="cerrarModalSeleccionUsuarioFacial">
                <i class="fas fa-times"></i> Cerrar
            </button>
        </div>
    </div>
</div>

<!-- Modal de confirmación para eliminar -->
<div class="modal-custom" id="modalConfirmDeleteRostro">
    <div class="modal-content-custom">
        <div class="modal-header-custom">
            <h3>Confirmar Eliminación</h3>
            <button class="modal-close-custom" id="closeModalDeleteRostro">&times;</button>
        </div>
        <div class="modal-body-custom">
            <p>¿Está seguro que desea eliminar el registro facial de <strong id="nombreRostroEliminar"></strong>?</p>
            <p class="text-muted small">El usuario ya no podrá usar reconocimiento facial para sus checadas.</p>
        </div>
        <div class="modal-footer-custom">
            <button class="btn btn-danger" id="confirmarEliminarRostro">Eliminar</button>
            <button class="btn btn-secondary" id="cancelarEliminarRostro">Cancelar</button>
        </div>
    </div>
</div>

<!-- Loading overlay -->
<div id="listaFacialLoading" class="loading-area" style="display: none;">
    <div class="loading-content">
        <div class="spinner-custom"></div>
        <p class="loading-text">Cargando usuarios...</p>
    </div>
</div>