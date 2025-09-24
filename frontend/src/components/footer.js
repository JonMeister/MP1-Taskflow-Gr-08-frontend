/**
 * @fileoverview Web Component de pie de página reutilizable para TaskFlow.
 * Muestra información de la app (nombre, versión, autor y contacto) y se adapta a móvil.
 * @module components/footer
 */
import { APP_CONFIG } from '../config/appConfig.js';
import { getToken } from '../services/utils.js';

/**
 * Pie de página de la aplicación.
 * Se registra como `app-footer` y puede usarse en cualquier vista HTML.
 */
class AppFooter extends HTMLElement {
  constructor() {
    super();

    // Contenedor principal del footer
    const wrapper = document.createElement('footer');
    wrapper.classList.add('footer-header');

    const isDev = (import.meta.env && import.meta.env.DEV);

    const resolveHref = (prodPath, devPath) => isDev ? devPath : prodPath;

    const aboutHref = resolveHref('/aboutus', '/src/views/aboutus.html');

    const isLoggedIn = Boolean(getToken());

    const loggedLinks = [
      { label: 'Dashboard', href: resolveHref('/dashboard', '/src/views/dashboard.html') },
      { label: 'Perfil', href: resolveHref('/profile', '/src/views/profile.html') },
      { label: 'About us', href: aboutHref }
    ];

    const guestLinks = [
      { label: 'Login', href: resolveHref('/login', '/src/views/login.html') },
      { label: 'Crear cuenta', href: resolveHref('/register', '/src/views/register.html') },
      { label: 'About us', href: aboutHref }
    ];

    const siteMapLinks = (isLoggedIn ? loggedLinks : guestLinks)
      .map(l => `<li><a class="footer-link" href="${l.href}">${l.label}</a></li>`)
      .join('');


    wrapper.innerHTML = `
      <div class="footer-content">
        <div class="footer-section">
          <h4>${APP_CONFIG.name}</h4>
          <p>Versión ${APP_CONFIG.version}</p>
        </div>
        <div class="footer-section">
          <h4>Mapa del sitio</h4>
          <ul style="list-style:none; padding-left:0; margin:0;">
            ${siteMapLinks}
          </ul>

        </div>
        <div class="footer-section">
          <p>Contacto: <a href="mailto:${APP_CONFIG.contact.email}">${APP_CONFIG.contact.email}</a></p>
        </div>
        <div class="footer-section">
          <p>${APP_CONFIG.copyright}</p>
        </div>
      </div>
    `;

    const style = document.createElement('style');
    style.textContent = `
      .footer-header {
        width: 100%;
        padding: 0; /* full-width */
        margin-top: auto; /* sit at the end of flex column */
        background: linear-gradient(135deg, #0ea5e9 0%, #2563eb 40%, #1e40af 100%);
        color: #f8fafc;
        position: static; /* not fixed; won't cover content */
      }

      .footer-content { display:grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); align-items:center; max-width:1200px; margin:0 auto; gap: 0.9rem; padding: 0.9rem 1rem; }

      .footer-section {}

      .footer-section h4 {
        font-size: 0.9rem;
        letter-spacing: 0.5px;
        text-transform: uppercase;
        font-weight: 700;
        margin: 0 0 0.5em 0;
        color: #e2e8f0;
        border-bottom: 1px solid rgba(226, 232, 240, 0.25);
        display: inline-block;
        padding-bottom: 2px;
      }

      .footer-section p,
      .footer-section li { font-size: 0.9em; color: #e5edf7; margin: 0.25em 0; line-height: 1.4; }

      .footer-link { color:#fefefe; text-decoration:none; border-bottom:1px dashed rgba(255,255,255,0.35); font-weight:600; }
      .footer-link:hover { color:#fff; border-bottom-color: rgba(255,255,255,0.6); }

      .footer-section a {
        color: #fefefe;
        text-decoration: none;
        border-bottom: 1px dashed rgba(255,255,255,0.35);
        transition: color 0.2s ease, border-color 0.2s ease;
      }
      .footer-section a:hover {
        color: #fff;
        border-bottom-color: rgba(255,255,255,0.6);
      }

      .footer-section strong { color: #fff; }

      .team-toggle {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        background: rgba(255,255,255,0.12);
        color: #fff;
        border: 1px solid rgba(255,255,255,0.3);
        border-radius: 999px;
        padding: 8px 12px;
        cursor: pointer;
        backdrop-filter: blur(4px);
        transition: background 0.2s ease, transform 0.05s ease;
      }
      .team-toggle:hover { background: rgba(255,255,255,0.18); }
      .team-toggle:active { transform: translateY(1px); }

      .team-list {
        margin: 12px 0 0 0;
        padding-left: 16px;
        color: #e5edf7;
      }
      .team-list li { margin: 6px 0; }

      /* Responsive */
      @media (max-width: 1024px) { .footer-content { grid-template-columns: repeat(2,1fr); } }
      @media (max-width: 768px) { .footer-content { grid-template-columns: 1fr; text-align:left; gap:0.75rem; } .footer-header { padding: 0.9rem 1rem; } }
      @media (max-width: 480px) { .footer-header { padding: 0.8rem 0.9rem; } .footer-section p, .footer-section li { font-size: 0.88em; } }
    `;

    this.appendChild(style);
    this.appendChild(wrapper);

    // No collapsible content; footer simplificado
  }


}

// Registrar el Web Component para uso como <app-footer></app-footer>
customElements.define('app-footer', AppFooter);