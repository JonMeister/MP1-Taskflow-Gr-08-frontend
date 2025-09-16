/**
 * @fileoverview Global notification system for the application
 * @module services/notifications
 * @author Nova Five Web Development
 * @file notifications.js
 * @version 1.0.0
 * @description This module provides a unified notification system that can be used
 * across all pages of the application for consistent user feedback.
 */

/**
 * Shows a notification message with customizable type and duration
 * @param {string} message - The message to display
 * @param {string} type - The type of notification ('success', 'error', 'info', 'warning')
 * @param {number} duration - Duration in milliseconds (default: 3000)
 */
export function showNotification(message, type = 'info', duration = 3000) {
  // Create notification element if it doesn't exist
  let notification = document.getElementById('app-notification');
  
  if (!notification) {
    notification = document.createElement('div');
    notification.id = 'app-notification';
    notification.className = 'app-notification';
    document.body.appendChild(notification);
  }

  // Set message and type
  notification.textContent = message;
  notification.className = `app-notification ${type}`;
  
  // Show notification
  notification.classList.add('show');
  
  // Auto-hide after duration
  setTimeout(() => {
    notification.classList.remove('show');
  }, duration);
}

/**
 * Shows a success notification
 * @param {string} message - Success message to display
 * @param {number} duration - Duration in milliseconds (default: 3000)
 */
export function showSuccess(message, duration = 3000) {
  showNotification(message, 'success', duration);
}

/**
 * Shows an error notification
 * @param {string} message - Error message to display
 * @param {number} duration - Duration in milliseconds (default: 4000)
 */
export function showError(message, duration = 4000) {
  showNotification(message, 'error', duration);
}

/**
 * Shows an info notification
 * @param {string} message - Info message to display
 * @param {number} duration - Duration in milliseconds (default: 3000)
 */
export function showInfo(message, duration = 3000) {
  showNotification(message, 'info', duration);
}

/**
 * Shows a warning notification
 * @param {string} message - Warning message to display
 * @param {number} duration - Duration in milliseconds (default: 3500)
 */
export function showWarning(message, duration = 3500) {
  showNotification(message, 'warning', duration);
}

/**
 * Shows a greeting notification (special case for welcome messages)
 * @param {string} username - Username to greet
 * @param {number} duration - Duration in milliseconds (default: 3000)
 */
export function showGreeting(username, duration = 3000) {
  showNotification(`¡Hola, ${username}!`, 'success', duration);
}