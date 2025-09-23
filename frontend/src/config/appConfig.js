// src/config/appConfig.js
// Global configuration for TaskFlow application

export const APP_CONFIG = {
    // Application information
    name: 'TaskFlow',
    version: '1.2.0',

  
    developer: 'NovaFive',
    
    // Contact information
    contact: {
        email: 'contact@novafive.com'
    },
    
    // Application description
    description: 'NovaFive ofrece la aplicación de gestión de tareas TaskFlow en Español. TaskFlow te permite organizar tus actividades diarias, establecer prioridades y hacer seguimiento de tu progreso. Con una interfaz intuitiva y fácil de usar, TaskFlow te ayuda a mantenerte organizado y ser más productivo en tu día a día.',
    
    // Copyright information
    copyright: '© 2025 TaskFlow. Todos los derechos reservados.'
};

// Helper functions
export const getAppVersion = () => APP_CONFIG.version;
export const getAppName = () => APP_CONFIG.name;
export const getDeveloper = () => APP_CONFIG.developer;
export const getContactEmail = () => APP_CONFIG.contact.email;
export const getAppDescription = () => APP_CONFIG.description;
export const getCopyright = () => APP_CONFIG.copyright;
