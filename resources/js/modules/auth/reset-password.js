class ResetPassword {
    constructor() {
        if (this.initialized) return;

        this.form = document.getElementById('resetPasswordForm');
        this.btn = document.getElementById('btnModificar');
        this.password = document.getElementById('new_password');
        this.confirm = document.getElementById('confirm_password');
        this.userId = document.getElementById('UserId');
        this.token = document.getElementById('Token');

        this.strengthContainer = document.getElementById('strengthContainer');
        this.strengthProgress = document.getElementById('strengthProgress');
        this.strengthText = document.getElementById('strengthText');

        if (this.form) {
            this.initialized = true;
            this.init();
        }
    }

    init() {
        this.form.addEventListener('submit', (e) => this.handleSubmit(e));

        if (this.password) {
            this.password.addEventListener('input', () => this.checkPasswordStrength());
        }
    }

    checkPasswordStrength() {
        const password = this.password.value;

        if (!this.strengthContainer || !this.strengthProgress || !this.strengthText) return;

        if (password.length === 0) {
            this.strengthContainer.style.display = 'none';
            return;
        }

        this.strengthContainer.style.display = 'block';

        let strength = 0;

        if (password.length >= 8) strength += 1;
        if (password.length >= 10) strength += 1;
        if (password.length >= 12) strength += 1;

        if (/[A-Z]/.test(password)) strength += 1;

        if (/[a-z]/.test(password)) strength += 1;

        if (/[0-9]/.test(password)) strength += 1;

        if (/[^A-Za-z0-9]/.test(password)) strength += 1;

        this.strengthProgress.className = 'strength-progress';
        this.strengthText.className = 'strength-text';

        if (strength <= 2) {
            this.strengthProgress.classList.add('weak');
            this.strengthText.classList.add('weak');
            this.strengthText.textContent = 'Poco segura';
        } else if (strength <= 4) {
            this.strengthProgress.classList.add('medium');
            this.strengthText.classList.add('medium');
            this.strengthText.textContent = 'Medio segura';
        } else if (strength <= 6) {
            this.strengthProgress.classList.add('strong');
            this.strengthText.classList.add('strong');
            this.strengthText.textContent = 'Segura';
        } else {
            this.strengthProgress.classList.add('strong');
            this.strengthText.classList.add('strong');
            this.strengthText.textContent = 'Muy segura';
        }
    }

    validatePasswords() {
        if (this.password.value !== this.confirm.value) {
            Swal.fire({
                title: "Error",
                text: "Las contraseñas no coinciden",
                icon: "error",
                confirmButtonColor: "#E74C3C"
            });
            return false;
        }

        if (this.password.value.length < 8) {
            Swal.fire({
                title: "Error",
                text: "La contraseña debe tener al menos 8 caracteres",
                icon: "error",
                confirmButtonColor: "#E74C3C"
            });
            return false;
        }

        const strength = this.getPasswordStrength(this.password.value);
        if (strength <= 2) {
            Swal.fire({
                title: "Contraseña débil",
                text: "Por seguridad, usa una combinación de mayúsculas, minúsculas, números y caracteres especiales",
                icon: "warning",
                confirmButtonColor: "#F39C12"
            });
            return false;
        }

        return true;
    }

    getPasswordStrength(password) {
        let strength = 0;

        if (password.length >= 8) strength += 1;
        if (password.length >= 10) strength += 1;
        if (password.length >= 12) strength += 1;
        if (/[A-Z]/.test(password)) strength += 1;
        if (/[a-z]/.test(password)) strength += 1;
        if (/[0-9]/.test(password)) strength += 1;
        if (/[^A-Za-z0-9]/.test(password)) strength += 1;

        return strength;
    }

    async handleSubmit(e) {
        e.preventDefault();

        if (!this.userId || !this.userId.value) {
            Swal.fire('Error', 'Usuario no válido', 'error');
            return;
        }

        if (!this.token || !this.token.value) {
            Swal.fire('Error', 'Token no válido', 'error');
            return;
        }

        if (!this.validatePasswords()) {
            return;
        }

        this.btn.disabled = true;
        this.btn.textContent = 'Enviando...';

        try {
            const response = await fetch(this.form.action, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').content,
                    'Accept': 'application/json'
                },
                body: JSON.stringify({
                    UserId: this.userId.value,
                    Token: this.token.value,
                    Password: this.password.value,
                    password_confirmation: this.confirm.value
                })
            });

            const data = await response.json();

            if (data.success) {
                await Swal.fire({
                    title: "¡Listo!",
                    text: data.message || "Contraseña actualizada correctamente",
                    icon: "success",
                    confirmButtonColor: "#52BE80",
                    timer: 2000,
                    timerProgressBar: true
                });
                window.location.href = "/login";
            } else {
                Swal.fire({
                    title: "Error",
                    text: data.message || "Error al actualizar la contraseña",
                    icon: "error",
                    confirmButtonColor: "#E74C3C"
                });
            }
        } catch (error) {
            console.error('Error:', error);
            Swal.fire({
                title: "Error",
                text: "Error de conexión con el servidor",
                icon: "error",
                confirmButtonColor: "#E74C3C"
            });
        } finally {
            this.btn.disabled = false;
            this.btn.textContent = 'Modificar';
        }
    }
}
    
window.ResetPassword = ResetPassword;

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        new ResetPassword();
    });
} else {
    new ResetPassword();
}