<div class="form-container">
    <div class="form-card">
        <!-- Cabecera de configuración -->
        <div class="card-header-global" style="background: linear-gradient(135deg, #096893 0%, #0a7ab3 100%);">
            <div class="card-header-content">
                <div class="card-header-icon" style="width: 80px; height: 80px; background: rgba(255,255,255,0.2); border-radius: 50%; display: flex; align-items: center; justify-content: center;">
                    <i class="fas fa-cog" style="font-size: 40px; color: white;"></i>
                </div>
                <div class="card-header-text">
                    <h2 style="color: white; margin: 0;">Configuración de Usuario</h2>
                    <p style="color: rgba(255,255,255,0.9); margin: 5px 0 0 0;">
                        <i class="fas fa-sliders-h"></i> Personaliza tu experiencia
                    </p>
                </div>
            </div>
        </div>

        <!-- Pestañas de configuración -->
        <div style="display: flex; gap: 10px; margin: 20px 20px 0 20px; border-bottom: 2px solid #e9ecef;">
            <button id="btn-dashboard-config" class="tab-btn active" data-tab="dashboard"
                style="padding: 12px 24px; border: none; background: none; cursor: pointer; 
                           border-bottom: 3px solid #096893; color: #096893; font-weight: 600;
                           font-size: 14px; transition: all 0.3s;">
                <i class="fas fa-chart-pie"></i> Dashboard
            </button>
            <button id="btn-notificaciones-config" class="tab-btn" data-tab="notificaciones"
                style="padding: 12px 24px; border: none; background: none; cursor: pointer; 
                           color: #6c757d; font-weight: 500; font-size: 14px; transition: all 0.3s;">
                <i class="fas fa-bell"></i> Notificaciones
            </button>
        </div>

        <!-- Contenido de pestañas -->
        <div class="card-body" style="padding: 24px;">
            <!-- Pestaña: Configuración del Dashboard -->
            <div class="tab-pane active" id="tab-dashboard-config">
                <form id="formConfigDashboard">
                    @csrf

                    <!-- Sección: Gráficas -->
                    <div class="section-header" style="margin-bottom: 20px;">
                        <div class="section-icon" style="background: #e3f2fd; color: #096893;">
                            <i class="fas fa-chart-line"></i>
                        </div>
                        <h5 class="section-title" style="color: #2c3e50;">GRÁFICAS DEL DASHBOARD</h5>
                    </div>

                    <!-- Grid de 3 columnas para gráficas -->
                    <div class="config-grid" id="grid-graficas" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 20px; margin-bottom: 30px;">
                    </div>

                    <!-- Sección: Cards del Dashboard -->
                    <div class="section-header" style="margin: 30px 0 20px;">
                        <div class="section-icon" style="background: #e8f5e9; color: #28a745;">
                            <i class="fas fa-credit-card"></i>
                        </div>
                        <h5 class="section-title" style="color: #2c3e50;">CARDS DE INFORMACIÓN</h5>
                    </div>

                    <!-- Grid de 4 columnas para cards -->
                    <div class="config-grid" id="grid-cards" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 15px; margin-bottom: 30px;">

                    </div>
                    <!-- Sección: Anuncios -->
                    <div class="section-header" style="margin: 30px 0 20px;">
                        <div class="section-icon" style="background: #fff3e0; color: #fd7e14;">
                            <i class="fas fa-bullhorn"></i>
                        </div>
                        <h5 class="section-title" style="color: #2c3e50;">ANUNCIOS</h5>
                    </div>

                    <div style="background: #f8f9fa; border-radius: 12px; padding: 20px; margin-bottom: 30px;">
                        <div style="display: flex; align-items: center; gap: 20px; flex-wrap: wrap;">
                            <label style="display: flex; align-items: center; gap: 8px; cursor: pointer;">
                                <input type="checkbox" checked>
                                <span>Mostrar anuncios generales</span>
                            </label>
                            <label style="display: flex; align-items: center; gap: 8px; cursor: pointer;">
                                <input type="checkbox" checked>
                                <span>Mostrar anuncios importantes</span>
                            </label>
                            <label style="display: flex; align-items: center; gap: 8px; cursor: pointer;">
                                <input type="checkbox">
                                <span>Mostrar promociones</span>
                            </label>
                        </div>
                    </div>
                </form>
            </div>

            <!-- Pestaña: Configuración de Notificaciones -->
            <div class="tab-pane" id="tab-notificaciones-config" style="display: none;">
                <form id="formConfigNotificaciones">
                    @csrf

                    <!-- Sección: Canales de Notificación -->
                    <div class="section-header" style="margin-bottom: 20px;">
                        <div class="section-icon" style="background: #e3f2fd; color: #096893;">
                            <i class="fas fa-bell"></i>
                        </div>
                        <h5 class="section-title" style="color: #2c3e50;">CANALES DE NOTIFICACIÓN</h5>
                    </div>

                    <div class="config-grid" style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 20px; margin-bottom: 30px;">
                        <!-- Tarjeta: Correo Electrónico -->
                        <div class="config-card" style="background: white; border: 1px solid #e9ecef; border-radius: 12px; padding: 20px;">
                            <div style="display: flex; align-items: center; margin-bottom: 20px;">
                                <div style="width: 50px; height: 50px; background: #096893; border-radius: 12px; display: flex; align-items: center; justify-content: center; margin-right: 15px;">
                                    <i class="fas fa-envelope" style="color: white; font-size: 24px;"></i>
                                </div>
                                <div>
                                    <h6 style="margin: 0; font-size: 18px; font-weight: 600; color: #2c3e50;">Correo Electrónico</h6>
                                    <small style="color: #6c757d;">{{ session('email', 'usuario@empresa.com') }}</small>
                                </div>
                            </div>

                            <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 15px;">
                                <span style="color: #495057;">Activar notificaciones por correo</span>
                                <label class="switch">
                                    <input type="checkbox" checked>
                                    <span class="slider"></span>
                                </label>
                            </div>

                            <div style="background: #f8f9fa; border-radius: 8px; padding: 15px;">
                                <p style="margin: 0 0 10px 0; color: #495057; font-weight: 500;">Notificaciones a recibir:</p>
                                <div style="display: flex; flex-direction: column; gap: 8px;">
                                    <label style="display: flex; align-items: center; gap: 8px; cursor: pointer;">
                                        <input type="checkbox" checked> Alertas de incidencias
                                    </label>
                                    <label style="display: flex; align-items: center; gap: 8px; cursor: pointer;">
                                        <input type="checkbox" checked> Reportes generados
                                    </label>
                                    <label style="display: flex; align-items: center; gap: 8px; cursor: pointer;">
                                        <input type="checkbox" checked> Cambios en configuración
                                    </label>
                                    <label style="display: flex; align-items: center; gap: 8px; cursor: pointer;">
                                        <input type="checkbox"> Recordatorios
                                    </label>
                                    <label style="display: flex; align-items: center; gap: 8px; cursor: pointer;">
                                        <input type="checkbox"> Anuncios del sistema
                                    </label>
                                </div>
                            </div>
                        </div>

                        <!-- Tarjeta: WhatsApp -->
                        <div class="config-card" style="background: white; border: 1px solid #e9ecef; border-radius: 12px; padding: 20px;">
                            <div style="display: flex; align-items: center; margin-bottom: 20px;">
                                <div style="width: 50px; height: 50px; background: #25D366; border-radius: 12px; display: flex; align-items: center; justify-content: center; margin-right: 15px;">
                                    <i class="fab fa-whatsapp" style="color: white; font-size: 28px;"></i>
                                </div>
                                <div>
                                    <h6 style="margin: 0; font-size: 18px; font-weight: 600; color: #2c3e50;">WhatsApp</h6>
                                    <small style="color: #6c757d;">+52 123 456 7890</small>
                                </div>
                            </div>

                            <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 15px;">
                                <span style="color: #495057;">Activar notificaciones por WhatsApp</span>
                                <label class="switch">
                                    <input type="checkbox">
                                    <span class="slider"></span>
                                </label>
                            </div>

                            <div style="background: #f8f9fa; border-radius: 8px; padding: 15px;">
                                <p style="margin: 0 0 10px 0; color: #495057; font-weight: 500;">Notificaciones a recibir:</p>
                                <div style="display: flex; flex-direction: column; gap: 8px;">
                                    <label style="display: flex; align-items: center; gap: 8px; cursor: pointer;">
                                        <input type="checkbox"> Alertas de incidencias
                                    </label>
                                    <label style="display: flex; align-items: center; gap: 8px; cursor: pointer;">
                                        <input type="checkbox"> Reportes generados
                                    </label>
                                    <label style="display: flex; align-items: center; gap: 8px; cursor: pointer;">
                                        <input type="checkbox"> Cambios en configuración
                                    </label>
                                    <label style="display: flex; align-items: center; gap: 8px; cursor: pointer;">
                                        <input type="checkbox"> Recordatorios
                                    </label>
                                    <label style="display: flex; align-items: center; gap: 8px; cursor: pointer;">
                                        <input type="checkbox"> Anuncios del sistema
                                    </label>
                                </div>
                            </div>
                        </div>

                        <!-- Tarjeta: Anuncios (In-App) -->
                        <div class="config-card" style="background: white; border: 1px solid #e9ecef; border-radius: 12px; padding: 20px;">
                            <div style="display: flex; align-items: center; margin-bottom: 20px;">
                                <div style="width: 50px; height: 50px; background: #fd7e14; border-radius: 12px; display: flex; align-items: center; justify-content: center; margin-right: 15px;">
                                    <i class="fas fa-bullhorn" style="color: white; font-size: 24px;"></i>
                                </div>
                                <div>
                                    <h6 style="margin: 0; font-size: 18px; font-weight: 600; color: #2c3e50;">Anuncios In-App</h6>
                                    <small style="color: #6c757d;">Notificaciones dentro del sistema</small>
                                </div>
                            </div>

                            <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 15px;">
                                <span style="color: #495057;">Activar anuncios en el sistema</span>
                                <label class="switch">
                                    <input type="checkbox" checked>
                                    <span class="slider"></span>
                                </label>
                            </div>

                            <div style="background: #f8f9fa; border-radius: 8px; padding: 15px;">
                                <p style="margin: 0 0 10px 0; color: #495057; font-weight: 500;">Preferencias de visualización:</p>
                                <div style="display: flex; flex-direction: column; gap: 8px;">
                                    <label style="display: flex; align-items: center; gap: 8px; cursor: pointer;">
                                        <input type="checkbox" checked> Pop-ups emergentes
                                    </label>
                                    <label style="display: flex; align-items: center; gap: 8px; cursor: pointer;">
                                        <input type="checkbox" checked> Notificaciones en barra
                                    </label>
                                    <label style="display: flex; align-items: center; gap: 8px; cursor: pointer;">
                                        <input type="checkbox" checked> Badge en campana
                                    </label>
                                    <label style="display: flex; align-items: center; gap: 8px; cursor: pointer;">
                                        <input type="checkbox"> Sonido al recibir
                                    </label>
                                </div>
                            </div>
                        </div>
                    </div>

                    <!-- Sección: Preferencias Generales de Notificaciones -->
                    <div class="section-header" style="margin: 30px 0 20px;">
                        <div class="section-icon" style="background: #e8f5e9; color: #28a745;">
                            <i class="fas fa-sliders-h"></i>
                        </div>
                        <h5 class="section-title" style="color: #2c3e50;">PREFERENCIAS GENERALES</h5>
                    </div>

                    <div style="background: #f8f9fa; border-radius: 12px; padding: 20px;">
                        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 15px;">
                            <div>
                                <label style="display: block; margin-bottom: 8px; color: #495057; font-weight: 500;">Frecuencia de resumen</label>
                                <select class="form-select" style="width: 100%; padding: 8px 12px; border: 1px solid #ced4da; border-radius: 8px;">
                                    <option value="tiempo-real">Tiempo real</option>
                                    <option value="cada-hora" selected>Cada hora</option>
                                    <option value="diario">Resumen diario</option>
                                    <option value="semanal">Resumen semanal</option>
                                </select>
                            </div>

                            <div>
                                <label style="display: block; margin-bottom: 8px; color: #495057; font-weight: 500;">Horario de notificaciones</label>
                                <select class="form-select" style="width: 100%; padding: 8px 12px; border: 1px solid #ced4da; border-radius: 8px;">
                                    <option value="siempre">Siempre (24/7)</option>
                                    <option value="laboral" selected>Solo horario laboral</option>
                                    <option value="personalizado">Personalizado</option>
                                </select>
                            </div>

                            <div>
                                <label style="display: block; margin-bottom: 8px; color: #495057; font-weight: 500;">No molestar</label>
                                <select class="form-select" style="width: 100%; padding: 8px 12px; border: 1px solid #ced4da; border-radius: 8px;">
                                    <option value="desactivado">Desactivado</option>
                                    <option value="22-06" selected>22:00 - 06:00</option>
                                    <option value="personalizado">Personalizar</option>
                                </select>
                            </div>
                        </div>
                    </div>
                </form>
            </div>
        </div>

        <!-- Botones de acción -->
        <div style="padding: 20px; border-top: 1px solid #dee2e6; display: flex; justify-content: flex-end; gap: 10px;">
            <button type="button" class="btn btn-secondary" onclick="cancelarConfiguracion()">
                <i class="fas fa-times"></i> Cancelar
            </button>
            <button type="button" class="btn btn-primary" onclick="guardarConfiguracion()">
                <i class="fas fa-save"></i> Guardar Cambios
            </button>
        </div>
    </div>
</div>

<div id="configLoading" class="loading-area" style="display: none;">
    <div class="loading-content">
        <div class="spinner-custom"></div>
        <p class="loading-text">Cargando configuración...</p>
    </div>
</div>