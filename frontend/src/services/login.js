/**
 * @fileoverview Login service for user authentication and session management.
 * @module services/login
 * @requires services/utils
 * @author Nova Five Web Development
 * @version 1.0.0
 * @description This module handles all login-related functionality including:
 * - User authentication and login form validation
 * - JWT token management and storage
 * - Session persistence and validation
 * - Error handling and user feedback
 * - Automatic redirection for authenticated users
 */

import {validateEmail, getToken} from './utils.js'


/**
 * Displays an error message to the user in an accessible way.
 * 
 * @function showError
 * @param {string} message - The error message to display to the user.
 * @returns {void}
 * 
 * @description
 * Shows error messages in an aria-live region for screen reader accessibility.
 * The error is displayed in the element with ID 'errorRegion'. If no message
 * is provided, clears the error display.
 * 
 * @example
 * showError('Invalid email or password');
 * // Displays the error message to the user
 * 
 * showError('');
 * // Clears the error message
 */
function showError(message) {
  const errorRegion = document.getElementById("errorRegion");
  errorRegion.textContent = message || "";
}

/**
 * Securely saves the JWT authentication token to localStorage.
 * 
 * @function saveToken
 * @param {string} token - The JWT token to save.
 * @returns {void}
 * 
 * @description
 * Stores the authentication token in the browser's localStorage with the key
 * 'authToken'. This token will persist across browser sessions until explicitly
 * removed or the user clears their browser data.
 * 
 * @example
 * const jwtToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...';
 * saveToken(jwtToken);
 * // Token is now stored in localStorage
 */
function saveToken(token) {
  localStorage.setItem("authToken", token);
}

/**
 * Checks if the user has a valid authentication session.
 * 
 * @async
 * @function checkSession
 * @returns {Promise<void>} Redirects to dashboard if valid session, stays on login otherwise.
 * 
 * @description
 * Verifies the user's authentication status by:
 * 1. Checking for an existing token in localStorage
 * 2. If token exists, validating it with the backend API
 * 3. On valid token: redirects to dashboard
 * 4. On invalid/expired token: removes token and stays on login page
 * 5. On network error: removes token and logs warning
 * 
 * This function uses environment-agnostic API URLs that work in both
 * development and production environments.
 * 
 * @example
 * // Called during login page initialization
 * await checkSession();
 * // User is either redirected to dashboard or stays on login
 * 
 * @throws {Error} Network errors are caught and handled gracefully
 */
async function checkSession() {
  const token = getToken();
  if (!token) return; // No token, stay on login page
  
  try {
    // API endpoint - works for both dev and production
    const API_BASE = import.meta.env.VITE_API_URL || 
                     (window.location.hostname === 'localhost' ? 'http://localhost:8080' : '');
    
    // Verify token with backend
    const response = await fetch(`${API_BASE}/users/verify-token`, {
      method: 'GET',
      headers: { 
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    if (response.ok) {
      // Token is valid, redirect to dashboard (env-aware)
      window.location.href = (import.meta.env && import.meta.env.DEV) ? '/src/views/dashboard.html' : '/dashboard';
    } else {
      // Token is invalid, remove it and stay on login
      localStorage.removeItem("authToken");
    }
  } catch (error) {
    // Network error or invalid token, remove it
    console.warn('Token validation failed:', error);
    localStorage.removeItem("authToken");
  }
}

/**
 * Initialize login form interactions and submission handling.
 * 
 * @function initLoginForm
 * @returns {void}
 */
function initLoginForm() {
  // prevent access to /login if already authenticated
  checkSession();

  const form = document.getElementById("loginForm");
  const submitButton = form.querySelector(".submit-button");

  // Validate on input
  form.addEventListener("input", () => {
    const email = form.email.value.trim();
    const password = form.password.value.trim();

    if (validateEmail(email) && password.length >= 8) {
      submitButton.disabled = false;
      showError("");
    } else {
      submitButton.disabled = true;
      showError("Correo o contraseña no validos");
    }
  });

  // Submit event
  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = form.email.value.trim();
    const password = form.password.value;

    if (!validateEmail(email)) {
      showError("Correo electrónico no válido");
      return;
    }

    if (password.length < 8) {
      showError("La contraseña debe tener al menos 8 caracteres");
      return;
    }

    // Show spinner
    submitButton.disabled = true;
    submitButton.innerHTML = `<span class="spinner"></span> Procesando...`;

    try {
      // API endpoint - works for both dev and production
      const API_BASE = import.meta.env.VITE_API_URL || 
                       (window.location.hostname === 'localhost' ? 'http://localhost:8080' : '');
      
      const response = await fetch(`${API_BASE}/users/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });

      if (!response.ok) {
        throw new Error("Credenciales invalidas");
      }

      const data = await response.json();

      // Save JWT
      saveToken(data.token);

      // Redirect to dashboard
      submitButton.innerHTML = "Iniciar sesión";
      setTimeout(() => {
        const displayName = (data && (data.name || (data.user && data.user.name))) || "";
        sessionStorage.setItem("userName", displayName);
        window.location.href = (import.meta.env && import.meta.env.DEV) ? '/src/views/dashboard.html' : '/dashboard';
      }, 500);

    } catch (error) {
      console.error(error);
      showError("Error al iniciar sesión. Verifica tus datos.");
      submitButton.innerHTML = "Iniciar sesión";
      submitButton.disabled = false;
    }
  });
}

document.addEventListener("DOMContentLoaded", initLoginForm);
