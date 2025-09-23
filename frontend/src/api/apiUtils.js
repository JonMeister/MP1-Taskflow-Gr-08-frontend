import {getToken, getLoginHref} from '../services/utils.js';

/**
 * API Base URL used for all requests.
 * Prefers Vite env var, falls back to localhost in dev, empty for same-origin in prod.
 * @constant {string}
 */

const isDev = import.meta.env.MODE === "development";

export const API_BASE = isDev
  ? "http://localhost:8080"
  : import.meta.env.VITE_API_URL;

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
export async function handleApiResponse(response, operation) {
  if (response.status === 401) {
    alert("Tu sesión ha expirado. Inicia sesión de nuevo.");
    localStorage.removeItem("authToken");
    setTimeout(() => window.location.href = getLoginHref(), 2000);
    throw new Error("Unauthorized");
  }

  if (response.status >= 500) {
    console.error("No pudimos obtener tus tareas, intentalo mas tarde", response.status);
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
export function getAuthHeaders() {
  const token = getToken();
  return {
    "Authorization": `Bearer ${token}`,
    "Content-Type": "application/json"
  };
}
