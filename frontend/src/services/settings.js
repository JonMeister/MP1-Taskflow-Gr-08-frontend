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
import { getToken, requireAuth, getLoginHref, resolveAppPath } from "./utils.js";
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
      window.location.href = getLoginHref();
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
    window.location.href = resolveAppPath('/dashboard', '/src/views/dashboard.html');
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
      window.location.href = getLoginHref();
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
        window.location.href = getLoginHref();
      }, 2000);
      return false;
    }
  } catch (error) {
    console.error("Error verificando token:", error);
    showError("Error de conexión");
    window.location.href = getLoginHref();
    return false;
  }
}

document.addEventListener("DOMContentLoaded", () => {
  requireAuth();
  loadEditForm();
  setupLogout();
  setupBackButton();
  setupDeleteAccountModal();

  // Track last private path for smarter back navigation
  try {
    sessionStorage.setItem('lastPrivatePath', 'profile');
  } catch (_) {}


  const editBtn = document.getElementById("editProfileButton");

  if (editBtn) {
    editBtn.addEventListener("click", () => {
      window.location.href = resolveAppPath('/profile-edit', '/src/views/profile-edit.html');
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

/**
 * Sets up the delete account modal functionality
 * 
 * @function setupDeleteAccountModal
 * @returns {void}
 */
function setupDeleteAccountModal() {
  const deleteBtn = document.getElementById("deleteAccountButton");
  const modal = document.getElementById("deleteAccountModal");
  const closeBtn = document.getElementById("closeDeleteModal");
  const cancelBtn = document.getElementById("cancelDelete");
  const confirmBtn = document.getElementById("confirmDelete");
  const passwordInput = document.getElementById("deletePassword");
  const confirmationInput = document.getElementById("deleteConfirmation");

  if (!deleteBtn || !modal) return;

  // Open modal when delete button is clicked
  deleteBtn.addEventListener("click", () => {
    modal.style.display = "flex";
    passwordInput.value = "";
    confirmationInput.value = "";
    clearDeleteModalErrors();
    updateDeleteButtonState();
  });

  // Close modal handlers
  const closeModal = () => {
    modal.style.display = "none";
    passwordInput.value = "";
    confirmationInput.value = "";
    clearDeleteModalErrors();
  };

  closeBtn.addEventListener("click", closeModal);
  cancelBtn.addEventListener("click", closeModal);

  // Close modal when clicking outside
  modal.addEventListener("click", (e) => {
    if (e.target === modal) {
      closeModal();
    }
  });

  // Real-time validation
  passwordInput.addEventListener("input", updateDeleteButtonState);
  confirmationInput.addEventListener("input", updateDeleteButtonState);

  // Confirm deletion
  confirmBtn.addEventListener("click", handleAccountDeletion);
}

/**
 * Updates the delete button state based on form validation
 * 
 * @function updateDeleteButtonState
 * @returns {void}
 */
function updateDeleteButtonState() {
  const passwordInput = document.getElementById("deletePassword");
  const confirmationInput = document.getElementById("deleteConfirmation");
  const confirmBtn = document.getElementById("confirmDelete");

  if (!passwordInput || !confirmationInput || !confirmBtn) return;

  const passwordValid = passwordInput.value.trim().length > 0;
  const confirmationValid = confirmationInput.value.trim() === "ELIMINAR MI CUENTA DEFINITIVAMENTE";

  confirmBtn.disabled = !(passwordValid && confirmationValid);
}

/**
 * Clears error messages in the delete modal
 * 
 * @function clearDeleteModalErrors
 * @returns {void}
 */
function clearDeleteModalErrors() {
  const passwordError = document.getElementById("error-delete-password");
  const confirmationError = document.getElementById("error-delete-confirmation");

  if (passwordError) passwordError.textContent = "";
  if (confirmationError) confirmationError.textContent = "";

  // Remove error classes
  const passwordInput = document.getElementById("deletePassword");
  const confirmationInput = document.getElementById("deleteConfirmation");

  if (passwordInput) passwordInput.classList.remove("error");
  if (confirmationInput) confirmationInput.classList.remove("error");
}

/**
 * Handles the account deletion process
 * 
 * @function handleAccountDeletion
 * @returns {Promise<void>}
 */
async function handleAccountDeletion() {
  const passwordInput = document.getElementById("deletePassword");
  const confirmationInput = document.getElementById("deleteConfirmation");
  const confirmBtn = document.getElementById("confirmDelete");

  if (!passwordInput || !confirmationInput || !confirmBtn) return;

  const password = passwordInput.value.trim();
  const confirmation = confirmationInput.value.trim();

  // Validate inputs
  if (!password) {
    showDeleteError("error-delete-password", "La contraseña es requerida", passwordInput);
    return;
  }

  if (confirmation !== "ELIMINAR MI CUENTA DEFINITIVAMENTE") {
    showDeleteError("error-delete-confirmation", "Debes escribir exactamente: ELIMINAR MI CUENTA DEFINITIVAMENTE", confirmationInput);
    return;
  }

  // Show loading state
  confirmBtn.disabled = true;
  confirmBtn.textContent = "Eliminando...";

  try {
    // First verify password
    const passwordValid = await verifyPassword(password);
    if (!passwordValid) {
      showDeleteError("error-delete-password", "Contraseña incorrecta", passwordInput);
      return;
    }

    // If password is valid, proceed with account deletion
    await deleteUserAccount();
    
  } catch (error) {
    console.error("Error during account deletion:", error);
    showError("Error al eliminar la cuenta. Inténtalo de nuevo.");
  } finally {
    confirmBtn.disabled = false;
    confirmBtn.textContent = "Eliminar cuenta permanentemente";
  }
}

/**
 * Verifies the user's password
 * 
 * @function verifyPassword
 * @param {string} password - The password to verify
 * @returns {Promise<boolean>} True if password is correct
 */
async function verifyPassword(password) {
  try {
    const API_BASE = import.meta.env.VITE_API_URL || (window.location.hostname === 'localhost' ? 'http://localhost:8080' : '');
    const token = getToken();
    
    if (!token) {
      throw new Error("No autenticado");
    }

    const response = await fetch(`${API_BASE}/users/change-password`, {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json', 
        'Authorization': `Bearer ${token}` 
      },
      body: JSON.stringify({ 
        currentPassword: password, 
        newPassword: password 
      })
    });

    return response.ok;
  } catch (error) {
    console.error("Error verifying password:", error);
    return false;
  }
}

/**
 * Deletes the user account
 * 
 * @function deleteUserAccount
 * @returns {Promise<void>}
 */
async function deleteUserAccount() {
  try {
    const API_BASE = import.meta.env.VITE_API_URL || (window.location.hostname === 'localhost' ? 'http://localhost:8080' : '');
    const token = getToken();
    
    if (!token) {
      throw new Error("No autenticado");<<<<<<< hotfix/routes
451
 

    }

    // First get the user ID from the token or profile
    const profileResponse = await fetch(`${API_BASE}/users/me`, {
      method: 'GET',
      headers: { 
        'Content-Type': 'application/json', 
        'Authorization': `Bearer ${token}` 
      }
    });

    if (!profileResponse.ok) {
      throw new Error("No se pudo obtener el perfil del usuario");
    }

    const userProfile = await profileResponse.json();
    const userId = userProfile._id;

    if (!userId) {
      throw new Error("ID de usuario no encontrado");
    }

    // Now delete the account using the user ID
    const response = await fetch(`${API_BASE}/users/${userId}`, {
      method: 'DELETE',
      headers: { 
        'Content-Type': 'application/json', 
        'Authorization': `Bearer ${token}` 
      }
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || "Error al eliminar la cuenta");
    }

    // Success - clear local storage and redirect
    localStorage.removeItem("authToken");
    showSuccess("Cuenta eliminada exitosamente");
    
    setTimeout(() => {
      window.location.href = getLoginHref();

    }, 2000);

  } catch (error) {
    console.error("Error deleting account:", error);
    throw error;
  }
}

/**
 * Shows error message in the delete modal
 * 
 * @function showDeleteError
 * @param {string} errorId - The error element ID
 * @param {string} message - The error message
 * @param {HTMLElement} input - The input element to mark as error
 * @returns {void}
 */
function showDeleteError(errorId, message, input) {
  const errorElement = document.getElementById(errorId);
  if (errorElement) {
    errorElement.textContent = message;
  }
  if (input) {
    input.classList.add("error");
  }
}

