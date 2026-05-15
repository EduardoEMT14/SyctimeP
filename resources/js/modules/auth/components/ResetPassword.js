import Swal from 'sweetalert2';
import AuthService from '../services/auth-service.js';

let instanciaUnica = null;

class ResetPassword {
    constructor() {
        if (instanciaUnica) {
            return instanciaUnica;
        }

        this.authService = new AuthService();
        this.modal = document.getElementById('miModalRestContra');
        this.form = document.getElementById('formaRestContra');
        this.input = document.getElementById('usuarioReset');
        this.btnEnviar = this.form?.querySelector('button[type="submit"]');
        this.enviando = false;

        if (this.modal && this.form) {
            this.configurarEventos();
        }

        instanciaUnica = this;
    }

    configurarEventos() {
        const nuevoForm = this.form.cloneNode(true);
        this.form.parentNode.replaceChild(nuevoForm, this.form);

        this.form = document.getElementById('formaRestContra');
        this.input = document.getElementById('usuarioReset');
        this.btnEnviar = this.form?.querySelector('button[type="submit"]');

        this.form.addEventListener('submit', (e) => this.manejarSubmit(e));

        const closeBtn = this.modal.querySelector('.close-btn');
        if (closeBtn) {
            closeBtn.onclick = () => this.cerrar();
        }

        this.modal.onclick = (e) => {
            if (e.target === this.modal) this.cerrar();
        };
    }

    async manejarSubmit(e) {
        e.preventDefault();

        if (this.enviando) {
            return;
        }

        const usuario = this.input?.value.trim();
        if (!usuario) {
            Swal.fire('Error', 'Ingresa tu usuario', 'error');
            return;
        }

        this.enviando = true;
        if (this.btnEnviar) {
            this.btnEnviar.disabled = true;
            this.btnEnviar.textContent = 'Enviando...';
        }

        try {
            const resultado = await this.authService.resetPassword(usuario);

            if (resultado.success) {
                await Swal.fire('¡Listo!', resultado.message, 'success');
                this.cerrar();
            } else {
                Swal.fire('Error', resultado.message, 'error');
            }
        } catch (error) {
            Swal.fire('Error', 'Error de conexión', 'error');
        } finally {

            setTimeout(() => {
                this.enviando = false;
                if (this.btnEnviar) {
                    this.btnEnviar.disabled = false;
                    this.btnEnviar.textContent = 'Enviar';
                }
            }, 1000);
        }
    }

    abrir() {
        this.modal.classList.add('show');
        setTimeout(() => this.input?.focus(), 300);
    }

    cerrar() {
        this.modal.classList.remove('show');
        this.form?.reset();
    }
}

const resetPassword = new ResetPassword();

window.abrirModalReset = () => resetPassword.abrir();
window.cerrarModalReset = () => resetPassword.cerrar();

export default resetPassword;