<div class="change-password-wrapper">
    <div class="form-card">
        <!-- Header con gradiente mejorado -->
        <div class="card-header-global">
            <div class="card-header-content">
                <div class="card-header-icon">
                    <i class="fas fa-shield-alt"></i>
                </div>
                <div class="card-header-text">
                    <h2>Seguridad de la Cuenta</h2>
                    <p>Actualiza tu contraseña para mantener tu cuenta protegida</p>
                </div>
            </div>
            <div class="security-badge">
                <i class="fas fa-lock"></i>
                <span>Protegido</span>
            </div>
        </div>

        <div class="card-body">
            <form id="passwordChangeForm" class="password-change-form" autocomplete="off">
                @csrf
                <input type="hidden" name="user_id" value="{{ session('usuario_id') }}">

                <!-- Contraseña Actual -->
                <div class="form-group floating-label">
                    <label for="current_password">
                        <i class="fas fa-lock"></i>
                        <span>Contraseña Actual</span>
                    </label>
                    <div class="input-group">
                        <input type="password"
                            class="form-control"
                            id="current_password"
                            name="Password"
                            placeholder="Ingresa tu contraseña actual"
                            autocomplete="off"
                            required>
                        <button type="button" class="btn-toggle-password" onclick="togglePassword(this)">
                            <i class="fas fa-eye"></i>
                        </button>
                    </div>
                    <div class="validation-feedback" id="currentPasswordFeedback"></div>
                </div>

                <!-- Nueva Contraseña - Sección mejorada -->
                <div class="form-group floating-label">
                    <label for="new_password">
                        <i class="fas fa-key"></i>
                        <span>Nueva Contraseña</span>
                    </label>
                    <div class="input-group">
                        <input type="password"
                            class="form-control"
                            id="new_password"
                            name="new_password"
                            placeholder="Crea una contraseña segura"
                            autocomplete="off"
                            required>
                        <button type="button" class="btn-toggle-password" onclick="togglePassword(this)">
                            <i class="fas fa-eye"></i>
                        </button>
                    </div>

                    <!-- Medidor de fuerza mejorado -->
                    <div class="password-strength-section">
                        <div class="strength-meter">
                            <div class="strength-bar">
                                <div class="strength-progress" id="passwordStrength"></div>
                            </div>
                            <span class="strength-text" id="strengthText">
                                <i class="fas fa-info-circle"></i>
                                Ingresa una contraseña
                            </span>
                        </div>

                        <!-- Requisitos de contraseña - Grid organizado -->
                        <div class="password-requirements-grid">
                            <div class="requirement-item" id="req-length">
                                <i class="fas fa-circle"></i>
                                <span>Mínimo 8 caracteres</span>
                            </div>
                            <div class="requirement-item" id="req-uppercase">
                                <i class="fas fa-circle"></i>
                                <span>Una mayúscula (A-Z)</span>
                            </div>
                            <div class="requirement-item" id="req-lowercase">
                                <i class="fas fa-circle"></i>
                                <span>Una minúscula (a-z)</span>
                            </div>
                            <div class="requirement-item" id="req-number">
                                <i class="fas fa-circle"></i>
                                <span>Un número (0-9)</span>
                            </div>
                            <div class="requirement-item" id="req-special">
                                <i class="fas fa-circle"></i>
                                <span>Carácter especial (!@#$%^&*)</span>
                            </div>
                        </div>
                    </div>
                </div>

                <!-- Confirmar Nueva Contraseña -->
                <div class="form-group floating-label">
                    <label for="new_password_confirmation">
                        <i class="fas fa-check-circle"></i>
                        <span>Confirmar Contraseña</span>
                    </label>
                    <div class="input-group">
                        <input type="password"
                            class="form-control"
                            id="new_password_confirmation"
                            name="new_password_confirmation"
                            placeholder="Confirma tu nueva contraseña"
                            autocomplete="off"
                            required>
                        <button type="button" class="btn-toggle-password" onclick="togglePassword(this)">
                            <i class="fas fa-eye"></i>
                        </button>
                    </div>
                    <div class="validation-feedback" id="passwordMatchFeedback">
                        <i class="fas fa-check-circle"></i>
                        <div id="passwordMatchMessage" class="form-text"></div>
                    </div>
                </div>

                <!-- Recomendaciones de seguridad -->
                <div class="security-tips">
                    <div class="tips-header">
                        <i class="fas fa-shield-virus"></i>
                        <span>Recomendaciones de seguridad</span>
                    </div>
                    <div class="tips-list">
                        <div class="tip-item">
                            <i class="fas fa-check-circle"></i>
                            <span>No uses la misma contraseña en otros sitios</span>
                        </div>
                        <div class="tip-item">
                            <i class="fas fa-check-circle"></i>
                            <span>Evita información personal como nombres o fechas</span>
                        </div>
                        <div class="tip-item">
                            <i class="fas fa-check-circle"></i>
                            <span>Combina letras, números y símbolos para mayor seguridad</span>
                        </div>
                    </div>
                </div>

                <!-- Acciones -->
                <div class="form-actions">
                    <button type="button" class="btn btn-secondary" onclick="resetPasswordForm()">
                        <i class="fas fa-times"></i>
                        <span>Cancelar</span>
                    </button>
                    <button type="submit" class="btn btn-primary" id="submitPasswordBtn">
                        <i class="fas fa-save"></i>
                        <span>Actualizar Contraseña</span>
                    </button>
                </div>
            </form>
        </div>
    </div>
</div>

<!-- Modal de confirmación mejorado -->
<div class="modal" id="confirmPasswordModal">
    <div class="modal-content">
        <div class="modal-header">
            <div class="modal-header-icon">
                <i class="fas fa-shield-alt"></i>
            </div>
            <h3>Confirmar cambio de contraseña</h3>
            <button class="modal-close" onclick="closeConfirmModal()">
                <i class="fas fa-times"></i>
            </button>
        </div>
        <div class="modal-body">
            <div class="confirm-message">
                <i class="fas fa-exclamation-triangle"></i>
                <p>¿Estás seguro de que deseas cambiar tu contraseña?</p>
            </div>
            <div class="alert alert-warning">
                <i class="fas fa-info-circle"></i>
                <span>Después de cambiar tu contraseña, deberás usar la nueva credencial en tu próximo inicio de sesión.</span>
            </div>
            <div class="security-note">
                <i class="fas fa-lock"></i>
                <small>Esta acción es irreversible y se registrará en el historial de seguridad.</small>
            </div>
        </div>
        <div class="modal-footer">
            <button class="btn btn-outline-secondary" onclick="closeConfirmModal()">
                <i class="fas fa-times"></i>
                Cancelar
            </button>
            <button class="btn btn-primary" id="confirmPasswordBtn">
                <i class="fas fa-check"></i>
                Confirmar cambio
            </button>
        </div>
    </div>
</div>