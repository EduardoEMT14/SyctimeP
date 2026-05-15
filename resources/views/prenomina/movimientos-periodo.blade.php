<div class="movimientos-periodo-container">
    <div class="d-flex justify-content-between align-items-center mb-4">
        <div class="section-header">
            <div class="section-icon">
                <i class="fas fa-exchange-alt"></i>
            </div>
            <h5 class="section-title">MOVIMIENTOS DE PERIODOS ABIERTOS</h5>
        </div>
    </div>

    <hr class="divider">

    <!-- Formulario de selección -->
    <div class="filtros-card mb-4">
        <form method="post" name="frm" id="formMovimientos" enctype="multipart/form-data" autocomplete="off">
            @csrf

            <div class="form-grid">
                <div class="col-span-3">
                    <div class="form-group">
                        <label>Razón Social:</label>
                        <select name="rs" id="rs" class="form-control">
                            <option value="0">Selecciona una razón social</option>
                            <option value="1">EMPRESA ABC S.A. DE C.V.</option>
                            <option value="2">EMPRESA XYZ S.A. DE C.V.</option>
                        </select>
                    </div>
                </div>

                <div class="col-span-3">
                    <div class="form-group">
                        <label>Tipo Nómina de Pago:</label>
                        <select name="NomPag" id="NomPag" class="form-control" disabled>
                            <option value="0">Selecciona</option>
                            <option value="M">Mensual</option>
                            <option value="C">Catorcenal</option>
                            <option value="Q">Quincenal</option>
                            <option value="S">Semanal</option>
                        </select>
                    </div>
                </div>

                <div class="col-span-3">
                    <div class="form-group">
                        <label>Tipo Nómina de Proceso:</label>
                        <select name="NomPro" id="NomPro" class="form-control" disabled>
                            <option value="0">Selecciona</option>
                            <option value="O">Ordinaria</option>
                            <option value="S">Simulación de Finiquito</option>
                            <option value="F">Finiquito</option>
                            <option value="P">PTU</option>
                            <option value="A">Aguinaldo</option>
                        </select>
                    </div>
                </div>

                <div class="col-span-3">
                    <div class="form-group">
                        <label>Periodo:</label>
                        <select name="NomPer" id="NomPer" class="form-control" disabled>
                            <option value="0">Selecciona</option>
                            <option value="23">(23) 01/12/2025 - 15/12/2025</option>
                            <option value="24">(24) 16/12/2025 - 31/12/2025</option>
                            <option value="25">(25) 01/01/2026 - 15/01/2026</option>
                            <option value="26">(26) 16/01/2026 - 31/01/2026</option>
                        </select>
                    </div>
                </div>
            </div>

            <div class="form-grid mt-3">
                <div class="col-span-8">
                    <div class="form-group">
                        <label>Empleado:</label>
                        <div class="input-group">
                            <select name="Individual" id="Individual" class="form-control" disabled>
                                <option value="0">Selecciona un empleado</option>
                                <!-- Se cargarán vía AJAX -->
                            </select>
                            <button type="button" class="btn btn-warning" id="btnBuscarPersona" disabled>
                                <i class="fas fa-search"></i>
                            </button>
                        </div>
                    </div>
                </div>

                <div class="col-span-4 d-flex align-items-end">
                    <button type="button" class="btn btn-info btn-lg w-100" id="btnBuscar" disabled>
                        <i class="fas fa-search"></i> Buscar
                    </button>
                </div>
            </div>
        </form>
    </div>

    <!-- Resultados de la búsqueda -->
    <div id="Resultado" class="resultados-card" style="display: none;">
        <div class="section-header mb-3">
            <div class="section-icon" style="background: #28a745;">
                <i class="fas fa-calculator"></i>
            </div>
            <h5 class="section-title">RESULTADOS DEL PERIODO</h5>
        </div>

        <div class="filtros-card">
            <div class="table-responsive">
                <table class="table" id="tablaResultados">
                    <thead>
                        <tr>
                            <th style="color: var(--primary);">CONCEPTO</th>
                            <th style="color: var(--primary);">PERCEPCIÓN</th>
                            <th style="color: var(--primary);">DEDUCCIÓN</th>
                            <th style="color: var(--primary);">DATO</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <th style="font-weight: 600;">Sueldo</th>
                            <td class="text-success fw-bold">$10,000.00</td>
                            <td class="text-muted">-</td>
                            <td class="text-center">15</td>
                        </tr>
                        <tr>
                            <th style="font-weight: 600;">Bono Puntualidad</th>
                            <td class="text-success fw-bold">$1,500.00</td>
                            <td class="text-muted">-</td>
                            <td class="text-center">-</td>
                        </tr>
                        <tr>
                            <th style="font-weight: 600;">Falta Injustificada</th>
                            <td class="text-muted">-</td>
                            <td class="text-danger fw-bold">$666.67</td>
                            <td class="text-center">-1</td>
                        </tr>
                        <tr>
                            <th style="font-weight: 600;">Impuesto Sobre la Renta</th>
                            <td class="text-muted">-</td>
                            <td class="text-danger fw-bold">$1,200.00</td>
                            <td class="text-center">-</td>
                        </tr>
                    </tbody>
                    <tfoot class="table-light">
                        <tr>
                            <th style="color: var(--primary);"><i>SubTotales</i></th>
                            <td class="fw-bold">$11,500.00</td>
                            <td class="fw-bold">$1,866.67</td>
                            <td class="text-center fw-bold">14</td>
                        </tr>
                        <tr>
                            <th style="color: var(--primary); font-size: 1.1rem;"><b>Neto a Pagar</b></th>
                            <td colspan="2" class="text-center">
                                <span class="badge bg-success" style="font-size: 1.2rem; padding: 0.5rem 1.5rem;">
                                    $9,633.33
                                </span>
                            </td>
                            <td class="text-center">
                                <span class="badge bg-info" style="font-size: 1.2rem; padding: 0.5rem 1.5rem;">
                                    14 días
                                </span>
                            </td>
                        </tr>
                    </tfoot>
                </table>
            </div>

            <div class="form-actions mt-4">
                <button type="button" class="btn btn-success" onclick="exportarResultadosPeriodo()">
                    <i class="fas fa-file-excel"></i> Exportar a Excel
                </button>
                <button type="button" class="btn btn-primary" onclick="window.print()">
                    <i class="fas fa-print"></i> Imprimir
                </button>
                <button type="button" class="btn btn-secondary" onclick="ocultarResultados()">
                    <i class="fas fa-times"></i> Cerrar
                </button>
            </div>
        </div>
    </div>

    <!-- Área de carga -->
    <div id="loadingArea" class="loading-area" style="display: none;">
        <div class="loading-content">
            <img src="{{ asset('imagenes/carga.gif') }}" alt="Cargando..." style="height: 100px; width: 250px;">
            <p class="mt-3 text-primary">Buscando movimientos del periodo...</p>
        </div>
    </div>
</div>

<!-- Modal de búsqueda de persona -->
<div class="modal" id="BusquedaPersona">
    <div class="modal-content modal-lg">
        <div class="modal-header">
            <h3>Selecciona una persona</h3>
            <button class="modal-close" id="closeModalPersona">&times;</button>
        </div>
        <div class="modal-body">
            <div class="filtros-card mb-3">
                <div class="filtros-grid">
                    <div class="filtro-group">
                        <input type="text" id="buscarPersonaModal" class="filtro-input" placeholder="Buscar por usuario o nombre...">
                    </div>
                    <button type="button" class="btn btn-primary" id="btnBuscarModal">
                        <i class="fas fa-search"></i> Buscar
                    </button>
                </div>
            </div>

            <div class="table-responsive">
                <table class="table" id="tablaBusquedaPersona">
                    <thead>
                        <tr>
                            <th style="text-align: center;">USUARIO</th>
                            <th style="text-align: center;">NOMBRE</th>
                            <th style="text-align: center;">ACCIÓN</th>
                        </tr>
                    </thead>
                    <tbody id="personas-modal-data">
                        <!-- Se llenará con los datos del servidor -->
                    </tbody>
                </table>
            </div>
        </div>
        <div class="modal-footer">
            <button class="btn btn-secondary" id="cerrarModalPersona">Cerrar</button>
        </div>
    </div>
</div>