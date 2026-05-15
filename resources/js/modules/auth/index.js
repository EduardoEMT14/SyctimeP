import Swal from 'sweetalert2';
import AuthService from './services/auth-service.js';
import './components/ResetPassword.js';

// ========== CLASE PRINCIPAL ==========
class LoginHandler {
    constructor() {
        this.authService = new AuthService();
        this.form = document.getElementById('loginForm');
        this.btn = document.getElementById('btnIngreso');
        this.usuario = document.getElementById('usuario');
        this.password = document.getElementById('password');
        this.modal = document.getElementById('miModalRestContra');

        this.initEventListeners();
        this.initBiometricAuth();
        this.initThemeByTime();
        this.initCarousel();
        this.initAnimations();
        this.initNumberCounters();
        this.initResetPasswordHandler();
        this.initModalCloseButtons();
    }

    initEventListeners() {
        if (this.btn) {
            this.btn.addEventListener('click', (e) => {
                e.preventDefault();
                this.handleLogin();
            });
        }

        if (this.usuario) {
            this.usuario.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') this.handleLogin();
            });
        }
        if (this.password) {
            this.password.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') this.handleLogin();
            });
        }

        // Toggle password visibility
        const togglePassword = document.getElementById('togglePassword');
        if (togglePassword && this.password) {
            togglePassword.addEventListener('click', () => {
                const type = this.password.getAttribute('type') === 'password' ? 'text' : 'password';
                this.password.setAttribute('type', type);
                const icon = togglePassword.querySelector('i');
                icon.classList.toggle('fa-eye');
                icon.classList.toggle('fa-eye-slash');
            });
        }
    }

    // ========== INICIALIZAR BOTONES DE CIERRE DEL MODAL ==========
    initModalCloseButtons() {
        if (!this.modal) return;

        // Botón de cerrar (X)
        const closeBtn = this.modal.querySelector('.close-btn');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => this.cerrarModalReset());
        }

        // Click fuera del modal
        this.modal.addEventListener('click', (e) => {
            if (e.target === this.modal) {
                this.cerrarModalReset();
            }
        });

        // Tecla ESC
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && this.modal.style.display === 'flex') {
                this.cerrarModalReset();
            }
        });
    }

    // ========== MANEJADOR DE RESTABLECIMIENTO DE CONTRASEÑA ==========
    initResetPasswordHandler() {
        const formRestContra = document.getElementById('formaRestContra');
        const btnEnviar = document.getElementById('btnEnviarReset');

        if (formRestContra) {
            formRestContra.addEventListener('submit', async (e) => {
                e.preventDefault();
                await this.handleResetPassword();
            });
        }

        if (btnEnviar) {
            btnEnviar.addEventListener('click', async (e) => {
                e.preventDefault();
                await this.handleResetPassword();
            });
        }
    }

    async handleResetPassword() {
        const usuarioReset = document.getElementById('usuarioReset');
        const usuario = usuarioReset?.value.trim();

        if (!usuario) {
            await Swal.fire({
                title: 'Error',
                text: 'Por favor ingresa tu usuario',
                icon: 'error',
                confirmButtonColor: '#E74C3C',
                allowOutsideClick: true,
                allowEscapeKey: true
            });
            return;
        }

        // Deshabilitar botón y mostrar loading
        const btnEnviar = document.getElementById('btnEnviarReset');
        const originalText = btnEnviar.innerHTML;
        btnEnviar.disabled = true;
        btnEnviar.innerHTML = '<span>Enviando...</span><i class="fas fa-spinner fa-pulse"></i>';

        try {
            const result = await this.authService.resetPassword(usuario);

            // PRIMERO: Cerrar el modal completamente
            await this.cerrarModalReset();

            // Pequeña pausa para asegurar que el modal se haya cerrado
            await new Promise(resolve => setTimeout(resolve, 100));

            // SEGUNDO: Mostrar notificación
            if (result.success) {
                await Swal.fire({
                    title: '¡Correo enviado!',
                    text: result.message || 'Revisa tu bandeja de entrada para restablecer tu contraseña',
                    icon: 'success',
                    confirmButtonColor: '#2196F3',
                    allowOutsideClick: true,
                    allowEscapeKey: true,
                    timer: 4000,
                    timerProgressBar: true
                });
            } else {
                await Swal.fire({
                    title: 'Error',
                    text: result.message || 'No se pudo enviar el correo de recuperación',
                    icon: 'error',
                    confirmButtonColor: '#E74C3C',
                    allowOutsideClick: true,
                    allowEscapeKey: true
                });
            }
        } catch (error) {
            // Asegurar cierre del modal incluso en error
            await this.cerrarModalReset();
            await new Promise(resolve => setTimeout(resolve, 100));

            await Swal.fire({
                title: 'Error',
                text: 'Error de conexión. Intenta nuevamente',
                icon: 'error',
                confirmButtonColor: '#E74C3C',
                allowOutsideClick: true,
                allowEscapeKey: true
            });
        } finally {
            // Restaurar botón
            btnEnviar.disabled = false;
            btnEnviar.innerHTML = originalText;

            // Limpiar campo
            if (usuarioReset) usuarioReset.value = '';
        }
    }

    // ========== CERRAR MODAL CORRECTAMENTE ==========
    async cerrarModalReset() {
        if (!this.modal) return;

        // Remover clase show
        this.modal.classList.remove('show');

        // Ocultar modal
        this.modal.style.display = 'none';

        // Remover cualquier backdrop que pueda haber quedado
        const backdrops = document.querySelectorAll('.swal2-container, .modal-backdrop, .swal2-backdrop');
        backdrops.forEach(backdrop => {
            if (backdrop && backdrop.parentNode) {
                backdrop.parentNode.removeChild(backdrop);
            }
        });

        // Remover estilos del body que puedan estar bloqueando
        document.body.style.overflow = '';
        document.body.style.paddingRight = '';
        document.body.classList.remove('swal2-shown', 'swal2-height-auto');

        // Forzar reflow para asegurar que los cambios se apliquen
        document.body.offsetHeight;
    }

    // ========== ABRIR MODAL ==========
    async abrirModalReset() {
        if (!this.modal) return;

        // Limpiar campo
        const usuarioReset = document.getElementById('usuarioReset');
        if (usuarioReset) usuarioReset.value = '';

        // Mostrar modal
        this.modal.style.display = 'flex';
        // Forzar reflow
        this.modal.offsetHeight;
        this.modal.classList.add('show');
    }

    async handleLogin() {
        const usuario = this.usuario?.value.trim();
        const password = this.password?.value;

        if (!usuario || !password) {
            Swal.fire({
                title: 'Error',
                text: 'Completa todos los campos',
                icon: 'error',
                confirmButtonColor: '#E74C3C'
            });
            return;
        }

        this.btn.disabled = true;
        this.btn.innerHTML = '<span>Ingresando...</span><i class="fas fa-spinner fa-pulse"></i>';

        try {
            const result = await this.authService.login(usuario, password);

            if (result.success) {
                await Swal.fire({
                    title: '¡Bienvenido!',
                    text: 'Inicio de sesión exitoso',
                    icon: 'success',
                    timer: 2000,
                    timerProgressBar: true,
                    showConfirmButton: false
                });
                window.location.href = result.redirect || '/dashboard';
            } else {
                Swal.fire({
                    title: 'Error',
                    text: result.message || 'Credenciales incorrectas',
                    icon: 'error',
                    confirmButtonColor: '#E74C3C'
                });
                this.btn.disabled = false;
                this.btn.innerHTML = '<span>Ingresar</span><i class="fas fa-arrow-right"></i>';
            }
        } catch (error) {
            Swal.fire({
                title: 'Error',
                text: 'Error de conexión',
                icon: 'error',
                confirmButtonColor: '#E74C3C'
            });
            this.btn.disabled = false;
            this.btn.innerHTML = '<span>Ingresar</span><i class="fas fa-arrow-right"></i>';
        }
    }

    // ========== AUTENTICACIÓN BIOMÉTRICA (WebAuthn) ==========
    initBiometricAuth() {
        const btnBiometric = document.getElementById('btnBiometric');
        const btnSecurityKey = document.getElementById('btnSecurityKey');

        if (btnBiometric) {
            btnBiometric.addEventListener('click', () => this.authenticateWithBiometric());
        }
        if (btnSecurityKey) {
            btnSecurityKey.addEventListener('click', () => this.authenticateWithSecurityKey());
        }
    }

    // ========== TEMA DINÁMICO BASADO EN HORA DEL DISPOSITIVO ==========
    initThemeByTime() {
        const hour = new Date().getHours();
        if (hour >= 6 && hour < 9) {
            document.body.classList.add('theme-day');
        } else {
            document.body.classList.remove('theme-day');
        }
    }

    // ========== CARRUSEL CON ANIMACIONES ==========
    initCarousel() {
        const track = document.querySelector('.carousel-track');
        const cards = document.querySelectorAll('.carousel-card');
        const prevBtn = document.querySelector('.prev-btn');
        const nextBtn = document.querySelector('.next-btn');
        const dotsContainer = document.querySelector('.carousel-dots');

        if (!track || cards.length === 0) return;

        let currentIndex = 0;
        let autoPlayInterval;
        let isAnimating = false;

        // Crear dots
        cards.forEach((_, index) => {
            const dot = document.createElement('div');
            dot.classList.add('dot');
            if (index === 0) dot.classList.add('active');
            dot.addEventListener('click', () => this.goToSlide(index, track, cards, dots, currentIndex));
            dotsContainer.appendChild(dot);
        });

        const dots = document.querySelectorAll('.dot');

        const updateSlides = () => {
            if (isAnimating) return;
            isAnimating = true;

            const slideWidth = cards[0].offsetWidth;
            const gap = 30;
            const offset = -(currentIndex * (slideWidth + gap));

            track.style.transition = 'transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)';
            track.style.transform = `translateX(${offset}px)`;

            setTimeout(() => {
                isAnimating = false;
            }, 500);

            dots.forEach((dot, i) => {
                dot.classList.toggle('active', i === currentIndex);
            });
        };

        const nextSlide = () => {
            if (isAnimating) return;
            currentIndex = (currentIndex + 1) % cards.length;
            updateSlides();
            this.resetAutoPlay(autoPlayInterval);
            autoPlayInterval = this.startAutoPlay(nextSlide);
        };

        const prevSlide = () => {
            if (isAnimating) return;
            currentIndex = (currentIndex - 1 + cards.length) % cards.length;
            updateSlides();
            this.resetAutoPlay(autoPlayInterval);
            autoPlayInterval = this.startAutoPlay(nextSlide);
        };

        const startAutoPlay = (callback) => {
            return setInterval(callback, 4000);
        };

        const resetAutoPlay = (interval) => {
            if (interval) clearInterval(interval);
        };

        prevBtn?.addEventListener('click', prevSlide);
        nextBtn?.addEventListener('click', nextSlide);

        const carouselContainer = document.querySelector('.carousel-container');
        carouselContainer?.addEventListener('mouseenter', () => {
            if (autoPlayInterval) clearInterval(autoPlayInterval);
        });
        carouselContainer?.addEventListener('mouseleave', () => {
            autoPlayInterval = startAutoPlay(nextSlide);
        });

        autoPlayInterval = startAutoPlay(nextSlide);

        let resizeTimeout;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimeout);
            resizeTimeout = setTimeout(() => updateSlides(), 100);
        });

        this.carouselUpdate = updateSlides;
    }

    goToSlide(index, track, cards, dots, currentIndex) {
        if (this.isAnimating) return;
        currentIndex = index;
        this.carouselUpdate();
    }

    startAutoPlay(callback) {
        return setInterval(callback, 4000);
    }

    resetAutoPlay(interval) {
        if (interval) clearInterval(interval);
    }

    // ========== ANIMACIONES DE ENTRADA ==========
    initAnimations() {
        const elements = [
            { selector: '.showcase-header', delay: 100, transform: 'translateY(50px)' },
            { selector: '.premium-carousel', delay: 300, transform: 'translateY(30px)' },
            { selector: '.stats-mini', delay: 600, transform: 'translateY(20px)' },
            { selector: '.login-card', delay: 200, transform: 'translateX(50px)' }
        ];

        elements.forEach(({ selector, delay, transform }) => {
            const el = document.querySelector(selector);
            if (el) {
                el.style.opacity = '0';
                el.style.transform = transform;
                setTimeout(() => {
                    el.style.transition = 'all 0.8s cubic-bezier(0.4, 0, 0.2, 1)';
                    el.style.opacity = '1';
                    el.style.transform = 'translate(0, 0)';
                }, delay);
            }
        });
    }

    // ========== CONTADORES DE ESTADÍSTICAS ==========
    initNumberCounters() {
        const statNumbers = document.querySelectorAll('.stat-number');
        statNumbers.forEach(stat => {
            const target = parseInt(stat.innerText);
            let current = 0;
            const increment = target / 50;
            let animationStarted = false;

            const updateNumber = () => {
                if (current < target) {
                    current += increment;
                    stat.innerText = Math.floor(current) + (stat.innerText.includes('+') ? '+' : '%');
                    requestAnimationFrame(updateNumber);
                } else {
                    stat.innerText = target + (stat.innerText.includes('+') ? '+' : '%');
                }
            };

            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting && !animationStarted) {
                        animationStarted = true;
                        updateNumber();
                        observer.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.5 });

            observer.observe(stat);
        });
    }
}

// ========== FUNCIONES GLOBALES ==========
window.abrirModalReset = function () {
    const handler = window.loginHandler;
    if (handler && handler.abrirModalReset) {
        handler.abrirModalReset();
    } else {
        // Fallback por si el handler no está inicializado
        const modal = document.getElementById('miModalRestContra');
        if (modal) {
            const usuarioReset = document.getElementById('usuarioReset');
            if (usuarioReset) usuarioReset.value = '';
            modal.style.display = 'flex';
            modal.offsetHeight;
            modal.classList.add('show');
        }
    }
};

window.cerrarModalReset = function () {
    const handler = window.loginHandler;
    if (handler && handler.cerrarModalReset) {
        handler.cerrarModalReset();
    } else {
        // Fallback
        const modal = document.getElementById('miModalRestContra');
        if (modal) {
            modal.classList.remove('show');
            modal.style.display = 'none';

            // Limpiar backdrops
            const backdrops = document.querySelectorAll('.swal2-container, .modal-backdrop, .swal2-backdrop');
            backdrops.forEach(backdrop => {
                if (backdrop && backdrop.parentNode) {
                    backdrop.parentNode.removeChild(backdrop);
                }
            });

            document.body.style.overflow = '';
            document.body.style.paddingRight = '';
            document.body.classList.remove('swal2-shown', 'swal2-height-auto');
        }
    }
};

// Inicializar cuando el DOM esté listo
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        window.loginHandler = new LoginHandler();
    });
} else {
    window.loginHandler = new LoginHandler();
}