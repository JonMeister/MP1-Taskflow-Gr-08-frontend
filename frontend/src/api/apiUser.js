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
        throw new Error("Credenciales invalidas");
      }

      // return token
      return response;
    } catch (error) {
        console.error("Error fetching user:", error);
        alert("No pudimos crear el usuario");
        return [];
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