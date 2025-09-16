/**
 * @fileoverview reset password
 * @module services/reset-password
 * @author Nova Five Web Development
 * @requires services/utils
 * @requires services/notifications
 * @file reset-password.js
 * @version 1.0.0
 * @description Handles password reset flow with token verification.
 */

import {validatePassword} from '../services/utils.js'
import {showSuccess, showError} from './notifications.js'

document.addEventListener("DOMContentLoaded", () => {
  initResetForm();
});

/**
 * Initialize reset form validation and submission.
 * 
 * @function initResetForm
 * @returns {void}
 */
function initResetForm() {
  const form = document.getElementById("resetForm");
  const passwordInput = form.querySelector("input[name='password']");
  const confirmInput = form.querySelector("input[name='confirm']");
  const passwordError = document.getElementById("passwordError");
  const confirmError = document.getElementById("confirmError");
  const invalidLink = document.getElementById("invalidLink");
  const submitButton = form.querySelector(".submit-button");

  const params = new URLSearchParams(window.location.search);
  const token = params.get("token");

  if (!token) {
    invalidLink.style.display = "block";
    form.style.display = "none";
    return;
  }

  // Enable submit button initially disabled like login
  submitButton.disabled = true;

  form.addEventListener("input", () => {
    let valid = true;

    // Clear previous errors
    passwordError.textContent = "";
    confirmError.textContent = "";

    if (!validatePassword(passwordInput.value)) {
      passwordError.textContent = "La contraseña debe tener mínimo 8 caracteres, mayúscula, minúscula y número.";
      valid = false;
    }

    if (passwordInput.value !== confirmInput.value) {
      confirmError.textContent = "Las contraseñas no coinciden.";
      valid = false;
    }

    submitButton.disabled = !valid;
  });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (submitButton.disabled) return;

    submitButton.disabled = true;
    submitButton.innerHTML = `<span class="spinner"></span> Guardando...`;

    try {
      const API_BASE = import.meta.env.VITE_API_URL || 
                       (window.location.hostname === 'localhost' ? 'http://localhost:8080' : '');
      
      const res = await fetch(`${API_BASE}/users/reset-password?token=${token}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password: passwordInput.value }),
      });

      if (res.ok) {
        // Show success notification
        showSuccess("🔐 Contraseña actualizada exitosamente");
        
        // Show success message in form
        showToast("¡Contraseña actualizada correctamente!");
        
        // Redirect to login after a delay. Use absolute pretty route so rewrites work in production
        setTimeout(() => {
          window.location.href = "/login";
        }, 2000);
      } else {
        // Show error notification
        const errorData = await res.json().catch(() => ({}));
        showError(errorData.message || "❌ No se pudo actualizar la contraseña");
        
        invalidLink.style.display = "block";
        form.style.display = "none";
      }
    } catch (err) {
      console.error(err);
      showError("🌐 Error de conexión. Verifica tu internet e inténtalo de nuevo.");
      showToast("Error en la conexión", true);
    }
  });
}

/**
 * Show toast message during reset flow.
 * 
 * @function showToast
 * @param {string} message - Text to display.
 * @param {boolean} [isError=false] - Whether it is an error.
 * @returns {void}
 */
function showToast(message, isError = false) {
  const toast = document.createElement("div");
  toast.className = `toast ${isError ? "error" : "success"}`;
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}
