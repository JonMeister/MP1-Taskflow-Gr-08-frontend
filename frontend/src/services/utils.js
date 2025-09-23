/**
 * @fileoverview Utility functions for authentication, validation, and session management.
 * @module services/utils
 * @author Nova Five Web Development
 * @file utils.js
 * @version 1.0.0
 * @description This module provides common utility functions used across the frontend
 * application for handling authentication tokens, user session management, and
 * form validation. These functions are shared between different components and services.
 */


/**
 * Retrieves the authentication token from localStorage.
 * 
 * @function getToken
 * @returns {string|null} The JWT token string if exists, null otherwise.
 * 
 * @description
 * This function safely retrieves the authentication token stored in the browser's
 * localStorage. The token is used for authenticating API requests to the backend.
 * 
 * @example
 * const token = getToken();
 * if (token) {
 *   // User is potentially authenticated
 *   console.log('Token found:', token);
 * } else {
 *   // No token found, user needs to login
 *   console.log('No authentication token found');
 * }
 */
export function getToken() {
  return localStorage.getItem("authToken");
}

/**
 * Resolves an app path depending on environment (dev uses /src/views/*.html)
 *
 * @function resolveAppPath
 * @param {string} prodPath - Pretty route for production (e.g., '/login')
 * @param {string} devPath - File path for dev (e.g., '/src/views/login.html')
 * @returns {string}
 */
export function resolveAppPath(prodPath, devPath) {
  const isDev = (import.meta.env && import.meta.env.DEV);
  return isDev ? devPath : prodPath;
}

/**
 * Returns correct login href for current environment
 *
 * @function getLoginHref
 * @returns {string}
 */
export function getLoginHref() {
  return resolveAppPath('/login', '/src/views/login.html');
}

/**
 * Enforces authentication requirement for protected pages.
 * 
 * @function requireAuth
 * @returns {void} Redirects to login page if no token is found.
 * 
 * @description
 * This function checks if the user has a valid authentication token.
 * If no token is found in localStorage, it immediately redirects the user
 * to the login page. This function should be called at the beginning of
 * any protected page or component that requires user authentication.
 * 
 * Note: This function only checks for token presence, not validity.
 * For token validation, the backend will verify the token on API requests.
 * 
 * @example
 * // At the top of a protected page
 * document.addEventListener('DOMContentLoaded', () => {
 *   requireAuth(); // Redirect to login if no token
 *   // Continue with page initialization...
 * });
 */
export function requireAuth() {
  const token = getToken();

  if (!token) {
    window.location.href = getLoginHref();
  }
}


/**
 * Validates password strength according to security requirements.
 * 
 * @function validatePassword
 * @param {string} password - The password string to validate.
 * @returns {boolean} True if password meets all requirements, false otherwise.
 * 
 * @description
 * Validates that the password meets the following security criteria:
 * - Minimum 8 characters in length
 * - At least one lowercase letter (a-z)
 * - At least one uppercase letter (A-Z)
 * - At least one digit (0-9)
 * - At least one special character (!@#$%^&*()_+-=[]{}|;:,.<>?)
 * 
 * @example
 * console.log(validatePassword('Password123!')); // true
 * console.log(validatePassword('password'));     // false (no uppercase, digit, or special char)
 * console.log(validatePassword('PASS123!'));     // false (no lowercase)
 * console.log(validatePassword('Pass123'));      // false (no special character)
 */
export function validatePassword(password) {
  const regex =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;
  return regex.test(password);
}

/**
 * Validates email address format using RFC 5322 compliant pattern.
 * 
 * @function validateEmail
 * @param {string} email - The email address string to validate.
 * @returns {boolean} True if email format is valid, false otherwise.
 * 
 * @description
 * Performs client-side email validation using a regular expression pattern
 * that checks for basic email format compliance. This includes:
 * - At least one character before the @ symbol
 * - Exactly one @ symbol
 * - At least one character after the @ symbol
 * - At least one dot (.) after the domain
 * - At least one character after the final dot
 * 
 * Note: This is basic format validation only. For production use,
 * server-side validation and email verification are still required.
 * 
 * @example
 * console.log(validateEmail('user@example.com'));    // true
 * console.log(validateEmail('test.email@domain.co')); // true
 * console.log(validateEmail('invalid.email'));       // false (no @ or domain)
 * console.log(validateEmail('@domain.com'));         // false (no username)
 * console.log(validateEmail('user@'));               // false (no domain)
 */
export function validateEmail(email) {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
}