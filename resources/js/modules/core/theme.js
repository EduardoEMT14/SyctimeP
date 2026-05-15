// Módulo de Tema (Claro / Claro Alternativo / Oscuro)
export function initTheme() {
    const themeToggle = document.getElementById('themeToggle');
    const htmlElement = document.documentElement;

    // Definir los temas disponibles
    const themes = ['light', 'light-alt', 'dark'];

    // Función para obtener el índice del tema actual
    function getCurrentThemeIndex() {
        const currentTheme = htmlElement.getAttribute('data-theme') || 'light';
        return themes.indexOf(currentTheme);
    }

    // Cargar tema guardado
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme && themes.includes(savedTheme)) {
        htmlElement.setAttribute('data-theme', savedTheme);
        updateThemeIcon(themeToggle, savedTheme);
    } else {
        // Por defecto light
        htmlElement.removeAttribute('data-theme');
        localStorage.setItem('theme', 'light');
        updateThemeIcon(themeToggle, 'light');
    }

    if (themeToggle) {
        themeToggle.addEventListener('click', function () {
            // Obtener el índice actual y pasar al siguiente
            let currentIndex = getCurrentThemeIndex();
            let nextIndex = (currentIndex + 1) % themes.length;
            let nextTheme = themes[nextIndex];

            // Aplicar el nuevo tema
            if (nextTheme === 'light') {
                htmlElement.removeAttribute('data-theme');
            } else {
                htmlElement.setAttribute('data-theme', nextTheme);
            }

            localStorage.setItem('theme', nextTheme);
            updateThemeIcon(this, nextTheme);

            // Animación
            const icon = this.querySelector('i');
            icon.style.transform = 'rotate(360deg)';
            setTimeout(() => icon.style.transform = '', 300);

            // Opcional: Mostrar notificación del tema cambiado
            showThemeToast(nextTheme);
        });
    }
}

function updateThemeIcon(button, theme) {
    if (!button) return;
    const icon = button.querySelector('i');

    icon.classList.add('fas');
    icon.classList.remove('fa-sun', 'fa-moon', 'fa-palette');

    // Asignar ícono según el tema
    switch (theme) {
        case 'dark':
            icon.classList.add('fa-sun');
            break;
        case 'light-alt':
            icon.classList.add('fa-palette');
            break;
        default:
            icon.classList.add('fa-moon');
            break;
    }
}

// Función opcional para mostrar un toast indicando el tema cambiado
function showThemeToast(theme) {
    const themeNames = {
        'light': 'Modo Claro',
        'light-alt': 'Modo Claro Alternativo (Azul)',
        'dark': 'Modo Oscuro'
    };

    // Si tienes un sistema de toast, puedes usarlo
    if (typeof showToast === 'function') {
        showToast(themeNames[theme], 'info');
    } else {
        // Toast simple alternativo
        const toast = document.createElement('div');
        toast.className = 'toast-notification toast-success show';
        toast.innerHTML = `<i class="fas fa-palette"></i> ${themeNames[theme]}`;
        document.body.appendChild(toast);
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
        }, 2000);
    }
}

// Exportar también para uso global
window.initTheme = initTheme;