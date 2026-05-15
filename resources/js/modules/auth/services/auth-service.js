class AuthService {
    constructor() {
        this.csrfToken = document.querySelector('meta[name="csrf-token"]')?.content;
    }

    async login(usuario, password) {
        try {
            const response = await fetch('/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': this.csrfToken,
                    'Accept': 'application/json'
                },
                body: JSON.stringify({ usuario, password })
            });

            const data = await response.json();
            return data;

        } catch (error) {
            return {
                success: false,
                message: 'Error de conexión con el servidor'
            };
        }
    }

    async resetPassword(usuario) {
        try {
            const response = await fetch('/forgot-password', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': this.csrfToken,
                    'Accept': 'application/json'
                },
                body: JSON.stringify({ UserId: usuario })
            });

            return await response.json();
        } catch (error) {
            return {
                success: false,
                message: 'Error de conexión'
            };
        }
    }
}

export default AuthService;