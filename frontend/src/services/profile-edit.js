/**
 * @fileoverview Profile edit service - Clean implementation
 * @module services/profile-edit
 * @author Nova Five Web Development
 * @version 2.0.0
 */

import { fetchUserProfile, updateUserProfile } from '../api/apiUser.js';
import { getToken } from './utils.js';
import { showSuccess, showError, showInfo } from './notifications.js';

/**
 * Service class for handling user profile editing functionality.
 * - Carga y renderiza datos del usuario
 * - Maneja validación y guardado de datos del perfil
 * - Gestiona el dropdown para cambio de contraseña
 */
class ProfileEditService {
  /**
   * Construye el servicio e inicia el flujo
   * @constructor
   */
  constructor() {
    this.form = document.getElementById('editProfileForm');
    this.saveButton = document.getElementById('saveButton');
    this.cancelButton = document.getElementById('cancelButton');
    this.currentUser = null;
    this.originalData = {};
    this.init();
  }

  /**
   * Inicializa el servicio: verifica auth, carga datos y suscribe eventos
   * @returns {Promise<void>}
   */
  async init() {
    try {
      if (this.saveButton) {
        const spinner = this.saveButton.querySelector('.spinner');
        const btnText = this.saveButton.querySelector('.btn-text');
        if (spinner) spinner.style.display = 'none';
        if (btnText) btnText.textContent = 'Guardar';
        this.saveButton.disabled = true;
      }
      const token = getToken();
      if (!token) { window.location.href = (import.meta.env && import.meta.env.DEV) ? '/src/views/login.html' : '/login'; return; }
      await this.loadUserData();
      this.setupEventListeners();
      this.updateSaveButtonState();
      setupPasswordActions();
    } catch (error) {
      console.error('Error initializing profile edit:', error);
      showError('Error al cargar los datos del perfil');
    }
  }

  /**
   * Carga datos del usuario y los pinta en el formulario
   * @returns {Promise<void>}
   */
  async loadUserData() {
    try {
      const response = await fetchUserProfile();
      if (!response) throw new Error('No se pudo obtener los datos del usuario');
      const userData = await response.json();
      this.currentUser = userData;
      this.originalData = { ...userData };
      this.populateForm(userData);
    } catch (error) {
      console.error('Error loading user data:', error);
      this.loadMockData();
    }
  }

  /**
   * Carga datos mock para pruebas locales
   */
  loadMockData() {
    const mockUser = { _id: 'mock-user-id', name: 'Jonathan', surname: 'Smith', age: 33, email: 'jonathanaris99@gmail.com' };
    this.currentUser = mockUser;
    this.originalData = { ...mockUser };
    this.populateForm(mockUser);
  }

  /**
   * Pinta valores de usuario en inputs y cabecera
   * @param {Object} userData
   */
  populateForm(userData) {
    if (!this.form) return;
    const { name = '', surname = '', age = '', email = '' } = userData || {};
    const nameInput = document.getElementById('nombres');
    const surnameInput = document.getElementById('apellidos');
    const ageInput = document.getElementById('edad');
    const emailInput = document.getElementById('email');
    if (nameInput) nameInput.value = name;
    if (surnameInput) surnameInput.value = surname;
    if (ageInput) ageInput.value = age;
    if (emailInput) emailInput.value = email;
    const usernameEl = document.querySelector('.username');
    const emailEl = document.querySelector('.email');
    const avatarLetter = document.querySelector('.avatar-letter');
    if (usernameEl) usernameEl.textContent = `${name || ''} ${surname || ''}`.trim() || 'Nombre usuario';
    if (emailEl) emailEl.textContent = email || 'usuario@email.com';
    if (avatarLetter) avatarLetter.textContent = (name?.charAt(0) || surname?.charAt(0) || 'A').toUpperCase();
  }

  /**
   * Suscribe eventos del formulario y botones
   */
  setupEventListeners() {
    if (!this.form) return;
    this.form.addEventListener('input', (e) => {
      if (e && e.target && e.target.closest && e.target.closest('.password-card')) { return; }
      this.updateSaveButtonState();
    });
    if (this.cancelButton) {
      this.cancelButton.addEventListener('click', (e) => {
        e.preventDefault();
        this.populateForm(this.originalData);
        showInfo('Cambios de datos cancelados');
        setTimeout(() => { window.location.href = (import.meta.env && import.meta.env.DEV) ? '/src/views/profile.html' : '/profile'; }, 400);
      });
    }
    if (this.saveButton) {
      this.saveButton.addEventListener('click', async (e) => {
        e.preventDefault();
        await this.handleSave();
      });
    }
  }

  /**
   * Habilita/Deshabilita el botón Guardar en función de si hay campos vacíos
   */
  updateSaveButtonState() {
    if (!this.form || !this.saveButton) return;
    const name = document.getElementById('nombres')?.value?.trim();
    const surname = document.getElementById('apellidos')?.value?.trim();
    const age = document.getElementById('edad')?.value?.trim();
    const email = document.getElementById('email')?.value?.trim();
    const anyEmpty = !name || !surname || !age || !email;
    this.saveButton.disabled = anyEmpty;
  }

  /**
   * Envía cambios del perfil al backend
   * @returns {Promise<void>}
   */
  async handleSave() {
    try {
      const name = document.getElementById('nombres')?.value?.trim();
      const surname = document.getElementById('apellidos')?.value?.trim();
      const age = Number(document.getElementById('edad')?.value);
      const email = document.getElementById('email')?.value?.trim();
      const payload = { name, surname, age, email };
      const userId = this.currentUser?._id;
      const res = await updateUserProfile(userId, payload);
      if (!res) throw new Error('No se pudo guardar');
      this.originalData = { ...this.originalData, ...payload };
      this.updateSaveButtonState();
      showSuccess('Perfil actualizado');
      setTimeout(() => { window.location.href = (import.meta.env && import.meta.env.DEV) ? '/src/views/profile.html' : '/profile'; }, 500);
    } catch (error) {
      console.error('Error saving profile:', error);
      showError('Error al guardar el perfil');
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  try { new ProfileEditService(); } catch (error) { console.error('Error initializing ProfileEditService:', error); }
  setupPasswordActions();
});

// ---------------- Password dropdown logic ----------------
/** Limpia los campos y mensajes del dropdown de contraseña */
function clearPasswordFields() {
  const current = document.getElementById('pw-actual');
  const next = document.getElementById('pw-nueva');
  const confirm = document.getElementById('pw-confirmar');
  if (current) current.value = '';
  if (next) next.value = '';
  if (confirm) confirm.value = '';
  const err1 = document.getElementById('error-pw-actual');
  const err2 = document.getElementById('error-pw-nueva');
  const err3 = document.getElementById('error-pw-confirmar');
  if (err1) err1.textContent = '';
  if (err2) err2.textContent = '';
  if (err3) err3.textContent = '';
}

/** Cierra el dropdown de contraseña si está abierto */
function closePasswordDropdown() {
  const details = document.querySelector('.password-card');
  if (details && details.open) details.open = false;
}

/**
 * Valida los campos del dropdown de contraseña
 * @returns {boolean} true si todos los campos son válidos
 */
function validatePasswordFields() {
  let valid = true;
  const current = document.getElementById('pw-actual');
  const next = document.getElementById('pw-nueva');
  const confirm = document.getElementById('pw-confirmar');
  const err1 = document.getElementById('error-pw-actual');
  const err2 = document.getElementById('error-pw-nueva');
  const err3 = document.getElementById('error-pw-confirmar');
  if (!current.value) { err1.textContent = 'Requerido'; valid = false; } else { err1.textContent = ''; }
  if (!next.value) { err2.textContent = 'Requerido'; valid = false; } else if (next.value.length < 8) { err2.textContent = 'Mínimo 8 caracteres'; valid = false; } else { err2.textContent = ''; }
  if (!confirm.value) { err3.textContent = 'Requerido'; valid = false; } else if (confirm.value !== next.value) { err3.textContent = 'Las contraseñas no coinciden'; valid = false; } else { err3.textContent = ''; }
  return valid;
}

/**
 * Envía la solicitud de cambio de contraseña al backend
 * @returns {Promise<void>}
 */
async function submitPasswordChange() {
  const savePw = document.getElementById('savePw');
  const current = document.getElementById('pw-actual').value;
  const next = document.getElementById('pw-nueva').value;
  const API_BASE = import.meta.env.VITE_API_URL || (window.location.hostname === 'localhost' ? 'http://localhost:8080' : '');
  const token = getToken();
  if (!token) { showError('No autenticado. Inicia sesión.'); return; }
  savePw.classList.add('is-loading');
  try {
    const res = await fetch(`${API_BASE}/users/change-password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
      body: JSON.stringify({ currentPassword: current, newPassword: next })
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.message || 'No se pudo actualizar la contraseña');
    }
    showSuccess('Contraseña actualizada');
    clearPasswordFields();
    closePasswordDropdown();
    setTimeout(() => { window.location.href = (import.meta.env && import.meta.env.DEV) ? '/src/views/profile.html' : '/profile'; }, 1000);
  } catch (e) {
    console.error(e);
    showError(e.message || 'Error al actualizar');
  } finally {
    savePw.classList.remove('is-loading');
  }
}

/** Suscribe acciones del dropdown de contraseña */
function setupPasswordActions() {
  const cancelPw = document.getElementById('cancelPw');
  const savePw = document.getElementById('savePw');
  if (cancelPw) {
    cancelPw.addEventListener('click', () => { clearPasswordFields(); closePasswordDropdown(); showInfo('Edición de contraseña cancelada'); });
  }
  if (savePw) {
    savePw.addEventListener('click', async () => { if (!validatePasswordFields()) return; await submitPasswordChange(); });
  }
}