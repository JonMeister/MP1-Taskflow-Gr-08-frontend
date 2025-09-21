/**
 * @fileoverview Web Component de pie de página reutilizable para TaskFlow.
 * Muestra información de la app (nombre, versión, autor y contacto) y se adapta a móvil.
 * @module components/footer
 */
import { APP_CONFIG } from '../config/appConfig.js';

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

    wrapper.innerHTML = `
      <div class="footer-content">
        <div class="footer-section footer-about">
          <h4>Sobre ${APP_CONFIG.name}</h4>
          <p>${APP_CONFIG.description}</p>
        </div>
        <div class="footer-section">
          <h4>${APP_CONFIG.name}</h4>
          <p>Versión ${APP_CONFIG.version}</p>
          <p>Desarrollado por <strong>${APP_CONFIG.developer}</strong></p>
          <p>Contacto: <a href="mailto:${APP_CONFIG.contact.email}">${APP_CONFIG.contact.email}</a></p>
        </div>
        <div class="footer-section footer-team">
          <button class="team-toggle" type="button" aria-expanded="false" aria-controls="team-list">Equipo ▲</button>
          <ul id="team-list" class="team-list" hidden>
            <li>Jonathan Aristizabal</li>
            <li>Nicolás Salazar</li>
            <li>Jhonier Mendez</li>
            <li>Sara Suárez</li>
            <li>Isabella Ruiz</li>
          </ul>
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
        padding: 2.25em 2em;
        margin-top: auto;
        background: linear-gradient(135deg, #0ea5e9 0%, #2563eb 40%, #1e40af 100%);
        color: #f8fafc;
        position: relative;
        bottom: 0;
        box-shadow: 0 -8px 24px rgba(2, 6, 23, 0.15) inset;
      }

      .footer-content {
        display: grid;
        grid-template-columns: 2fr 1fr 1fr 1fr;
        align-items: start;
        max-width: 1200px;
        margin: 0 auto;
        gap: 2.25em;
      }

      .footer-section {}

      .footer-section h4 {
        font-size: 0.95rem;
        letter-spacing: 0.5px;
        text-transform: uppercase;
        font-weight: 700;
        margin: 0 0 0.75em 0;
        color: #e2e8f0;
        border-bottom: 2px solid rgba(226, 232, 240, 0.25);
        display: inline-block;
        padding-bottom: 4px;
      }

      .footer-section p,
      .footer-section li {
        font-size: 0.95em;
        color: #e5edf7;
        margin: 0.35em 0;
        line-height: 1.6;
      }

      .footer-about {
        max-width: 520px;
      }
      .footer-about p { text-align: justify; }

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
      @media (max-width: 1024px) {
        .footer-content { grid-template-columns: 2fr 1fr 1fr; }
      }
      @media (max-width: 768px) {
        .footer-content {
          grid-template-columns: 1fr;
          text-align: left;
          gap: 1.75em;
        }
        .footer-header { padding: 1.75em 1.25em; }
      }
      @media (max-width: 480px) {
        .footer-header { padding: 1.5em 1em; }
        .footer-section p, .footer-section li { font-size: 0.9em; }
      }
    `;

    this.appendChild(style);
    this.appendChild(wrapper);

    // Collapsible behavior for team section
    const toggle = wrapper.querySelector('.team-toggle');
    const list = wrapper.querySelector('#team-list');
    if (toggle && list) {
      toggle.addEventListener('click', () => {
        const expanded = toggle.getAttribute('aria-expanded') === 'true';
        toggle.setAttribute('aria-expanded', String(!expanded));
        toggle.textContent = !expanded ? 'Equipo ▼' : 'Equipo ▲';
        list.hidden = expanded;
      });
    }
  }


}

// Registrar el Web Component para uso como <app-footer></app-footer>
customElements.define('app-footer', AppFooter);