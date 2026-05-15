// =============================================
// mi-asistencia.js - COMPLETO (TODO RESPETADO)
// Solo se reemplaza la función capturarRostroChecada
// =============================================

// =============================================
// ESTADO GLOBAL DE ASISTENCIA
// =============================================
let ubicacionActual = {
    lat: null,
    lng: null,
    disponible: false,
    error: null
};

let permisosRegistro = {
    permitirRegistro: false,
    comentario: '',
    entrada: null,
    salidaComida: null,
    entradaComida: null,
    salida: null,
    horariosCargados: false,
    datosUsuario: null,
    puntosPersonalizados: [],
    puntosAgrupaciones: [],
    semana: {
        lunes: null,
        martes: null,
        miercoles: null,
        jueves: null,
        viernes: null,
        sabado: null,
        domingo: null
    }
};

let historialSemana = [];
let intervaloUbicacion = null;

// =============================================
// ESTADO DEL MAPA
// =============================================
let map = null;
let userMarker = null;
let puntosMarcadores = [];
let puntosChecada = [];
let userId = null;
let diaSeleccionadoIndex = null;
let intervaloReloj = null;

// =============================================
// FUNCIONES DE FORMATEO DE HORA
// =============================================

function formatearHoraCompleta(fecha) {
    if (!fecha) return '--:--:--.---';
    let date;
    if (typeof fecha === 'string') {
        date = new Date(fecha);
        if (isNaN(date.getTime())) {
            return fecha.substring(0, 12) || '--:--:--.---';
        }
    } else if (fecha instanceof Date) {
        date = fecha;
    } else {
        return '--:--:--.---';
    }
    const horas = date.getHours().toString().padStart(2, '0');
    const minutos = date.getMinutes().toString().padStart(2, '0');
    const segundos = date.getSeconds().toString().padStart(2, '0');
    const milisegundos = date.getMilliseconds().toString().padStart(3, '0');
    return `${horas}:${minutos}:${segundos}.${milisegundos}`;
}

function formatearHoraSimple(fecha) {
    if (!fecha) return '--:--:--';
    let date;
    if (typeof fecha === 'string') {
        date = new Date(fecha);
        if (isNaN(date.getTime())) {
            return fecha.substring(0, 8) || '--:--:--';
        }
    } else if (fecha instanceof Date) {
        date = fecha;
    } else {
        return '--:--:--';
    }
    const horas = date.getHours().toString().padStart(2, '0');
    const minutos = date.getMinutes().toString().padStart(2, '0');
    const segundos = date.getSeconds().toString().padStart(2, '0');
    return `${horas}:${minutos}:${segundos}`;
}

function obtenerHoraActualCompleta() {
    const ahora = new Date();
    return formatearHoraCompleta(ahora);
}

function obtenerHoraActualSimple() {
    const ahora = new Date();
    return formatearHoraSimple(ahora);
}

// =============================================
// CARGA DE MODELOS FACIALES
// =============================================
async function cargarModelosFaciales() {
    if (typeof faceapi === 'undefined') {
        console.log('Cargando face-api.js...');
        await new Promise((resolve) => {
            const script = document.createElement('script');
            script.src = 'https://cdn.jsdelivr.net/npm/face-api.js@0.22.2/dist/face-api.min.js';
            script.onload = resolve;
            document.head.appendChild(script);
        });
    }

    const MODEL_URL = '/models/';
    await Promise.all([
        faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
        faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
        faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL)
    ]);
    console.log('Modelos faciales cargados');
}

// =============================================
// INICIALIZACIÓN PRINCIPAL
// =============================================
async function initAsistencia() {
    console.log('🚀 Inicializando módulo de asistencia optimizado...');

    mostrarEstadoCarga(true);
    iniciarRelojTiempoReal();

    const startTime = performance.now();

    try {
        const [configuracion, ubicacion] = await Promise.all([
            cargarConfiguracionCompleta(),
            obtenerUbicacionDispositivoOptimizado()
        ]);

        if (configuracion) {
            procesarDatosConfiguracion(configuracion);
        }

        if (ubicacion && ubicacion.disponible) {
            ubicacionActual = ubicacion;
            await verificarPermisosRegistro();
        }

        await renderizarTodoJunto();

        setTimeout(() => inicializarModuloMapa(), 100);
        iniciarMonitoreoUbicacionOptimizado();

        const elapsed = performance.now() - startTime;
        console.log(`✅ Todo cargado en ${elapsed.toFixed(0)}ms`);

        setTimeout(() => mostrarContenidoPrincipal(), 50);

    } catch (error) {
        console.error('Error en carga inicial:', error);
        mostrarErrorCarga(error);
    }
}

// =============================================
// CARGA CONFIGURACIÓN COMPLETA
// =============================================
async function cargarConfiguracionCompleta() {
    try {
        const token = document.querySelector('meta[name="micro-token"]')?.content;

        const response = await fetch('/api/geolocalizacion/usuario/permitir_registro', {
            method: 'GET',
            headers: {
                'Accept': 'application/json',
                'Authorization': 'Bearer ' + token,
                'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content
            }
        });

        if (!response.ok) throw new Error(`HTTP ${response.status}`);

        const result = await response.json();

        if (result.success && result.data) {
            return result.data;
        } else {
            throw new Error(result.message || 'Error al cargar configuración');
        }
    } catch (error) {
        console.error('Error en carga:', error);
        throw error;
    }
}

function procesarDatosConfiguracion(data) {
    // Función auxiliar para extraer horario de un objeto o string
    const extraerValor = (valor) => {
        if (!valor) return null;
        // Si ya es un objeto con horario y ubicacion, devolverlo completo
        if (typeof valor === 'object' && (valor.horario || valor.ubicacion)) return valor;
        // Si es string, devolver como objeto con horario
        if (typeof valor === 'string') return { horario: valor, ubicacion: null };
        return null;
    };

    permisosRegistro = {
        permitirRegistro: data.permitirRegistro || false,
        comentario: data.comentario || '',
        entrada: extraerValor(data.entrada),
        salidaComida: extraerValor(data.salidaComida),
        entradaComida: extraerValor(data.entradaComida),
        salida: extraerValor(data.salida),
        horariosCargados: true,
        datosUsuario: {
            nombre: data.nombre,
            numeroEmpleado: data.numeroEmpleado,
            puesto: data.puesto,
            turno: data.turno,
            accesoLibre: data.accesoLibre,
            idUsuario: data.idUsuario
        },
        puntosPersonalizados: data.puntosPersonalizados || [],
        puntosAgrupaciones: data.puntosAgrupaciones || [],
        semana: {
            lunes: data.lunes,
            martes: data.martes,
            miercoles: data.miercoles,
            jueves: data.jueves,
            viernes: data.viernes,
            sabado: data.sabado,
            domingo: data.domingo
        }
    };

    userId = data.idUsuario;
    procesarPuntosDesdeData(data);
    procesarHistorialDesdeSemana(data);

    actualizarDatosUsuarioEnBanner({
        nombre: data.nombre,
        numeroEmpleado: data.numeroEmpleado,
        puesto: data.puesto
    });

    if (data.idUsuario) {
        setTimeout(() => cargarFotoUsuario(data.idUsuario), 100);
    }
}

function procesarPuntosDesdeData(data) {
    puntosChecada = [];

    if (data.puntosPersonalizados && data.puntosPersonalizados.length > 0) {
        data.puntosPersonalizados.forEach(punto => {
            puntosChecada.push({
                id: punto.idUsuarioPunto || punto.id,
                nombre: punto.puntoNombre,
                latitud: punto.latitud,
                longitud: punto.longitud,
                radio: punto.tolerancia || 50,
                tipo: 'personalizado'
            });
        });
    }

    if (data.puntosAgrupaciones && data.puntosAgrupaciones.length > 0) {
        data.puntosAgrupaciones.forEach(punto => {
            puntosChecada.push({
                id: punto.idAgrupacionPunto || punto.id,
                nombre: punto.puntoNombre,
                latitud: punto.latitud,
                longitud: punto.longitud,
                radio: punto.tolerancia || 100,
                tipo: 'agrupacion',
                agrupacionNombre: punto.agrupacionNombre
            });
        });
    }

    console.log(`📌 ${puntosChecada.length} puntos de checada procesados`);
}

function procesarHistorialDesdeSemana(data) {
    const diasSemana = ['lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo'];
    const diasNombres = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
    const meses = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
    const mesesAbrev = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

    historialSemana = [];

    // ✅ Obtener fecha actual en formato YYYY-MM-DD
    const hoy = new Date();
    const hoyStr = hoy.toISOString().split('T')[0];
    console.log('📅 Fecha actual (YYYY-MM-DD):', hoyStr);

    // Función para parsear fecha correctamente
    const parsearFecha = (fechaStr) => {
        if (!fechaStr) return null;
        if (typeof fechaStr === 'string' && fechaStr.match(/^\d{4}-\d{2}-\d{2}$/)) {
            const [year, month, day] = fechaStr.split('-');
            return new Date(year, month - 1, day);
        }
        return new Date(fechaStr);
    };

    // Función para extraer horario
    const extraerHorario = (valor) => {
        if (!valor) return null;
        if (typeof valor === 'string') return valor;
        if (typeof valor === 'object' && valor.horario) return valor.horario;
        return null;
    };

    // Función para extraer ubicación
    const extraerUbicacion = (valor) => {
        if (!valor) return null;
        if (typeof valor === 'object' && valor.ubicacion) return valor.ubicacion;
        return null;
    };

    for (let i = 0; i < diasSemana.length; i++) {
        const diaKey = diasSemana[i];
        const diaData = data[diaKey];

        if (diaData && diaData.fecha) {
            const fecha = parsearFecha(diaData.fecha);
            const diaNumero = fecha.getDate();
            const mesNumero = fecha.getMonth();
            const mesNombre = meses[mesNumero];
            const mesAbrev = mesesAbrev[mesNumero];

            // Formatear fechas
            const fechaDisplay = `${diasNombres[i]} ${diaNumero} de ${mesNombre}`;
            const fechaCorta = `${diasNombres[i]} ${diaNumero}/${mesAbrev}`;
            const fechaNumero = `${diaNumero}/${mesAbrev}`;

            // ✅ COMPARACIÓN DIRECTA CON STRING YYYY-MM-DD
            // Calcular fecha actual LOCAL (sin UTC)
            const hoyLocal = new Date();
            const yearLocal = hoyLocal.getFullYear();
            const monthLocal = String(hoyLocal.getMonth() + 1).padStart(2, '0');
            const dayLocal = String(hoyLocal.getDate()).padStart(2, '0');
            const hoyStr = `${yearLocal}-${monthLocal}-${dayLocal}`;

            console.log('📅 Fecha actual LOCAL:', hoyStr);
            console.log('📅 Fecha actual UTC:', hoyLocal.toISOString());

            // Dentro del for, donde calculas esHoy:
            const esHoy = diaData.fecha === hoyStr;

            console.log(`📆 ${diasNombres[i]}: fecha=${diaData.fecha}, esHoy=${esHoy}`);

            // Extraer valores
            const entrada = extraerHorario(diaData.entrada);
            const salida = extraerHorario(diaData.salida);
            const inicioComida = extraerHorario(diaData.inicioComida);
            const finComida = extraerHorario(diaData.finComida);

            const entradaUbicacion = extraerUbicacion(diaData.entrada);
            const salidaUbicacion = extraerUbicacion(diaData.salida);
            const inicioComidaUbicacion = extraerUbicacion(diaData.inicioComida);
            const finComidaUbicacion = extraerUbicacion(diaData.finComida);

            let estado = 'pendiente';
            let estadoTexto = '';
            let estadoColor = '';

            if (entrada && salida) {
                estado = 'completo';
                estadoTexto = '✅ Completo';
                estadoColor = 'success';
            } else if (entrada) {
                estado = 'en_curso';
                estadoTexto = '⏳ En curso';
                estadoColor = 'warning';
            } else {
                estado = 'pendiente';
                estadoTexto = '📅 Pendiente';
                estadoColor = 'secondary';
            }

            historialSemana.push({
                fecha: diaData.fecha,
                fechaDisplay: fechaCorta,
                fechaNumero: fechaNumero,
                fechaCompleta: fechaDisplay,
                diaNombre: diasNombres[i],
                entrada: entrada ? formatearHoraCompleta(entrada) : null,
                entradaUbicacion: entradaUbicacion,
                comedor: inicioComida ? formatearHoraCompleta(inicioComida) : null,
                comedorUbicacion: inicioComidaUbicacion,
                regreso: finComida ? formatearHoraCompleta(finComida) : null,
                regresoUbicacion: finComidaUbicacion,
                salida: salida ? formatearHoraCompleta(salida) : null,
                salidaUbicacion: salidaUbicacion,
                estado: estado,
                estadoTexto: estadoTexto,
                estadoColor: estadoColor,
                esHoy: esHoy
            });
        } else {
            historialSemana.push({
                fecha: null,
                fechaDisplay: diasNombres[i],
                fechaNumero: '',
                fechaCompleta: diasNombres[i],
                diaNombre: diasNombres[i],
                entrada: null,
                entradaUbicacion: null,
                comedor: null,
                comedorUbicacion: null,
                regreso: null,
                regresoUbicacion: null,
                salida: null,
                salidaUbicacion: null,
                estado: 'pendiente',
                estadoTexto: '📅 Sin datos',
                estadoColor: 'secondary',
                esHoy: false
            });
        }
    }

    console.log('📊 Historial procesado:', historialSemana.map(d => ({ dia: d.diaNombre, esHoy: d.esHoy })));
}

// =============================================
// RENDERIZAR TODO DE UNA VEZ
// =============================================
async function renderizarTodoJunto() {
    actualizarTarjetasRegistro();
    actualizarBotonChecada();
    renderizarHistorial();
    actualizarResumenSemanalHorizontal();
    actualizarUIEstado('cargado', '✅ Sistema listo');

    if (document.body) {
        document.body.offsetHeight;
    }
}

// =============================================
// CONTROL DE VISIBILIDAD
// =============================================
function mostrarEstadoCarga(mostrar) {
    const container = document.getElementById('asistenciaApp');
    if (container) {
        if (mostrar) {
            container.classList.remove('loaded');
            container.classList.add('loading');
        }
    }
}

function mostrarContenidoPrincipal() {
    const container = document.getElementById('asistenciaApp');
    if (container) {
        container.classList.remove('loading');
        container.classList.add('loaded');
    }
    actualizarUIEstado('listo', '✅ Sistema listo para registrar');
}

function mostrarErrorCarga(error) {
    console.error('Error de carga:', error);
    const container = document.getElementById('asistenciaApp');
    if (container) {
        container.classList.remove('loading');
        const content = container.querySelector('.asistencia-content');
        if (content) {
            content.style.display = 'block';
            content.innerHTML = `<div class="error-carga" style="text-align: center; padding: 50px 20px;"><i class="fas fa-exclamation-triangle" style="font-size: 48px; color: #ef4444; margin-bottom: 20px;"></i><h3>Error al cargar el sistema</h3><p>${error.message || 'No se pudo conectar con el servidor'}</p><button onclick="location.reload()" class="btn btn-primary">Reintentar</button></div>`;
        }
    }
}

// =============================================
// OBTENER UBICACIÓN
// =============================================
function obtenerUbicacionDispositivoOptimizado() {
    return new Promise((resolve) => {
        if (!navigator.geolocation) {
            resolve({ disponible: false, error: 'GPS no soportado', lat: null, lng: null });
            return;
        }

        const timeoutId = setTimeout(() => {
            resolve({ disponible: false, error: 'Timeout', lat: null, lng: null });
        }, 8000);

        navigator.geolocation.getCurrentPosition(
            (position) => {
                clearTimeout(timeoutId);
                resolve({
                    lat: position.coords.latitude,
                    lng: position.coords.longitude,
                    disponible: true,
                    error: null
                });
            },
            (error) => {
                clearTimeout(timeoutId);
                let mensaje = '';
                switch (error.code) {
                    case 1: mensaje = 'Permiso denegado'; break;
                    case 2: mensaje = 'No disponible'; break;
                    case 3: mensaje = 'Timeout'; break;
                    default: mensaje = 'Error desconocido';
                }
                resolve({ disponible: false, error: mensaje, lat: null, lng: null });
            },
            { enableHighAccuracy: true, timeout: 6000, maximumAge: 0 }
        );
    });
}

async function verificarPermisosRegistro() {
    if (!ubicacionActual.disponible) return false;
    console.log('✅ Permisos ya cargados:', permisosRegistro);
    if (!permisosRegistro.permitirRegistro) {
        actualizarUIEstado('no_permiso', `❌ ${permisosRegistro.comentario}`);
    } else {
        actualizarUIEstado('permiso_ok', '✅ Puedes realizar tu registro');
    }
    return permisosRegistro.permitirRegistro;
}

// =============================================
// CAPTURAR ROSTRO - VERSIÓN MEJORADA CON ICONOS
// =============================================
async function capturarRostroChecada() {
    return new Promise(async (resolve, reject) => {
        try {
            await cargarModelosFaciales();
        } catch (e) {
            reject(new Error('Error al cargar modelos faciales'));
            return;
        }

        const userId = obtenerIdUsuarioMapa();
        if (!userId) {
            reject(new Error('Usuario no identificado'));
            return;
        }

        // --- Estado de captura ---
        let capturas = [];
        let etapa = 'FRONTAL';
        //let framesQuietos = 0;
        let ultimaDeteccion = null;
        let porcentajeActual = 0;
        let stream = null;
        let procesando = false;
        let finalizarBucle = false;
        let intervaloDeteccion = null;

        // --- Construcción del Modal ---
        const modal = document.createElement('div');
        modal.className = 'facial-modal';
        modal.innerHTML = `
            <div class="facial-container">
                <div class="facial-header">
                    <h3><i class="fas fa-face-smile"></i> Verificación Facial</h3>
                    <button class="facial-close-btn" id="facialCloseBtn">&times;</button>
                </div>
                <div class="facial-content">
                    <div class="camara-wrapper">
                        <video id="checadaVideo" class="facial-video" autoplay muted playsinline></video>
                        <canvas id="checadaCanvas" class="facial-canvas" style="display:none;"></canvas>
                        <div id="checadaCirculo" class="facial-circulo gris">
                            <div class="facial-texto">Coloca tu rostro<br>dentro del círculo</div>
                            <div class="facial-porcentaje">0%</div>
                        </div>
                        <button class="facial-cerrar-camara" id="checadaCerrarCamara">&times;</button>
                    </div>
                    <div class="facial-estado" id="checadaEstado">
                        <i class="fas fa-spinner fa-pulse"></i> Iniciando cámara...
                    </div>
                    <div class="facial-progreso">
                        <div class="facial-progreso-bar" id="checadaProgreso"></div>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(modal);

        const video = document.getElementById('checadaVideo');
        const canvas = document.getElementById('checadaCanvas');
        const estadoDiv = document.getElementById('checadaEstado');
        const progresoBar = document.getElementById('checadaProgreso');
        const porcentajeDiv = document.querySelector('#checadaCirculo .facial-porcentaje');
        const circulo = document.getElementById('checadaCirculo');
        const textoGuia = document.querySelector('#checadaCirculo .facial-texto');

        // --- Función para actualizar UI del círculo ---
        const actualizarCirculo = (tipo, mensaje, porcentaje = null) => {
            circulo.classList.remove('verde', 'naranja', 'rojo', 'gris');
            circulo.classList.add(tipo);
            textoGuia.innerHTML = mensaje || 'Coloca tu rostro';
            if (porcentaje !== null) {
                porcentajeActual = porcentaje;
                porcentajeDiv.textContent = `${porcentaje}%`;
                if (progresoBar) progresoBar.style.width = `${porcentaje}%`;
            }
        };

        // --- Función para actualizar estado textual ---
        const actualizarEstado = (mensaje, icono = null) => {
            if (icono) {
                estadoDiv.innerHTML = `${mensaje}`;
            } else {
                estadoDiv.innerHTML = mensaje;
            }
        };

        // --- Cerrar modal ---
        const cerrarModal = () => {
            finalizarBucle = true;
            if (intervaloDeteccion) clearInterval(intervaloDeteccion);
            if (stream) stream.getTracks().forEach(track => track.stop());
            modal.remove();
            if (capturas.length >= 2) {
                resolve({ capturas });
            } else {
                reject(new Error('Captura cancelada'));
            }
        };

        document.getElementById('facialCloseBtn').onclick = cerrarModal;
        document.getElementById('checadaCerrarCamara').onclick = cerrarModal;

        // --- Detección de posición dentro del círculo ---
        const estaDentroDelCirculo = (deteccion) => {
            const rectVideo = video.getBoundingClientRect();
            const rectCirculo = circulo.getBoundingClientRect();

            const centroRelativoX = (rectCirculo.left + rectCirculo.width / 2 - rectVideo.left) / rectVideo.width;
            const centroRelativoY = (rectCirculo.top + rectCirculo.height / 2 - rectVideo.top) / rectVideo.height;

            const centroRealX = video.videoWidth * centroRelativoX;
            const centroRealY = video.videoHeight * centroRelativoY;
            const radioReal = (rectCirculo.width / 2) * (video.videoWidth / rectVideo.width);

            const puntos = deteccion.landmarks.positions;
            let centroRostroX = (puntos[0].x + puntos[16].x) / 2;
            const centroRostroY = (puntos[0].y + puntos[16].y) / 2;

            // Corrección para espejo CSS
            const estilo = window.getComputedStyle(video);
            if (estilo.transform === 'matrix(-1, 0, 0, 1, 0, 0)') {
                centroRostroX = video.videoWidth - centroRostroX;
            }

            const distancia = Math.hypot(centroRostroX - centroRealX, centroRostroY - centroRealY);
            return distancia < radioReal * 1.80;
        };

        // --- Calcular dirección del rostro ---
        const calcularDireccion = (landmarks) => {
            const pos = landmarks.positions;
            const ancho = pos[16].x - pos[0].x;
            const posNariz = (pos[30].x - pos[0].x) / ancho;
            if (posNariz < 0.35) return "DERECHA";
            if (posNariz > 0.65) return "IZQUIERDA";
            return "FRONTAL";
        };

        /*
        // --- Verificar si el rostro está quieto ---
        const estaQuieto = (deteccion) => {
            if (!ultimaDeteccion) {
                ultimaDeteccion = deteccion;
                return false;
            }
            const pActual = deteccion.landmarks.positions;
            const pPrevia = ultimaDeteccion.landmarks.positions;
            let diff = 0;
            for (let i = 0; i < pActual.length; i += 5) {
                diff += Math.hypot(pActual[i].x - pPrevia[i].x, pActual[i].y - pPrevia[i].y);
            }
            ultimaDeteccion = deteccion;
            if (diff / (pActual.length / 5) < 2.5) {
                framesQuietos++;
                return framesQuietos >= 4;
            }
            framesQuietos = 0;
            return false;
        };
        */
        // --- Capturar y enviar descriptor ---
        const capturarYEnviar = async (deteccion, dir) => {
            if (procesando) return;
            procesando = true;

            actualizarCirculo('verde', '📸 Capturando...', etapa === 'FRONTAL' ? 25 : 50);
            actualizarEstado('📸 Procesando captura...', 'fa-camera');

            capturas.push({
                idPersona: userId,
                direccion: dir,
                reconocimiento: Array.from(deteccion.descriptor)
            });

            setTimeout(() => {
                procesando = false;
                if (etapa === 'FRONTAL') {
                    etapa = 'GIRO';
                    actualizarEstado('🔄 Ahora gira la cabeza hacia un lado', 'fa-undo-alt');
                    actualizarCirculo('naranja', '🔄 Gira la cabeza', 50);
                } else {
                    actualizarEstado('✅ ¡Verificación completada!', 'fa-check-circle');
                    actualizarCirculo('verde', '✅ ¡Completado!', 100);
                    setTimeout(cerrarModal, 100);
                }
            }, 100);
        };

        // --- Función de detección continua (similar a tu ejemplo) ---
        const iniciarDeteccion = () => {
            intervaloDeteccion = setInterval(async () => {
                if (finalizarBucle || !video.videoWidth) return;

                try {
                    canvas.width = video.videoWidth;
                    canvas.height = video.videoHeight;
                    const ctx = canvas.getContext('2d', { willReadFrequently: true });
                    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

                    const deteccion = await faceapi.detectSingleFace(canvas, new faceapi.TinyFaceDetectorOptions())
                        .withFaceLandmarks()
                        .withFaceDescriptor();

                    if (deteccion) {
                        // VALIDAR POSICIÓN DENTRO DEL CÍRCULO PRIMERO
                        if (!estaDentroDelCirculo(deteccion)) {
                            actualizarCirculo('naranja', '📌 Centra tu rostro', porcentajeActual);
                            actualizarEstado('🎯 Coloca tu rostro dentro del círculo', 'fa-crosshairs');
                            return;
                        }

                        //const quieto = estaQuieto(deteccion);
                        const direccionDetectada = calcularDireccion(deteccion.landmarks);
                        const direccionRequerida = etapa === 'FRONTAL' ? 'FRONTAL' : (etapa === 'GIRO' ? 'DERECHA' : 'IZQUIERDA');

                        // Validar dirección
                        if (direccionDetectada !== direccionRequerida) {
                            let dirTexto = '';
                            switch (direccionRequerida) {
                                case 'FRONTAL': dirTexto = 'FRENTE'; break;
                                case 'DERECHA': dirTexto = 'DERECHA'; break;
                                case 'IZQUIERDA': dirTexto = 'IZQUIERDA'; break;
                            }
                            actualizarCirculo('naranja', `🔄 Gira hacia ${dirTexto}`, porcentajeActual);
                            actualizarEstado(`🧭 Gira la cara hacia ${dirTexto}`, 'fa-compass');
                            return;
                        }

                        actualizarCirculo('naranja', `⏳ Mantente quieto`, porcentajeActual);
                        actualizarEstado('💫 Mantén el rostro quieto para capturar', 'fa-hourglass-half');

                        await capturarYEnviar(deteccion, direccionDetectada);

                        /*
                        // Dirección correcta pero no quieto
                        if (!quieto) {
                            actualizarCirculo('naranja', `⏳ Mantente quieto`, porcentajeActual);
                            actualizarEstado('💫 Mantén el rostro quieto para capturar', 'fa-hourglass-half');
                            return;
                        }

                        // Dirección correcta Y quieto -> capturar
                        if (quieto && direccionDetectada === direccionRequerida && !procesando) {
                            await capturarYEnviar(deteccion, direccionDetectada);
                        }
                        */
                    } else {
                        actualizarCirculo('rojo', '❌ No hay rostro', porcentajeActual);
                        actualizarEstado('😕 Coloca tu rostro dentro del círculo', 'fa-face-frown');
                    }
                } catch (error) {
                    console.error('Error en detección:', error);
                }
            }, 500);
        };

        // --- Inicio de la cámara con manejo mejorado ---
        try {
            actualizarEstado('📷 Solicitando acceso a la cámara...', 'fa-camera');

            stream = await navigator.mediaDevices.getUserMedia({
                video: {
                    width: { ideal: 640 },
                    height: { ideal: 480 },
                    facingMode: "user"
                }
            });

            video.srcObject = stream;

            video.onloadedmetadata = () => {
                actualizarEstado('🎬 Cámara lista, detectando rostro...', 'fa-video');
                actualizarCirculo('naranja', '🎯 Coloca tu rostro en el círculo', 0);
                video.play();
                iniciarDeteccion();
            };

            video.onerror = () => {
                throw new Error('Error al cargar el video');
            };

        } catch (error) {
            console.error('Error de cámara:', error);
            let mensajeError = '';
            let icono = 'fa-exclamation-triangle';

            if (error.name === 'NotAllowedError') {
                mensajeError = 'Permiso de cámara denegado';
                icono = 'fa-ban';
            } else if (error.name === 'NotFoundError') {
                mensajeError = 'No se encontró ninguna cámara';
                icono = 'fa-video-slash';
            } else if (error.name === 'NotReadableError') {
                mensajeError = 'La cámara está siendo utilizada por otra aplicación';
                icono = 'fa-lock';
            } else {
                mensajeError = 'Error al acceder a la cámara';
            }

            actualizarEstado(`❌ ${mensajeError}`, icono);
            setTimeout(cerrarModal, 3000);
        }
    });
}

// =============================================
// REGISTRAR UBICACIÓN (MANEJANDO RESPUESTA DEL BACKEND)
// =============================================
async function registrarUbicacion() {
    if (!ubicacionActual.disponible) {
        Swal.fire({ icon: 'error', title: 'Sin ubicación', text: 'Activa el GPS' });
        return false;
    }

    if (!permisosRegistro.permitirRegistro) {
        Swal.fire({ icon: 'error', title: 'No puedes registrar', text: permisosRegistro.comentario });
        return false;
    }

    const accion = determinarAccionActual();
    if (!accion) {
        Swal.fire({ icon: 'info', title: 'Jornada completa', text: 'Ya registraste todas tus marcas' });
        return false;
    }

    // Mapear acción a evento
    const eventoMap = {
        'ENTRADA': 'ENTRADA',
        'SALIDA A COMEDOR': 'SALIDA_COMEDOR',
        'REGRESO DE COMEDOR': 'ENTRADA_COMEDOR',
        'SALIDA': 'SALIDA'
    };

    const evento = eventoMap[accion] || accion;

    Swal.fire({ icon: 'info', title: 'Preparando cámara...', text: 'Espere por favor', allowOutsideClick: false, didOpen: () => Swal.showLoading() });

    let capturas = null;
    try {
        const resultado = await capturarRostroChecada();
        capturas = resultado.capturas;
        Swal.close();
    } catch (error) {
        Swal.close();
        Swal.fire({ icon: 'warning', title: 'Cancelado', text: error.message });
        return false;
    }

    Swal.fire({ icon: 'info', title: 'Registrando...', text: 'Espere por favor', allowOutsideClick: false, didOpen: () => Swal.showLoading() });

    try {
        const token = document.querySelector('meta[name="micro-token"]')?.content;

        const requestBody = {
            evento: evento,
            latitud: ubicacionActual.lat,
            longitud: ubicacionActual.lng,
            capturas: capturas
        };

        console.log('📤 Enviando registro:', requestBody);

        const response = await fetch('http://localhost:8080/api/geolocalizacion/usuario/registrar', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + token
            },
            body: JSON.stringify(requestBody)
        });

        const result = await response.json();
        Swal.close();

        // ✅ Verificar si el reconocimiento facial fue exitoso
        let reconocimientoExitoso = false;
        if (evento === 'ENTRADA') {
            reconocimientoExitoso = result.reconocimientoFacialEntrada === true;
        } else if (evento === 'SALIDA_COMEDOR' || evento === 'ENTRADA_COMEDOR') {
            reconocimientoExitoso = result.reconocimientoFacialComedor === true;
        } else if (evento === 'SALIDA') {
            reconocimientoExitoso = result.reconocimientoFacialSalida === true;
        }

        // ✅ Verificar si el registro se guardó (la entrada ya no es null)
        let registroGuardado = false;
        if (evento === 'ENTRADA' && result.entrada) {
            registroGuardado = true;
        } else if (evento === 'SALIDA_COMEDOR' && result.salidaComida) {
            registroGuardado = true;
        } else if (evento === 'ENTRADA_COMEDOR' && result.entradaComida) {
            registroGuardado = true;
        } else if (evento === 'SALIDA' && result.salida) {
            registroGuardado = true;
        }

        if (registroGuardado && reconocimientoExitoso) {
            Swal.fire({ icon: 'success', title: `✅ ${accion} registrada`, text: 'Registro exitoso con verificación facial', timer: 2000 });

            // Recargar configuración actualizada
            const nuevaConfiguracion = await cargarConfiguracionCompleta();
            if (nuevaConfiguracion) {
                procesarDatosConfiguracion(nuevaConfiguracion);
                await renderizarTodoJunto();
            }
            return true;
        } else if (registroGuardado && !reconocimientoExitoso) {
            // El registro se guardó pero el reconocimiento facial falló
            Swal.fire({
                icon: 'warning',
                title: '⚠️ Registro guardado sin verificación facial',
                text: 'Tu asistencia fue registrada pero no se pudo verificar tu rostro correctamente. Contacta a recursos humanos.',
                timer: 3000
            });
            const nuevaConfiguracion = await cargarConfiguracionCompleta();
            if (nuevaConfiguracion) {
                procesarDatosConfiguracion(nuevaConfiguracion);
                await renderizarTodoJunto();
            }
            return true;
        } else if (!registroGuardado && !reconocimientoExitoso) {
            // Falló completamente
            Swal.fire({
                icon: 'error',
                title: '❌ Registro fallido',
                text: 'No se pudo verificar tu rostro. Asegúrate de tener buena iluminación y mostrar tu rostro claramente.'
            });
            return false;
        } else {
            Swal.fire({ icon: 'error', title: 'Registro fallido', text: result.mensaje || 'Error desconocido' });
            return false;
        }

    } catch (error) {
        Swal.close();
        console.error('Error en registro:', error);
        Swal.fire({ icon: 'error', title: 'Error', text: 'No se pudo conectar con el servidor' });
        return false;
    }
}

// =============================================
// REGISTRAR POR EVENTO ESPECÍFICO (CORREGIDO)
// =============================================
async function registrarPorEvento(evento, accionTexto) {
    if (!ubicacionActual.disponible) {
        Swal.fire({ icon: 'error', title: 'Sin ubicación', text: 'Activa el GPS' });
        return false;
    }

    if (!permisosRegistro.permitirRegistro) {
        Swal.fire({ icon: 'error', title: 'No puedes registrar', text: permisosRegistro.comentario });
        return false;
    }

    // ✅ Cerrar cualquier Swal existente antes de abrir la cámara
    Swal.close();

    // Pequeña pausa para asegurar que se cierre
    await new Promise(resolve => setTimeout(resolve, 100));

    let capturas = null;
    try {
        const resultado = await capturarRostroChecada();
        capturas = resultado.capturas;
    } catch (error) {
        Swal.fire({ icon: 'warning', title: 'Cancelado', text: error.message });
        return false;
    }

    // Mostrar loading mientras se registra
    Swal.fire({
        icon: 'info',
        title: 'Registrando...',
        text: 'Espere por favor',
        allowOutsideClick: false,
        didOpen: () => Swal.showLoading()
    });

    try {
        const token = document.querySelector('meta[name="micro-token"]')?.content;

        const requestBody = {
            evento: evento,
            latitud: ubicacionActual.lat,
            longitud: ubicacionActual.lng,
            capturas: capturas
        };

        console.log(`📤 Registrando ${evento}:`, requestBody);

        const response = await fetch('http://localhost:8080/api/geolocalizacion/usuario/registrar', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + token
            },
            body: JSON.stringify(requestBody)
        });

        const result = await response.json();
        Swal.close();

        // Manejar respuesta
        if (response.status === 422 && result.mensaje === "Ya existe el registro") {
            Swal.fire({
                icon: 'info',
                title: '⚠️ Ya registrado',
                text: `La ${accionTexto} ya fue registrada anteriormente`,
                timer: 2000
            });
            return false;
        }

        if (response.ok || result.acceso === true) {
            Swal.fire({ icon: 'success', title: `✅ ${accionTexto} registrada`, text: result.mensaje || 'Registro exitoso', timer: 2000 });

            const nuevaConfiguracion = await cargarConfiguracionCompleta();
            if (nuevaConfiguracion) {
                procesarDatosConfiguracion(nuevaConfiguracion);
                await renderizarTodoJunto();
            }
            return true;
        } else {
            Swal.fire({ icon: 'error', title: 'Registro fallido', text: result.mensaje || 'Error desconocido' });
            return false;
        }

    } catch (error) {
        Swal.close();
        console.error('Error en registro:', error);
        Swal.fire({ icon: 'error', title: 'Error', text: 'No se pudo conectar con el servidor' });
        return false;
    }
}

function determinarAccionActual() {
    // Función auxiliar para verificar si existe un registro
    const existeRegistro = (valor) => {
        if (!valor) return false;
        if (typeof valor === 'string') return true;
        if (typeof valor === 'object' && (valor.horario || valor.ubicacion)) return true;
        return false;
    };

    if (!existeRegistro(permisosRegistro.entrada)) return 'ENTRADA';
    if (!existeRegistro(permisosRegistro.salidaComida)) return 'SALIDA A COMEDOR';
    if (!existeRegistro(permisosRegistro.entradaComida)) return 'REGRESO DE COMEDOR';
    if (!existeRegistro(permisosRegistro.salida)) return 'SALIDA';
    return null;
}

// =============================================
// RENDERIZAR HISTORIAL
// =============================================
function renderizarHistorial() {
    const tbody = document.getElementById('historialChecadaSemana');
    if (!tbody) return;

    if (historialSemana.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center text-muted">No hay registros esta semana</td></tr>';
        return;
    }

    let html = '';
    historialSemana.forEach(dia => {
        const rowClass = dia.esHoy ? 'style="background-color: rgba(59, 130, 246, 0.1);"' : '';
        let badge = '';
        if (dia.estado === 'completo') {
            badge = '<span class="badge bg-success">✅ Completo</span>';
        } else if (dia.estado === 'en_curso') {
            badge = '<span class="badge bg-warning">⏳ En curso</span>';
        } else {
            badge = '<span class="badge bg-secondary">📅 Pendiente</span>';
        }

        html += `<tr ${rowClass}>
                    <td><strong>${dia.fechaDisplay}</strong></td>
                    <td>${dia.entrada || '—'}</td>
                    <td>${dia.comedor || '—'}</td>
                    <td>${dia.regreso || '—'}</td>
                    <td>${dia.salida || '—'}</td>
                    <td>${badge}</td>
                </tr>`;
    });

    tbody.innerHTML = html;
}

function actualizarUIEstado(tipo, mensaje) {
    const statusDetalle = document.getElementById('statusDetalle');
    const statusTitulo = document.getElementById('statusTitulo');
    const statusBanner = document.getElementById('statusBanner');

    if (statusDetalle) {
        const textoDetalle = document.querySelector('#statusDetalle .status-detalle-texto');
        if (textoDetalle) textoDetalle.textContent = mensaje;
    }

    if (statusTitulo && statusBanner) {
        const accion = determinarAccionActual();
        const puedeRegistrar = permisosRegistro.permitirRegistro;

        if (!ubicacionActual.disponible) {
            statusBanner.classList.add('danger');
            statusBanner.classList.remove('success', 'warning');
        } else if (!puedeRegistrar) {
            statusBanner.classList.add('danger');
            statusBanner.classList.remove('success', 'warning');
        } else if (accion) {
            statusBanner.classList.add('success');
            statusBanner.classList.remove('danger', 'warning');
        } else {
            statusBanner.classList.add('success');
            statusBanner.classList.remove('danger', 'warning');
        }
    }
}

function actualizarInterfazCompleta() {
    actualizarTarjetasRegistro();
    actualizarBotonChecada();
    renderizarHistorial();
    actualizarResumenSemanalHorizontal();
}

function actualizarTarjetasRegistro() {
    // Función auxiliar para formatear hora desde objeto o string
    const formatearDesdeValor = (valor) => {
        if (!valor) return '--:--:--';
        if (typeof valor === 'string') return formatearHoraCompleta(valor);
        if (typeof valor === 'object' && valor.horario) return formatearHoraCompleta(valor.horario);
        return '--:--:--';
    };

    // Función para obtener ubicación (devuelve el nombre de la ubicación)
    const obtenerUbicacion = (valor) => {
        if (!valor) return 'Pendiente';
        if (typeof valor === 'object' && valor.ubicacion) return valor.ubicacion;
        if (typeof valor === 'string') return 'Registrado';
        return 'Pendiente';
    };

    // Actualizar horas
    const cardHoraEntrada = document.getElementById('cardHoraEntrada');
    const cardHoraComedorSalida = document.getElementById('cardHoraComedorSalida');
    const cardHoraComedorEntrada = document.getElementById('cardHoraComedorEntrada');
    const cardHoraSalida = document.getElementById('cardHoraSalida');

    // Actualizar ubicaciones
    const cardUbicacionEntrada = document.getElementById('cardUbicacionEntrada');
    const cardUbicacionComedorSalida = document.getElementById('cardUbicacionComedorSalida');
    const cardUbicacionComedorEntrada = document.getElementById('cardUbicacionComedorEntrada');
    const cardUbicacionSalida = document.getElementById('cardUbicacionSalida');

    if (cardHoraEntrada) cardHoraEntrada.textContent = formatearDesdeValor(permisosRegistro.entrada);
    if (cardHoraComedorSalida) cardHoraComedorSalida.textContent = formatearDesdeValor(permisosRegistro.salidaComida);
    if (cardHoraComedorEntrada) cardHoraComedorEntrada.textContent = formatearDesdeValor(permisosRegistro.entradaComida);
    if (cardHoraSalida) cardHoraSalida.textContent = formatearDesdeValor(permisosRegistro.salida);

    // Mostrar ubicación específica
    if (cardUbicacionEntrada) cardUbicacionEntrada.textContent = obtenerUbicacion(permisosRegistro.entrada);
    if (cardUbicacionComedorSalida) cardUbicacionComedorSalida.textContent = obtenerUbicacion(permisosRegistro.salidaComida);
    if (cardUbicacionComedorEntrada) cardUbicacionComedorEntrada.textContent = obtenerUbicacion(permisosRegistro.entradaComida);
    if (cardUbicacionSalida) cardUbicacionSalida.textContent = obtenerUbicacion(permisosRegistro.salida);

    // Definir orden de registro
    const ordenRegistro = [
        { id: 'cardEntrada', campo: 'entrada', evento: 'ENTRADA', texto: 'ENTRADA', habilitado: true },
        { id: 'cardComedorSalida', campo: 'salidaComida', evento: 'SALIDA_COMEDOR', texto: 'SALIDA A COMEDOR', habilitado: false },
        { id: 'cardComedorEntrada', campo: 'entradaComida', evento: 'ENTRADA_COMEDOR', texto: 'REGRESO DE COMEDOR', habilitado: false },
        { id: 'cardSalida', campo: 'salida', evento: 'SALIDA', texto: 'SALIDA', habilitado: false }
    ];

    // Determinar cuál es el siguiente registro disponible
    let siguienteEncontrado = false;

    for (let i = 0; i < ordenRegistro.length; i++) {
        const item = ordenRegistro[i];
        const card = document.getElementById(item.id);
        const estadoDiv = document.getElementById(`cardEstado${capitalizar(item.id.replace('card', ''))}`);
        const valorRegistro = permisosRegistro[item.campo];
        const yaRegistrado = valorRegistro !== null && valorRegistro !== undefined;

        if (!card) continue;

        if (yaRegistrado) {
            // Ya registrado - COMPLETADO
            card.classList.add('completado');
            card.classList.remove('pendiente', 'siguiente');
            if (estadoDiv) {
                estadoDiv.innerHTML = '<i class="fas fa-check-circle"></i><span class="card-estado-texto">Completado</span>';
                estadoDiv.classList.add('completado');
                estadoDiv.classList.remove('pendiente', 'siguiente');
            }
            card.style.cursor = 'default';
            card.classList.remove('clickeable-activo');
            // Habilitar el siguiente
            if (i + 1 < ordenRegistro.length) {
                ordenRegistro[i + 1].habilitado = true;
            }
        } else if (item.habilitado || (!siguienteEncontrado && i === 0)) {
            // Siguiente a registrar - PENDIENTE ACTIVO
            siguienteEncontrado = true;
            card.classList.add('pendiente', 'siguiente');
            card.classList.remove('completado');
            card.style.cursor = 'pointer';
            card.classList.add('clickeable-activo');
            card.dataset.evento = item.evento;
            card.dataset.accionTexto = item.texto;
            if (estadoDiv) {
                estadoDiv.innerHTML = '<i class="fas fa-clock"></i><span class="card-estado-texto">Pendiente</span>';
                estadoDiv.classList.add('pendiente');
                estadoDiv.classList.remove('completado', 'siguiente');
            }
        } else {
            // Bloqueado
            card.classList.add('bloqueado');
            card.classList.remove('completado', 'pendiente', 'siguiente');
            card.style.cursor = 'not-allowed';
            card.classList.remove('clickeable-activo');
            if (estadoDiv) {
                estadoDiv.innerHTML = '<i class="fas fa-lock"></i><span class="card-estado-texto">Bloqueado</span>';
                estadoDiv.classList.add('bloqueado');
                estadoDiv.classList.remove('completado', 'pendiente', 'siguiente');
            }
        }
    }

    // Agregar event listeners
    document.querySelectorAll('.registro-card-moderno.clickeable-activo').forEach(card => {
        card.removeEventListener('click', handleCardClick);
        card.addEventListener('click', handleCardClick);
    });
}

// Función auxiliar para capitalizar
function capitalizar(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

// Manejador de clic en tarjeta
function handleCardClick(event) {
    // Evitar que el clic se propague
    event.stopPropagation();

    const card = event.currentTarget;
    const evento = card.dataset.evento;
    const accionTexto = card.dataset.accionTexto;

    if (!evento) {
        console.warn('No se encontró evento en la tarjeta');
        return;
    }

    // Confirmar antes de registrar
    Swal.fire({
        title: `¿Registrar ${accionTexto}?`,
        text: `Se abrirá la cámara para verificar tu rostro`,
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: 'Sí, registrar',
        cancelButtonText: 'Cancelar'
    }).then(async (result) => {
        if (result.isConfirmed) {
            await registrarPorEvento(evento, accionTexto);
        }
    });
}

function actualizarBotonChecada() {
    const btnContainer = document.getElementById('botonChecadaContainer');
    const btnNuevo = document.getElementById('btnChecadaPrincipal');

    const accion = determinarAccionActual();
    const puedeRegistrar = permisosRegistro.permitirRegistro;

    if (btnNuevo) {
        if (!ubicacionActual.disponible) {
            btnNuevo.innerHTML = '<div class="btn-contenido"><i class="fas fa-map-marker-alt"></i><span>GPS NO DISPONIBLE</span></div>';
            btnNuevo.disabled = true;
        } else if (!puedeRegistrar) {
            btnNuevo.innerHTML = `<div class="btn-contenido"><i class="fas fa-ban"></i><span>${permisosRegistro.comentario || 'SIN AUTORIZACIÓN'}</span></div>`;
            btnNuevo.disabled = true;
        } else if (accion) {
            let icono = '';
            let texto = '';
            switch (accion) {
                case 'ENTRADA':
                    icono = 'fa-door-open';
                    texto = 'REGISTRAR ENTRADA';
                    break;
                case 'SALIDA A COMEDOR':
                    icono = 'fa-utensils';
                    texto = 'SALIDA A COMEDOR';
                    break;
                case 'REGRESO DE COMEDOR':
                    icono = 'fa-undo-alt';
                    texto = 'REGRESO DE COMEDOR';
                    break;
                case 'SALIDA':
                    icono = 'fa-door-closed';
                    texto = 'REGISTRAR SALIDA';
                    break;
            }
            btnNuevo.innerHTML = `<div class="btn-contenido"><i class="fas ${icono}"></i><span>${texto}</span></div>`;
            btnNuevo.disabled = false;
        } else {
            btnNuevo.innerHTML = '<div class="btn-contenido"><i class="fas fa-check-circle"></i><span>JORNADA COMPLETA</span></div>';
            btnNuevo.disabled = true;
        }
    }

    if (btnContainer && !btnNuevo) {
        if (puedeRegistrar && accion) {
            let textoBoton = '';
            switch (accion) {
                case 'ENTRADA': textoBoton = '📥 REGISTRAR ENTRADA'; break;
                case 'SALIDA A COMEDOR': textoBoton = '🍽️ SALIDA A COMEDOR'; break;
                case 'REGRESO DE COMEDOR': textoBoton = '🔄 REGRESO DE COMEDOR'; break;
                case 'SALIDA': textoBoton = '🚪 REGISTRAR SALIDA'; break;
                default: textoBoton = accion;
            }
            btnContainer.innerHTML = `<button class="btn btn-primary btn-lg" onclick="window.registrarUbicacion()"><i class="fas fa-stopwatch"></i> ${textoBoton}</button>`;
        } else if (!puedeRegistrar) {
            btnContainer.innerHTML = `<button class="btn btn-danger btn-lg" disabled><i class="fas fa-ban"></i> ${permisosRegistro.comentario || 'Sin autorización'}</button>`;
        } else if (!accion && puedeRegistrar) {
            btnContainer.innerHTML = `<button class="btn btn-success btn-lg" disabled><i class="fas fa-check-circle"></i> Jornada completa</button>`;
        } else {
            btnContainer.innerHTML = `<button class="btn btn-secondary btn-lg" disabled><i class="fas fa-spinner fa-pulse"></i> Verificando...</button>`;
        }
    }
}

function iniciarMonitoreoUbicacionOptimizado() {
    if (intervaloUbicacion) clearInterval(intervaloUbicacion);

    let lastUpdate = 0;
    const UPDATE_INTERVAL = 30000;

    intervaloUbicacion = setInterval(async () => {
        const now = Date.now();
        if (now - lastUpdate < UPDATE_INTERVAL) return;
        lastUpdate = now;

        const dashboard = document.getElementById('dashboard-asistencia');
        if (dashboard && dashboard.style.display !== 'none') {
            await Promise.race([
                actualizarUbicacionSilenciosa(),
                new Promise((_, reject) => setTimeout(() => reject('timeout'), 5000))
            ]).catch(() => console.log('Timeout actualización ubicación'));
        }
    }, UPDATE_INTERVAL);
}

async function actualizarUbicacionSilenciosa() {
    const nuevaUbicacion = await obtenerUbicacionDispositivoOptimizado();
    if (nuevaUbicacion && nuevaUbicacion.disponible) {
        const hayCambioSignificativo = ubicacionActual.lat &&
            calcularDistanciaMetros(
                ubicacionActual.lat, ubicacionActual.lng,
                nuevaUbicacion.lat, nuevaUbicacion.lng
            ) > 10;

        if (hayCambioSignificativo || !ubicacionActual.disponible) {
            ubicacionActual = nuevaUbicacion;
            actualizarInterfazCompleta();
            actualizarInfoDistanciaMapa();
            if (userMarker && map) {
                userMarker.setLatLng([ubicacionActual.lat, ubicacionActual.lng]);
            }
        }
    }
}

async function refreshAsistencia() {
    console.log('🔄 Refrescando asistencia...');
    mostrarEstadoCarga(true);

    try {
        const [configuracion, ubicacion] = await Promise.all([
            cargarConfiguracionCompleta(),
            obtenerUbicacionDispositivoOptimizado()
        ]);

        if (configuracion) procesarDatosConfiguracion(configuracion);
        if (ubicacion && ubicacion.disponible) ubicacionActual = ubicacion;

        await renderizarTodoJunto();

        if (typeof window.refrescarMapaCompleto === 'function') {
            await window.refrescarMapaCompleto();
        }

        setTimeout(() => mostrarContenidoPrincipal(), 50);
    } catch (error) {
        console.error('Error en refresh:', error);
        mostrarErrorCarga(error);
    }
}

// =============================================
// FUNCIONES DEL MAPA
// =============================================

function obtenerIdUsuarioMapa() {
    if (userId) return userId;
    const userIdMeta = document.querySelector('meta[name="user-id"]')?.content;
    if (userIdMeta && userIdMeta !== 'null' && userIdMeta !== '') {
        userId = parseInt(userIdMeta);
        return userId;
    }
    const token = document.querySelector('meta[name="micro-token"]')?.content;
    if (token) {
        try {
            const payload = token.split('.')[1];
            const decoded = JSON.parse(atob(payload));
            userId = decoded.ID || decoded.id || null;
            return userId;
        } catch (e) { }
    }
    return 3;
}

async function initMapaAsistencia() {
    const mapContainer = document.getElementById('mapaAsistencia');
    if (!mapContainer) return false;

    if (map) {
        map.remove();
        map = null;
    }

    const centroMexico = [23.6345, -102.5528];

    map = L.map('mapaAsistencia', {
        center: centroMexico,
        zoom: 5,
        zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.fr/osmfr/{z}/{x}/{y}.png', {
        attribution: '&copy; OSM',
        maxZoom: 18,
        minZoom: 4,
        subdomains: 'abc'
    }).addTo(map);

    L.control.scale({ metric: true, imperial: false, position: 'bottomleft' }).addTo(map);

    if (ubicacionActual.disponible && ubicacionActual.lat) {
        agregarMarcadorUsuario(ubicacionActual.lat, ubicacionActual.lng);
    }

    dibujarPuntosChecada();
    map.invalidateSize();

    return true;
}

function agregarMarcadorUsuario(lat, lng) {
    if (!map) return;
    if (userMarker) map.removeLayer(userMarker);

    const userIcon = L.divIcon({
        className: 'user-marker-custom',
        html: `<div class="user-pulse-marker"><div class="pulse-ring"></div><div class="user-dot"><i class="fas fa-user-check"></i></div></div>`,
        iconSize: [40, 40],
        iconAnchor: [20, 20]
    });

    userMarker = L.marker([lat, lng], { icon: userIcon }).addTo(map);
}

function dibujarPuntosChecada() {
    if (!map) return;
    if (!puntosChecada.length) return;

    puntosMarcadores.forEach(item => {
        if (item.circle) map.removeLayer(item.circle);
        if (item.marker) map.removeLayer(item.marker);
    });
    puntosMarcadores = [];

    puntosChecada.forEach(punto => {
        const color = punto.tipo === 'personalizado' ? '#3b82f6' : '#8b5cf6';

        const circle = L.circle([punto.latitud, punto.longitud], {
            color: color,
            fillColor: color,
            fillOpacity: 0.15,
            radius: punto.radio,
            weight: 2
        }).addTo(map);

        const markerIcon = L.divIcon({
            className: 'punto-marker-custom',
            html: `<div class="punto-marker" style="border-left-color: ${color}; background: white; padding: 4px 10px; border-radius: 20px; display: flex; align-items: center; gap: 6px; font-size: 12px; white-space: nowrap; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                    <i class="fas ${punto.tipo === 'personalizado' ? 'fa-home' : 'fa-building'}" style="color: ${color}"></i>
                    <span class="punto-nombre">${punto.nombre}</span>
                   </div>`,
            iconSize: [punto.nombre.length * 7 + 30, 28],
            iconAnchor: [15, 14]
        });

        const marker = L.marker([punto.latitud, punto.longitud], { icon: markerIcon }).addTo(map);
        puntosMarcadores.push({ circle, marker, punto });
    });
}

function calcularDistanciaMetros(lat1, lng1, lat2, lng2) {
    const R = 6371e3;
    const φ1 = lat1 * Math.PI / 180;
    const φ2 = lat2 * Math.PI / 180;
    const Δφ = (lat2 - lat1) * Math.PI / 180;
    const Δλ = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function obtenerPuntoMasCercanoMapa(lat, lng) {
    if (!puntosChecada.length) return null;
    let masCercano = null;
    let distanciaMinima = Infinity;
    puntosChecada.forEach(punto => {
        const distancia = calcularDistanciaMetros(lat, lng, punto.latitud, punto.longitud);
        if (distancia < distanciaMinima) {
            distanciaMinima = distancia;
            masCercano = { punto, distancia };
        }
    });
    return masCercano;
}

function actualizarInfoDistanciaMapa() {
    const distanciaInfoDiv = document.getElementById('distanciaInfo');
    const mapaEstado = document.getElementById('mapaEstado');

    if (!distanciaInfoDiv) return;

    const textoDistancia = distanciaInfoDiv.querySelector('.distancia-info-texto');
    const iconoDistancia = distanciaInfoDiv.querySelector('i');

    if (!textoDistancia) return;

    if (!ubicacionActual.disponible || !ubicacionActual.lat) {
        if (iconoDistancia) {
            iconoDistancia.className = 'fas fa-spinner fa-pulse';
            iconoDistancia.style.color = '';
        }
        textoDistancia.textContent = 'Obteniendo ubicación...';
        if (mapaEstado) {
            const iconoEstado = mapaEstado.querySelector('i');
            const textoEstado = mapaEstado.querySelector('.mapa-estado-texto');
            if (iconoEstado) {
                iconoEstado.className = 'fas fa-exclamation-triangle';
                iconoEstado.style.color = '#ef4444';
            }
            if (textoEstado) textoEstado.textContent = 'Buscando GPS...';
        }
        return;
    }

    if (mapaEstado) {
        const iconoEstado = mapaEstado.querySelector('i');
        const textoEstado = mapaEstado.querySelector('.mapa-estado-texto');
        if (iconoEstado) {
            iconoEstado.className = 'fas fa-satellite-dish';
            iconoEstado.style.color = '#10b981';
        }
        if (textoEstado) textoEstado.textContent = 'GPS activo';
    }

    if (!puntosChecada.length) {
        if (iconoDistancia) {
            iconoDistancia.className = 'fas fa-info-circle';
            iconoDistancia.style.color = '';
        }
        textoDistancia.textContent = 'Cargando puntos de checada...';
        return;
    }

    const cercano = obtenerPuntoMasCercanoMapa(ubicacionActual.lat, ubicacionActual.lng);
    if (!cercano) return;

    const { punto, distancia } = cercano;
    const distanciaTexto = distancia < 1000 ? `${Math.round(distancia)} metros` : `${(distancia / 1000).toFixed(1)} km`;
    const dentro = distancia <= punto.radio;

    if (dentro) {
        if (iconoDistancia) {
            iconoDistancia.className = 'fas fa-check-circle';
            iconoDistancia.style.color = '#10b981';
        }
        textoDistancia.textContent = `✅ Dentro de "${punto.nombre}" (${distanciaTexto})`;
    } else {
        if (iconoDistancia) {
            iconoDistancia.className = 'fas fa-walking';
            iconoDistancia.style.color = '#f59e0b';
        }
        textoDistancia.textContent = `A ${distanciaTexto} de "${punto.nombre}"`;
    }
}

function actualizarUbicacionMapa(lat, lng, disponible) {
    if (disponible && lat && lng) {
        ubicacionActual.lat = lat;
        ubicacionActual.lng = lng;
        ubicacionActual.disponible = true;

        if (map && userMarker) {
            userMarker.setLatLng([lat, lng]);
        } else if (map) {
            agregarMarcadorUsuario(lat, lng);
        }
        actualizarInfoDistanciaMapa();
    } else {
        ubicacionActual.disponible = false;
        actualizarInfoDistanciaMapa();
    }
}

async function refrescarMapaCompleto() {
    if (map) {
        dibujarPuntosChecada();
        if (ubicacionActual.disponible && ubicacionActual.lat) {
            agregarMarcadorUsuario(ubicacionActual.lat, ubicacionActual.lng);
        }
        actualizarInfoDistanciaMapa();
    }
}

async function inicializarModuloMapa() {
    const mapContainer = document.getElementById('mapaAsistencia');
    if (!mapContainer) {
        setTimeout(() => inicializarModuloMapa(), 500);
        return;
    }
    if (map) return;
    await initMapaAsistencia();
    actualizarInfoDistanciaMapa();
}

function actualizarResumenSemanalHorizontal() {
    const filaContainer = document.getElementById('resumenDiasFila');
    if (!filaContainer) return;

    if (!historialSemana || historialSemana.length === 0) {
        filaContainer.innerHTML = '<div class="text-muted text-center py-4 w-100">Cargando resumen...</div>';
        return;
    }

    const semanaFecha = document.getElementById('resumenSemanaFecha');
    if (semanaFecha) {
        semanaFecha.textContent = obtenerRangoSemana();
    }

    // ✅ Encontrar el día actual
    let hoyIndex = -1;
    let html = '';

    historialSemana.forEach((dia, index) => {
        const diaNombre = dia.diaNombre;
        const fechaNumero = dia.fechaNumero || '';
        const esHoy = dia.esHoy;

        if (esHoy) hoyIndex = index;

        const activo = (diaSeleccionadoIndex === index);

        html += `<div class="resumen-dia-card-horizontal ${esHoy ? 'today' : ''} ${activo ? 'active' : ''}" onclick="seleccionarDiaResumen(${index})">
                    <div class="resumen-dia-nombre-horizontal">${diaNombre}</div>
                    <div class="resumen-dia-fecha-horizontal">${fechaNumero}</div>
                </div>`;
    });
    filaContainer.innerHTML = html;

    // ✅ Si no hay día seleccionado, usar el día actual
    if (diaSeleccionadoIndex === null) {
        if (hoyIndex !== -1) {
            diaSeleccionadoIndex = hoyIndex;
        } else if (historialSemana.length > 0) {
            diaSeleccionadoIndex = 0;
        }
    }

    if (diaSeleccionadoIndex !== null && historialSemana[diaSeleccionadoIndex]) {
        mostrarDetalleDia(diaSeleccionadoIndex);
    }
}

function mostrarDetalleDia(index) {
    const panel = document.getElementById('resumenDetallePanel');
    const contenido = document.getElementById('resumenDetalleContenido');
    const dia = historialSemana[index];
    if (!panel || !contenido || !dia) return;

    const esHoy = dia.esHoy;
    console.log('📅 Día seleccionado:', index, 'esHoy:', esHoy);
    console.log('📊 Datos del día:', dia);

    const siguientePendiente = !dia.entrada ? 'entrada' :
        (!dia.comedor ? 'comedor' :
            (!dia.regreso ? 'regreso' :
                (!dia.salida ? 'salida' : null)));

    console.log('➡️ Siguiente pendiente:', siguientePendiente);

    const generarRegistro = (label, hora, ubicacion, tipo, estado) => {
        let estadoIcono = '';
        let estadoTexto = '';
        let estadoColor = '';
        let clickeable = false;
        let evento = '';
        let accionTexto = '';

        const iconos = {
            'entrada': '<i class="fas fa-door-open"></i>',
            'comedor': '<i class="fas fa-utensils"></i>',
            'regreso': '<i class="fas fa-undo-alt"></i>',
            'salida': '<i class="fas fa-door-closed"></i>'
        };

        const iconoFinal = iconos[tipo] || '<i class="fas fa-clock"></i>';

        if (estado === 'completado') {
            estadoIcono = '<i class="fas fa-check-circle"></i>';
            estadoTexto = 'Completado';
            estadoColor = '#28a745';
            clickeable = false;
        } else if (estado === 'pendiente') {
            estadoIcono = '<i class="fas fa-clock"></i>';
            estadoTexto = 'Pendiente';
            estadoColor = '#ff613c';
            clickeable = (esHoy && tipo === siguientePendiente);

            if (tipo === 'entrada') {
                evento = 'ENTRADA';
                accionTexto = 'ENTRADA';
            } else if (tipo === 'comedor') {
                evento = 'SALIDA_COMEDOR';
                accionTexto = 'SALIDA A COMEDOR';
            } else if (tipo === 'regreso') {
                evento = 'ENTRADA_COMEDOR';
                accionTexto = 'REGRESO DE COMEDOR';
            } else if (tipo === 'salida') {
                evento = 'SALIDA';
                accionTexto = 'SALIDA';
            }
        } else {
            estadoIcono = '<i class="fas fa-lock"></i>';
            estadoTexto = 'Bloqueado';
            estadoColor = '#6c757d';
            clickeable = false;
        }

        const clickeableClass = clickeable ? 'clickeable-registro' : '';
        const cursorStyle = clickeable ? 'cursor: pointer;' : 'cursor: default;';

        // ✅ Solo agregar data attributes si es clickeable
        const dataAttrs = clickeable ? `data-evento="${evento}" data-accion="${accionTexto}"` : '';

        return `
    <div class="resumen-detalle-registro ${estado} ${clickeableClass}" style="${cursorStyle}" ${dataAttrs} data-tipo="${tipo}">
        <div class="resumen-detalle-icono ${tipo}">
            ${iconoFinal} 
        </div>
        <div class="resumen-detalle-etiqueta">${label}</div>
        <div class="resumen-detalle-hora">${hora || '—:—:—'}</div>
        <div class="resumen-detalle-ubicacion">${ubicacion || 'Pendiente'}</div>
        <div class="resumen-detalle-estado" style="color: ${estadoColor}">
            ${estadoIcono} <span>${estadoTexto}</span>
        </div>
    </div>`;
    };

    const html = `
        <div class="resumen-detalle-registros">
            ${generarRegistro('ENTRADA', dia.entrada, dia.entradaUbicacion, 'entrada',
        dia.entrada ? 'completado' : (esHoy && !dia.entrada ? 'pendiente' : 'bloqueado'))}
            
            ${generarRegistro('SALIDA COMEDOR', dia.comedor, dia.comedorUbicacion, 'comedor',
            dia.comedor ? 'completado' : (esHoy && dia.entrada && !dia.comedor ? 'pendiente' : 'bloqueado'))}
            
            ${generarRegistro('REGRESO COMEDOR', dia.regreso, dia.regresoUbicacion, 'regreso',
                dia.regreso ? 'completado' : (esHoy && dia.comedor && !dia.regreso ? 'pendiente' : 'bloqueado'))}
            
            ${generarRegistro('SALIDA', dia.salida, dia.salidaUbicacion, 'salida',
                    dia.salida ? 'completado' : (esHoy && dia.regreso && !dia.salida ? 'pendiente' : 'bloqueado'))}
        </div>`;

    contenido.innerHTML = html;
    panel.style.display = 'block';

    // ✅ Agregar event listeners después de inyectar el HTML
    document.querySelectorAll('.resumen-detalle-registro.clickeable-registro').forEach(el => {
        el.removeEventListener('click', handleRegistroClick);
        el.addEventListener('click', handleRegistroClick);
    });
}

// ✅ Manejador de clic para los registros
function handleRegistroClick(event) {
    event.stopPropagation();
    const element = event.currentTarget;
    const evento = element.dataset.evento;
    const accionTexto = element.dataset.accion;
    console.log('Click detectado', { evento, accionTexto });
    if (!evento) {
        console.warn('No se encontró evento');
        return;
    }

    Swal.fire({
        title: `¿Registrar ${accionTexto}?`,
        text: `Se abrirá la cámara para verificar tu rostro`,
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: 'Sí, registrar',
        cancelButtonText: 'Cancelar'
    }).then(async (result) => {
        if (result.isConfirmed) {
            await registrarPorEvento(evento, accionTexto);
        }
    });
}

function seleccionarDiaResumen(index) {
    if (diaSeleccionadoIndex === index) return;
    diaSeleccionadoIndex = index;
    actualizarResumenSemanalHorizontal();
}

function obtenerRangoSemana() {
    if (!historialSemana.length) return '';

    // Buscar la primera fecha válida (que no sea null)
    let primeraFechaStr = null;
    let ultimaFechaStr = null;

    for (let i = 0; i < historialSemana.length; i++) {
        if (historialSemana[i].fecha && !primeraFechaStr) {
            primeraFechaStr = historialSemana[i].fecha;
        }
        if (historialSemana[i].fecha) {
            ultimaFechaStr = historialSemana[i].fecha;
        }
    }

    if (!primeraFechaStr) return '';

    const meses = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];

    // Parsear fechas correctamente
    const parsearFecha = (fechaStr) => {
        if (!fechaStr) return null;
        const [year, month, day] = fechaStr.split('-');
        return new Date(Date.UTC(year, month - 1, day));
    };

    const fechaInicio = parsearFecha(primeraFechaStr);
    const fechaFin = parsearFecha(ultimaFechaStr);

    if (!fechaInicio || !fechaFin) return '';

    return `${fechaInicio.getUTCDate()} ${meses[fechaInicio.getUTCMonth()]} - ${fechaFin.getUTCDate()} ${meses[fechaFin.getUTCMonth()]}`;
}

function obtenerNombreDiaCompleto(index) {
    const dias = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
    return dias[index];
}

function obtenerDiaNumero(fechaStr) {
    if (!fechaStr) return '';
    const [year, month, day] = fechaStr.split('-');
    return parseInt(day);
}

function obtenerMesAbreviatura(fechaStr) {
    if (!fechaStr) return '';
    const mesesAbrev = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    const [year, month, day] = fechaStr.split('-');
    return mesesAbrev[parseInt(month) - 1];
}

// =============================================
// RELOJ EN TIEMPO REAL
// =============================================

function iniciarRelojTiempoReal() {
    if (intervaloReloj) clearInterval(intervaloReloj);
    intervaloReloj = setInterval(() => {
        const statusHoraSpan = document.getElementById('statusHora');
        if (statusHoraSpan) {
            const horaTexto = document.querySelector('#statusHora .status-hora-texto');
            if (horaTexto) {
                horaTexto.textContent = obtenerHoraActualSimple();
            } else {
                statusHoraSpan.innerHTML = `<span class="status-hora-texto">${obtenerHoraActualSimple()}</span>`;
            }
        }
    }, 1000);
}

// =============================================
// FUNCIONES DE FOTO USUARIO
// =============================================

async function cargarFotoUsuario(idUsuario) {
    try {
        const token = document.querySelector('meta[name="micro-token"]')?.content;
        const response = await fetch(`/api/geolocalizacion/reconocimiento_facial/foto/${idUsuario}`, {
            method: 'GET',
            headers: { 'Authorization': 'Bearer ' + token }
        });

        if (response.ok) {
            const blob = await response.blob();
            const url = URL.createObjectURL(blob);
            const imgElement = document.getElementById('userAvatarStatus');
            if (imgElement) {
                imgElement.src = url;
                imgElement.style.display = 'block';
                const parent = imgElement.parentElement;
                const fallback = parent?.querySelector('.foto-fallback');
                if (fallback) fallback.remove();
            }
        }
    } catch (error) {
        console.log('Foto no disponible');
    }
}

function abrirSelectorFoto() {
    document.getElementById('inputFotoUsuario')?.click();
}

async function subirFotoSeleccionada(input) {
    const file = input.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
        Swal.fire({ icon: 'error', title: 'Archivo inválido', text: 'Selecciona una imagen válida' });
        return;
    }

    if (file.size > 5 * 1024 * 1024) {
        Swal.fire({ icon: 'error', title: 'Archivo muy grande', text: 'La imagen no debe superar los 5MB' });
        return;
    }

    Swal.fire({ title: 'Subiendo foto...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });

    try {
        const idUsuario = obtenerIdUsuarioMapa();
        const token = document.querySelector('meta[name="micro-token"]')?.content;
        const csrfToken = document.querySelector('meta[name="csrf-token"]')?.content;

        const formData = new FormData();
        formData.append('archivo', file);
        formData.append('_token', csrfToken);

        const response = await fetch(`/api/geolocalizacion/reconocimiento_facial/foto/${idUsuario}`, {
            method: 'POST',
            headers: { 'Authorization': 'Bearer ' + token, 'Accept': 'application/json' },
            body: formData
        });

        const result = await response.json();

        if (response.ok && result.success) {
            const reader = new FileReader();
            reader.onload = function (e) {
                const img = document.getElementById('userAvatarStatus');
                if (img) {
                    img.src = e.target.result;
                    img.style.display = 'block';
                    const parent = img.parentElement;
                    const fallback = parent?.querySelector('.foto-fallback');
                    if (fallback) fallback.remove();
                }
            };
            reader.readAsDataURL(file);

            Swal.fire({ icon: 'success', title: '¡Foto actualizada!', timer: 2000, showConfirmButton: false });
        } else {
            throw new Error(result.message || 'Error al subir la foto');
        }
    } catch (error) {
        Swal.fire({ icon: 'error', title: 'Error', text: error.message });
    }
    input.value = '';
}

function actualizarDatosUsuarioEnBanner(userData) {
    if (!userData) return;
    const numSpan = document.getElementById('statusNumeroEmpleado');
    const nameSpan = document.getElementById('statusUserName');
    const puestoSpan = document.getElementById('statusPuesto');
    if (numSpan && userData.numeroEmpleado) numSpan.textContent = `📋 Empleado: ${userData.numeroEmpleado}`;
    if (nameSpan && userData.nombre) nameSpan.textContent = userData.nombre;
    if (puestoSpan && userData.puesto) puestoSpan.textContent = userData.puesto;
}

// =============================================
// EXPORTAR FUNCIONES GLOBALES
// =============================================
window.initAsistencia = initAsistencia;
window.registrarUbicacion = registrarUbicacion;
window.refreshAsistencia = refreshAsistencia;
window.actualizarUbicacionMapa = actualizarUbicacionMapa;
window.refrescarMapaCompleto = refrescarMapaCompleto;
window.inicializarModuloMapa = inicializarModuloMapa;
window.seleccionarDiaResumen = seleccionarDiaResumen;
window.actualizarResumenSemanalHorizontal = actualizarResumenSemanalHorizontal;
window.abrirSelectorFoto = abrirSelectorFoto;
window.subirFotoSeleccionada = subirFotoSeleccionada;
window.cargarFotoUsuario = cargarFotoUsuario;
window.registrarPorEvento = registrarPorEvento;
window.handleRegistroClick = handleRegistroClick;

console.log('✅ Módulo de asistencia con reconocimiento facial cargado correctamente');