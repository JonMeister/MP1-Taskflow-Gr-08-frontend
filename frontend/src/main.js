/**
 * @fileoverview Punto de entrada del frontend (sólo para redirección inicial).
 * Carga estilos globales y redirige la ruta raíz a la vista de login.
 * @module main
 */

import './styles/globals.css'

/**
 * Inicializa la aplicación.
 * Actualmente redirige siempre a la página de login al entrar a la raíz.
 * @returns {void}
 */
function initApp() {
  window.location.href = '/src/views/login.html';
}

document.addEventListener('DOMContentLoaded', initApp);
