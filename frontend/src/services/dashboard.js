/**
 * @fileoverview Dashboard service for user interface management and interactions.
 * @module services/dashboard
 * @author Nova Five Web Development
 * @requires services/utils
 * @file dashboard.js
 * @version 1.1.0
 * @description This module handles all dashboard-related functionality including:
 * - User authentication verification
 * - User menu and dropdown interactions
 * - Logout functionality
 * - Dashboard UI initialization and management
 * - User data loading and display
 * - Create tasks
 * - Read tasks
 * - Update tasks
 * - Delete tasks
 */

import {requireAuth, getLoginHref, resolveAppPath} from './utils.js';
import {fetchTasks, createTask, editTask, fetchDeleteTask} from '../api/apiTasks.js';
import {showSuccess, showError, showGreeting} from './notifications.js';

// Global state
let tasks = [];
let currentEditingTask = null;
let currentDeletingTaks = null;
// Default view accorting to screen size
let currentView = window.innerWidth <= 768 ? 'list' : 'kanban';

/** ---------------------------
 *  Task Management Functions
 * ----------------------------*/

/**
 * Loads and displays all tasks for the current user
 * 
 * @function loadTasks
 */
async function loadTasks() {
  try {
    tasks = await fetchTasks();
    renderTasks();
    updateTaskCounters();
  } catch (error) {
    console.error('Error cargando las tareas:', error);
  }
}

/**
 * Sets the default dashboard view based on the current screen width.
 * 
 * @function setDefaultView
 * @returns {void}
 * @description 
 *
 * - For screens wider than 768px (desktop), the default view is **Kanban**.
 * - For screens 768px or narrower (mobile/tablet), the default view is **List**.
 *
 * Additionally, this function updates the active state of the corresponding
 * dashboard buttons to visually reflect the selected view.
 *
 * @example
 * // Called during dashboard initialization
 * setDefaultView();
 * // -> Sets `currentView` to "kanban" or "list" depending on screen size
 */

function setDefaultView() {
  if (window.innerWidth <= 768) {
    currentView = "list";
  } else {
    currentView = "kanban";
  }

  const btns = document.querySelectorAll(".dashboard-btn");
  if (btns.length >= 2) {
    if (currentView === "kanban") {
      btns[0].classList.remove("active");
      btns[1].classList.add("active");
    } else {
      btns[1].classList.remove("active");
      btns[0].classList.add("active");
    }
  }
}

/**
 * Renders tasks in the UI based on the current selected view.
 * 
 * @function renderTasks
 * @returns {void}
 */
function renderTasks() {
  const emptyState = document.getElementById('empty-state');
  const tasksContainer = document.getElementById('tasks-container');
  const tasksList = document.getElementById('tasks-list');

  // tasks is a global variable 
  if (tasks.length === 0) {
    emptyState.style.display = 'flex';
    tasksContainer.style.display = 'none';
    return;
  }

  emptyState.style.display = 'none';
  tasksContainer.style.display = 'block';
  
  // Clear existing tasks
  tasksList.innerHTML = '';

  // Add view class to body for CSS targeting
  document.body.className = document.body.className.replace(/view-\w+/g, '');
  document.body.classList.add(`view-${currentView}`);

  // currentView is a global variable 
  if (currentView === 'kanban') {
    renderKanbanView(tasksList);
  } else {
    renderListView(tasksList);
  }
}

/**
 * Renders tasks in Kanban board view.
 * 
 * @function renderKanbanView
 * @param {HTMLElement} container - The DOM element where the kanban board will be rendered.
 * @returns {void}
 */
function renderKanbanView(container) {
  // Group tasks by status
  const tasksByStatus = {
    'Por hacer': tasks.filter(task => task.estado === 'Por hacer'),
    'Haciendo': tasks.filter(task => task.estado === 'Haciendo'),
    'Hecho': tasks.filter(task => task.estado === 'Hecho')
  };

  // Create Kanban columns
  const kanbanBoard = document.createElement('div');
  kanbanBoard.className = 'kanban-board';

  Object.entries(tasksByStatus).forEach(([status, statusTasks]) => {
    const column = document.createElement('div');
    column.className = 'kanban-column';
    
    const header = document.createElement('div');
    header.className = 'kanban-header';
    header.innerHTML = `
      <h3>${status}</h3>
      <span class="task-count">${statusTasks.length}</span>
    `;
    
    const taskContainer = document.createElement('div');
    taskContainer.className = 'kanban-tasks';
    
    statusTasks.forEach(task => {
      const taskCard = createTaskCard(task);
      taskContainer.appendChild(taskCard);
    });
    
    column.appendChild(header);
    column.appendChild(taskContainer);
    kanbanBoard.appendChild(column);
  });

  container.appendChild(kanbanBoard);
}

/**
 * Renders tasks in list view ordered by due date.
 * 
 * @function renderListView
 * @param {HTMLElement} container - The DOM element where the list view will be rendered.
 * @returns {void}
 */
function renderListView(container) {
  // Sort tasks by due date (ascending)
  const sortedTasks = [...tasks].sort((a, b) => {
    if (!a.fechaLimite && !b.fechaLimite) return 0;
    if (!a.fechaLimite) return 1;
    if (!b.fechaLimite) return -1;
    return new Date(a.fechaLimite) - new Date(b.fechaLimite);
  });

  const listContainer = document.createElement('div');
  listContainer.className = 'tasks-list-view';

  sortedTasks.forEach(task => {
    const taskRow = createTaskRow(task);
    listContainer.appendChild(taskRow);
  });

  container.appendChild(listContainer);
}

/**
 * Creates a task card element for Kanban view.
 * 
 * @function createTaskCard
 * @param {Object} task - Task data object.
 * @param {string} task._id - Task id.
 * @param {string} task.titulo - Title.
 * @param {string} [task.descripcion] - Description.
 * @param {string} task.prioridad - Priority.
 * @param {string} [task.fechaLimite] - ISO date string.
 * @returns {HTMLDivElement} The created card element.
 */
function createTaskCard(task) {
  const card = document.createElement('div');
  card.className = `task-card priority-${task.prioridad.toLowerCase()}`;
  card.dataset.taskId = task._id;
  
  const formattedDate = task.fechaLimite ? 
    new Date(task.fechaLimite).toLocaleDateString('es-ES', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }) : 'Sin fecha';

  card.innerHTML = `
    <div class="task-card-header">
      <h4 class="task-card-title">${task.titulo}</h4>
      <span class="task-priority priority-${task.prioridad.toLowerCase()}">${task.prioridad}</span>
    </div>
    
    ${task.descripcion ? `<p class="task-card-description">${task.descripcion}</p>` : ''}
    
    <div class="task-card-footer">
      <span class="task-card-date">📅 ${formattedDate}</span>
    </div>
    
    <div class="task-card-actions">
      <button type="button" class="btn-icon task-action-btn" data-action="edit" data-id="${task._id}" aria-label="Editar tarea">
        ✏️
      </button>
      <button type="button" class="btn-icon task-action-btn" data-action="delete" data-id="${task._id}" aria-label="Eliminar tarea">
        🗑️
      </button>
    </div>
  `;
  
  return card;
}

/**
 * Creates a task row element for List view.
 * 
 * @function createTaskRow
 * @param {Object} task - Task data object.
 * @returns {HTMLDivElement} The created row element.
 */
function createTaskRow(task) {
  const row = document.createElement('div');
  row.className = `task-row priority-${task.prioridad.toLowerCase()}`;
  row.dataset.taskId = task._id;
  
  const formattedDate = task.fechaLimite ? 
    new Date(task.fechaLimite).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    }) : 'Sin fecha límite';

  row.innerHTML = `
    <div class="task-row-content">
      <div class="task-row-main">
        <h4 class="task-row-title">${task.titulo}</h4>
        ${task.descripcion ? `<p class="task-row-description">${task.descripcion}</p>` : ''}
      </div>
      
      <div class="task-row-meta">
        <span class="task-row-date">📅 ${formattedDate}</span>
        <span class="task-status status-${task.estado.toLowerCase().replace(' ', '-')}">${task.estado}</span>
        <span class="task-priority priority-${task.prioridad.toLowerCase()}">${task.prioridad}</span>
      </div>
    </div>
    
    <div class="task-row-actions">
      <button type="button" class="btn-icon task-action-btn" data-action="edit" data-id="${task._id}" aria-label="Editar tarea">
        ✏️
      </button>
      <button type="button" class="btn-icon task-action-btn" data-action="delete" data-id="${task._id}" aria-label="Eliminar tarea">
        🗑️
      </button>
    </div>
  `;
  
  return row;
}

/**
 * Updates task counters in the summary cards.
 * 
 * @function updateTaskCounters
 * @returns {void}
 */
function updateTaskCounters() {
  const pendingCount = tasks.filter(task => task.estado === 'Por hacer').length;
  const inProgressCount = tasks.filter(task => task.estado === 'Haciendo').length;
  const completedCount = tasks.filter(task => task.estado === 'Hecho').length;

  const cards = document.querySelectorAll('.card');
  if (cards[0]) cards[0].querySelector('.card-count').textContent = pendingCount;
  if (cards[1]) cards[1].querySelector('.card-count').textContent = inProgressCount;
  if (cards[2]) cards[2].querySelector('.card-count').textContent = completedCount;
}


/**
 * Opens the task modal for creating or edit tasks.
 * 
 * @function openTaskModal
 * @returns {void}
 */
function openTaskModal(mode, taskData = null) {
  const modal = document.getElementById('task-modal');
  const form = document.getElementById('task-form');
  const title = document.getElementById('modal-header-h3')
  const buttonText = form.querySelector(".button-text");

  if (!modal || !form) {
    console.error('Modal elements not found');
    return;
  }

  form.reset();
  clearErrors();

  if (mode === "create") {
    title.textContent = "Crear tarea";
    buttonText.textContent = "Registrar tarea";
    currentEditingTask = null;
  } else if (mode === "edit" && taskData) {

    title.textContent = "Editar tarea";
    buttonText.textContent = "Guardar cambios";

    currentEditingTask = taskData;

    document.getElementById("task-title").value = taskData.titulo;
    document.getElementById("task-description").value = taskData.descripcion;
    document.getElementById("task-priority").value = taskData.prioridad;
    document.getElementById("task-status").value = taskData.estado;

    if (taskData.fechaLimite) {
      const fecha = new Date(taskData.fechaLimite);
      document.getElementById("task-due-date").value = fecha.toISOString();
      document.getElementById("task-due-date-display").value = fecha.toLocaleString("es-ES");
    }

  }
  
  // Remove inline display:none and add show class
  modal.style.display = 'flex';
  modal.classList.add('show');
  document.body.style.overflow = 'hidden';
}

/**
 * Closes the task modal and clears form state.
 * 
 * @function closeTaskModal
 * @returns {void}
 */
function closeTaskModal() {
  const modal = document.getElementById('task-modal');
  modal.classList.remove('show');
  // Wait for animation to complete before hiding
  setTimeout(() => {
    modal.style.display = 'none';
  }, 300);
  document.body.style.overflow = '';
  currentEditingTask = null;
  clearErrors();
}

/**
 * Closes the task modal delete.
 * 
 * @function closeTaskModal
 * @returns {void}
 */
function closeDeleteTaskModal() {
  const modal = document.getElementById('task-modal-delete');
  modal.classList.remove('show');
  // Wait for animation to complete before hiding
  setTimeout(() => {
    modal.style.display = 'none';
  }, 300);
  document.body.style.overflow = '';
  currentEditingTask = null;
}

/**
 * Opens the delete task confirmation modal.
 * 
 * @function openDeleteTaskModal
 * @param {Object} task - The task to be deleted
 * @returns {void}
 */
function openDeleteTaskModal(task) {
  currentDeletingTaks = task;
  modalDeleteTask();
}

/**
 * @function modalDeleteTask
 * @description Opens the delete confirmation modal
 * @returns {void}
 */
function modalDeleteTask() {
  const modal = document.getElementById('task-modal-delete');

  if (!modal) {
    console.error('Modal elements not found');
    return;
  }

  modal.style.display = 'flex';
  modal.classList.add('show');
  document.body.style.overflow = 'hidden';
}

// Removed populateForm function - no longer needed since we're not editing

/**
 * Clears form validation errors and resets the custom datetime picker.
 * 
 * @function clearErrors
 * @returns {void}
 */
function clearErrors() {
  document.getElementById('title-error').textContent = '';
  document.getElementById('date-error').textContent = '';
  
  // Reset custom datetime picker
  const displayInput = document.getElementById('task-due-date-display');
  const hiddenInput = document.getElementById('task-due-date');
  const picker = document.getElementById('datetime-picker');
  
  if (displayInput) displayInput.value = '';
  if (hiddenInput) hiddenInput.value = '';
  if (picker) picker.style.display = 'none';
}

/**
 * Validates the task form fields.
 * 
 * @function validateTaskForm
 * @returns {boolean} True if the form is valid, otherwise false.
 */
function validateTaskForm() {
  const title = document.getElementById('task-title').value.trim();
  const dueDate = document.getElementById('task-due-date').value;
  const titleError = document.getElementById('title-error');
  const dateError = document.getElementById('date-error');
  
  let isValid = true;
  
  // Clear previous errors
  titleError.textContent = '';
  dateError.textContent = '';
  
  if (!title) {
    titleError.textContent = 'El título es obligatorio';
    isValid = false;
  } else if (title.length < 3) {
    titleError.textContent = 'El título debe tener al menos 3 caracteres';
    isValid = false;
  } else if (title.length > 100) {
    titleError.textContent = 'El título no puede exceder 100 caracteres';
    isValid = false;
  }
  
  if (!dueDate) {
    dateError.textContent = 'La fecha y hora son obligatorias';
    isValid = false;
  } else {
    // Validate that the date is not in the past
    const selectedDate = new Date(dueDate);
    const now = new Date();
    
    if (selectedDate <= now) {
      dateError.textContent = 'La fecha debe ser futura';
      isValid = false;
    }
  }
  
  return isValid;
}

/**
 * Handles task form submission.
 * 
 * @async
 * @function handleTaskSubmit
 * @param {SubmitEvent} e - Form submit event.
 * @returns {Promise<void>}
 */
async function handleTaskSubmit(e) {
  e.preventDefault();
  
  if (!validateTaskForm()) {
    return;
  }
  
  const formData = new FormData(e.target);
  const taskData = {
    titulo: formData.get('titulo').trim(),
    descripcion: formData.get('descripcion').trim(),
    prioridad: formData.get('prioridad'),
    estado: formData.get('estado'),
  };
  
  // Add required date
  const dueDate = formData.get('fechaLimite');
  if (dueDate) {
    taskData.fechaLimite = new Date(dueDate).toISOString();
  }
  
  try {
    if (currentEditingTask) {
      await editTask(currentEditingTask._id, taskData)
      showSuccess("✏️ Tarea actualizada exitosamente");

    } else {
      await createTask(taskData);
      showSuccess("✅ Tarea creada exitosamente");

    }

    closeTaskModal();
    await loadTasks();
    
  } catch (error) {
    console.error('Error guardando tarea:', error);
    showError('❌ Error guardando la tarea');
  }
}

// Edit and delete functionality enabled - users can manage their tasks

/**
 * Sets up custom datetime picker functionality for the task form.
 * 
 * @function setupCustomDateTimePicker
 * @returns {void}
 */
function setupCustomDateTimePicker() {
  const displayInput = document.getElementById('task-due-date-display');
  const hiddenInput = document.getElementById('task-due-date');
  const picker = document.getElementById('datetime-picker');
  const tempDate = document.getElementById('temp-date');
  const tempTime = document.getElementById('temp-time');
  const confirmBtn = document.getElementById('confirm-datetime');
  const cancelBtn = document.getElementById('cancel-datetime');
  
  if (!displayInput || !picker) return;
  
  // Show picker when clicking display input
  displayInput.addEventListener('click', () => {
    // Set current values if they exist
    if (hiddenInput.value) {
      const currentDate = new Date(hiddenInput.value);
      tempDate.value = currentDate.toISOString().split('T')[0];
      tempTime.value = currentDate.toTimeString().slice(0, 5);
    } else {
      // Set default to current date/time
      const now = new Date();
      tempDate.value = now.toISOString().split('T')[0];
      tempTime.value = now.toTimeString().slice(0, 5);
    }
    
    picker.style.display = 'block';
  });
  
  // Confirm button functionality
  if (confirmBtn) {
    confirmBtn.addEventListener('click', () => {
      const dateValue = tempDate.value;
      const timeValue = tempTime.value;
      
      if (dateValue && timeValue) {
        // Combine date and time
        const combinedDateTime = new Date(`${dateValue}T${timeValue}`);
        
        // Validate that date is in the future
        const now = new Date();
        if (combinedDateTime <= now) {
          // Show toast notification for future date requirement
          showError('Selecciona una fecha futura');
          return;
        }
        
        // Set values
        hiddenInput.value = combinedDateTime.toISOString();
        displayInput.value = formatDisplayDate(combinedDateTime);
        
        // Close picker
        picker.style.display = 'none';
        
        // Clear any previous errors
        const dateError = document.getElementById('date-error');
        if (dateError) dateError.textContent = '';
      } else {
        const dateError = document.getElementById('date-error');
        if (dateError) {
          dateError.textContent = 'Selecciona fecha y hora';
          setTimeout(() => {
            dateError.textContent = '';
          }, 3000);
        }
      }
    });
  }
  
  // Cancel button functionality
  if (cancelBtn) {
    cancelBtn.addEventListener('click', () => {
      picker.style.display = 'none';
    });
  }
  
  // Close picker when clicking outside
  document.addEventListener('click', (e) => {
    if (!picker.contains(e.target) && e.target !== displayInput) {
      picker.style.display = 'none';
    }
  });
}

/**
 * Formats a Date object into a localized display string.
 * 
 * @function formatDisplayDate
 * @param {Date} date - Date to format.
 * @returns {string} Localized date/time string.
 */
function formatDisplayDate(date) {
  const options = {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  };
  return date.toLocaleDateString('es-ES', options);
}

/**
 * Sets up task modal event listeners and initializes the custom datetime picker.
 * 
 * @function setupTaskModal
 * @returns {void}
 */
function setupTaskModal() {
  const modal = document.getElementById('task-modal');
  const form = document.getElementById('task-form');

  const closeBtn = document.getElementById('modal-close');
  const cancelBtn = document.getElementById('cancel-task');

  const confirmDatetimeBtn = document.getElementById('confirm-datetime');
  const datetimeInput = document.getElementById('task-due-date');
  
  // Close modal events
  closeBtn.addEventListener('click', closeTaskModal);
  cancelBtn.addEventListener('click', closeTaskModal);
  
  // Close on backdrop click
  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      closeTaskModal();
    }
  });
  
  // Form submission
  form.addEventListener('submit', handleTaskSubmit);
  
  // Real-time validation
  const titleInput = document.getElementById('task-title');
  const dateInput = document.getElementById('task-due-date');
  
  titleInput.addEventListener('input', () => {
    const title = titleInput.value.trim();
    const titleError = document.getElementById('title-error');
    
    if (title.length > 0 && title.length < 3) {
      titleError.textContent = 'El título debe tener al menos 3 caracteres';
    } else if (title.length > 100) {
      titleError.textContent = 'El título no puede exceder 100 caracteres';
    } else {
      titleError.textContent = '';
    }
  });
  
  dateInput.addEventListener('change', () => {
    const dueDate = dateInput.value;
    const dateError = document.getElementById('date-error');
    
    if (dueDate) {
      const selectedDate = new Date(dueDate);
      const now = new Date();
      
      if (selectedDate <= now) {
        dateError.textContent = 'La fecha debe ser futura';
      } else {
        dateError.textContent = '';
      }
    }
  });
  
  // Close on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('show')) {
      closeTaskModal();
    }
  });
  
  // Custom DateTime Picker functionality
  setupCustomDateTimePicker();

  // Ensure datetime picker scrolls into view on open in small screens
  const displayInput = document.getElementById('task-due-date-display');
  const picker = document.getElementById('datetime-picker');
  if (displayInput && picker) {
    displayInput.addEventListener('click', () => {
      setTimeout(() => {
        try {
          picker.scrollIntoView({ behavior: 'smooth', block: 'end' });
        } catch (_) {}
      }, 50);
    });
  }

  // Ensure we use the single combined Date+Time control (custom picker)
  // Clean up any previously injected native split inputs
  const nativeDate = document.getElementById('task-date-native');
  const nativeTime = document.getElementById('task-time-native');
  if (nativeDate) nativeDate.remove();
  if (nativeTime) nativeTime.remove();
  const container = document.querySelector('.custom-datetime-container');
  if (container) container.style.display = '';

  // On small screens, prefer a single native datetime-local input to avoid UI clipping
  if (window.matchMedia('(max-width: 800px)').matches) {
    enableNativeDatetimeFallback();
  }
}

/**
 * Enables native datetime-local input on small screens and keeps hidden ISO value synced.
 */
function enableNativeDatetimeFallback() {
  const container = document.querySelector('.custom-datetime-container');
  const hiddenInput = document.getElementById('task-due-date');
  const displayInput = document.getElementById('task-due-date-display');
  if (!container || !hiddenInput) return;

  // Avoid duplicating
  if (document.getElementById('task-due-native')) return;

  // Hide custom trigger/picker
  container.style.display = 'none';

  // Create native input
  const native = document.createElement('input');
  native.type = 'datetime-local';
  native.id = 'task-due-native';
  native.required = true;
  native.style.width = '100%';

  // Seed value if exists
  if (hiddenInput.value) {
    try {
      const d = new Date(hiddenInput.value);
      native.value = d.toISOString().slice(0,16);
    } catch (_) {}
  }

  // Insert before error message
  const error = document.getElementById('date-error');
  (error ? error.parentElement : container.parentElement).insertBefore(native, error || container.nextSibling);

  // Sync on change
  native.addEventListener('change', () => {
    const v = native.value; // yyyy-MM-ddTHH:mm
    if (v) {
      const iso = new Date(v).toISOString();
      hiddenInput.value = iso;
      if (displayInput) displayInput.value = new Date(iso).toLocaleString('es-ES');
    }
  });
}

/**
 * Replaces custom picker with two native inputs: date and time.
 * Keeps ISO value synced to hidden `task-due-date` and updates display.
 */
function enableSplitNativeDateTime() {
  const container = document.querySelector('.custom-datetime-container');
  const hiddenInput = document.getElementById('task-due-date');
  const displayInput = document.getElementById('task-due-date-display');
  const error = document.getElementById('date-error');
  if (!container || !hiddenInput) return;

  if (document.getElementById('task-date-native') || document.getElementById('task-time-native')) return;

  // Hide custom picker UI
  container.style.display = 'none';

  // Build inputs
  const dateLabel = document.createElement('label');
  dateLabel.textContent = 'Fecha:';
  dateLabel.setAttribute('for', 'task-date-native');
  const dateInput = document.createElement('input');
  dateInput.type = 'date';
  dateInput.id = 'task-date-native';
  dateInput.required = true;

  const timeLabel = document.createElement('label');
  timeLabel.textContent = 'Hora:';
  timeLabel.setAttribute('for', 'task-time-native');
  const timeInput = document.createElement('input');
  timeInput.type = 'time';
  timeInput.id = 'task-time-native';
  timeInput.required = true;

  // Seed values from hidden
  if (hiddenInput.value) {
    const d = new Date(hiddenInput.value);
    dateInput.value = d.toISOString().slice(0, 10);
    timeInput.value = d.toTimeString().slice(0, 5);
  }

  const host = error ? error.parentElement : container.parentElement;
  host.insertBefore(dateLabel, error || container.nextSibling);
  host.insertBefore(dateInput, error || container.nextSibling);
  host.insertBefore(timeLabel, error || container.nextSibling);
  host.insertBefore(timeInput, error || container.nextSibling);

  function syncHiddenFromNative() {
    const d = dateInput.value;
    const t = timeInput.value;
    if (!d || !t) return;
    const combined = new Date(`${d}T${t}`);
    const now = new Date();
    hiddenInput.value = combined.toISOString();
    if (displayInput) displayInput.value = combined.toLocaleString('es-ES');
    if (error) error.textContent = combined <= now ? 'La fecha debe ser futura' : '';
  }

  dateInput.addEventListener('change', syncHiddenFromNative);
  timeInput.addEventListener('change', syncHiddenFromNative);
}

/**
 * Sets up task modal delete event listeners.
 * 
 * @function setupDeleteTaskModal
 * @returns {void}
 */
function setUpDeleteTaskModal() {
  const modal = document.getElementById('task-modal-delete');

  const closeBtn = document.getElementById('modal-close-delete');
  const cancelBtn = document.getElementById('cancel-delete-task');
  const submitBtn = document.getElementById("submit-delete-task");

  if (!modal || !closeBtn || !cancelBtn || !submitBtn) {
    console.error("Faltan elementos del modal de eliminación");
    return;
  }

  // Close modal event
  closeBtn.addEventListener('click', closeDeleteTaskModal);
  cancelBtn.addEventListener('click', closeDeleteTaskModal);

  // Close on backdrop click
  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      closeDeleteTaskModal();
    }
  });

  // Close on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('show')) {
      closeDeleteTaskModal();
    }
  });

  submitBtn.addEventListener("click", async (e) => {
    e.preventDefault();
    
    const btnText = submitBtn.querySelector(".button-text");
    const spinner = submitBtn.querySelector(".spinner");

    // Hide text and show spinner during deletion
    btnText.style.display = "none";
    spinner.style.display = "inline-block";
    submitBtn.disabled = true;

    const timeout = new Promise((resolve) => setTimeout(resolve, 2000));

    try {
      await Promise.race([fetchDeleteTask(currentDeletingTaks._id), timeout]);

      // Restore button state on success
      btnText.style.display = "inline";
      spinner.style.display = "none";
      submitBtn.disabled = false;

      currentDeletingTaks = null;
      closeDeleteTaskModal();
      
      await loadTasks();
      showSuccess("✅ Tarea eliminada correctamente");
    } catch (error) {
      console.error("❌ Error al eliminar la tarea");
      
      // Restore button state on error
      btnText.style.display = "inline";
      spinner.style.display = "none";
      submitBtn.disabled = false;
      
      showError("❌ Error al eliminar la tarea");
    }
  });
}

/**
 * Sets up add task button event listeners for multiple entry points.
 * Added edit button event listener
 * 
 * @function setupAddTaskButtons
 * @returns {void}
 */
function setupAddTaskButtons() {
  const addTaskMain = document.getElementById('add-task-main');
  const addTaskHeader = document.getElementById('add-task-header');
  
  if (addTaskMain) {
    addTaskMain.addEventListener('click', (e) => {
      e.preventDefault();
      openTaskModal("create");
    });
  }
  if (addTaskHeader) {
    addTaskHeader.addEventListener('click', (e) => {
      e.preventDefault();
      openTaskModal("create");
    });
  }

}

/** ---------------------------
 *  UI Setup and Event Handlers
 * ----------------------------*/

/**
 * Sets up active state toggle functionality for dashboard buttons.
 * 
 * @function setupDashboardButtons
 * @returns {void}
 * 
 * @description
 * Initializes click event listeners for all dashboard buttons with the class
 * 'dashboard-btn'. When a button is clicked, it removes the 'active' class
 * from all buttons and adds it to the clicked button, creating a single-select
 * behavior for the dashboard navigation.
 * 
 * @example
 * // Called during dashboard initialization
 * setupDashboardButtons();
 * 
 * @listens click - Button clicks to toggle active state
 */
function setupDashboardButtons() {
  const btns = document.querySelectorAll(".dashboard-btn");
  
  // Set the active button according to default view
  btns.forEach((btn, index) => {
    const viewForButton = index === 0 ? 'list' : 'kanban';
    if (viewForButton === currentView) {
      btn.classList.add("active");
    } else {
      btn.classList.remove("active");
    }
  });
  
  btns.forEach((btn, index) => {
    btn.addEventListener("click", function () {
      // Remove active class from all buttons
      btns.forEach((b) => b.classList.remove("active"));
      
      // Add active class to clicked button
      this.classList.add("active");
      
      // Switch view based on button index
      // First button (index 0) = List view (lines icon ≡)
      // Second button (index 1) = Kanban view (grid icon ⚏⚏)
      const newView = index === 0 ? 'list' : 'kanban';
      
      if (newView !== currentView) {
        currentView = newView;
        renderTasks(); // Re-render with new view
      }
    });
  });
}


/**
 * Shows a notification message with different types and durations
 * 
 * @function showNotification
 * @param {string} message - The message to display
 * @param {string} type - Type of notification: 'success', 'error', 'info', 'warning'
 * @param {number} duration - Duration in milliseconds (default: 3000)
 * @returns {void}
 * 
 * @example
 * showNotification('Tarea creada exitosamente', 'success');
 * showNotification('Error al guardar', 'error', 5000);
 */
function showNotification(message, type = 'info', duration = 3000) {
  // Create notification element if it doesn't exist
  let notification = document.getElementById("app-notification");
  if (!notification) {
    notification = document.createElement('div');
    notification.id = 'app-notification';
    notification.className = 'app-notification';
    document.body.appendChild(notification);
  }

  // Clear previous classes and add new type
  notification.className = `app-notification ${type}`;
  notification.textContent = message;
  
  // Show notification
  notification.classList.add("show");
  
  // Hide after duration
  setTimeout(() => {
    notification.classList.remove("show");
  }, duration);
}

/* Removed showGreetingMessage function - now using showGreeting from notifications.js */

/**
 * Sets up the user menu dropdown functionality.
 * 
 * @function setupUserMenu
 * @returns {void}
 * 
 * @description
 * Initializes the user avatar dropdown menu with the following features:
 * - Toggle dropdown visibility on avatar click
 * - Close dropdown when clicking outside
 * - Prevent dropdown from closing when clicking inside it
 * - Navigate to settings page
 * - Handle logout functionality
 * 
 * The function looks for specific DOM elements by ID:
 * - 'menu': The user avatar button
 * - 'user-dropdown': The dropdown container
 * - 'settings-option': Settings menu item
 * - 'logout-option': Logout menu item
 * 
 * @example
 * // Called during dashboard initialization
 * setupUserMenu();
 * 
 * @listens click - Avatar click to toggle dropdown
 * @listens click - Document click to close dropdown
 * @listens click - Settings option click for navigation
 * @listens click - Logout option click for logout
 */
function setupUserMenu() {
  const menu = document.getElementById("menu");
  const dropdown = document.getElementById("user-dropdown");
  const settingsOption = document.getElementById("settings-option");
  const logoutOption = document.getElementById("logout-option");

  if (!menu || !dropdown) {
    console.error('User menu elements not found');
    return;
  }

  // Toggle dropdown on avatar click
  menu.addEventListener("click", (e) => {
    e.stopPropagation();
    dropdown.classList.toggle("show");
  });

  // Close dropdown when clicking outside
  document.addEventListener("click", () => {
    dropdown.classList.remove("show");
  });

  // Prevent dropdown from closing when clicking inside it
  dropdown.addEventListener("click", (e) => {
    e.stopPropagation();
  });

  // Settings navigation
  if (settingsOption) {
    settingsOption.addEventListener("click", () => {
      window.location.href = resolveAppPath('/profile', '/src/views/profile.html');
    });
  }

  // Logout functionality
  if (logoutOption) {
    logoutOption.addEventListener("click", logout);
  }
}

/**
 * Logs out the current user and redirects to login page.
 * 
 * @function logout
 * @returns {void}
 * 
 * @description
 * Performs a complete logout by:
 * 1. Clearing the authentication token from localStorage
 * 2. Removing user session data from sessionStorage
 * 3. Redirecting to the login page
 * 
 * This function ensures all user data is properly cleared from the browser
 * to prevent unauthorized access and maintains security best practices.
 * 
 * @example
 * // Called when user clicks logout button
 * logout();
 * // User is redirected to /login and all session data is cleared
 */
function logout() {
  // Clear authentication data
  localStorage.removeItem("authToken");
  sessionStorage.removeItem("userName");
  
  // Show logout notification
  showSuccess('👋 Sesión cerrada exitosamente');
  
  // Redirect to login after a brief delay
  setTimeout(() => {
    window.location.href = getLoginHref();
  }, 1000);
}

/**
 * Loads and displays user information in the dashboard interface.
 * 
 * @function loadUserData
 * @returns {void}
 * 
 * @description
 * Retrieves user data from sessionStorage and populates the dashboard UI:
 * - Updates the user name display in the header
 * - Sets the user avatar with the first letter of their name
 * - Shows a personalized greeting message
 * 
 * If no user name is found in sessionStorage, defaults to "Usuario".
 * 
 * @example
 * // Called during dashboard initialization
 * loadUserData();
 * // Updates UI with user's name and shows greeting
 */
function loadUserData() {
  const fullName = sessionStorage.getItem("userName") || "Usuario";
  const firstName = fullName.trim().split(" ")[0] || fullName;

  // Header
  const userNameEl = document.getElementById("user-name");
  if (userNameEl) userNameEl.textContent = firstName;

  // Avatar
  const avatarEl = document.getElementById("menu");
  if (avatarEl) avatarEl.textContent = firstName.charAt(0).toUpperCase();

  // Greeting
  showGreeting(firstName);
}

/**
 * Sets up delegated event listeners for edit and delete task buttons.
 *
 * @function setupTaskActions
 * @param {HTMLElement} tasksList - The container element where tasks are rendered.
 * @returns {void}
 */
function setupTaskActions(tasksListElement) {
  if (!tasksListElement) return;

  tasksListElement.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-action]');
    if (!btn || !tasksListElement.contains(btn)) return;

    const action = btn.dataset.action;
    const rawId = btn.dataset.id;

    const task = tasks.find(t => {
      if (typeof t._id === 'number') return t._id === Number(rawId);
      return String(t._id) === String(rawId);
    });

    if (action === 'edit') {
      if (!task) return console.warn('Tarea no encontrada', rawId);
      openTaskModal('edit', task);
    }

    if (action === 'delete') {
      // Open delete confirmation modal
      if (!task) return console.warn('Tarea no encontrada', rawId);
      openDeleteTaskModal(task);
    }

  });
}


/** ---------------------------
 *  Initialization
 * ----------------------------*/

/**
 * Initializes the dashboard application.
 * 
 * @function initDashboard
 * @returns {void}
 * 
 * @description
 * Main initialization function that sets up the dashboard by calling all
 * necessary setup functions in the correct order:
 * 
 * 1. `requireAuth()` - Verifies user authentication
 * 2. `setupUserMenu()` - Initializes user dropdown menu
 * 3. `loadUserData()` - Loads and displays user information
 * 4. `setupDashboardButtons()` - Sets up navigation button interactions
 * 5. `setupTaskModal()` - Initializes task modal functionality
 * 6. `setupAddTaskButtons()` - Sets up add task button events
 * 7. `loadTasks()` - Loads and displays user tasks
 * 
 * This function should be called once when the DOM is fully loaded.
 * 
 * @example
 * // Called automatically when DOM is ready
 * document.addEventListener("DOMContentLoaded", initDashboard);
 */
async function initDashboard() {
  try {
  requireAuth();
  setDefaultView();
  setupUserMenu();
  loadUserData();
  setupDashboardButtons();
  setupTaskModal();
  setUpDeleteTaskModal();
  setupAddTaskButtons();
  await loadTasks();

  const tasksList = document.getElementById("tasks-list");
  setupTaskActions(tasksList);

  } catch (error) {
    console.error('Error during dashboard initialization:', error);
  }
}

// Run init after DOM is ready
document.addEventListener("DOMContentLoaded", initDashboard);
