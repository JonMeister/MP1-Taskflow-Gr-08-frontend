/**
 * @fileoverview settings
 * @module services/dashboard
 * @author Nova Five Web Development
 * @requires services/utils
 * @file settings.js
 * @version 1.0.0
 * @description Handles session persistence, user data rendering,
 * navigation, and logout functionality on the settings page.
 */

import { getToken } from "./utils.js";


/**
 * Checks if the user has a valid session token in localStorage.
 * - If no token is found redirects to the login page.
 * - If token exists loads and displays the user information.
 *
 * @function checkSession
 * @returns {void}
 */
function checkSession() {
  const token = getToken()
  const userData = JSON.parse(localStorage.getItem("userData"));

  if (!token) {
    // Redirect to login if no session exists
    window.location.href = "login.html";
    return;
  }

  // document.getElementById("userName").textContent = userData.username || "User";
  // document.getElementById("userEmail").textContent = userData.email || "email@example.com";
  // document.getElementById("profileAvatar").textContent =
  //   userData.username?.charAt(0).toUpperCase() || "U";

  // // "Month Year"
  // if (userData.createdAt) {
  //   const created = new Date(userData.createdAt);
  //   const options = { month: "long", year: "numeric" };
  //   const formattedDate = created.toLocaleDateString("es-ES", options);

  //   document.getElementById("timeSinceCreation").textContent =
  //     `Miembro desde ${formattedDate}`;
  // }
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
    localStorage.removeItem("userData");

    showStatusMessage("Sesion cerrada correctamente");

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
  const backBtn = document.getElementById("backButton");
  backBtn.addEventListener("click", () => {
    window.location.href = "dashboard.html";
  });
}

document.addEventListener("DOMContentLoaded", () => {
  checkSession();
  setupLogout();
  setupBackButton();
});