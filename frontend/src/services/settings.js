/**
 * @fileoverview settings
 * @module services/dashboard
 * @author Nova Five Web Development
 * @requires ../api/apiUser
 * @requires services/notifications
 * @requires services/utils
 * @file settings.js
 * @version 1.0.0
 * @description Handles session persistence, user data rendering,
 * navigation, and logout functionality on the settings page.
 */

import { fetchToken, fetchUserProfile } from "../api/apiUser.js";
import { showError, showSuccess } from "./notifications.js";
import { getToken, requireAuth } from "./utils.js";
import { APP_CONFIG } from "../config/appConfig.js";


/**
 * Load user dates in profile
 * 
 * @function loadEditForm
 */
async function loadEditForm() {
  const response = await fetchUserProfile();

  if (!response.ok) {
    verifyToken();
    return;
  }

  const userData = await response.json();

  const userName = document.getElementById("userName");
  const userEmail = document.getElementById("userEmail");
  const userAge = document.getElementById("userAge");
  const profileAvatar = document.getElementById("profileAvatar");

  userName.textContent = userData.name + " " + userData.surname || "User";
  userEmail.textContent = userData.email || "email@example.com";
  userAge.textContent = userData.age + " " + "años" || "0";
  // Use first letter of name if available, else username, else U
  const initial = (userData.name?.trim()?.charAt(0))
    || (userData.username?.trim()?.charAt(0))
    || 'U';
  profileAvatar.textContent = initial.toUpperCase();

  // "Month Year"
  if (userData.createdAt) {
    const created = new Date(userData.createdAt);
    const options = { month: "long", year: "numeric" };
    const formattedDate = created.toLocaleDateString("es-ES", options);

    const timeSinceCreation = document.getElementById("timeSinceCreation");
    timeSinceCreation.textContent = `Miembro desde ${formattedDate}`;

    // styles
    userEmail.style.color = "gray";
    userAge.style.color = "gray";
    timeSinceCreation.style.color = "gray";
  }
}


/**
 * Sets up the logout button behavior.
 * - Removes the authentication token and user data from localStorage.
 * - Shows a feedback message.
 * - Redirects to the login page after a short delay.
 *
 * @function setupLogout
 * @returns {void}
 */
function setupLogout() {
  const logoutBtn = document.getElementById("logoutButton");
  logoutBtn.addEventListener("click", () => {
    localStorage.removeItem("authToken");

    showSuccess("Sesion cerrada correctamente");

    setTimeout(() => {
      window.location.href = "login.html";
    }, 1500);
  });
}

/**
 * Sets up the back button to navigate to the dashboard page.
 *
 * @function setupBackButton
 * @returns {void}
 */
function setupBackButton() {
  const backBtn = document.getElementById("backButton") || document.querySelector(".header-back");
  if (!backBtn) return;
  backBtn.addEventListener("click", (ev) => {
    ev.preventDefault();
    window.location.href = "dashboard.html";
  });
}

/**
 * Verifica si el token es válido; en caso contrario redirige a login.
 * 
 * @function verifyToken
 * @returns {Promise<boolean>} true si el token es válido; false en otro caso
 */
async function verifyToken() {
  const token = getToken();
  if (!token) {
    setTimeout(() => {
      window.location.href = "/src/views/login.html";
    }, 2000);
    return false;
  }

  try {
    const response = await fetchToken(token); // <-- esperar respuesta real

    if (response.ok) {
      return true;
    } else {
      showError("No pudimos obtener tu perfil");
      setTimeout(() => {
        window.location.href = "/src/views/login.html";
      }, 2000);
      return false;
    }
  } catch (error) {
    console.error("Error verificando token:", error);
    showError("Error de conexión");
    window.location.href = `/src/views/login.html`;
    return false;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  requireAuth();
  loadEditForm();
  setupLogout();
  setupBackButton();

  const editBtn = document.getElementById("editProfileButton");

  if (editBtn) {
    editBtn.addEventListener("click", () => {
      window.location.href = "/src/views/profile-edit.html";
    });
  }

  // Load app information from global config
  loadAppInfo();

  // Setup collapsible About section
  setupCollapsibleAbout();
});

/**
 * Load application information from global configuration
 * 
 * @function loadAppInfo
 */
function loadAppInfo() {
  // Update version in the About TaskFlow section
  const versionElement = document.getElementById('app-version');
  if (versionElement) {
    versionElement.innerHTML = `<strong>Versión:</strong> ${APP_CONFIG.version}`;
  }
}

/**
 * Setup collapsible behavior for the About TaskFlow section
 * 
 * @function setupCollapsibleAbout
 */
function setupCollapsibleAbout() {
  const header = document.getElementById('about-header');
  const content = document.getElementById('about-content');
  const icon = document.getElementById('about-icon');

  if (!header || !content || !icon) {
    return;
  }

  // Start with content collapsed
  content.classList.add('collapsed');
  icon.classList.add('rotated');

  // Add click event listener
  header.addEventListener('click', () => {
    const isCollapsed = content.classList.contains('collapsed');
    
    if (isCollapsed) {
      // Expand
      content.classList.remove('collapsed');
      icon.classList.remove('rotated');
      icon.textContent = '▼';
    } else {
      // Collapse
      content.classList.add('collapsed');
      icon.classList.add('rotated');
      icon.textContent = '▶';
    }
  });

  // Set initial icon
  icon.textContent = '▶';
}

