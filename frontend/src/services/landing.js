/**
 * @fileoverview Landing page functionality
 * @module services/landing
 * @author Nova Five Web Development
 * @requires services/notifications
 * @file landig.js
 * @version 1.0.0
 * @description Handles landing page interactions and navigation
 */

import { showSuccess } from './notifications.js';

/**
 * Initialize landing page functionality.
 * 
 * @function
 * @returns {void}
 */
document.addEventListener('DOMContentLoaded', () => {
  initLanding();
});

/**
 * Initialize landing page events and functionality.
 * 
 * @function initLanding
 * @returns {void}
 */
function initLanding() {
  const comenzarBtn = document.getElementById('comenzar-btn');
  
  if (comenzarBtn) {
    comenzarBtn.addEventListener('click', handleComenzarClick);
  }
  
  // Add smooth scroll behavior
  document.documentElement.style.scrollBehavior = 'smooth';
  
  // Add entrance animations
  addEntranceAnimations();
}

/**
 * Handle "Comenzar" button click.
 * 
 * @function handleComenzarClick
 * @returns {void}
 */
function handleComenzarClick() {
  // Show welcome notification
  showSuccess('¡Bienvenido a TaskFlow! 🚀');
  
  // Add loading state to button
  const btn = document.getElementById('comenzar-btn');
  const originalText = btn.textContent;
  
  btn.textContent = 'Cargando...';
  btn.disabled = true;
  btn.style.opacity = '0.7';
  
  // Navigate to login after a brief delay
  setTimeout(() => {
    window.location.href = 'login.html';
  }, 800);
}

/**
 * Add entrance animations to elements using IntersectionObserver.
 * 
 * @function addEntranceAnimations
 * @returns {void}
 */
function addEntranceAnimations() {
  const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
  };
  
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('animate-in');
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);
  
  // Observe elements for animation
  const animatedElements = document.querySelectorAll('.landing-content, .landing-illustration');
  animatedElements.forEach(el => observer.observe(el));
}

/**
 * Handle window resize for responsive adjustments.
 * 
 * @function
 * @returns {void}
 */
window.addEventListener('resize', () => {
  // Add any responsive adjustments if needed
  handleResponsiveAdjustments();
});

/**
 * Apply responsive layout adjustments based on viewport width.
 * 
 * @function handleResponsiveAdjustments
 * @returns {void}
 */
function handleResponsiveAdjustments() {
  const container = document.querySelector('.landing-container');
  const isMobile = window.innerWidth <= 768;
  
  if (isMobile) {
    container.classList.add('mobile-layout');
  } else {
    container.classList.remove('mobile-layout');
  }
}
