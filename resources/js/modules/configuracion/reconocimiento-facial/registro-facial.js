// ============================================
// REGISTRO FACIAL - CÓDIGO FINAL
// Con validación de posición dentro del círculo
// ============================================

class RegistroFacial {
    constructor() {
        this.video = null;
        this.stream = null;
        this.empleado = null;
        this.activo = false;
        this.procesando = false;
        this.direccionRequerida = 'FRONTAL';
        this.porcentajeActual = 0;

        this.ultimaDeteccion = null;
        this.framesQuietos = 0;

        // Elementos DOM
        this.videoElement = null;
        this.canvasElement = null;
        this.estadoDiv = null;
        this.guiaDiv = null;
        this.progresoBar = null;
        this.progresoTexto = null;
        this.circuloGuia = null;

        // Paginación
        this.paginaActualEmpleados = 0;
        this.totalPaginasEmpleados = 0;
        this.totalEmpleados = 0;
        this.busquedaActual = '';
        this.timeoutBusqueda = null;

        // Binding
        this.init = this.init.bind(this);
        this.initEvents = this.initEvents.bind(this);
        this.iniciarCamara = this.iniciarCamara.bind(this);
        this.detenerCamara = this.detenerCamara.bind(this);
        this.iniciarRegistro = this.iniciarRegistro.bind(this);
        this.seleccionarEmpleado = this.seleccionarEmpleado.bind(this);
        this.abrirModalEmpleados = this.abrirModalEmpleados.bind(this);
        this.cerrarModalEmpleados = this.cerrarModalEmpleados.bind(this);
        this.cargarEmpleados = this.cargarEmpleados.bind(this);
        this.actualizarPaginacion = this.actualizarPaginacion.bind(this);
        this.estaDentroDelCirculo = this.estaDentroDelCirculo.bind(this);
    }

    // ============================================
    // INICIALIZACIÓN
    // ============================================
    async init() {
        this.videoElement = document.getElementById('videoFacial');
        this.canvasElement = document.getElementById('canvasFacial');
        this.estadoDiv = document.getElementById('estadoCamaraFacial');
        this.guiaDiv = document.getElementById('guiaTextoFacial');
        this.progresoBar = document.getElementById('progresoBarFacial');
        this.progresoTexto = document.getElementById('progresoTextoFacial');
        this.circuloGuia = document.querySelector('.circulo-guia');

        await this.cargarModelos();
        await this.iniciarCamara();
        this.initEvents();

        // Estado inicial
        this.actualizarCirculo('gris', '👤 Selecciona un empleado', null);
        this.actualizarEstado('👤 Selecciona un empleado y presiona "Iniciar Registro"');
        this.actualizarPorcentaje(0);
    }

    // ============================================
    // EVENTOS
    // ============================================
    initEvents() {
        const btnSeleccionar = document.getElementById('btnAbrirModalEmpleadoFacial');
        if (btnSeleccionar) {
            btnSeleccionar.addEventListener('click', () => this.abrirModalEmpleados());
        }

        const btnIniciar = document.getElementById('btnIniciarFacial');
        if (btnIniciar) {
            btnIniciar.addEventListener('click', () => this.iniciarRegistro());
        }

        const cerrarCamaraBtn = document.getElementById('cerrarCamaraBtn');
        if (cerrarCamaraBtn) {
            cerrarCamaraBtn.addEventListener('click', () => this.detenerCamara());
        }

        const closeBtn = document.getElementById('closeModalEmpleadosFacialBtn');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => this.cerrarModalEmpleados());
        }

        const cancelBtn = document.getElementById('cancelarEmpleadosFacialBtn');
        if (cancelBtn) {
            cancelBtn.addEventListener('click', () => this.cerrarModalEmpleados());
        }

        const buscador = document.getElementById('buscadorEmpleadosFacial');
        if (buscador) {
            buscador.addEventListener('input', (e) => {
                clearTimeout(this.timeoutBusqueda);
                this.timeoutBusqueda = setTimeout(() => {
                    this.busquedaActual = e.target.value;
                    this.paginaActualEmpleados = 0;
                    this.cargarEmpleados();
                }, 500);
            });
        }
    }

    // ============================================
    // ACTUALIZAR TEXTO EXPLICATIVO DEBAJO
    // ============================================
    actualizarEstado(mensaje) {
        if (this.estadoDiv) {
            this.estadoDiv.innerHTML = mensaje;
        }
    }

    // ============================================
    // ACTUALIZAR PORCENTAJE (dentro del círculo)
    // ============================================
    actualizarPorcentaje(porcentaje) {
        if (this.progresoBar) {
            this.progresoBar.style.width = `${porcentaje}%`;
        }
        if (this.progresoTexto) {
            this.progresoTexto.textContent = `${porcentaje}%`;
        }
    }

    // ============================================
    // ACTUALIZAR CÍRCULO (mensaje + porcentaje dentro)
    // ============================================
    actualizarCirculo(tipo, mensaje, porcentaje = null) {
        if (!this.circuloGuia) {
            this.circuloGuia = document.querySelector('.circulo-guia');
            if (!this.circuloGuia) return;
        }

        const textoGuia = document.querySelector('.texto-guia');

        // Limpiar clases y fondos
        this.circuloGuia.classList.remove('verde', 'naranja', 'rojo', 'gris');
        this.circuloGuia.style.background = 'transparent';
        this.circuloGuia.style.backgroundColor = 'transparent';

        // Aplicar color del borde
        switch (tipo) {
            case 'verde':
                this.circuloGuia.classList.add('verde');
                this.circuloGuia.style.border = '3px solid #10b981';
                this.circuloGuia.style.boxShadow = '0 0 20px rgba(16, 185, 129, 0.3)';
                break;
            case 'naranja':
                this.circuloGuia.classList.add('naranja');
                this.circuloGuia.style.border = '3px solid #f59e0b';
                this.circuloGuia.style.boxShadow = '0 0 20px rgba(245, 158, 11, 0.3)';
                break;
            case 'rojo':
                this.circuloGuia.classList.add('rojo');
                this.circuloGuia.style.border = '3px solid #ef4444';
                this.circuloGuia.style.boxShadow = '0 0 20px rgba(239, 68, 68, 0.3)';
                break;
            default:
                this.circuloGuia.classList.add('gris');
                this.circuloGuia.style.border = '3px solid #6b7280';
                this.circuloGuia.style.boxShadow = 'none';
        }

        // Construir HTML del círculo: mensaje + porcentaje
        if (textoGuia) {
            let html = '';
            if (mensaje) {
                html += `<div style="font-size: 16px; margin-bottom: 8px;">${mensaje}</div>`;
            }
            if (porcentaje !== null && porcentaje > 0 && porcentaje < 100) {
                html += `<div style="font-size: 16px; font-weight: bold;">${porcentaje}%</div>`;
            } else if (porcentaje === 100) {
                html += `<div style="font-size: 16px; font-weight: bold;">✓ 100%</div>`;
            }
            textoGuia.innerHTML = html;
            textoGuia.style.background = 'transparent';
            textoGuia.style.textShadow = '1px 1px 2px rgba(0,0,0,0.5)';
        }
    }

    estaDentroDelCirculo(deteccion) {
        if (!this.circuloGuia) return true;

        const rectCirculo = this.circuloGuia.getBoundingClientRect();
        const rectVideo = this.videoElement.getBoundingClientRect();
        const videoWidth = rectVideo.width;

        let centroCirculoX = rectCirculo.left + rectCirculo.width / 2 - rectVideo.left;
        centroCirculoX = videoWidth - centroCirculoX;

        const centroCirculoY = rectCirculo.top + rectCirculo.height / 2 - rectVideo.top;
        const radioCirculo = rectCirculo.width / 2;

        const puntos = deteccion.landmarks.positions;
        const centroRostroX = (puntos[0].x + puntos[16].x) / 2;
        const centroRostroY = (puntos[0].y + puntos[16].y) / 2;

        const distancia = Math.sqrt(
            Math.pow(centroRostroX - centroCirculoX, 2) +
            Math.pow(centroRostroY - centroCirculoY, 2)
        );

        // 150% del radio
        const tolerancia = radioCirculo * 1.45;

        return distancia < tolerancia;
    }
    // ============================================
    // CARGAR MODELOS
    // ============================================
    async cargarModelos() {
        const MODEL_URL = '/models/';
        await faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL);
        await faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL);
        await faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL);
    }

    // ============================================
    // INICIAR CÁMARA
    // ============================================
    async iniciarCamara() {
        try {
            this.stream = await navigator.mediaDevices.getUserMedia({ video: true });
            this.videoElement.srcObject = this.stream;
            this.videoElement.style.display = 'block';
            await this.videoElement.play();

            document.getElementById('camaraPlaceholderFacial').style.display = 'none';
            document.getElementById('camaraOverlayFacial').style.display = 'flex';
            document.getElementById('camaraControlsFacial').style.display = 'flex';
            document.getElementById('cerrarCamaraBtn').style.display = 'flex';

            this.iniciarDeteccion();

        } catch (error) {
            console.error('Error:', error);
            this.actualizarEstado('❌ Error: cámara no disponible');
        }
    }

    // ============================================
    // DETENER CÁMARA
    // ============================================
    detenerCamara() {
        if (this.stream) {
            this.stream.getTracks().forEach(track => track.stop());
            this.stream = null;
        }
        this.activo = false;
        this.empleado = null;

        document.getElementById('camaraPlaceholderFacial').style.display = 'flex';
        this.videoElement.style.display = 'none';
        document.getElementById('camaraOverlayFacial').style.display = 'none';
        document.getElementById('camaraControlsFacial').style.display = 'none';
        document.getElementById('cerrarCamaraBtn').style.display = 'none';

        document.getElementById('empleadoDisplayFacial').innerHTML = '<span class="placeholder-text">Ningún empleado seleccionado</span>';
        document.getElementById('infoEmpleadoFacial').style.display = 'none';
        document.getElementById('btnIniciarFacial').style.display = 'none';

        this.actualizarCirculo('gris', '👤 Selecciona un empleado', null);
        this.actualizarEstado('👤 Selecciona un empleado y presiona "Iniciar Registro"');
        this.actualizarPorcentaje(0);
    }

    // ============================================
    // CALCULAR DIRECCIÓN
    // ============================================
    calcularDireccion(landmarks) {
        const pos = landmarks.positions;
        const izquierda = pos[0].x;
        const derecha = pos[16].x;
        const nariz = pos[30].x;
        const ancho = derecha - izquierda;
        const posNariz = (nariz - izquierda) / ancho;

        if (posNariz < 0.4) return "DERECHA";
        if (posNariz > 0.6) return "IZQUIERDA";
        return "FRONTAL";
    }

    estaQuieto(deteccion) {
        if (!this.ultimaDeteccion) {
            this.ultimaDeteccion = deteccion;
            this.framesQuietos = 0;
            return false;
        }

        const puntosActuales = deteccion.landmarks.positions;
        const puntosAnteriores = this.ultimaDeteccion.landmarks.positions;

        let diferencia = 0;
        for (let i = 0; i < puntosActuales.length; i++) {
            const dx = puntosActuales[i].x - puntosAnteriores[i].x;
            const dy = puntosActuales[i].y - puntosAnteriores[i].y;
            diferencia += Math.sqrt(dx * dx + dy * dy);
        }

        const promedio = diferencia / puntosActuales.length;
        this.ultimaDeteccion = deteccion;

        // Reducido de 6 a 3 frames
        if (promedio < 3) {  // También aumenté el umbral de movimiento
            this.framesQuietos++;
            return this.framesQuietos >= 3;  // Antes 6
        } else {
            this.framesQuietos = 0;
            return false;
        }
    }

    // ============================================
    // ENVIAR REGISTRO A LARAVEL
    // ============================================
    async enviarRegistro(idPersona, descriptor, direccion, imagenBase64) {
        const token = document.querySelector('meta[name="micro-token"]')?.content;
        const csrfToken = document.querySelector('meta[name="csrf-token"]')?.content;

        try {
            const response = await fetch('/api/geolocalizacion/reconocimiento_facial/registro', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    'Authorization': 'Bearer ' + token,
                    'X-CSRF-TOKEN': csrfToken
                },
                body: JSON.stringify({
                    idPersona: parseInt(idPersona),
                    reconocimiento: Array.from(descriptor),
                    direccion: direccion,
                    imagenBase64: imagenBase64
                })
            });

            const resultado = await response.json();

            if (response.ok && resultado.success !== false) {
                if (resultado.porcentaje !== undefined) {
                    this.porcentajeActual = resultado.porcentaje;
                }
                if (resultado.direccionCaraSiguiente) {
                    this.direccionRequerida = resultado.direccionCaraSiguiente;
                }

                if (this.porcentajeActual >= 100) {
                    this.registroCompletado();
                } else {
                    let dirTexto = '';
                    switch (this.direccionRequerida) {
                        case 'FRONTAL': dirTexto = 'FRENTE'; break;
                        case 'DERECHA': dirTexto = 'DERECHA'; break;
                        case 'IZQUIERDA': dirTexto = 'IZQUIERDA'; break;
                    }

                    this.actualizarCirculo('verde', `✅ Siguiente posición`, this.porcentajeActual);
                    this.actualizarEstado(`📤 Captura correcta. Gira a ${dirTexto}`);

                    this.procesando = false;
                    this.ultimaDeteccion = null;
                    this.framesQuietos = 0;
                }
            } else {
                throw new Error(resultado.message || 'Error en el registro');
            }

        } catch (error) {
            console.error('Error:', error);
            this.actualizarEstado(`❌ ${error.message}`);
            this.procesando = false;
            this.ultimaDeteccion = null;
            this.framesQuietos = 0;
        }
    }

    // ============================================
    // CAPTURAR Y ENVIAR FOTO
    // ============================================
    async capturarYEnviar() {
        if (!this.empleado || !this.activo || this.procesando) return;

        this.procesando = true;
        this.actualizarEstado('⏳ Procesando...');

        const ctx = this.canvasElement.getContext('2d');
        this.canvasElement.width = this.videoElement.videoWidth;
        this.canvasElement.height = this.videoElement.videoHeight;
        ctx.drawImage(this.videoElement, 0, 0, this.canvasElement.width, this.canvasElement.height);

        try {
            const deteccion = await faceapi.detectSingleFace(this.canvasElement, new faceapi.TinyFaceDetectorOptions())
                .withFaceLandmarks()
                .withFaceDescriptor();

            if (!deteccion) {
                this.procesando = false;
                this.actualizarCirculo('rojo', '❌ No hay rostro', this.porcentajeActual);
                this.actualizarEstado('😕 Coloca tu rostro dentro del círculo');
                return;
            }

            if (!this.estaDentroDelCirculo(deteccion)) {
                this.actualizarCirculo('naranja', '📌 Acércate al círculo', this.porcentajeActual);
                this.actualizarEstado('🎯 Acerca tu rostro al círculo');
                return;
            }

            const direccionDetectada = this.calcularDireccion(deteccion.landmarks);

            if (direccionDetectada !== this.direccionRequerida) {
                this.procesando = false;
                let dirTexto = '';
                switch (this.direccionRequerida) {
                    case 'FRONTAL': dirTexto = 'FRENTE'; break;
                    case 'DERECHA': dirTexto = 'DERECHA'; break;
                    case 'IZQUIERDA': dirTexto = 'IZQUIERDA'; break;
                }
                this.actualizarCirculo('naranja', `🔄 Gira a ${dirTexto}`, this.porcentajeActual);
                this.actualizarEstado(`🧭 Gira la cara hacia ${dirTexto}`);
                return;
            }

            const fotoBase64 = this.canvasElement.toDataURL('image/jpeg', 0.8);

            await this.enviarRegistro(
                this.empleado.id,
                deteccion.descriptor,
                direccionDetectada,
                fotoBase64
            );

        } catch (error) {
            console.error('Error:', error);
            this.procesando = false;
            this.actualizarEstado('❌ Error al procesar');
        }
    }

    // ============================================
    // DETECCIÓN CONTINUA
    // ============================================
    iniciarDeteccion() {
        setInterval(async () => {
            if (!this.empleado || !this.activo || this.procesando) return;

            try {
                const deteccion = await faceapi.detectSingleFace(this.videoElement, new faceapi.TinyFaceDetectorOptions())
                    .withFaceLandmarks();

                if (deteccion) {
                    // VALIDAR POSICIÓN DENTRO DEL CÍRCULO PRIMERO
                    if (!this.estaDentroDelCirculo(deteccion)) {
                        this.actualizarCirculo('naranja', '📌 Centra tu rostro', this.porcentajeActual);
                        this.actualizarEstado('🎯 Coloca tu rostro dentro del círculo');
                        return;
                    }

                    const quieto = this.estaQuieto(deteccion);
                    const direccionDetectada = this.calcularDireccion(deteccion.landmarks);

                    // Validar dirección
                    if (direccionDetectada !== this.direccionRequerida) {
                        let dirTexto = '';
                        switch (this.direccionRequerida) {
                            case 'FRONTAL': dirTexto = 'FRENTE'; break;
                            case 'DERECHA': dirTexto = 'DERECHA'; break;
                            case 'IZQUIERDA': dirTexto = 'IZQUIERDA'; break;
                        }
                        this.actualizarCirculo('naranja', `🔄 Gira a ${dirTexto}`, this.porcentajeActual);
                        this.actualizarEstado(`🧭 Gira la cara hacia ${dirTexto}`);
                        return;
                    }

                    // Dirección correcta pero no quieto
                    if (!quieto) {
                        this.actualizarCirculo('naranja', `⏳ Mantente quieto`, this.porcentajeActual);
                        this.actualizarEstado('💫 Mantén el rostro quieto para capturar');
                        return;
                    }

                    // Dirección correcta Y quieto -> capturar
                    if (quieto && direccionDetectada === this.direccionRequerida && !this.procesando) {
                        this.actualizarCirculo('verde', '📸 Capturando...', this.porcentajeActual);
                        this.actualizarEstado('⏳ Procesando...');
                        this.capturarYEnviar();
                    }

                } else {
                    this.actualizarCirculo('rojo', '❌ No hay rostro', this.porcentajeActual);
                    this.actualizarEstado('😕 Coloca tu rostro dentro del círculo');
                }
            } catch (error) {
                console.error('Error en detección:', error);
            }
        }, 500);
    }

    // ============================================
    // REGISTRO COMPLETADO
    // ============================================
    registroCompletado() {
        this.activo = false;
        this.procesando = false;

        this.actualizarCirculo('verde', '🎉 Completado', 100);
        this.actualizarEstado('🏆 Registro facial completado');

        Swal.fire({
            icon: 'success',
            title: '¡Registro completado!',
            html: `<strong>${this.empleado.nombre}</strong><br>Registro facial exitoso al 100%`,
            confirmButtonText: '✓ Aceptar',
            confirmButtonColor: '#28a745',
            allowOutsideClick: false,
            allowEscapeKey: false
        }).then((result) => {
            if (result.isConfirmed) {
                this.empleado = null;
                this.porcentajeActual = 0;
                this.direccionRequerida = 'FRONTAL';
                this.activo = false;

                this.actualizarPorcentaje(0);
                this.actualizarCirculo('gris', '👤 Selecciona un empleado', null);
                this.actualizarEstado('👤 Selecciona un empleado y presiona "Iniciar Registro"');

                document.getElementById('empleadoDisplayFacial').innerHTML = '<span class="placeholder-text">Ningún empleado seleccionado</span>';
                document.getElementById('infoEmpleadoFacial').style.display = 'none';
                document.getElementById('btnIniciarFacial').style.display = 'none';
            }
        });
    }

    // ============================================
    // INICIAR REGISTRO
    // ============================================
    iniciarRegistro() {
        if (!this.empleado) {
            Swal.fire({
                icon: 'warning',
                title: 'Error',
                text: 'Selecciona un empleado antes de iniciar',
                confirmButtonText: 'OK',
                timer: 2000
            });
            return;
        }

        this.activo = true;
        this.procesando = false;
        this.porcentajeActual = 0;
        this.direccionRequerida = 'FRONTAL';
        this.ultimaDeteccion = null;
        this.framesQuietos = 0;

        this.actualizarPorcentaje(0);
        this.actualizarCirculo('naranja', '😐 Mira al FRENTE', 0);
        this.actualizarEstado(`🎯 Registrando a ${this.empleado.nombre} - 0%`);
    }

    seleccionarEmpleado(id, nombre, numero) {
        this.empleado = { id, nombre, numero };

        const displayDiv = document.getElementById('empleadoDisplayFacial');
        if (displayDiv) displayDiv.innerHTML = `<span><i class="fas fa-user-check"></i> ${nombre} (${numero})</span>`;

        const nombreSpan = document.getElementById('empleadoNombreFacial');
        if (nombreSpan) nombreSpan.innerHTML = nombre;

        const numeroSpan = document.getElementById('empleadoNumeroFacial');
        if (numeroSpan) numeroSpan.innerHTML = numero;

        const infoDiv = document.getElementById('infoEmpleadoFacial');
        if (infoDiv) infoDiv.style.display = 'block';

        const btnIniciar = document.getElementById('btnIniciarFacial');
        if (btnIniciar) btnIniciar.style.display = 'block';

        this.actualizarEstado(`✅ ${nombre} - Presiona "Iniciar Registro"`);
        this.cerrarModalEmpleados();
    }

    // ============================================
    // MODAL DE EMPLEADOS
    // ============================================
    abrirModalEmpleados() {
        const modal = document.getElementById('modalEmpleadosFacial');
        if (modal) {
            modal.style.display = 'flex';
            this.paginaActualEmpleados = 0;
            this.busquedaActual = '';
            const buscador = document.getElementById('buscadorEmpleadosFacial');
            if (buscador) buscador.value = '';
            this.cargarEmpleados();
        }
    }

    cerrarModalEmpleados() {
        const modal = document.getElementById('modalEmpleadosFacial');
        if (modal) modal.style.display = 'none';
    }

    async cargarEmpleados() {
        const tbody = document.getElementById('tablaEmpleadosFacial');
        if (!tbody) return;

        tbody.innerHTML = '<tr><td colspan="3" class="text-center py-4">Cargando...</td></tr>';

        const token = document.querySelector('meta[name="csrf-token"]')?.content;

        try {
            let url = this.busquedaActual
                ? `/api/personas/buscar/usuarios/por-nombre?page=${this.paginaActualEmpleados}&size=10&estado=1&nombre=${encodeURIComponent(this.busquedaActual)}`
                : `/api/personas/buscar/usuarios?page=${this.paginaActualEmpleados}&size=10&estado=1`;

            const response = await fetch(url, {
                headers: { 'X-CSRF-TOKEN': token, 'Accept': 'application/json' }
            });

            const result = await response.json();
            const empleados = result.success ? (result.data || []) : (result.data || []);
            this.totalPaginasEmpleados = result.pagination?.totalPaginas || result.totalPaginas || 1;
            this.totalEmpleados = result.pagination?.totalRegistros || result.totalRegistros || empleados.length;

            if (!empleados.length) {
                tbody.innerHTML = '<tr><td colspan="3" class="text-center py-4">No hay empleados</td><\/tr>';
                return;
            }

            let html = '';
            empleados.forEach(emp => {
                html += `
                    <tr>
                        <td style="padding: 12px;"><strong>${emp.usuario || emp.numeroEmpleado || '-'}</strong></td>
                        <td style="padding: 12px;">${emp.nombre}</td>
                        <td style="padding: 12px; text-align: center;">
                            <button class="btn-accion seleccionar" data-id="${emp.idPersona}" data-nombre="${emp.nombre.replace(/'/g, "\\'")}" data-numero="${emp.usuario || emp.numeroEmpleado}">
                                <i class="fas fa-user-check"></i>
                            </button>
                        </td>
                    </tr>
                `;
            });
            tbody.innerHTML = html;

            const botones = tbody.querySelectorAll('.btn-accion');
            botones.forEach(btn => {
                btn.addEventListener('click', () => {
                    const id = parseInt(btn.dataset.id);
                    const nombre = btn.dataset.nombre;
                    const numero = btn.dataset.numero;
                    this.seleccionarEmpleado(id, nombre, numero);
                });
            });

            this.actualizarPaginacion();

        } catch (error) {
            console.error(error);
            tbody.innerHTML = '<tr><td colspan="3" class="text-center py-4 text-danger">Error de conexión</td></tr>';
        }
    }

    actualizarPaginacion() {
        const paginacionDiv = document.getElementById('paginacionEmpleadosFacial');
        if (!paginacionDiv) return;

        if (this.totalPaginasEmpleados <= 1) {
            paginacionDiv.style.display = 'none';
            return;
        }

        const desde = this.paginaActualEmpleados * 10 + 1;
        let hasta = (this.paginaActualEmpleados + 1) * 10;
        if (hasta > this.totalEmpleados) hasta = this.totalEmpleados;

        paginacionDiv.innerHTML = `
            <div class="paginacion-info">
                ${desde} - ${hasta} de ${this.totalEmpleados}
            </div>
            <div class="paginacion-botones">
                <button class="btn-paginacion" id="btnPaginaAnterior" ${this.paginaActualEmpleados === 0 ? 'disabled' : ''}>
                    <i class="fas fa-chevron-left"></i>
                </button>
                <span class="paginacion-actual">${this.paginaActualEmpleados + 1}/${this.totalPaginasEmpleados}</span>
                <button class="btn-paginacion" id="btnPaginaSiguiente" ${this.paginaActualEmpleados + 1 >= this.totalPaginasEmpleados ? 'disabled' : ''}>
                    <i class="fas fa-chevron-right"></i>
                </button>
            </div>
        `;

        paginacionDiv.style.display = 'flex';

        const btnAnterior = document.getElementById('btnPaginaAnterior');
        const btnSiguiente = document.getElementById('btnPaginaSiguiente');

        if (btnAnterior) {
            btnAnterior.addEventListener('click', () => {
                if (this.paginaActualEmpleados > 0) {
                    this.paginaActualEmpleados--;
                    this.cargarEmpleados();
                }
            });
        }

        if (btnSiguiente) {
            btnSiguiente.addEventListener('click', () => {
                if (this.paginaActualEmpleados + 1 < this.totalPaginasEmpleados) {
                    this.paginaActualEmpleados++;
                    this.cargarEmpleados();
                }
            });
        }
    }
}

// ============================================
// INICIALIZAR
// ============================================
let registroFacialInstance = null;

window.initRegistroFacial = async function () {
    if (!registroFacialInstance) {
        registroFacialInstance = new RegistroFacial();
    }
    await registroFacialInstance.init();
};

window.detenerCamaraFacial = function () {
    if (registroFacialInstance) {
        registroFacialInstance.detenerCamara();
    }
};

window.iniciarRegistroFacial = function () {
    if (registroFacialInstance) {
        registroFacialInstance.iniciarRegistro();
    }
};