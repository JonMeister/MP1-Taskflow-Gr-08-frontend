import './styles/globals.css'

// Simple router - redirect to login page
function initApp() {
  // Always redirect to login page from root
  window.location.href = '/login';
}

// Initialize app
document.addEventListener('DOMContentLoaded', initApp);
