import {getToken} from '../services/utils';

/**
 * @fileoverview API service for task operations
 * @module api/apiTasks
 * @author Nova Five Web Development
 * @version 1.0.0
 * @description This module provides API functions for task management including:
 * - Fetching all tasks for the authenticated user
 * - Creating new tasks
 * - Updating existing tasks
 * - Deleting tasks
 */

/**
 * API Base URL used for all task requests.
 * Prefers Vite env var, falls back to localhost in dev, empty for same-origin in prod.
 * @constant {string}
 */
const API_BASE = import.meta.env.VITE_API_URL || 
                 (window.location.hostname === 'localhost' ? 'http://localhost:8080' : '');

/**
 * Handles API responses and throws on failure.
 * 
 * @async
 * @function handleApiResponse
 * @param {Response} response - Fetch response object
 * @param {string} operation - Description of the operation for error messages
 * @returns {Promise<any>} Parsed JSON response
 * @throws {Error} When the response status is not ok
 */
async function handleApiResponse(response, operation) {
  if (response.status === 401) {
    alert("Tu sesión ha expirado. Inicia sesión de nuevo.");
    localStorage.removeItem("authToken");
    setTimeout(() => window.location.href = "login.html", 2000);
    throw new Error("Unauthorized");
  }

  if (!response.ok) {
    const generic = `Error al ${operation}`;
    await response.json().catch(() => ({}));
    alert(generic);
    const err = new Error(generic);
    err.status = response.status;
    throw err;
  }

  return await response.json();
}

/**
 * Gets authorization headers for API requests.
 * 
 * @function getAuthHeaders
 * @returns {{Authorization: string, 'Content-Type': string}} Headers object with Authorization
 */
function getAuthHeaders() {
  const token = getToken();
  return {
    "Authorization": `Bearer ${token}`,
    "Content-Type": "application/json"
  };
}

/**
 * Fetch all tasks for the authenticated user.
 * 
 * @async
 * @function fetchTasks
 * @returns {Promise<Array>} Array of task objects
 */
export async function fetchTasks() {
  try {
    const response = await fetch(`${API_BASE}/tasks`, {
      method: 'GET',
      headers: getAuthHeaders()
    });

    return await handleApiResponse(response, "obtener las tareas");
  } catch (error) {
    console.error("Error fetching tasks:", error);
    return [];
  }
}

/**
 * Create a new task.
 * 
 * @async
 * @function createTask
 * @param {Object} taskData - Task data object
 * @param {string} taskData.titulo - Task title (required)
 * @param {string} [taskData.descripcion] - Task description
 * @param {string} [taskData.fechaLimite] - Due date (ISO string)
 * @param {string} [taskData.recordatorio] - Reminder date (ISO string)
 * @param {('Alta'|'Media'|'Baja')} [taskData.prioridad] - Priority
 * @param {('Por hacer'|'Haciendo'|'Hecho')} [taskData.estado] - Status
 * @returns {Promise<Object>} Created task object
 */
export async function createTask(taskData) {
  try {
    const response = await fetch(`${API_BASE}/tasks`, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(taskData)
    });

    const newTask = await handleApiResponse(response, "crear la tarea");
    console.log("Tarea creada exitosamente:", newTask);
    return newTask;
  } catch (error) {
    console.error("Error creating task:", error);
    throw error;
  }
}

