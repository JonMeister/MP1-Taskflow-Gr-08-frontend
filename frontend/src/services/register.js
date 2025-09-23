
/**
 * @fileoverview Registration service for user signup and form validation.
 * @module services/register
 * @requires services/utils
 * @author Nova Five Web Development
 * @version 1.0.0
 * @description This module handles all registration-related functionality including:
 * - Real-time form validation for all input fields
 * - Password strength validation and confirmation matching
 * - User registration API calls and error handling
 * - Success feedback and navigation after registration
 * - Accessible error messaging and form interaction
 */

import {validatePassword} from './utils'


/**
 * Displays or hides an error message below a form input field.
 * 
 * @function setError
 * @param {HTMLElement} input - The input element to show the error for.
 * @param {string} message - The error message to display. Empty string clears the error.
 * @returns {void}
 * 
 * @description
 * Creates or updates an error message element below the specified input field.
 * The function:
 * 1. Looks for an existing error message element with class 'error-message'
 * 2. Creates a new error element if none exists
 * 3. Updates the error text and visibility
 * 4. Adds visual styling to indicate error state
 * 
 * @example
 * const emailInput = document.getElementById('email');
 * setError(emailInput, 'Please enter a valid email address');
 * // Shows error message below the email input
 * 
 * setError(emailInput, '');
 * // Clears the error message
 */
function setError(input, message) {
  let errorEl = input.parentElement.querySelector(".error-message");

  if (!errorEl) {
    errorEl = document.createElement("div");
    errorEl.className = "error-message";
    input.parentElement.appendChild(errorEl);
  }

  errorEl.textContent = message;
  errorEl.style.display = message ? "block" : "none";
}

/**
 * Validates the registration form fields.
 * 
 * @function validateForm
 * @param {HTMLFormElement} form - The signup form
 * @returns {boolean} True if all valid
 */
function validateForm(form) {
  const firstName = form.nombres.value.trim();
  const lastName = form.apellidos.value.trim();
  const age = parseInt(form.edad.value.trim(), 10);
  const email = form.email.value.trim();
  const password = form.password.value;
  const confirmPassword = form["confirm-password"].value;

  let isValid = true;

  // First name
  if (firstName.length < 2) {
    setError(form.nombres, "El primer nombre debe tener al menos 2 caracteres.");
    isValid = false;
  } else {
    setError(form.nombres, "");
  }

  // Last name
  if (lastName.length < 2) {
    setError(form.apellidos, "El apellido debe tener al menos 2 caracteres.");
    isValid = false;
  } else {
    setError(form.apellidos, "");
  }

  // Age
  if (isNaN(age) || age < 13) {
    setError(form.edad, "Debes tener al menos 13 años para registrarte.");
    isValid = false;
  } else {
    setError(form.edad, "");
  }

  // Email
  if (!email.includes("@")) {
    setError(form.email, "Por favor ingresa un correo electrónico válido.");
    isValid = false;
  } else {
    setError(form.email, "");
  }

  // Password
  if (!validatePassword(password)) {
    setError(
      form.password,
      "La contraseña debe tener mas de 8 caracteres, mayusculas, minusculas, numeros y un caracter especial."
    );
    isValid = false;
  } else {
    setError(form.password, "");
  }

  // Confirm password
  if (password !== confirmPassword) {
    setError(form["confirm-password"], "Las contraseñas no coinciden.");
    isValid = false;
  } else {
    setError(form["confirm-password"], "");
  }

  return isValid;
}

/**
 * Show a simple toast message.
 * 
 * @function showToast
 * @param {string} message - Text to display
 * @returns {void}
 */
function showToast(message) {
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  document.body.appendChild(toast);

  setTimeout(() => {
    toast.classList.add("show");
  }, 100);

  setTimeout(() => {
    toast.classList.remove("show");
    document.body.removeChild(toast);
  }, 3000);
}

/**
 * Initialize register form interactions and submission handling.
 * 
 * @function initRegisterForm
 * @returns {void}
 */
function initRegisterForm() {
  const form = document.getElementById("registerForm");
  const submitButton = form.querySelector(".submit-button");

  // Disable button at start
  submitButton.disabled = true;

  // Validate on input
  form.addEventListener("input", () => {
    submitButton.disabled = !validateForm(form);
  });

  // Submit event
  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    if (!validateForm(form)) return;

    // Show spinner
    submitButton.disabled = true;
    submitButton.innerHTML = `<span class="spinner"></span> Processing...`;

    try {

      // Build request payload (matching backend schema)
      const payload = {
        name: form.nombres.value.trim(),
        surname: form.apellidos.value.trim(),
        age: parseInt(form.edad.value.trim(), 10),
        email: form.email.value.trim(),
        password: form.password.value,
      };

      // API endpoint - works for both dev and production
      const API_BASE = import.meta.env.VITE_API_URL || 
                       (window.location.hostname === 'localhost' ? 'http://localhost:8080' : '');
      
      // Send POST request to backend users endpoint
      const response = await fetch(`${API_BASE}/users`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {

        throw new Error("Fallo en el registro");
      }

      await response.json();

      // Reset button
      submitButton.innerHTML = "Register";
      submitButton.disabled = false;

      // Show success toast

      showToast("Cuenta creada con exito!");

      // Redirect to login after 500ms
      setTimeout(() => {
        window.location.href = "./login.html";
      }, 500);
    } catch (error) {
      console.error("Error:", error);

      // Reset button
      submitButton.innerHTML = "Register";
      submitButton.disabled = false;

      // Show error toast
      showToast("Error creating account. Please try again.");
    }
  });
}

// Initialize
document.addEventListener("DOMContentLoaded", initRegisterForm);
