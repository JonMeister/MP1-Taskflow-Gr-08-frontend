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
        <div class="footer-section">
          <p>${APP_CONFIG.copyright}</p>
        </div>
      </div>
    `;

    const style = document.createElement('style');
    style.textContent = `
      .footer-header {
        width: 100%;  
        padding: 1.5em 2em;
        margin-top: auto;
        background-color: #B5D4FB;
        border-top: 1px solid #E5E7EB;
        position: relative;
        bottom: 0;
      }

      .footer-content {
        display: flex;
        justify-content: space-between;
        align-items: flex-start;
        max-width: 1200px;
        margin: 0 auto;
        gap: 2em;
      }

      .footer-section {
        flex: 1;
      }

      .footer-about {
        flex: 2;
        max-width: 400px;
      }

      .footer-section h4 {
        font-size: 1.1em;
        font-weight: 600;
        color: #1F2937;
        margin: 0 0 0.5em 0;
      }

      .footer-section p {
        font-size: 0.9em;
        color: #6B7280;
        margin: 0.25em 0;
        line-height: 1.4;
      }

      .footer-about p {
        font-size: 0.85em;
        line-height: 1.6;
        text-align: justify;
        margin: 0.5em 0;
      }

      .footer-section a {
        color: #3B82F6;
        text-decoration: none;
        transition: color 0.2s ease;
      }

      .footer-section a:hover {
        color: #1D4ED8;
        text-decoration: underline;
      }

      .footer-section strong {
        color: #1F2937;
      }

      /* Responsive design */
      @media (max-width: 768px) {
        .footer-content {
          flex-direction: column;
          text-align: center;
          gap: 1.5em;
        }
        
        .footer-header {
          padding: 1.5em;
        }
        
        .footer-section h4 {
          font-size: 1em;
        }
        
        .footer-section p {
          font-size: 0.85em;
        }

        .footer-about {
          max-width: 100%;
        }

        .footer-about p {
          text-align: left;
          font-size: 0.8em;
        }
      }

      @media (max-width: 480px) {
        .footer-header {
          padding: 1em;
        }
        
        .footer-section p {
          font-size: 0.8em;
        }
      }
    `;

    this.appendChild(style);
    this.appendChild(wrapper);
  }


}

// Registrar el Web Component para uso como <app-footer></app-footer>
customElements.define('app-footer', AppFooter);