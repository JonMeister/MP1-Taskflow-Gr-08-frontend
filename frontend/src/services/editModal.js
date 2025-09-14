
/**
 * Opens the task modal for editing tasks.
 * 
 * @function openTaskModal
 * @param {object} task
 * @returns {void}
 */

import { editTask } from "../api/apiTasks";

function openEditModal(task) {
  document.getElementById("task-id-edit").value = task.id;
  document.getElementById("task-title-edit").value = task.title;
  document.getElementById("task-description-edit").value = task.description;
  document.getElementById("task-priority-edit").value = task.priority;
  document.getElementById("task-status-edit").value = task.status;
  document.getElementById("task-due-date-edit").value = task.dueDate;
  document.getElementById("task-due-date-display-edit").value = new Date(task.dueDate).toLocaleString();

  document.getElementById("task-edit-modal").style.display = "block";
}

// Close modal
function closeEditModal() {
  document.getElementById("task-edit-modal").style.display = "none";
}

// Validation
const editForm = document.getElementById("task-edit-form");
const updateBtn = document.getElementById("update-task");

editForm.addEventListener("input", () => {
  let valid = true;

  const title = document.getElementById("task-title-edit");
  const date = document.getElementById("task-due-date-edit");

  if (!title.value.trim()) {
    document.getElementById("title-error-edit").textContent = "Title is required.";
    valid = false;
  } else {
    document.getElementById("title-error-edit").textContent = "";
  }

  if (!date.value) {
    document.getElementById("date-error-edit").textContent = "Date and time are required.";
    valid = false;
  } else if (new Date(date.value) < new Date()) {
    document.getElementById("date-error-edit").textContent = "Date must be in the future.";
    valid = false;
  } else {
    document.getElementById("date-error-edit").textContent = "";
  }

  updateBtn.disabled = !valid;
});

// Submit update
editForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  updateBtn.disabled = true;
  document.getElementById("edit-spinner").style.display = "inline-block";

  const taskId = document.getElementById("task-id-edit").value;
  const payload = {
    title: document.getElementById("task-title-edit").value.trim(),
    description: document.getElementById("task-description-edit").value.trim(),
    priority: document.getElementById("task-priority-edit").value,
    status: document.getElementById("task-status-edit").value,
    dueDate: document.getElementById("task-due-date-edit").value,
    updatedAt: new Date().toISOString()
  };

  try {
    const response = await editTask(taskId, payload);

    if (response.ok) {
      const updatedTask = await response.json();

      // Update task card in UI
      updateTaskCard(updatedTask);

      showToast("Task updated");
      closeEditModal();
    } else if (response.status === 400) {
      const errorData = await response.json();
      document.getElementById("date-error-edit").textContent = errorData.message || "Date must be in the future.";
    } else {
      showToast("We could not update your task");
      if (isDev()) console.error(await response.text());
    }
  } catch (err) {
    showToast("We could not update your task");
    if (isDev()) console.error(err);
  } finally {
    updateBtn.disabled = false;
    document.getElementById("edit-spinner").style.display = "none";
  }
});

// Helpers
function updateTaskCard(task) {
  // Replace this with your own UI update logic
  const card = document.querySelector(`[data-task-id="${task.id}"]`);
  if (card) {
    card.querySelector(".task-title").textContent = task.title;
    card.querySelector(".task-status").textContent = task.status;
    card.querySelector(".task-date").textContent = new Date(task.dueDate).toLocaleString();
  }
}

function showToast(msg) {
  alert(msg); // Replace with custom toast/snackbar UI
}

function isDev() {
  return !("update_url" in chrome.runtime); // crude check, replace with env flag
}
