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

    if (response.ok) return true; 
    
  } catch (error) {
    console.log("Token no verificado")
    throw error;
  }
}

/**
 * Search a user 
 * @param {int} id 
 * @returns {Promise}
 */
export async function fetchUser(id) {
  try {
    const response = fetch(`${API_BASE}/users/${id}`, {
      header: getAuthHeaders(),
    });

    return response.data
  } catch (error) {
    console.log("Error al cargar informacion del usuario", error)
  }
}