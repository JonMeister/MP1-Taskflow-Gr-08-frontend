/**
 * @file forgot-password.js
 * @description Handles the password recovery request flow:
 * - Validates email in real time.
 * - Shows spinner and feedback.
 * - Sends request to backend for recovery.
 * - Displays success toast.
 */

import {showSuccess, showError} from './notifications.js';

document.addEventListener("DOMContentLoaded", () => {
  initForgotPasswordForm();
});

/**
 * Validates email format.
 * 
 * @function isValidEmail
 * @param {string} email - Email address to validate.
 * @returns {boolean} True if email format is valid.
 */
function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Initialize the forgot password form validation and submission handlers.
 * 
 * @function initForgotPasswordForm
 * @returns {void}
 */
function initForgotPasswordForm() {
  const form = document.getElementById("forgotForm");
  const emailInput = form.querySelector("input[name='email']");
  const errorDiv = document.getElementById("emailError");
  const submitButton = form.querySelector(".submit-button");

  // disable button by default
  submitButton.disabled = true;

  // live validation
  emailInput.addEventListener("input", () => {
    if (isValidEmail(emailInput.value)) {
      errorDiv.textContent = "";
      submitButton.disabled = false;
    } else {
      errorDiv.textContent = "Correo no válido";
      submitButton.disabled = true;
    }
  });

  // submit handler
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!isValidEmail(emailInput.value)) return;

    // show spinner
    submitButton.disabled = true;
    submitButton.innerHTML = `<span class="spinner"></span> Enviando...`;

    try {
      // send request to API
      const API_BASE = import.meta.env.VITE_API_URL || 
                       (window.location.hostname === 'localhost' ? 'http://localhost:8080' : '');
      
      const res = await fetch(`${API_BASE}/users/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: emailInput.value }),
      });

      if (res.ok) {
        showSuccess("📧 Correo de recuperación enviado. Revisa tu bandeja de entrada.");
        showToast("Revisa tu correo para continuar");
      } else {
        showError("❌ No se pudo enviar el correo. Inténtalo de nuevo.");
        showToast("No se pudo enviar el correo", true);
      }
    } catch (err) {
      console.error(err);
      showError("🌐 Error de conexión. Verifica tu internet e inténtalo de nuevo.");
      showToast("Error en la conexión", true);
    } finally {
      // reset button
      setTimeout(() => {
        submitButton.disabled = false;
        submitButton.textContent = "Enviar instrucciones";
      }, 2000);
    }
  });
}

/**
 * Show toast feedback message.
 * 
 * @function showToast
 * @param {string} message - Text to display.
 * @param {boolean} isError - Whether message is an error.
 * @returns {void}
 */
function showToast(message, isError = false) {
  const toast = document.createElement("div");
  toast.className = `toast ${isError ? "error" : "success"}`;
  toast.textContent = message;
  document.body.appendChild(toast);

  setTimeout(() => {
    toast.remove();
  }, 3000);
}
