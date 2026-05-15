<div class="form-container">
    <div class="form-card">
        <div class="card-header-global">
            <div class="card-header-content">
                <div class="card-header-icon" >
                    <i class="fas fa-layer-group"></i>
                </div>
                <div class="card-header-text">
                    <h2 id="tituloPagina">Nuevo Catálogo de Agrupación</h2>
                    <p>
                        <i class="fas fa-tags"></i>
                        <span id="subtituloPagina">Crear nuevo catálogo de agrupación</span>
                    </p>
                </div>
            </div>
            <button class="btn-back" id="volverTablaAgrupaciones">
                <i class="fas fa-arrow-left"></i>
                <span>Volver</span>
            </button>
        </div>

        <div class="card-body" style="padding: 20px;">
            <div id="formNuevaAgrupacion">
                @csrf

                <input type="hidden" id="idAgrupacion" name="idAgrupacion" value="">

                {{-- Nombre del catálogo --}}
                <div class="form-grid">
                    <div class="col-span-12">
                        <div class="form-group">
                            <label for="nombreCatalogo">Nombre del catálogo <span class="required">*</span></label>
                            <input type="text"
                                class="form-control"
                                autocomplete="off"
                                required
                                name="nombreCatalogo"
                                id="nombreCatalogo"
                                placeholder="Ingresa el nombre del catálogo"
                                value=""
                                onkeyup="this.value=this.value.toUpperCase();">
                        </div>
                    </div>
                </div>

                {{-- Gestión de agrupaciones --}}
                <div class="agrupaciones-management" style="margin-top: 30px;">
                    <h5 style="font-size: 14px; color: var(--primary); margin-bottom: 15px; display: flex; align-items: center; gap: 8px;">
                        <i class="fas fa-list"></i>
                        AGRUPACIONES DEL CATÁLOGO
                    </h5>

                    <div style="display: grid; grid-template-columns: 1fr 300px; gap: 30px;">
                        {{-- Tabla de agrupaciones agregadas --}}
                        <div style="background: var(--card-bg); border: 1px solid var(--border-color); border-radius: 12px; overflow: hidden;">
                            <div style="background: linear-gradient(90deg, rgba(var(--primary-rgb), 0.1), transparent); padding: 12px; border-bottom: 2px solid var(--primary);">
                                <h6 style="margin: 0; font-size: 13px; font-weight: 600; color: var(--primary);">AGRUPACIONES AGREGADAS</h6>
                            </div>

                            <div style="max-height: 300px; overflow-y: auto; background: var(--card-bg);">
                                <table style="width: 100%; border-collapse: collapse;">
                                    <thead style="background: var(--input-bg); position: sticky; top: 0; z-index: 1;">
                                        <tr>
                                            <th style="padding: 12px; text-align: center; font-size: 12px; font-weight: 600; color: var(--text-primary); border-bottom: 2px solid var(--primary);">CLAVE</th>
                                            <th style="padding: 12px; text-align: center; font-size: 12px; font-weight: 600; color: var(--text-primary); border-bottom: 2px solid var(--primary);">NOMBRE</th>
                                            <th style="padding: 12px; text-align: center; font-size: 12px; font-weight: 600; color: var(--text-primary); border-bottom: 2px solid var(--primary);" width="100">ACCIONES</th>
                                        </tr>
                                    </thead>
                                    <tbody id="tablaAgrupacionesBody">
                                        <tr id="empty-row">
                                            <td colspan="3" style="padding: 30px; text-align: center; color: var(--text-muted); background: var(--card-bg);">
                                                <i class="fas fa-list" style="font-size: 24px; margin-bottom: 10px; display: block; opacity: 0.5;"></i>
                                                No hay agrupaciones agregadas
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                            <!-- 
                            <div style="padding: 12px; border-top: 1px solid var(--border-color); display: flex; justify-content: flex-end; background: var(--input-bg);">
                                <button type="button" id="btnBorrarTodos" class="btn btn-danger" style="padding: 6px 16px; font-size: 12px; border-radius: 6px; display: flex; align-items: center; gap: 6px;">
                                    <i class="fas fa-trash"></i> Borrar todos
                                </button>
                            </div>
                            -->
                        </div>

                        {{-- Formulario para añadir agrupación --}}
                        <div style="background: var(--input-bg); border-radius: 12px; padding: 20px;">
                            <h6 style="font-size: 13px; margin: 0 0 15px 0; color: var(--primary); text-align: center;">AÑADIR AGRUPACIÓN</h6>

                            <div class="form-group" style="margin-bottom: 15px;">
                                <label for="claveAgrupacion" style="font-size: 12px; color: var(--text-secondary); margin-bottom: 4px; display: block;">Clave:</label>
                                <input type="text"
                                    id="claveAgrupacion"
                                    class="form-control"
                                    placeholder="Ingresa clave"
                                    style="width: 100%; height: 38px; border-radius: 8px; border: 1px solid var(--border-color); padding: 0 10px;"
                                    onkeyup="this.value=this.value.toUpperCase();">
                            </div>

                            <div class="form-group" style="margin-bottom: 15px;">
                                <label for="nombreAgrupacion" style="font-size: 12px; color: var(--text-secondary); margin-bottom: 4px; display: block;">Nombre:</label>
                                <input type="text"
                                    id="nombreAgrupacion"
                                    class="form-control"
                                    placeholder="Ingresa nombre"
                                    style="width: 100%; height: 38px; border-radius: 8px; border: 1px solid var(--border-color); padding: 0 10px;"
                                    onkeyup="this.value=this.value.toUpperCase();">
                            </div>

                            <div class="text-center">
                                <button type="button" id="btnAgregarAgrupacion" class="btn btn-warning">
                                    <i class="fas fa-plus"></i> Añadir agrupación
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {{-- Botones de acción --}}
                <div style="display: flex; gap: 12px; justify-content: flex-end; margin-top: 30px; padding-top: 20px; border-top: 1px solid var(--border-color);">
                    <button type="button" class="btn btn-secondary">
                        <i class="fas fa-times"></i> Cancelar
                    </button>
                    <button type="button" class="btn btn-info" id="limpiarFormulario">
                        <i class="fas fa-undo-alt"></i> Limpiar
                    </button>
                    <a href="#" class="btn btn-primary">
                        <i class="fas fa-save"></i> Guardar
                    </a>
                </div>
            </div>
        </div>
    </div>
</div>

<!-- Modal para editar elemento (más simple) -->
<div class="modal-custom" id="modalEditarElementoAgrupacion" style="display: none;">
    <div class="modal-content-custom" style="max-width: 450px;">
        <div class="modal-header-custom">
            <h3><i class="fas fa-pencil-alt"></i> Editar Elemento</h3>
            <button class="modal-close-custom" id="closeModalEditarElemento">&times;</button>
        </div>
        <div class="modal-body-custom">
            <div class="form-group mb-3">
                <label for="editClaveElemento">Clave <span class="required">*</span></label>
                <input type="text" id="editClaveElemento" class="form-control" placeholder="Ingrese la clave">
            </div>
            <div class="form-group mb-3">
                <label for="editNombreElemento">Nombre <span class="required">*</span></label>
                <input type="text" id="editNombreElemento" class="form-control" placeholder="Ingrese el nombre">
            </div>
        </div>
        <div class="modal-footer-custom">
            <button class="btn btn-secondary" id="cancelarEditarElemento">Cancelar</button>
            <button class="btn btn-primary" id="confirmarEditarElemento">Guardar</button>
        </div>
    </div>
</div>

<!-- Modal de confirmación para eliminar elemento -->
<div class="modal-custom" id="modalConfirmDeleteElementoAgrupacion" style="display: none;">
    <div class="modal-content-custom modal-delete-content">
        <div class="modal-delete-header">
            <div class="modal-delete-icon">
                <i class="fas fa-trash-alt"></i>
            </div>
            <h3>Eliminar Elemento</h3>
        </div>
        <div class="modal-delete-body">
            <p>¿Está seguro que desea eliminar el elemento?</p>
            <strong id="elementoEliminar" class="puesto-nombre"></strong>
            <p class="advertencia">⚠️ Esta acción no se puede deshacer.</p>
        </div>
        <div class="modal-delete-footer">
            <button type="button" class="btn btn-secondary" id="cancelarEliminarElemento">Cancelar</button>
            <button type="button" class="btn btn-danger" id="confirmarEliminarElemento">Eliminar</button>
        </div>
    </div>
</div>

<!-- Loading -->
<div id="nuevaAgrupacionLoading" class="loading-area" style="display: none;">
    <div class="loading-content" style="padding: 20px;">
        <div class="spinner-custom" style="width: 50px; height: 50px;"></div>
        <p class="loading-text" style="font-size: 13px; margin-top: 10px;">Guardando información...</p>
    </div>
</div>