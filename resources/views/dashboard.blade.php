<!DOCTYPE html>
<html lang="es">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <meta name="micro-token" content="{{ session('Token_JWT') }}">
    <meta name="user-type" content="{{ session('tipoUsuario') }}">
    <meta name="user-id" content="{{ session('IdUsuario') }}">
    <meta name="session-start" content="{{ session('tiempo') }}">
    <meta name="session-expires" content="{{ session('TE', 7200) }}">
    <title>TeemTH - Dashboard</title>
    <link rel="shortcut icon" href="{{ asset('imagenes/favicon.png') }}">

    @vite(['resources/css/app.css', 'resources/js/app.js'])
</head>

<body>
    <div class="dashboard-container">
        <aside class="sidebar" id="sidebar">
            <div class="sidebar-header">
                <img src="{{ asset('imagenes/logo.png') }}" alt="TeemRH" class="sidebar-logo">
                <button class="sidebar-toggle" id="sidebarToggle">
                    <i class="fas fa-bars"></i>
                </button>
            </div>
            <nav class="sidebar-nav">
                <!-- 1. INICIO -->
                <div class="nav-item active" data-target="inicio">
                    <i class="fas fa-home"></i>
                    <span>Inicio</span>
                </div>

                <!-- 2. ORGANIZACIÓN (NUEVA SECCIÓN) -->
                <div class="nav-item has-submenu" data-target="organizacion">
                    <i class="fas fa-building"></i>
                    <span>Empresas</span>
                    <i class="fas fa-chevron-right submenu-icon"></i>
                </div>
                <div class="submenu" id="submenu-organizacion">
                    <div class="submenu-item" data-section="razon-social">
                        <i class="fas fa-file-contract"></i> Razón Social
                    </div>
                    <div class="submenu-item" data-section="puestos">
                        <i class="fas fa-briefcase"></i> Puestos
                    </div>
                    <div class="submenu-item" data-section="agrupaciones">
                        <i class="fas fa-layer-group"></i> Agrupaciones
                    </div>
                    <div class="submenu-item" data-section="cargas-masivas">
                        <i class="fas fa-upload"></i> Carga Masiva
                    </div>
                </div>

                <!-- 4. DATOS PERSONA (SIN CAMBIOS) -->
                <div class="nav-item has-submenu" data-target="persona">
                    <i class="fas fa-users"></i>
                    <span>Admin Personal</span>
                    <i class="fas fa-chevron-right submenu-icon"></i>
                </div>
                <div class="submenu" id="submenu-persona">
                    <div class="submenu-item" data-section="personas">
                        <i class="fas fa-id-card"></i> Personas
                    </div>
                    <div class="submenu-item" data-section="datos-empleado">
                        <i class="fas fa-history"></i> Reportes
                    </div>
                    <div class="submenu-item" data-section="carga-personas">
                        <i class="fas fa-upload"></i> Carga Masiva
                    </div>
                </div>

                <!-- 3. ASISTENCIA (RESTRUCTURADA) -->
                <div class="nav-item has-submenu" data-target="asistencia">
                    <i class="fas fa-clock"></i>
                    <span>Asistencia</span>
                    <i class="fas fa-chevron-right submenu-icon"></i>
                </div>
                <div class="submenu" id="submenu-asistencia">
                    <!-- Submenú CONFIGURACIÓN -->
                    <div class="submenu-item has-submenu" data-target="configuracion-asistencia">
                        <i class="fas fa-cog"></i> Configuración
                        <i class="fas fa-chevron-right submenu-icon"></i>
                    </div>
                    <div class="submenu" id="submenu-configuracion-asistencia">
                        <div class="submenu-item" data-section="politicas">
                            <i class="fas fa-gavel"></i> Políticas
                        </div>
                        <div class="submenu-item" data-section="catalogos">
                            <i class="fas fa-book"></i> Catálogos
                        </div>
                        <div class="submenu-item" data-section="geolocalizacion">
                            <i class="fas fa-map-marked-alt"></i> Geolocalización
                        </div>
                        <div class="submenu-item" data-section="dispositivos">
                            <i class="fas fa-microchip"></i> Dispositivos
                        </div>
                    </div>
                    <div class="submenu-item has-submenu" data-target="proceso-asistencia">
                        <i class="fas fa-cogs"></i> Proceso
                        <i class="fas fa-chevron-right submenu-icon"></i>
                    </div>
                    <div class="submenu" id="submenu-proceso-asistencia">
                        <div class="submenu-item" data-section="reconocimiento-facial">
                            <i class="fas fa-face-smile"></i> Reconocimiento Facial
                        </div>
                        <div class="submenu-item" data-section="incidencias">
                            <i class="fas fa-file-invoice-dollar"></i> Pré Nomina
                        </div>
                    </div>
                    <!-- REPORTES CON SU SUBMENÚ -->
                    <div class="submenu-item has-submenu" data-target="reportes-asistencia">
                        <i class="fas fa-chart-bar"></i> Reportes
                        <i class="fas fa-chevron-right submenu-icon"></i>
                    </div>
                    <div class="submenu" id="submenu-reportes-asistencia">
                        <div class="submenu-item" data-section="registros">
                            <i class="fas fa-clipboard-list"></i> Registros
                        </div>
                        <div class="submenu-item" data-section="diarios">
                            <i class="fas fa-calendar-alt"></i> Diarios
                        </div>
                    </div>

                    <div class="submenu-item has-submenu" data-target="cargas-asistencia">
                        <i class="fas fa-upload"></i> Carga Masiva
                        <i class="fas fa-chevron-right submenu-icon"></i>
                    </div>

                    <div class="submenu" id="submenu-cargas-asistencia">
                        <div class="submenu-item" data-section="carga-catalogos">
                            <i class="fas fa-table"></i> Catálogos
                        </div>
                        <div class="submenu-item" data-section="carga-prenomina">
                            <i class="fas fa-file-invoice-dollar"></i> Pré Nomina
                        </div>
                    </div>
                </div>

                <!-- 5. PRE NÓMINA 
                <div class="nav-item has-submenu" data-target="prenomina">
                    <i class="fas fa-file-invoice"></i>
                    <span>Pre Nómina</span>
                    <i class="fas fa-chevron-right submenu-icon"></i>
                </div>
                <div class="submenu" id="submenu-prenomina">
                    <div class="submenu-item" data-section="proceso">
                        <i class="fas fa-cogs"></i> Proceso
                    </div>
                    <div class="submenu-item" data-section="carga-prenomina">
                        <i class="fas fa-cloud-upload-alt"></i> Carga Masiva
                    </div>
                    <div class="submenu-item" data-section="incidencias">
                        <i class="fas fa-exclamation-triangle"></i> Incidencias
                    </div>
                </div>
                -->
            </nav>
            <div class="sidebar-footer">
                <div class="session-info"><i class="fas fa-clock"></i><span> Sesión: <span id="sessionTime">30 min</span></span></div>
            </div>
        </aside>

        <main class="main-content" id="mainContent">
            <header class="top-bar">
                <button class="menu-toggle" id="menuToggle"><i class="fas fa-bars"></i></button>
                <div class="page-title">
                    <h1 id="pageTitle">Inicio</h1>
                </div>
                <div class="top-bar-actions">
                    <button class="theme-toggle" id="themeToggle" title="Cambiar tema">
                        <i class="fas fa-moon"></i>
                    </button>
                    <button class="action-btn" id="fullscreenBtn">
                        <i class="fas fa-expand"></i>
                    </button>

                    <div class="notifications-wrapper" style="position: relative;">
                        <button class="action-btn" id="notificationsBtn">
                            <i class="fas fa-bell"></i>
                        </button>

                        <div class="notifications-panel" id="notificationsPanel">
                            <div class="notifications-header">
                                <h3>Notificaciones</h3>
                                <div class="notifications-actions">
                                    <button class="mark-all-read" id="markAllRead" title="Marcar todas como leídas">
                                        <i class="fas fa-check-double"></i>
                                    </button>
                                    <button class="close-notifications" id="closeNotifications">
                                        <i class="fas fa-times"></i>
                                    </button>
                                </div>
                            </div>
                            <div class="notifications-tabs">
                                <button class="tab-btn active" data-tab="all">Todas</button>
                                <button class="tab-btn" data-tab="unread">No leídas</button>
                            </div>
                            <div class="notifications-list" id="notificationsList">
                            </div>
                            <div class="notifications-footer">
                                <button class="view-all" id="viewAllNotifications">Ver todas las notificaciones</button>
                            </div>
                        </div>
                    </div>

                    <div class="user-dropdown-container">
                        <div class="user-dropdown" id="userDropdownBtn">
                            <div class="user-avatar-wrapper">
                                <img src="{{ asset('imagenes/fotos_usuarios/usuario.jpg') }}"
                                    alt="Usuario"
                                    class="dropdown-avatar"
                                    onerror="this.onerror=null; this.style.display='none'; this.parentNode.innerHTML += '<div class=\'avatar-fallback\'><i class=\'fas fa-user\'></i></div>';">
                            </div>
                            <div class="user-info-dropdown">
                                <span class="user-name-dropdown">{{ session('nombre', 'Usuario') }}</span>
                                <span class="user-role-dropdown">{{ session('tipoUsuario') == '1' ? 'Administrador' : 'Usuario' }}</span>
                            </div>
                            <i class="fas fa-chevron-down dropdown-arrow"></i>
                        </div>

                        <div class="dropdown-menu" id="dropdownMenu">
                            <div class="dropdown-header">
                                <div class="dropdown-header-avatar">
                                    <img src="{{ asset('imagenes/fotos_usuarios/usuario.jpg') }}"
                                        alt="Usuario"
                                        onerror="this.onerror=null; this.style.display='none'; this.parentNode.innerHTML += '<div class=\'avatar-fallback-large\'><i class=\'fas fa-user\'></i></div>';">
                                </div>
                                <div class="dropdown-header-info">
                                    <strong class="dropdown-user-name">{{ session('nombre', 'Usuario') }}</strong>
                                    <strong class="dropdown-user-role">{{ session('tipoUsuario') == '1' ? 'Administrador' : 'Usuario' }}</strong>
                                </div>
                            </div>

                            <div class="dropdown-menu-items">
                                <div class="dropdown-item" onclick="mostrarSeccion('perfil'); cerrarDropdown();">
                                    <i class="fas fa-user"></i>
                                    <span>Mi Perfil</span>
                                </div>
                                <div class="dropdown-item" onclick="mostrarSeccion('cambio-password'); cerrarDropdown();">
                                    <i class="fas fa-key"></i>
                                    <span>Cambiar Contraseña</span>
                                </div>
                                <div class="dropdown-divider"></div>
                                <a href="{{ route('logout') }}" class="dropdown-item logout-item">
                                    <i class="fas fa-sign-out-alt"></i>
                                    <span>Cerrar Sesión</span>
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </header>

            <div class="content-area" id="contentArea">
                <!-- SECCIÓN INICIO -->
                <div class="content-section active" id="section-inicio">
                    <div class="dashboard-nav-island">
                        <div class="island-container">
                            <button class="island-tab active" data-dashboard="asistencia" onclick="switchDashboard('asistencia')">
                                <i class="fas fa-clock"></i>
                                <span>Mi Asistencia</span>
                            </button>
                            <button class="island-tab" data-dashboard="personal" onclick="switchDashboard('personal')">
                                <i class="fas fa-user"></i>
                                <span>Mi Dashboard</span>
                            </button>
                            @if(session('tipoUsuario') == '1')
                            <button class="island-tab" data-dashboard="equipo" onclick="switchDashboard('equipo')">
                                <i class="fas fa-users"></i>
                                <span>Dashboard de Equipo</span>
                            </button>
                            @endif
                        </div>
                    </div>

                    <!-- DASHBOARD DE ASISTENCIA -->
                    <div id="dashboard-asistencia" style="display: none;">
                        <div id="asistenciaApp" class="asistencia-container loading">

                            <div class="skeleton-loader">
                                <div class="skeleton-header"></div>
                                <div class="skeleton-grid">
                                    <div class="skeleton-card"></div>
                                    <div class="skeleton-card"></div>
                                    <div class="skeleton-card"></div>
                                    <div class="skeleton-card"></div>
                                </div>
                                <div class="skeleton-map"></div>
                            </div>

                            <div class="asistencia-content" style="display: none;">

                                <!-- CABECERA (igual) -->
                                <div class="status-banner-moderno" id="statusBanner">
                                    <div class="status-foto" id="statusFoto" onclick="abrirSelectorFoto()" style="cursor: pointer;">
                                        <img src="{{ asset('imagenes/fotos_usuarios/usuario.jpg') }}"
                                            alt="Foto de perfil" id="userAvatarStatus" class="status-foto-img"
                                            onerror="this.onerror=null; this.style.display='none'; this.parentNode.innerHTML = '<div class=\'foto-fallback\'><i class=\'fas fa-user\'></i></div>'">
                                        <div class="foto-overlay"><i class="fas fa-camera"></i></div>
                                    </div>
                                    <div class="status-info">
                                        <div class="status-titulo" id="statusTitulo">
                                            <span class="status-numero-empleado" id="statusNumeroEmpleado"></span>
                                        </div>
                                        <div class="status-detalle" id="statusDetalle">
                                            <span class="status-nombre-usuario" id="statusUserName"></span>
                                            <span class="status-puesto" id="statusPuesto"></span>
                                        </div>
                                    </div>
                                    <div class="status-hora" id="statusHora">
                                        <span class="status-hora-texto">--:--:--</span>
                                    </div>
                                </div>

                                <!-- RESUMEN SEMANAL HORIZONTAL (misma estructura) -->
                                <div class="resumen-semanal-horizontal">
                                    <div class="resumen-header-horizontal">
                                        <i class="fas fa-calendar-alt"></i>
                                        <span>Registros de la semana</span>
                                        <span class="resumen-semana-fecha" id="resumenSemanaFecha"></span>
                                    </div>
                                    <div class="resumen-dias-fila" id="resumenDiasFila"></div>

                                    <!-- TABLA DE REGISTROS CON ESTADOS Y CLICKEABLE -->
                                    <div class="resumen-detalle-panel" id="resumenDetallePanel" style="display: block;">
                                        <div class="resumen-detalle-contenido" id="resumenDetalleContenido">
                                            <!-- Los registros se generarán dinámicamente con estados -->
                                        </div>
                                    </div>
                                </div>

                                <!-- MAPA -->
                                <div class="mapa-columna">
                                    <div class="mapa-header-moderno">
                                        <div class="mapa-titulo">
                                            <i class="fas fa-map-marked-alt"></i>
                                            <span class="mapa-titulo-texto">Ubicación y zonas de checada</span>
                                        </div>
                                        <div class="mapa-estado" id="mapaEstado">
                                            <i class="fas fa-spinner fa-pulse"></i>
                                            <span class="mapa-estado-texto">Obteniendo GPS...</span>
                                        </div>
                                    </div>
                                    <div id="mapaAsistencia" class="mapa-contenedor" style="height: 350px;"></div>
                                    <div class="mapa-footer-moderno" id="mapaFooter">
                                        <div class="distancia-info" id="distanciaInfo">
                                            <i class="fas fa-location-dot"></i>
                                            <span class="distancia-info-texto">Calculando distancia...</span>
                                        </div>
                                    </div>
                                </div>

                                <input type="file" id="inputFotoUsuario" accept="image/*" style="display: none;" onchange="subirFotoSeleccionada(this)">

                            </div>
                        </div>
                    </div>

                    <!-- DASHBOARD PERSONAL -->
                    <div id="dashboard-personal" style="display: none;">
                        <div class="folder-section" id="personalAsistenciaSection">
                            <div class="folder-header" onclick="toggleFolder('personalAsistencia')">
                                <div class="folder-title">
                                    <i class="fas fa-folder" style="color: var(--primary);"></i>
                                    <h3>MI ASISTENCIA</h3>
                                    <span class="folder-count" id="personalAsistenciaCount">6</span>
                                </div>
                                <div class="folder-controls">
                                    <button class="folder-config" onclick="event.stopPropagation(); openFolderConfig('personalAsistencia')">
                                        <i class="fas fa-cog"></i>
                                    </button>
                                    <i class="fas fa-chevron-down folder-arrow" id="personalAsistenciaArrow"></i>
                                </div>
                            </div>
                            <div class="folder-content" id="personalAsistenciaFolder">
                                <div class="cards-grid" id="personalAsistenciaCards"></div>
                            </div>
                        </div>

                        <div class="folder-section" id="personalGraficasSection">
                            <div class="folder-header" onclick="toggleFolder('personalGraficas')">
                                <div class="folder-title">
                                    <i class="fas fa-chart-pie" style="color: var(--accent);"></i>
                                    <h3>MIS GRÁFICAS</h3>
                                    <span class="folder-count" id="personalGraficasCount">3</span>
                                </div>
                                <div class="folder-controls">
                                    <button class="folder-config" onclick="event.stopPropagation(); openFolderConfig('personalGraficas')">
                                        <i class="fas fa-cog"></i>
                                    </button>
                                    <i class="fas fa-chevron-down folder-arrow" id="personalGraficasArrow"></i>
                                </div>
                            </div>
                            <div class="folder-content" id="personalGraficasFolder">
                                <div class="charts-grid" id="personalChartsContainer"></div>
                            </div>
                        </div>
                    </div>

                    <!-- DASHBOARD DE EQUIPO -->
                    <div id="dashboard-equipo" style="display: none;">
                        <div class="folder-section" id="asistenciaSection">
                            <div class="folder-header" onclick="toggleFolder('asistencia')">
                                <div class="folder-title">
                                    <i class="fas fa-folder" style="color: var(--primary);"></i>
                                    <h3>ASISTENCIA</h3>
                                    <span class="folder-count" id="asistenciaCount">6</span>
                                </div>
                                <div class="folder-controls">
                                    <button class="folder-config" onclick="event.stopPropagation(); openFolderConfig('asistencia')">
                                        <i class="fas fa-cog"></i>
                                    </button>
                                    <i class="fas fa-chevron-down folder-arrow" id="asistenciaArrow"></i>
                                </div>
                            </div>
                            <div class="folder-content" id="asistenciaFolder">
                                <div class="cards-grid" id="asistenciaCards"></div>
                            </div>
                        </div>

                        <div class="folder-section" id="graficasSection">
                            <div class="folder-header" onclick="toggleFolder('graficas')">
                                <div class="folder-title">
                                    <i class="fas fa-chart-pie" style="color: var(--accent);"></i>
                                    <h3>GRÁFICAS</h3>
                                    <span class="folder-count" id="graficasCount">3</span>
                                </div>
                                <div class="folder-controls">
                                    <button class="folder-config" onclick="event.stopPropagation(); openFolderConfig('graficas')">
                                        <i class="fas fa-cog"></i>
                                    </button>
                                    <i class="fas fa-chevron-down folder-arrow" id="graficasArrow"></i>
                                </div>
                            </div>
                            <div class="folder-content" id="graficasFolder">
                                <div class="charts-grid" id="chartsContainer"></div>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- SECCIONES DE CONTENIDO DINÁMICO -->
                <div class="content-section" id="section-organizacion">
                    <div class="reports-grid" id="organizacion-cards"></div>
                    <div class="report-content-container" id="organizacionContent" style="display: none;">
                        <div id="organizacionDetailContent"></div>
                    </div>
                </div>

                <div class="content-section" id="section-asistencia">
                    <div class="reports-grid" id="asistencia-cards"></div>
                    <div class="report-content-container" id="asistenciaContent" style="display: none;">
                        <div id="asistenciaDetailContent"></div>
                    </div>

                    <div class="reports-grid" id="configuracion-cards" style="display: none;"></div>
                    <div class="report-content-container" id="configuracionContent" style="display: none;">
                        <div id="configuracionDetailContent"></div>
                    </div>

                    <div class="reports-grid" id="reportes-cards" style="display: none;"></div>
                    <div class="report-content-container" id="reportesContent" style="display: none;">
                        <div id="reportesDetailContent"></div>
                    </div>
                </div>

                <div class="content-section" id="section-persona">
                    <div class="reports-grid" id="personasCards"></div>
                    <div class="report-content-container" id="personaContent" style="display: none;">
                        <div id="personaDetailContent"></div>
                    </div>
                </div>

                <div class="content-section" id="section-prenomina">
                    <div class="reports-grid" id="prenomina-cards"></div>
                    <div class="report-content-container" id="prenominaContent" style="display: none;">
                        <div id="prenominaDetailContent"></div>
                    </div>
                </div>

                <div class="content-section" id="section-cambio-password"></div>
                <div class="content-section" id="section-perfil"></div>
                <div class="content-section" id="section-notificaciones"></div>
                <div class="content-section" id="section-configuracion-usuario"></div>
            </div>
        </main>
    </div>

    <!-- MODAL DE CONFIGURACIÓN DE CARPETAS -->
    <div class="modal" id="folderConfigModal">
        <div class="modal-content" style="max-width: 500px;">
            <div class="modal-header">
                <h3 id="folderConfigTitle">Configurar Visibilidad</h3>
                <button class="modal-close" onclick="closeFolderConfig()">&times;</button>
            </div>
            <div class="modal-body">
                <p style="margin-bottom: 15px; color: var(--text-muted);">Selecciona las cards que deseas mostrar:</p>
                <div id="cardsVisibilityList" class="visibility-list"></div>
            </div>
        </div>
    </div>

    <!-- MODAL DE CONFIGURACIÓN DE GRÁFICAS -->
    <div class="modal" id="chartConfigModal">
        <div class="modal-content" style="max-width: 500px;">
            <div class="modal-header">
                <h3 id="chartConfigTitle">Configurar Gráfica</h3>
                <button class="modal-close" onclick="closeChartConfig()">&times;</button>
            </div>
            <div class="modal-body">
                <div class="config-section">
                    <h4 class="config-subtitle">Visibilidad</h4>
                    <div class="visibility-option">
                        <span>Mostrar gráfica</span>
                        <label class="switch">
                            <input type="checkbox" id="chartVisibleCheck" checked>
                            <span class="slider"></span>
                        </label>
                    </div>
                </div>
                <div class="config-section">
                    <h4 class="config-subtitle">Tipo de gráfica</h4>
                    <select id="chartTypeSelect" class="config-select">
                        <option value="barras">Barras</option>
                        <option value="lineas">Líneas</option>
                        <option value="pastel">Pastel</option>
                    </select>
                </div>
                <div class="config-section">
                    <h4 class="config-subtitle">Rango de fechas</h4>
                    <div class="date-range">
                        <div class="date-input">
                            <label>Desde</label>
                            <input type="date" id="chartDateFrom" class="config-date">
                        </div>
                        <div class="date-input">
                            <label>Hasta</label>
                            <input type="date" id="chartDateTo" class="config-date">
                        </div>
                    </div>
                </div>
                <div class="config-section">
                    <h4 class="config-subtitle">Datos mostrados</h4>
                    <div id="chartDataPreview" class="data-preview"></div>
                </div>
            </div>
        </div>
    </div>

    <!-- TEMPLATES -->
    <template id="cardAsistenciaTemplate">
        <div class="data-card">
            <div class="card-badge"></div>
            <div class="card-icon-wrapper">
                <i class="fas"></i>
            </div>
            <div class="card-info">
                <div class="card-label"></div>
                <div class="card-value"></div>
                <div class="card-detail"></div>
            </div>
            <div class="card-visibility" onclick="event.stopPropagation(); handleCardVisibilityClick(this)">
                <i class="fas fa-eye"></i>
            </div>
        </div>
    </template>

    <template id="graficaTemplate">
        <div class="chart-container">
            <div class="chart-header">
                <h4 class="chart-title"></h4>
                <div class="chart-actions">
                    <button class="chart-action toggle-visibility" onclick="event.stopPropagation(); window.toggleChartVisibility(this)">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="chart-action configure-chart" onclick="event.stopPropagation(); window.openChartConfig(this)">
                        <i class="fas fa-cog"></i>
                    </button>
                </div>
            </div>
            <div class="chart-body"></div>
        </div>
    </template>

    <!-- TEMPLATES PERSONA (mantener todos los existentes) -->
    <template id="nuevoEmpleadoTemplate">
        @include('persona.nuevo-empleado-form')
    </template>

    <template id="empleadosActivosTemplate">
        @include('persona.empleados-activos')
    </template>

    <template id="empleadosBajaTemplate">
        @include('persona.empleados-baja')
    </template>

    <template id="reingresoEmpleadoTemplate">
        @include('persona.empleado-reingreso')
    </template>

    <template id="empleadosCargaTemplate">
        @include('persona.empleados-carga')
    </template>

    <template id="turnosCargaTemplate">
        @include('persona.turnos-carga')
    </template>

    <template id="cambioTurnoTemplate">
        @include('persona.turnos-cambio')
    </template>

    <template id="miHistorialTemplate">
        @include('persona.mi-historial')
    </template>

    <template id="misTiemposTemplate">
        @include('persona.mis-tiempos')
    </template>

    <template id="historialEmpleadosTemplate">
        @include('persona.historial-empleados')
    </template>

    <template id="editarEmpleadoTemplate">
        @include('persona.modals.editar-empleado')
    </template>

    <template id="nuevaSolicitudTemplate">
        @include('persona.nueva-solicitud')
    </template>

    <template id="administrarSolicitudesTemplate">
        @include('persona.administrar-solicitudes')
    </template>

    <template id="calendarioSolicitudesTemplate">
        @include('persona.calendario-solicitudes')
    </template>

    <!-- TEMPLATES REPORTES -->
    <template id="registrosExitososTemplate">
        @include('reportes.registros-exitosos')
    </template>

    <template id="registrosEmpleadoTemplate">
        @include('reportes.registros-empleado')
    </template>

    <template id="registrosUsuarioDetalleTemplate">
        @include('reportes.registros-usuario-detalle')
    </template>

    <template id="reporteDetalladoVerticalTemplate">
        @include('reportes.reporte-detallado-vertical')
    </template>

    <template id="reporteDiarioPuestoTemplate">
        @include('reportes.reporte-diario-puesto')
    </template>

    <template id="reporteDiarioTurnoTemplate">
        @include('reportes.reporte-diario-turno')
    </template>

    <template id="reporteTiempoLaboradoTemplate">
        @include('reportes.reporte-tiempo-laborado')
    </template>

    <template id="registrosDiaTemplate">
        @include('reportes.registros-dia')
    </template>

    <template id="preregistrosTemplate">
        @include('reportes.reporte-diario-biometrico')
    </template>

    <template id="reporteHorizontalDetalladoTemplate">
        @include('reportes.reporte-horizontal-detallado')
    </template>

    <div id="reporteHorarioComidaTemplate">
        @include('reportes.reporte-detallado-comida')
    </div>

    <!-- TEMPLATES CONFIGURACIÓN -->
    <template id="turnosTemplate">
        @include('configuracion.turnos')
    </template>

    <template id="horariosTemplate">
        @include('configuracion.horarios')
    </template>

    <template id="permisosTemplate">
        @include('configuracion.permisos')
    </template>

    <template id="vacacionesTemplate">
        @include('configuracion.vacaciones')
    </template>

    <template id="busquedaPuestoTemplate">
        @include('configuracion.busqueda-puesto')
    </template>

    <template id="nuevoPuestoTemplate">
        @include('configuracion.nuevo-puesto')
    </template>

    <template id="agrupacionesCargaTemplate">
        @include('configuracion.agrupaciones-carga')
    </template>

    <template id="puestosCargaTemplate">
        @include('configuracion.puestos-carga')
    </template>

    <template id="busquedaAgrupacionTemplate">
        @include('configuracion.busqueda-agrupacion')
    </template>

    <template id="nuevaAgrupacionTemplate">
        @include('configuracion.nueva-agrupacion')
    </template>

    <template id="dispositivosTemplate">
        @include('configuracion.ips')
    </template>

    <template id="sincronizacionTemplate">
        @include('configuracion.sincronizacion')
    </template>

    <template id="configuracionDispositivosTemplate">
        @include('configuracion.configuracion-dispositivos')
    </template>

    <template id="conceptosNominaTemplate">
        @include('configuracion.conceptos-nomina')
    </template>

    <template id="tiposIncapacidadTemplate">
        @include('configuracion.tipos-incapacidad')
    </template>

    <template id="diasFestivosTemplate">
        @include('configuracion.dias-festivos')
    </template>

    <template id="camposPersonaTemplate">
        @include('configuracion.empleado-configuracion')
    </template>

    <template id="turnosCargaMasivaTemplate">
        @include('asistencia.turnos-carga-masiva')
    </template>

    <template id="horariosCargaMasivaTemplate">
        @include('asistencia.horarios-carga-masiva')
    </template>

    <template id="permisosCargaMasivaTemplate">
        @include('asistencia.permisos-carga-masiva')
    </template>

    <template id="vacacionesCargaMasivaTemplate">
        @include('asistencia.vacaciones-carga-masiva')
    </template>

    <template id="busquedaRazonSocialTemplate">
        @include('organizacion.buscar-razon-social')
    </template>

    <template id="nuevoRazonSocialTemplate">
        @include('organizacion.razon-social')
    </template>

    <template id="nuevoRegistroPatronalTemplate">
        @include('organizacion.registro-patronal')
    </template>

    <template id="razonesSocialesTemplate">
        @include('organizacion.razones-sociales-carga')
    </template>

    <!-- TEMPLATES PRE NÓMINA -->
    <template id="reprocesoTemplate">
        @include('prenomina.reproceso')
    </template>

    <template id="prenominaProcesoTemplate">
        @include('prenomina.proceso')
    </template>

    <template id="movimientosPeriodoTemplate">
        @include('prenomina.movimientos-periodo')
    </template>

    <template id="pregistroTemplate">
        @include('prenomina.pregistro')
    </template>

    <template id="procesoNominaTemplate">
        @include('prenomina.proceso-nomina')
    </template>

    <template id="incapacidadesCargaTemplate">
        @include('prenomina.incapacidades-carga')
    </template>

    <template id="permisosCargaTemplate">
        @include('prenomina.permisos-carga')
    </template>

    <template id="borradoPermisosTemplate">
        @include('prenomina.borrado-permisos')
    </template>

    <template id="vacacionesCargaTemplate">
        @include('prenomina.vacaciones-carga')
    </template>

    <template id="faltasTemplate">
        @include('prenomina.faltas')
    </template>

    <template id="retardosTemplate">
        @include('prenomina.retardos')
    </template>

    <template id="incapacidadesTemplate">
        @include('prenomina.incapacidades')
    </template>

    <template id="comedorTemplate">
        @include('prenomina.comedor')
    </template>

    <template id="tiempoExtraTemplate">
        @include('prenomina.tiempo-extra')
    </template>

    <template id="solicitudesTemplate">
        @include('prenomina.solicitudes')
    </template>

    <!-- TEMPLATES PERFIL -->
    <template id="perfilTemplate">
        @include('perfil.usuario')
    </template>

    <template id="notificacionesTemplate">
        @include('perfil.notificaciones')
    </template>

    <template id="configuracion-usuarioTemplate">
        @include('perfil.configuracion-usuario')
    </template>

    <template id="cambio-passwordTemplate">
        @include('perfil.cambio-password')
    </template>

    <!-- TEMPLATES GEOLOCALIZACIÓN -->
    @include('configuracion.geolocalizacion.asignacion-usuarios')
    @include('configuracion.geolocalizacion.puntos-geograficos')
    @include('configuracion.geolocalizacion.form-punto')
    @include('configuracion.geolocalizacion.modales')
    @include('configuracion.geolocalizacion.bitacora')

    <!-- TEMPLATES RECONOCIMIENTO FACIAL -->
    <template id="registroFacialTemplate">
        @include('configuracion.reconocimiento-facial.registro')
    </template>

    <template id="listaUsuariosFacialTemplate">
        @include('configuracion.reconocimiento-facial.lista-usuarios')
    </template>

    <!-- MODAL DE SALIDA -->
    <div class="modal" id="exitModal">
        <div class="modal-content">
            <div class="modal-header">
                <h3>Confirmar Salida</h3>
                <button class="modal-close" id="modalCloseBtn">&times;</button>
            </div>
            <div class="modal-body">
                <p>¿Estás seguro que deseas cerrar sesión?</p>
            </div>
            <div class="modal-footer">
                <button class="btn btn-secondary" id="cancelExit">Cancelar</button>
                <a href="{{ route('logout') }}" class="btn btn-primary" id="confirmExit">Salir</a>
            </div>
        </div>
    </div>

    <!-- Botón flotante de exportación -->
    <div class="export-float-btn" id="exportFloatBtn">
        <i class="fas fa-file-export"></i>
        <span>Exportar Dashboard</span>
    </div>

    <div class="export-menu" id="exportMenu">
        <div class="export-menu-header">
            <i class="fas fa-download"></i>
            <h4>Exportar Dashboard</h4>
            <button class="export-menu-close" id="exportMenuClose">&times;</button>
        </div>
        <div class="export-menu-body">
            <div class="export-option" data-format="excel" onclick="exportDashboard('excel')">
                <div class="export-icon excel">
                    <i class="fas fa-file-excel"></i>
                </div>
                <div class="export-info">
                    <span class="export-title">Excel</span>
                    <span class="export-desc">Exportar todas las cards a Excel</span>
                </div>
            </div>
            <div class="export-option" data-format="pdf" onclick="exportDashboard('pdf')">
                <div class="export-icon pdf">
                    <i class="fas fa-file-pdf"></i>
                </div>
                <div class="export-info">
                    <span class="export-title">PDF</span>
                    <span class="export-desc">Exportar dashboard completo a PDF</span>
                </div>
            </div>
            <div class="export-option" data-format="powerpoint" onclick="exportDashboard('powerpoint')">
                <div class="export-icon ppt">
                    <i class="fas fa-file-powerpoint"></i>
                </div>
                <div class="export-info">
                    <span class="export-title">PowerPoint</span>
                    <span class="export-desc">Exportar gráficas a PowerPoint</span>
                </div>
            </div>
        </div>
        <div class="export-menu-footer">
            <span class="export-date"><?php echo date('d/m/Y H:i'); ?></span>
        </div>
    </div>

    <div class="export-overlay" id="exportOverlay"></div>
</body>

</html>