/**
 * @fileoverview Profile edit service - Clean implementation
 * @module services/profile-edit
 * @author Nova Five Web Development
 * @version 2.0.0
 */

import { fetchUserProfile, updateUserProfile } from '../api/apiUser.js';
import { getToken } from './utils.js';
import { showSuccess, showError } from './notifications.js';

/**
 * Service class for handling user profile editing functionality
 * Manages form data, validation, API calls, and UI interactions
 * @class ProfileEditService
 */
class ProfileEditService {
  /**
   * Creates an instance of ProfileEditService
   * Initializes DOM elements and starts the service
   * @constructor
   */
  constructor() {
    /** @type {HTMLFormElement} The profile edit form element */
    this.form = document.getElementById('editProfileForm');
    /** @type {HTMLButtonElement} The save button element */
    this.saveButton = document.getElementById('saveButton');
    /** @type {HTMLButtonElement} The cancel button element */
    this.cancelButton = document.querySelector('.cancel-button');
    /** @type {Object|null} Current user data */
    this.currentUser = null;
    /** @type {Object} Original form data for change detection */
    this.originalData = {};
    
    this.init();
  }

  /**
   * Initializes the profile edit service
   * Checks authentication, loads user data, and sets up event listeners
   * @async
   * @returns {Promise<void>}
   */
  async init() {
    try {
      // Ensure spinner is hidden on first load
      if (this.saveButton) {
        const spinner = this.saveButton.querySelector('.spinner');
        const btnText = this.saveButton.querySelector('.btn-text');
        if (spinner) spinner.style.display = 'none';
        if (btnText) btnText.textContent = 'Guardar';
        this.saveButton.disabled = true; // disabled until valid changes
      }
      // Check authentication
      const token = getToken();
      if (!token) {
        window.location.href = 'login.html';
        return;
      }

      // Load user data
      await this.loadUserData();
      
      // Setup event listeners
      this.setupEventListeners();
      
      // Initial button state
      this.updateSaveButtonState();
      
    } catch (error) {
      console.error('Error initializing profile edit:', error);
      showError('Error al cargar los datos del perfil');
    }
  }

  /**
   * Loads user data from the API and populates the form
   * Falls back to mock data if API call fails
   * @async
   * @returns {Promise<void>}
   */
  async loadUserData() {
    try {
      const response = await fetchUserProfile();
      
      if (!response) {
        throw new Error('No se pudo obtener los datos del usuario');
      }

      const userData = await response.json();
      this.currentUser = userData;
      this.originalData = { ...userData };
      
      this.populateForm(userData);
      
    } catch (error) {
      console.error('Error loading user data:', error);
      // Load mock data for testing
      this.loadMockData();
    }
  }

  /**
   * Loads mock user data for testing purposes
   * Used as fallback when API call fails
   * @returns {void}
   */
  loadMockData() {
    const mockUser = {
      _id: 'mock-user-id',
      name: 'Jonathan',
      surname: 'Smith',
      age: 33,
      email: 'jonathanaris99@gmail.com'
    };
    
    this.currentUser = mockUser;
    this.originalData = { ...mockUser };
    this.populateForm(mockUser);
  }

  /**
   * Populates the form fields with user data
   * Also updates display elements like username and avatar
   * @param {Object} userData - User data object
   * @param {string} userData.name - User's first name
   * @param {string} userData.surname - User's last name
   * @param {number} userData.age - User's age
   * @param {string} userData.email - User's email address
   * @returns {void}
   */
  populateForm(userData) {
    // Update form fields
    document.getElementById('nombres').value = userData.name || '';
    document.getElementById('apellidos').value = userData.surname || '';
    document.getElementById('edad').value = userData.age || '';
    document.getElementById('email').value = userData.email || '';
    
    // Update display elements
    document.querySelector('.username').textContent = `${userData.name} ${userData.surname}`;
    document.querySelector('.email').textContent = userData.email;
    document.querySelector('.avatar-letter').textContent = (userData.name || 'U').charAt(0).toUpperCase();
  }

  /**
   * Sets up event listeners for form interactions
   * Handles save button, cancel button, and form input changes
   * @returns {void}
   */
  setupEventListeners() {
    // Save button
    if (this.saveButton) {
      this.saveButton.addEventListener('click', (e) => {
        e.preventDefault();
        this.handleSave();
      });
    }

    // Cancel button
    if (this.cancelButton) {
      this.cancelButton.addEventListener('click', (e) => {
        e.preventDefault();
        this.handleCancel();
      });
    }

    // Form input changes
    if (this.form) {
      const inputs = this.form.querySelectorAll('input');
      inputs.forEach(input => {
        input.addEventListener('input', () => {
          this.updateSaveButtonState();
        });
      });
    }
  }

  /**
   * Updates the save button state based on form changes and validation
   * Enables button only when there are changes and form is valid
   * @returns {void}
   */
  updateSaveButtonState() {
    const hasChanges = this.hasFormChanges();
    const isFormValid = this.isFormValid();
    
    // Enable button only if there are changes and form is valid
    this.saveButton.disabled = !hasChanges || !isFormValid;
    
    // Keep button text always as "Guardar"
    const btnText = this.saveButton.querySelector('.btn-text');
    if (btnText) {
      btnText.textContent = 'Guardar';
    }
  }

  /**
   * Checks if the form has any changes compared to original data
   * @returns {boolean} True if form has changes, false otherwise
   */
  hasFormChanges() {
    const currentData = this.getFormData();
    return JSON.stringify(currentData) !== JSON.stringify(this.originalData);
  }

  /**
   * Validates all form fields according to business rules
   * @returns {boolean} True if all fields are valid, false otherwise
   */
  isFormValid() {
    const inputs = this.form.querySelectorAll('input[required]');
    let isValid = true;

    inputs.forEach(input => {
      const value = input.value.trim();
      
      // Basic validation
      if (!value) {
        isValid = false;
        return;
      }

      // Specific validations
      switch (input.name) {
        case 'nombres':
        case 'apellidos':
          if (value.length < 2) isValid = false;
          break;
        case 'edad':
          const age = parseInt(value);
          if (isNaN(age) || age < 13 || age > 100) isValid = false;
          break;
        case 'email':
          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (!emailRegex.test(value)) isValid = false;
          break;
      }
    });

    return isValid;
  }

  /**
   * Checks if the email being entered is different from the original
   * This helps provide better user feedback about email changes
   * @returns {boolean} True if email has changed, false otherwise
   */
  hasEmailChanged() {
    const currentEmail = document.getElementById('email').value.trim();
    const originalEmail = this.originalData.email || '';
    return currentEmail !== originalEmail;
  }

  /**
   * Extracts and formats data from form fields
   * @returns {Object} Form data object with user information
   * @returns {string} returns.name - User's first name
   * @returns {string} returns.surname - User's last name
   * @returns {number} returns.age - User's age
   * @returns {string} returns.email - User's email address
   */
  getFormData() {
    return {
      name: document.getElementById('nombres').value.trim(),
      surname: document.getElementById('apellidos').value.trim(),
      age: parseInt(document.getElementById('edad').value),
      email: document.getElementById('email').value.trim()
    };
  }

  /**
   * Handles the save action when user clicks save button
   * Validates data, calls API, updates UI, shows feedback, and redirects to profile page
   * @async
   * @returns {Promise<void>}
   */
  async handleSave() {
    try {
      // Show loading state
      this.setLoadingState(true);

      // Get form data
      const userData = this.getFormData();

      // Update user profile
      let updatedUser;
      if (this.currentUser._id === 'mock-user-id') {
        // Mock save for testing
        updatedUser = { ...this.currentUser, ...userData };
        await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate API delay
      } else {
        // Real API call
        updatedUser = await updateUserProfile(this.currentUser._id, userData);
      }
      
      // Update current user data
      this.currentUser = updatedUser;
      this.originalData = { ...updatedUser };
      
      // Update display
      this.populateForm(updatedUser);
      
      // Update button state
      this.updateSaveButtonState();
      
      // Show success message
      showSuccess('Perfil actualizado exitosamente');
      
      // Redirect to profile page after successful update
      setTimeout(() => {
        window.location.href = 'profile.html';
      }, 1500); // Wait 1.5 seconds to let user see the success message
      
    } catch (error) {
      console.error('Error saving profile:', error);
      
      // Show the error message directly from the backend
      showError(error.message || 'Error al actualizar el perfil');
    } finally {
      this.setLoadingState(false);
    }
  }

  /**
   * Handles the cancel action when user clicks cancel button
   * Shows confirmation dialog if there are unsaved changes
   * @returns {void}
   */
  handleCancel() {
    const hasChanges = this.hasFormChanges();
    
    if (hasChanges) {
      if (confirm('¿Estás seguro de que quieres cancelar? Se perderán los cambios no guardados.')) {
        this.goBack();
      }
    } else {
      this.goBack();
    }
  }

  /**
   * Navigates back to the previous page
   * Goes to profile page if came from there, otherwise to dashboard
   * @returns {void}
   */
  goBack() {
    // Navigate back to profile or dashboard
    const referrer = document.referrer;
    if (referrer.includes('profile.html')) {
      window.location.href = 'profile.html';
    } else {
      window.location.href = 'dashboard.html';
    }
  }

  /**
   * Sets the loading state of the save button
   * Shows spinner and disables button during API calls
   * @param {boolean} isLoading - Whether the button should show loading state
   * @returns {void}
   */
  setLoadingState(isLoading) {
    const btnText = this.saveButton.querySelector('.btn-text');
    const spinner = this.saveButton.querySelector('.spinner');
    
    if (isLoading) {
      this.saveButton.disabled = true;
      btnText.textContent = 'Guardando...';
      this.saveButton.classList.add('is-loading');
      if (spinner) spinner.style.display = 'inline-block';
    } else {
      btnText.textContent = 'Guardar';
      this.saveButton.classList.remove('is-loading');
      if (spinner) spinner.style.display = 'none';
      this.updateSaveButtonState();
    }
  }

}

/**
 * Initialize the ProfileEditService when DOM is loaded
 * Creates a new instance of the service automatically with error handling
 */
document.addEventListener('DOMContentLoaded', () => {
  try {
    new ProfileEditService();
  } catch (error) {
    console.error('Error initializing ProfileEditService:', error);
  }
});