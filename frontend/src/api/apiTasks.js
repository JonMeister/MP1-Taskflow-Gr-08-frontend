/**
 * @fileoverview API service for task operations
 * @module api/apiTasks
 * @author Nova Five Web Development
 * @file apiTasks.js
 * @version 1.1.0
 * @description This module provides API functions for task management including:
 * - Fetching all tasks for the authenticated user
 * - Creating new tasks
 * - Updating existing tasks
 * - Deleting tasks
 */

import {API_BASE, getAuthHeaders, handleApiResponse} from './apiUtils.js'


/**
 * Task object attributes
 * 
 * @typedef  {Object} taskData - Task data object
 * @property {string} title - Task title (required)
 * @property {string} [descripcion] - Task description
 * @property {string} [dueDate] - Due date (ISO string)
 * @property {string} [reminderDate] - Reminder date (ISO string)
 * @property {'Alta'|'Media'|'Baja'} [prioridad] - Priority
 * @property {'Por hacer'|'Haciendo'|'Hecho'} [estado] - Status
 */


/**
 * Create a new task.
 * 
 * @async
 * @function createTask
 * @param {taskData} taskData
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
    console.error("Error");
  }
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
    console.error("Error", error);
    return [];
  }
}

/**
 * 
 * Edit a task
 * 
 * @async
 * @function editTask
 * @description Send request to endpoint editing a task
 * @param {int} taskId
 * @param {taskData} payload 
 * @returns {Promise}
 * 
 */
export async function editTask(taskId, payload) {
  try {
      const response = await fetch(`${API_BASE}/tasks/${taskId}`, {
      method: "PUT",
      headers: getAuthHeaders(),
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      if (response.status === 400) {
        const errorData = await response.json();
        throw new Error(errorData.message || "La fecha debe ser futura");
      } else if (response.status >= 500) {
        if (process.env.NODE_ENV === "development") {
          console.error("No pudimos actualizar tu tarea", response.status);
        }
      } else {
        throw new Error(`Error inesperado: ${response.status}`);
      }
    }

    return await response.json();
  } catch (error) {
    console.log("Error");
  }
}

/**
 * @function fetchDeleteTask
 * @description Send request to endpoint deleting a task
 * @param {int} taskId
 */
export async function fetchDeleteTask(taskId) {
  try {
    const response =  await fetch(`${API_BASE}/tasks/${taskId}`, {
      method: "DELETE",
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      if (response.status === 404) {
        const errorData = await response.json();
        throw new Error(errorData.message || "La tarea ya no esta disponible");
      } else if (response.status >= 500) {
        if (process.env.NODE_ENV === "development") {
          console.error("No pudimos eliminar la tarea, intentalo mas tarde", response.status);
        }
      } else {
        throw new Error(`Error inesperado: ${response.status}`);
      }
    }
  } catch (error) {
    console.log("Error");
  }
}