import Swal from 'sweetalert2';
import AuthService from '../services/auth-service.js';

class LoginForm {
    constructor() {
        this.authService = new AuthService();
        this.form = document.getElementById('loginForm');
        this.btn = document.getElementById('btnIngreso');
        this.usuario = document.getElementById('usuario');
        this.password = document.getElementById('password');

        if (this.btn) {
            this.init();
        }
    }

    init() {
        this.btn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            this.handleLogin();
        });

        if (this.form) {
            this.form.addEventListener('submit', (e) => {
                e.preventDefault();
                e.stopPropagation();
                this.handleLogin();
            });
        }

        if (this.usuario) {
            this.usuario.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.handleLogin();
                }
            });
        }
        if (this.password) {
            this.password.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.handleLogin();
                }
            });
        }
    }

    async handleLogin() {

        const usuario = this.usuario?.value.trim();
        const password = this.password?.value;

        if (!this.validar(usuario, password)) return;

        await this.login(usuario, password);
    }

    validar(usuario, password) {
        if (!usuario) {
            this.mostrarError('Ingresa tu usuario');
            return false;
        }
        if (!password) {
            this.mostrarError('Ingresa tu contraseña');
            return false;
        }
        return true;
    }

    async login(usuario, password) {
        this.cargando(true);

        try {
            const result = await this.authService.login(usuario, password);


            this.cargando(false);

            if (result && result.success === true) {
                Swal.fire({
                    title: '¡Bienvenido!',
                    text: 'Inicio de sesión exitoso',
                    icon: 'success',
                    confirmButtonColor: '#52BE80'
                });
            } else {
                this.mostrarError(result?.message || 'Credenciales incorrectas');
            }

        } catch (error) {
            this.cargando(false);
            this.mostrarError('Error de conexión');
        }
    }

    cargando(estado) {
        if (this.btn) {
            this.btn.disabled = estado;
            this.btn.textContent = estado ? 'Ingresando...' : 'Ingresar';
        }
    }

    mostrarError(mensaje) {
        Swal.fire({
            title: 'Error',
            text: mensaje,
            icon: 'error',
            confirmButtonColor: '#E74C3C'
        });
    }
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        new LoginForm();
    });
} else {
    new LoginForm();
}