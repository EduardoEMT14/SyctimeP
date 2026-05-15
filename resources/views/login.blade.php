<!DOCTYPE html>
<html lang="es">

<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1, user-scalable=no">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>Teem RH | Soluciones Integrales de Nómina</title>
    <link rel="shortcut icon" href="{{ asset('imagenes/favicon.png') }}">

    <!-- Estilos personalizados -->
    @vite(['resources/css/EstiloLogin.css'])
</head>

<body>
    <div class="particles-bg"></div>

    <div class="login-wrapper">
        <!-- Sección de Servicios con Carrusel Premium -->
        <div class="services-showcase">
            <div class="showcase-header">
                <span class="badge">Soluciones Integrales de Nómina y Contabilidad</span>
                <h1 class="showcase-title">
                    Transformamos la<br>
                    <span class="gradient-text">gestión de tu capital humano</span>
                </h1>
                <p class="showcase-subtitle">Más de 500 empresas confían en nuestra experiencia</p>
            </div>
            <div class="premium-carousel">
                <div class="carousel-container">
                    <div class="carousel-track">
                        <!-- Slide 1 - Maquila de Nómina -->
                        <div class="carousel-card">
                            <div class="card-bg" style="background-image: url('{{ asset('imagenes/BG2.png') }}')"></div>
                            <div class="card-content">
                                <div class="service-icon">
                                    <i class="fas fa-calculator"></i>
                                </div>
                                <h3>Maquila de Nómina</h3>
                                <p>Delega el cálculo, timbrado y dispersión de tu nómina. Optimiza tiempos, reduce costos.</p>
                                <div class="service-features">
                                    <span><i class="fas fa-check-circle"></i> Cálculo preciso</span>
                                    <span><i class="fas fa-check-circle"></i> Timbrado CFDI</span>
                                    <span><i class="fas fa-check-circle"></i> Dispersión bancaria</span>
                                </div>
                            </div>
                        </div>

                        <!-- Slide 2 - Servicio REPSE -->
                        <div class="carousel-card">
                            <div class="card-bg" style="background-image: url('{{ asset('imagenes/BG3.png') }}')"></div>
                            <div class="card-content">
                                <div class="service-icon">
                                    <i class="fas fa-handshake"></i>
                                </div>
                                <h3>Servicio REPSE</h3>
                                <p>Externaliza tu personal especializado con total cumplimiento legal, fiscal y laboral.</p>
                                <div class="service-features">
                                    <span><i class="fas fa-check-circle"></i> Responsabilidad legal</span>
                                    <span><i class="fas fa-check-circle"></i> Sectores registrados</span>
                                    <span><i class="fas fa-check-circle"></i> Cero riesgos</span>
                                </div>
                            </div>
                        </div>

                        <!-- Slide 3 - Sistema de Asistencia -->
                        <div class="carousel-card">
                            <div class="card-bg" style="background-image: url('{{ asset('imagenes/BG4.png') }}')"></div>
                            <div class="card-content">
                                <div class="service-icon">
                                    <i class="fas fa-clock"></i>
                                </div>
                                <h3>Control de Asistencia</h3>
                                <p>Monitorea en tiempo real los horarios de tu equipo con precisión legal.</p>
                                <div class="service-features">
                                    <span><i class="fas fa-check-circle"></i> Registro biométrico</span>
                                    <span><i class="fas fa-check-circle"></i> Reportes automáticos</span>
                                    <span><i class="fas fa-check-circle"></i> Alertas de retardos</span>
                                </div>
                            </div>
                        </div>

                        <!-- Slide 4 - Servicio Confronta -->
                        <div class="carousel-card">
                            <div class="card-bg" style="background-image: url('{{ asset('imagenes/BG5.png') }}')"></div>
                            <div class="card-content">
                                <div class="service-icon">
                                    <i class="fas fa-chart-line"></i>
                                </div>
                                <h3>Confronta SAT-IMSS</h3>
                                <p>Detecta inconsistencias y evita multas con nuestra herramienta de conciliación.</p>
                                <div class="service-features">
                                    <span><i class="fas fa-check-circle"></i> Análisis automático</span>
                                    <span><i class="fas fa-check-circle"></i> Reporte de discrepancias</span>
                                    <span><i class="fas fa-check-circle"></i> Prevención de multas</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="carousel-nav">
                        <button class="nav-btn prev-btn"><i class="fas fa-chevron-left"></i></button>
                        <div class="carousel-dots"></div>
                        <button class="nav-btn next-btn"><i class="fas fa-chevron-right"></i></button>
                    </div>
                </div>
            </div>

            <div class="stats-mini">
                <div class="stat-item">
                    <div class="stat-number">500+</div>
                    <div class="stat-label">Clientes Activos</div>
                </div>
                <div class="stat-divider"></div>
                <div class="stat-item">
                    <div class="stat-number">15+</div>
                    <div class="stat-label">Años de Experiencia</div>
                </div>
            </div>
        </div>

        <!-- Formulario de Login -->
        <div class="login-premium">
            <div class="login-card">
                <div class="login-header">
                    <img src="{{ asset('imagenes/logo.png') }}" alt="Teem RH" class="login-logo">
                    <h2>Bienvenido</h2>
                    <p>Accede a tu cuenta para gestionar tu empresa</p>
                </div>

                <form method="POST" action="{{ route('login') }}" id="loginForm" class="login-form">
                    @csrf

                    <!-- Usuario -->
                    <div class="form-group floating-group">
                        <div class="input-icon"><i class="fas fa-user"></i></div>
                        <input type="text" name="usuario" id="usuario" class="floating-input" placeholder=" " autocomplete="off" required>
                        <label for="usuario" class="floating-label">Usuario</label>
                    </div>

                    <!-- Contraseña -->
                    <div class="form-group floating-group">
                        <div class="input-icon"><i class="fas fa-lock"></i></div>
                        <input type="password" name="password" id="password" class="floating-input" placeholder=" " autocomplete="off" required>
                        <label for="password" class="floating-label">Contraseña</label>
                        <button type="button" class="toggle-password" id="togglePassword">
                            <i class="fas fa-eye"></i>
                        </button>
                    </div>

                    <div class="form-options">
                        <label class="checkbox-container">
                            <input type="checkbox" name="remember">
                            <span class="checkmark"></span>
                            Recordarme
                        </label>
                        <a href="#" onclick="abrirModalReset(); return false;" class="forgot-link">¿Olvidaste tu contraseña?</a>
                    </div>

                    <button type="submit" class="btn-login" id="btnIngreso">
                        <span>Ingresar</span>
                        <i class="fas fa-arrow-right"></i>
                    </button>
                </form>

                <div class="login-footer">
                    <p>¿Necesitas ayuda? <a href="#">Contáctanos</a></p>
                </div>
            </div>
        </div>
    </div>

    <!-- Modal de Restablecimiento -->
    <div id="miModalRestContra" class="mi-modal premium-modal">
        <div class="mi-modal-dialog">
            <div class="mi-modal-content">
                <div class="mi-modal-header">
                    <button type="button" class="close-btn" aria-label="Cerrar">&times;</button>
                    <div class="modal-icon"><i class="fas fa-key"></i></div>
                    <h2 class="modal-title">Restablecer Contraseña</h2>
                    <p class="modal-subtitle">Te enviaremos un enlace para crear una nueva</p>
                </div>
                <div class="mi-modal-body">
                    <form method="POST" id="formaRestContra">
                        @csrf
                        <div class="form-group floating-group">
                            <div class="input-icon"><i class="fas fa-user"></i></div>
                            <input type="text" class="floating-input" name="UserId" id="usuarioReset" placeholder=" " required>
                            <label for="usuarioReset" class="floating-label">Usuario registrado</label>
                        </div>
                    </form>
                </div>
                <div class="mi-modal-footer">
                    <button type="submit" form="formaRestContra" class="btn-modal btn-primary-modal" id="btnEnviarReset">
                        <span>Enviar instrucciones</span>
                        <i class="fas fa-paper-plane"></i>
                    </button>
                    <button type="button" class="btn-modal btn-secondary-modal" onclick="cerrarModalReset()">Cancelar</button>
                </div>
            </div>
        </div>
    </div>

    <!-- Script principal -->
    @vite(['resources/js/modules/auth/index.js'])
</body>

</html>