{{-- resources/views/auth/reset-password.blade.php --}}
<!DOCTYPE html>
<html lang="es">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>TeemRH - Restablecer Contraseña</title>
    <link rel="shortcut icon" href="{{ asset('imagenes/favicon.png') }}">
	<script src="https://cdn.jsdelivr.net/npm/sweetalert2@11"></script>
    <!-- Tus estilos existentes -->
    @vite(['resources/css/EstiloLogin.css'])
</head>

<body>
    <div class="particles-bg"></div>

    <div class="login-wrapper">

        <div class="login-premium">
            <div class="login-card">
                <div class="login-header">
                    <img src="{{ asset('imagenes/logo.png') }}" alt="Teem RH" class="login-logo">
                    <h2>Nueva Contraseña</h2>
                    <p>Ingresa una contraseña segura</p>
                </div>

                <form method="POST" action="{{ route('password.update') }}" id="resetPasswordForm" class="login-form">
                    @csrf

                    <input type="hidden" name="UserId" id="UserId" value="{{ $UserId ?? '' }}">
                    <input type="hidden" name="Token" id="Token" value="{{ $Token_Pass ?? $Token ?? '' }}">

                    <!-- Nueva contraseña -->
                    <div class="form-group floating-group">
                        <div class="input-icon"><i class="fa fa-lock"></i></div>
                        <input type="password"
                            name="Password"
                            id="new_password"
                            class="floating-input"
                            placeholder=" "
                            autocomplete="off"
                            minlength="8"
                            required>
                        <label for="new_password" class="floating-label">Nueva contraseña</label>
                        <button type="button" class="toggle-password" onclick="togglePassword('new_password', this)">
                            <i class="fa fa-eye"></i>
                        </button>
                    </div>

                    <!-- Barra de fortaleza MEJORADA -->
                    <div class="password-strength-container" id="strengthContainer" style="display: none;">
                        <div class="strength-bar">
                            <div class="strength-progress" id="strengthProgress"></div>
                        </div>
                        <div class="strength-info" id="strengthInfo">
                            <span class="strength-text" id="strengthText">Poco segura</span>
                            <span class="strength-requirements" id="strengthRequirements">
                                <i class="fa fa-info-circle"></i>
                            </span>
                        </div>
                    </div>

                    <!-- Confirmar contraseña con indicador visual -->
                    <div class="form-group floating-group">
                        <div class="input-icon"><i class="fa fa-check-circle"></i></div>
                        <input type="password"
                            name="password_confirmation"
                            id="confirm_password"
                            class="floating-input"
                            placeholder=" "
                            autocomplete="off"
                            minlength="8"
                            required>
                        <label for="confirm_password" class="floating-label">Confirmar contraseña</label>
                        <button type="button" class="toggle-password" onclick="togglePassword('confirm_password', this)">
                            <i class="fa fa-eye"></i>
                        </button>
                    </div>

                    <!-- Indicador de coincidencia de contraseñas -->
                    <div class="password-match-indicator" id="matchIndicator" style="display: none;">
                        <div class="match-status" id="matchStatus">
                            <i class="fa fa-spinner fa-pulse"></i>
                            <span>Verificando...</span>
                        </div>
                    </div>

                    <!-- Requisitos de contraseña (tooltip moderno) -->
                    <div class="password-requirements-tooltip" id="requirementsTooltip" style="display: none;">
                        <div class="tooltip-content">
                            <div class="tooltip-title">
                                <i class="fa fa-shield-alt"></i>
                                <span>Requisitos de seguridad</span>
                            </div>
                            <ul class="requirements-list">
                                <li id="req-length"><i class="fa fa-circle"></i> Mínimo 8 caracteres</li>
                                <li id="req-upper"><i class="fa fa-circle"></i> Al menos 1 mayúscula</li>
                                <li id="req-lower"><i class="fa fa-circle"></i> Al menos 1 minúscula</li>
                                <li id="req-number"><i class="fa fa-circle"></i> Al menos 1 número</li>
                                <li id="req-special"><i class="fa fa-circle"></i> Al menos 1 carácter especial</li>
                            </ul>
                        </div>
                    </div>

                    <button type="submit" class="btn-login" id="btnModificar">
                        <span>Actualizar Contraseña</span>
                        <i class="fa fa-arrow-right"></i>
                    </button>

                    <div class="login-footer">
                        <p><a href="/login"><i class="fa fa-arrow-left"></i> Volver al inicio de sesión</a></p>
                    </div>
                </form>
            </div>
        </div>
    </div>

    <style>
        /* ========== ESTILOS MEJORADOS ========== */

        /* Contenedor de fortaleza */
        .password-strength-container {
            margin: -10px 0 20px 0;
            animation: slideDown 0.3s ease;
        }

        @keyframes slideDown {
            from {
                opacity: 0;
                transform: translateY(-10px);
            }

            to {
                opacity: 1;
                transform: translateY(0);
            }
        }

        /* Barra de fortaleza profesional */
        .strength-bar {
            height: 6px;
            background: rgba(255, 255, 255, 0.15);
            border-radius: 10px;
            overflow: hidden;
            margin-bottom: 8px;
        }

        .strength-progress {
            height: 100%;
            width: 0%;
            transition: width 0.4s cubic-bezier(0.4, 0, 0.2, 1);
            border-radius: 10px;
            position: relative;
        }

        .strength-progress::after {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.3), transparent);
            animation: shimmer 2s infinite;
        }

        @keyframes shimmer {
            0% {
                transform: translateX(-100%);
            }

            100% {
                transform: translateX(100%);
            }
        }

        /* Estados de la barra */
        .strength-progress.weak {
            width: 25%;
            background: linear-gradient(90deg, #dc3545, #ff6b6b);
            box-shadow: 0 0 8px rgba(220, 53, 69, 0.5);
        }

        .strength-progress.medium {
            width: 50%;
            background: linear-gradient(90deg, #ffc107, #ffdb5c);
            box-shadow: 0 0 8px rgba(255, 193, 7, 0.5);
        }

        .strength-progress.good {
            width: 75%;
            background: linear-gradient(90deg, #17a2b8, #5bc0de);
            box-shadow: 0 0 8px rgba(23, 162, 184, 0.5);
        }

        .strength-progress.strong {
            width: 100%;
            background: linear-gradient(90deg, #28a745, #5cb85c);
            box-shadow: 0 0 8px rgba(40, 167, 69, 0.5);
        }

        /* Info de fortaleza */
        .strength-info {
            display: flex;
            justify-content: space-between;
            align-items: center;
            font-size: 0.75rem;
        }

        .strength-text {
            font-weight: 600;
            transition: color 0.3s ease;
        }

        .strength-text.weak {
            color: #dc3545;
        }

        .strength-text.medium {
            color: #ffc107;
        }

        .strength-text.good {
            color: #17a2b8;
        }

        .strength-text.strong {
            color: #28a745;
        }

        .strength-requirements {
            cursor: pointer;
            color: rgba(255, 255, 255, 0.6);
            transition: color 0.3s ease;
            font-size: 0.8rem;
        }

        .strength-requirements:hover {
            color: var(--primary, #ff613c);
        }

        /* Tooltip de requisitos */
        .password-requirements-tooltip {
            position: absolute;
            right: 20px;
            z-index: 1000;
            animation: fadeIn 0.2s ease;
        }

        @keyframes fadeIn {
            from {
                opacity: 0;
                transform: translateY(-10px);
            }

            to {
                opacity: 1;
                transform: translateY(0);
            }
        }

        .tooltip-content {
            background: linear-gradient(135deg, rgba(26, 26, 46, 0.98), rgba(22, 33, 62, 0.98));
            backdrop-filter: blur(20px);
            border-radius: 16px;
            padding: 15px 20px;
            border: 1px solid rgba(255, 97, 60, 0.3);
            box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
            min-width: 220px;
        }

        .tooltip-title {
            display: flex;
            align-items: center;
            gap: 8px;
            margin-bottom: 12px;
            padding-bottom: 8px;
            border-bottom: 1px solid rgba(255, 255, 255, 0.1);
            color: var(--primary, #ff613c);
            font-weight: 600;
            font-size: 0.85rem;
        }

        .requirements-list {
            list-style: none;
            padding: 0;
            margin: 0;
        }

        .requirements-list li {
            font-size: 0.75rem;
            color: rgba(255, 255, 255, 0.7);
            margin-bottom: 6px;
            display: flex;
            align-items: center;
            gap: 8px;
            transition: all 0.2s ease;
        }

        .requirements-list li i {
            font-size: 0.5rem;
            color: rgba(255, 255, 255, 0.4);
            transition: all 0.2s ease;
        }

        .requirements-list li.met i {
            color: #28a745;
            font-size: 0.7rem;
        }

        .requirements-list li.met i::before {
            font-weight: 900;
        }

        .requirements-list li.met {
            color: #28a745;
        }

        /* Indicador de coincidencia de contraseñas */
        .password-match-indicator {
            margin: -15px 0 20px 0;
            animation: slideDown 0.3s ease;
        }

        .match-status {
            display: flex;
            align-items: center;
            gap: 8px;
            font-size: 0.75rem;
            padding: 6px 12px;
            border-radius: 20px;
            background: rgba(0, 0, 0, 0.3);
            width: fit-content;
        }

        .match-status i {
            font-size: 0.7rem;
        }

        .match-status.match-success {
            color: #28a745;
            background: rgba(40, 167, 69, 0.15);
            border: 1px solid rgba(40, 167, 69, 0.3);
        }

        .match-status.match-error {
            color: #dc3545;
            background: rgba(220, 53, 69, 0.15);
            border: 1px solid rgba(220, 53, 69, 0.3);
        }

        /* Efecto visual en inputs cuando coinciden/no coinciden */
        .floating-input.match-valid {
            border-color: #28a745 !important;
            box-shadow: 0 0 0 2px rgba(40, 167, 69, 0.2) !important;
        }

        .floating-input.match-invalid {
            border-color: #dc3545 !important;
            box-shadow: 0 0 0 2px rgba(220, 53, 69, 0.2) !important;
        }

        /* Animación de pulso para validación */
        @keyframes pulse-glow {

            0%,
            100% {
                opacity: 0.5;
            }

            50% {
                opacity: 1;
            }
        }

        .strength-progress {
            animation: none;
        }
    </style>

    <script>
        // Función para toggle de password
        function togglePassword(fieldId, btn) {
            const field = document.getElementById(fieldId);
            const icon = btn.querySelector('i');
            if (field.type === 'password') {
                field.type = 'text';
                icon.classList.remove('fa-eye');
                icon.classList.add('fa-eye-slash');
            } else {
                field.type = 'password';
                icon.classList.remove('fa-eye-slash');
                icon.classList.add('fa-eye');
            }
        }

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
                this.matchIndicator = document.getElementById('matchIndicator');
                this.matchStatus = document.getElementById('matchStatus');
                this.requirementsTooltip = document.getElementById('requirementsTooltip');
                this.strengthRequirements = document.getElementById('strengthRequirements');

                if (this.form) {
                    this.initialized = true;
                    this.init();
                }
            }

            init() {
                this.form.addEventListener('submit', (e) => this.handleSubmit(e));

                if (this.password) {
                    this.password.addEventListener('input', () => {
                        this.checkPasswordStrength();
                        this.checkPasswordMatch();
                        this.updateRequirements();
                    });
                }

                if (this.confirm) {
                    this.confirm.addEventListener('input', () => {
                        this.checkPasswordMatch();
                        this.updateRequirements();
                    });
                }

                // Mostrar tooltip de requisitos al hacer hover
                if (this.strengthRequirements) {
                    this.strengthRequirements.addEventListener('mouseenter', () => {
                        this.showRequirementsTooltip();
                    });
                    this.strengthRequirements.addEventListener('mouseleave', () => {
                        this.hideRequirementsTooltip();
                    });
                }
            }

            showRequirementsTooltip() {
                if (this.requirementsTooltip) {
                    const rect = this.strengthRequirements.getBoundingClientRect();
                    this.requirementsTooltip.style.display = 'block';
                    this.requirementsTooltip.style.position = 'absolute';
                    this.requirementsTooltip.style.top = (rect.bottom + 10) + 'px';
                    this.requirementsTooltip.style.right = '20px';
                }
            }

            hideRequirementsTooltip() {
                if (this.requirementsTooltip) {
                    this.requirementsTooltip.style.display = 'none';
                }
            }

            updateRequirements() {
                const password = this.password.value;

                const reqLength = document.getElementById('req-length');
                const reqUpper = document.getElementById('req-upper');
                const reqLower = document.getElementById('req-lower');
                const reqNumber = document.getElementById('req-number');
                const reqSpecial = document.getElementById('req-special');

                if (reqLength) {
                    const met = password.length >= 8;
                    reqLength.classList.toggle('met', met);
                    reqLength.querySelector('i').className = met ? 'fa fa-check-circle' : 'fa fa-circle';
                }
                if (reqUpper) {
                    const met = /[A-Z]/.test(password);
                    reqUpper.classList.toggle('met', met);
                    reqUpper.querySelector('i').className = met ? 'fa fa-check-circle' : 'fa fa-circle';
                }
                if (reqLower) {
                    const met = /[a-z]/.test(password);
                    reqLower.classList.toggle('met', met);
                    reqLower.querySelector('i').className = met ? 'fa fa-check-circle' : 'fa fa-circle';
                }
                if (reqNumber) {
                    const met = /[0-9]/.test(password);
                    reqNumber.classList.toggle('met', met);
                    reqNumber.querySelector('i').className = met ? 'fa fa-check-circle' : 'fa fa-circle';
                }
                if (reqSpecial) {
                    const met = /[^A-Za-z0-9]/.test(password);
                    reqSpecial.classList.toggle('met', met);
                    reqSpecial.querySelector('i').className = met ? 'fa fa-check-circle' : 'fa fa-circle';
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
                let level = 'weak';
                let text = 'Poco segura';

                if (password.length >= 8) strength++;
                if (password.length >= 10) strength++;
                if (password.length >= 12) strength++;
                if (/[A-Z]/.test(password)) strength++;
                if (/[a-z]/.test(password)) strength++;
                if (/[0-9]/.test(password)) strength++;
                if (/[^A-Za-z0-9]/.test(password)) strength++;

                if (strength <= 1) {
                    level = 'weak';
                    text = 'Poco segura';
                } else if (strength <= 2) {
                    level = 'medium';
                    text = 'Medio segura';
                 } else if (strength <= 4) {
                    level = 'good';
                    text = 'Segura';
                } else {
                    level = 'strong';
                    text = 'Muy segura'; // ← Cambiado de "Muy segura" a "Muy segura"
                }

                this.strengthProgress.className = 'strength-progress ' + level;
                this.strengthText.className = 'strength-text ' + level;
                this.strengthText.textContent = text;
            }

            checkPasswordMatch() {
                const password = this.password.value;
                const confirm = this.confirm.value;

                if (!this.matchIndicator) return;

                if (confirm.length === 0) {
                    this.matchIndicator.style.display = 'none';
                    this.password.classList.remove('match-valid', 'match-invalid');
                    this.confirm.classList.remove('match-valid', 'match-invalid');
                    return;
                }

                this.matchIndicator.style.display = 'block';

                if (password === confirm && password.length > 0) {
                    this.matchStatus.className = 'match-status match-success';
                    this.matchStatus.innerHTML = '<i class="fa fa-check-circle"></i> <span>✓ Las contraseñas coinciden</span>';
                    this.password.classList.add('match-valid');
                    this.password.classList.remove('match-invalid');
                    this.confirm.classList.add('match-valid');
                    this.confirm.classList.remove('match-invalid');
                } else if (password !== confirm && confirm.length > 0) {
                    this.matchStatus.className = 'match-status match-error';
                    this.matchStatus.innerHTML = '<i class="fa fa-times-circle"></i> <span>✗ Las contraseñas no coinciden</span>';
                    this.password.classList.add('match-invalid');
                    this.password.classList.remove('match-valid');
                    this.confirm.classList.add('match-invalid');
                    this.confirm.classList.remove('match-valid');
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
                if (password.length >= 8) strength++;
                if (password.length >= 10) strength++;
                if (password.length >= 12) strength++;
                if (/[A-Z]/.test(password)) strength++;
                if (/[a-z]/.test(password)) strength++;
                if (/[0-9]/.test(password)) strength++;
                if (/[^A-Za-z0-9]/.test(password)) strength++;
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
                this.btn.innerHTML = '<span>Procesando...</span><i class="fa fa-spinner fa-pulse"></i>';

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
                            title: "¡Contraseña actualizada!",
                            text: data.message || "Tu contraseña ha sido cambiada exitosamente",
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
                    this.btn.innerHTML = '<span>Actualizar Contraseña</span><i class="fa fa-arrow-right"></i>';
                }
            }
        }

        // Inicializar
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => {
                new ResetPassword();
            });
        } else {
            new ResetPassword();
        }
    </script>
</body>

</html>