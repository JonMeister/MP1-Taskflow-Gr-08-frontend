/**
 * @fileoverview API service for user operations
 * @module api/apiUser
 * @author Nova Five Web Development
 * @file apiUser.js
 * @version 1.1.0
 * @description This module provides API functions for user management including:
 * - Creating new user
 * - Login user
 */

import {API_BASE, getAuthHeaders} from './apiUtils.js'


/**
 * User object attributes
 * 
 * @typedef {Object} User
 * @property {string} name - User name (required)
 * @property {string} surname - User last name (required)
 * @property {number} age - User age (required)
 * @property {string} email - User email (required)
 * @property {string} password - User password (required)
 */


/**
 * Create or register an user
 * @async 
 * @function fecthUserRegister
 * @param {User} payload
 * @returns {Promise<Object>} Created user object
 */
export async function fecthUserRegister(payload) {
    try {
        const response = await fetch(`${API_BASE}/users/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        });   

      if (!response.ok) {
        throw new Error("Fallo en el registro");
      }

      return response.json();
    } catch (error) {
        console.error("Error registrando el usuario:", error);
        alert("No pudimos registrar el usuario");
        return [];
    }
}

/**
 * Checks credentials and allow or denies a user to enter
 * @async
 * @function fetchUserLogin
 * @param {Object} params
 * @param {string} params.email 
 * @param {string} params.password
 * @returns {Promise}
 */
export async function fetchUserLogin({email, password}) {
    try {
        const response = await fetch(`${API_BASE}/users/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });

      if (!response.ok) {
        throw new Error("Correo o contraseña incorrecta. Revisa de nuevo");
      }

      // return token
      return response;
    } catch (error) {
        console.error("Error fetching user:", error);
        // Propaga un mensaje controlado para que la UI lo muestre como toast/inline
        throw new Error("Correo o contraseña incorrecta. Revisa de nuevo");
    }
}

/**
 * @async
 * @function fetchToken
 * @param {string} token 
 * @returns {Boolean}
 */
export async function fetchToken(token) {
  try {
      const response = fetch(`${API_BASE}/users/verify-token`, {
      method: 'GET',
      headers: getAuthHeaders()
    });
  } catch (error) {
    console.log("Token no verificado")
    throw error;
  }
}

/**
 * fetch and bring the data user
 * @function fetchUserProfile
 * @returns {Promise}
 */
export async function fetchUserProfile() {
  try {
    const response = await fetch(`${API_BASE}/users/me`, {
      method: 'GET',
      headers: getAuthHeaders()
    });

    if (!response.ok) {
      throw new Error("No se pudo obtener el usuario");
    }

    return response;
  } catch (error) {
    console.error("❌ Error al traer usuario:");
    return null;
  }
}

/**
 * Updates user profile data
 * @async
 * @function updateUserProfile
 * @param {string} userId - User ID to update
 * @param {Object} userData - User data to update
 * @param {string} [userData.name] - User's first name
 * @param {string} [userData.surname] - User's last name
 * @param {number} [userData.age] - User's age
 * @param {string} [userData.email] - User's email
 * @returns {Promise<Object>} Updated user object
 */
export async function updateUserProfile(userId, userData) {
  try {
    const response = await fetch(`${API_BASE}/users/${userId}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(userData)
    });

    if (!response.ok) {
      let errorData;
      
      try {
        errorData = await response.json();
      } catch (parseError) {
        // If we can't parse the JSON response, use generic messages
        if (response.status === 400) {
          throw new Error("Datos inválidos");
        } else if (response.status === 404) {
          throw new Error("Usuario no encontrado");
        } else {
          throw new Error(`Error del servidor: ${response.status}`);
        }
      }
      
      // Process the successfully parsed error data
      if (response.status === 400) {
        throw new Error(errorData.message || "Datos inválidos");
      } else if (response.status === 404) {
        throw new Error(errorData.message || "Usuario no encontrado");
      } else if (response.status === 409) {
        throw new Error(errorData.message || "Este correo electrónico ya está registrado por otro usuario");
      } else if (response.status >= 500) {
        throw new Error(errorData.message || "Error del servidor");
      } else {
        throw new Error(errorData.message || `Error inesperado: ${response.status}`);
      }
    }

    const updatedUser = await response.json();
    return updatedUser;
  } catch (error) {
    console.error("Error actualizando usuario:", error);
    throw error;
  }
}