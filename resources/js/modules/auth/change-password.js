class ChangePassword {
    constructor() {
        this.form = document.getElementById('passwordChangeForm');
        this.submitBtn = document.getElementById('submitPasswordBtn');
        this.confirmBtn = document.getElementById('confirmPasswordBtn');
        this.modal = document.getElementById('confirmPasswordModal');

        this.currentPassword = document.getElementById('current_password');
        this.newPassword = document.getElementById('new_password');
        this.confirmPassword = document.getElementById('new_password_confirmation');

        this.strengthContainer = document.getElementById('passwordStrengthContainer');
        this.strengthBar = document.getElementById('passwordStrength');
        this.strengthText = document.getElementById('strengthText');

        this.matchMessage = document.getElementById('passwordMatchMessage');

        this.init();
    }

    init() {
        if (!this.form) return;
        this.setupEventListeners();
        this.hideStrengthMeter();
        this.createMatchContainer(); // Crear contenedor si no existe
    }

    // Crear contenedor de mensaje si no existe
    createMatchContainer() {
        if (!this.matchMessage && this.confirmPassword) {
            const container = document.createElement('div');
            container.id = 'passwordMatchMessage';
            container.className = 'form-text';
            container.style.marginTop = '8px';
            container.style.fontSize = '13px';
            this.confirmPassword.parentNode.appendChild(container);
            this.matchMessage = container;
        }
    }

    setupEventListeners() {
        // Eventos para la nueva contraseña
        this.newPassword?.addEventListener('input', () => {
            this.validatePasswordStrength();
            this.checkPasswordMatch();
            this.showStrengthMeter();
        });

        // Eventos para la confirmación de contraseña
        this.confirmPassword?.addEventListener('input', () => {
            this.checkPasswordMatch();
        });

        this.confirmPassword?.addEventListener('keyup', () => {
            this.checkPasswordMatch();
        });

        // Evento blur para validación adicional
        this.confirmPassword?.addEventListener('blur', () => {
            this.checkPasswordMatch();
        });

        this.form.addEventListener('submit', (e) => {
            e.preventDefault();
            if (this.validateForm()) {
                this.showConfirmModal();
            }
        });

        if (this.confirmBtn) {
            this.confirmBtn.addEventListener('click', () => {
                this.submitForm();
            });
        }

        window.addEventListener('click', (e) => {
            if (e.target === this.modal) {
                this.closeModal();
            }
        });
    }

    validatePasswordStrength() {
        const password = this.newPassword.value;

        const requirements = {
            length: password.length >= 8,
            uppercase: /[A-Z]/.test(password),
            lowercase: /[a-z]/.test(password),
            number: /[0-9]/.test(password),
            special: /[!@#$%^&*(),.?":{}|<>]/.test(password)
        };

        this.updateRequirement('req-length', requirements.length);
        this.updateRequirement('req-uppercase', requirements.uppercase);
        this.updateRequirement('req-lowercase', requirements.lowercase);
        this.updateRequirement('req-number', requirements.number);
        this.updateRequirement('req-special', requirements.special);

        const strength = Object.values(requirements).filter(Boolean).length;
        this.updateStrengthMeter(strength);

        return strength >= 4;
    }

    updateRequirement(elementId, met) {
        const element = document.getElementById(elementId);
        if (element) {
            const icon = element.querySelector('i');
            if (met) {
                element.classList.add('met');
                if (icon) {
                    icon.className = 'fas fa-check-circle';
                    icon.style.color = 'var(--success)';
                }
            } else {
                element.classList.remove('met');
                if (icon) {
                    icon.className = 'fas fa-circle';
                    icon.style.color = 'var(--text-muted)';
                }
            }
        }
    }

    updateStrengthMeter(strength) {
        const config = {
            0: { class: '', text: 'Muy débil', width: '0%' },
            1: { class: 'weak', text: 'Muy débil', width: '20%' },
            2: { class: 'weak', text: 'Débil', width: '40%' },
            3: { class: 'medium', text: 'Regular', width: '60%' },
            4: { class: 'strong', text: 'Fuerte', width: '80%' },
            5: { class: 'very-strong', text: 'Muy fuerte', width: '100%' }
        };

        const level = config[strength] || config[0];

        if (this.strengthBar) {
            this.strengthBar.className = `strength-progress ${level.class}`;
            this.strengthBar.style.width = level.width;
        }

        if (this.strengthText) {
            this.strengthText.textContent = level.text;
            this.strengthText.className = `strength-text ${level.class}`;
        }
    }

    checkPasswordMatch() {
        if (!this.confirmPassword || !this.newPassword) return;

        const newPass = this.newPassword.value;
        const confirmPass = this.confirmPassword.value;

        // Asegurar que el contenedor de mensaje existe
        if (!this.matchMessage) {
            this.createMatchContainer();
        }

        // Limpiar estilos previos
        this.confirmPassword.classList.remove('is-valid', 'is-invalid', 'password-match', 'password-mismatch');
        this.confirmPassword.style.borderColor = '';
        this.confirmPassword.style.backgroundColor = '';

        // Si no hay texto en confirmación, limpiar mensaje y salir
        if (!confirmPass) {
            if (this.matchMessage) {
                this.matchMessage.innerHTML = '';
                this.matchMessage.className = 'form-text';
            }
            return;
        }

        // Si no hay contraseña nueva
        if (!newPass) {
            if (this.matchMessage) {
                this.matchMessage.innerHTML = '<i class="fas fa-exclamation-circle" style="color: var(--warning);"></i> <span style="color: var(--warning);">Primero ingresa tu nueva contraseña</span>';
                this.matchMessage.className = 'form-text';
            }
            return;
        }

        // Validar coincidencia
        if (newPass === confirmPass) {
            // ✅ COINCIDEN - ESTILO VERDE
            this.confirmPassword.classList.add('is-valid', 'password-match');
            this.confirmPassword.style.borderColor = '#28a745';
            this.confirmPassword.style.borderWidth = '2px';
            this.confirmPassword.style.borderStyle = 'solid';
            this.confirmPassword.style.backgroundColor = '#f0fff4';

            if (this.matchMessage) {
                this.matchMessage.innerHTML = '<i class="fas fa-check-circle" style="color: #28a745;"></i> <span style="color: #28a745; font-weight: 500;">✓ Las contraseñas coinciden</span>';
                this.matchMessage.className = 'form-text text-success';
            }
        } else {
            // ❌ NO COINCIDEN - ESTILO ROJO
            this.confirmPassword.classList.add('is-invalid', 'password-mismatch');
            this.confirmPassword.style.borderColor = '#dc3545';
            this.confirmPassword.style.borderWidth = '2px';
            this.confirmPassword.style.borderStyle = 'solid';
            this.confirmPassword.style.backgroundColor = '#fff5f5';

            if (this.matchMessage) {
                this.matchMessage.innerHTML = '<i class="fas fa-exclamation-circle" style="color: #dc3545;"></i> <span style="color: #dc3545; font-weight: 500;">✗ Las contraseñas no coinciden</span>';
                this.matchMessage.className = 'form-text text-danger';
            }
        }
    }

    validateForm() {
        if (!this.currentPassword.value) {
            this.showError('Por favor ingresa tu contraseña actual');
            this.currentPassword.focus();
            return false;
        }

        if (!this.newPassword.value) {
            this.showError('Por favor ingresa tu nueva contraseña');
            this.newPassword.focus();
            return false;
        }

        if (!this.validatePasswordStrength()) {
            this.showError('La contraseña no cumple con los requisitos de seguridad');
            return false;
        }

        if (!this.confirmPassword.value) {
            this.showError('Por favor confirma tu nueva contraseña');
            this.confirmPassword.focus();
            return false;
        }

        if (this.newPassword.value !== this.confirmPassword.value) {
            this.showError('Las contraseñas no coinciden');
            this.confirmPassword.focus();
            return false;
        }

        if (this.currentPassword.value === this.newPassword.value) {
            this.showError('La nueva contraseña debe ser diferente a la actual');
            return false;
        }

        return true;
    }

    showError(message) {
        Swal.fire({
            icon: 'error',
            title: 'Error de validación',
            text: message,
            confirmButtonColor: 'var(--danger)',
            timer: 3000
        });
    }

    showConfirmModal() {
        if (this.modal) {
            this.modal.classList.add('show');
            this.modal.style.display = 'flex';
        }
    }

    closeModal() {
        if (this.modal) {
            this.modal.classList.remove('show');
            this.modal.style.display = 'none';
        }
    }

    async submitForm() {
        try {
            this.setButtonsLoading(true);
            this.closeModal();

            const formData = {
                Password: this.currentPassword.value,
                new_password: this.newPassword.value
            };

            Swal.fire({
                title: 'Cambiando contraseña',
                text: 'Por favor espera...',
                allowOutsideClick: false,
                allowEscapeKey: false,
                showConfirmButton: false,
                didOpen: () => {
                    Swal.showLoading();
                }
            });

            const response = await fetch('/api/cambiar-password?' + new URLSearchParams(formData), {
                method: 'GET',
                headers: {
                    'Accept': 'application/json'
                }
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Error al cambiar la contraseña');
            }

            Swal.close();
            await Swal.fire({
                icon: 'success',
                title: '¡Éxito!',
                text: data.message,
                confirmButtonColor: '#28a745'
            });
            this.resetForm();

        } catch (error) {
            Swal.close();
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: error.message,
                confirmButtonColor: '#dc3545'
            });
        } finally {
            this.setButtonsLoading(false);
        }
    }

    setButtonsLoading(loading) {
        if (this.submitBtn) {
            this.submitBtn.disabled = loading;
            this.submitBtn.innerHTML = loading ?
                '<i class="fas fa-spinner fa-spin"></i> Procesando...' :
                '<i class="fas fa-save"></i> Cambiar Contraseña';
        }
    }

    showStrengthMeter() {
        if (this.strengthContainer) {
            this.strengthContainer.style.display = 'block';
        }
    }

    hideStrengthMeter() {
        if (this.strengthContainer && !this.newPassword.value) {
            this.strengthContainer.style.display = 'none';
        }
    }

    resetForm() {
        if (this.form) this.form.reset();
        this.hideStrengthMeter();

        const requirements = ['req-length', 'req-uppercase', 'req-lowercase', 'req-number', 'req-special'];
        requirements.forEach(req => {
            const element = document.getElementById(req);
            if (element) {
                element.classList.remove('met');
                const icon = element.querySelector('i');
                if (icon) {
                    icon.className = 'fas fa-circle';
                    icon.style.color = 'var(--text-muted)';
                }
            }
        });

        if (this.strengthBar) {
            this.strengthBar.className = 'strength-progress';
            this.strengthBar.style.width = '0';
        }

        if (this.strengthText) {
            this.strengthText.textContent = 'Ingresa una contraseña';
            this.strengthText.className = 'strength-text';
        }

        if (this.matchMessage) {
            this.matchMessage.innerHTML = '';
            this.matchMessage.className = 'form-text';
        }

        // Limpiar estilos de los inputs
        [this.currentPassword, this.newPassword, this.confirmPassword].forEach(input => {
            if (input) {
                input.classList.remove('is-valid', 'is-invalid', 'password-match', 'password-mismatch');
                input.style.borderColor = '';
                input.style.backgroundColor = '';
            }
        });
    }
}

// Función togglePassword corregida
window.togglePassword = function (button) {
    const wrapper = button.closest('.input-group');
    if (!wrapper) {
        console.error('Wrapper no encontrado');
        return;
    }

    const input = wrapper.querySelector('input');
    if (!input) {
        console.error('Input no encontrado');
        return;
    }

    const icon = button.querySelector('i');
    if (!icon) {
        console.error('Icono no encontrado');
        return;
    }

    if (input.type === 'password') {
        input.type = 'text';
        icon.className = 'fas fa-eye-slash';
    } else {
        input.type = 'password';
        icon.className = 'fas fa-eye';
    }
};

function initPasswordToggles() {
    const toggleButtons = document.querySelectorAll('.btn-toggle-password');
    toggleButtons.forEach(button => {
        button.removeEventListener('click', window.togglePasswordHandler);
        window.togglePasswordHandler = function (e) {
            e.preventDefault();
            window.togglePassword(this);
        };
        button.addEventListener('click', window.togglePasswordHandler);
    });
}

// Inicializar
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        initPasswordToggles();
        window.changePasswordInstance = new ChangePassword();
    });
} else {
    initPasswordToggles();
    window.changePasswordInstance = new ChangePassword();
}

window.resetPasswordForm = function () {
    if (window.changePasswordInstance) {
        window.changePasswordInstance.resetForm();
    }
};

window.closeConfirmModal = function () {
    if (window.changePasswordInstance) {
        window.changePasswordInstance.closeModal();
    }
};

window.ChangePassword = ChangePassword;

export default ChangePassword;