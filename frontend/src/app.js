// Configuración de la API
const API_URL = "http://localhost:8000/api";

// Referencias a elementos del DOM
const tasksList = document.getElementById("tasks-list");
const addTaskBtn = document.getElementById("add-task-btn");
const taskModal = document.getElementById("task-modal");
const confirmModal = document.getElementById("confirm-modal");
const taskForm = document.getElementById("task-form");
const modalTitle = document.getElementById("modal-title");
const closeModalBtn = document.querySelector(".close");
const cancelBtn = document.getElementById("cancel-btn");
const confirmDeleteBtn = document.getElementById("confirm-delete");
const cancelDeleteBtn = document.getElementById("cancel-delete");
const statusFilter = document.getElementById("status-filter");
const priorityFilter = document.getElementById("priority-filter");
const applyFiltersBtn = document.getElementById("apply-filters");

// Variables globales
let currentTaskId = null;
let tasksData = [];

// Inicialización
document.addEventListener("DOMContentLoaded", () => {
  loadTasks();
  setupEventListeners();
});

// Configurar listeners de eventos
function setupEventListeners() {
  // Botón para agregar tarea
  addTaskBtn.addEventListener("click", () => openTaskModal());

  // Cerrar modal
  closeModalBtn.addEventListener("click", closeTaskModal);
  cancelBtn.addEventListener("click", closeTaskModal);

  // Envío del formulario
  taskForm.addEventListener("submit", handleTaskFormSubmit);

  // Cancelar eliminación
  cancelDeleteBtn.addEventListener("click", closeConfirmModal);

  // Aplicar filtros
  applyFiltersBtn.addEventListener("click", loadTasks);

  // Cerrar modales al hacer clic fuera
  window.addEventListener("click", (e) => {
    // Evitamos cerrar el modal de tareas al hacer clic fuera cuando estamos editando
    if (e.target === taskModal && currentTaskId === null) closeTaskModal();
    if (e.target === confirmModal) closeConfirmModal();
  });
}

// Cargar tareas desde la API
async function loadTasks() {
  try {
    tasksList.innerHTML = '<div class="loading">Cargando tareas...</div>';

    // Obtener valores de filtros
    const status = statusFilter.value;
    const priority = priorityFilter.value;

    // Construir URL con parámetros de consulta
    let url = `${API_URL}/tasks`;
    const params = [];

    if (status) params.push(`status=${status}`);
    if (priority) params.push(`priority=${priority}`);

    if (params.length > 0) {
      url += `?${params.join("&")}`;
    }

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error("Error al cargar las tareas");
    }

    tasksData = await response.json();
    renderTasks(tasksData);
  } catch (error) {
    console.error("Error:", error);
    tasksList.innerHTML = `
      <div class="message message-error">
        Error al cargar las tareas. Por favor, intenta de nuevo más tarde.
      </div>
    `;
  }
}

// Renderizar tareas en la interfaz
function renderTasks(tasks) {
  if (tasks.length === 0) {
    tasksList.innerHTML = `
      <div class="empty-state">
        <i class="fas fa-tasks"></i>
        <p>No hay tareas disponibles</p>
        <p>Haz clic en "Nueva Tarea" para comenzar</p>
      </div>
    `;
    return;
  }

  tasksList.innerHTML = "";

  tasks.forEach((task) => {
    // Formatear fechas
    const createdDate = new Date(task.created_at).toLocaleString();
    let dueDate = task.due_date
      ? new Date(task.due_date).toLocaleString()
      : "No definida";

    // Crear elemento de tarea
    const taskElement = document.createElement("div");
    taskElement.className = `task-card priority-${
      task.priority
    } status-${task.status.replace(" ", "-")}`;

    // Función para prevenir subrayado automático en palabras específicas
    function preventUnderline(text) {
      // Lista de palabras que suelen subrayarse automáticamente
      const wordsToFix = [
        "historia",
        "español",
        "espanol",
        "ingles",
        "inglés",
        "frances",
        "francés",
      ];

      // Reemplazar palabras problemáticas con spans que tienen estilo específico
      let processedText = text;
      wordsToFix.forEach((word) => {
        const regex = new RegExp(word, "gi");
        processedText = processedText.replace(
          regex,
          `<span style="text-decoration:none !important; border-bottom:none !important;">${word}</span>`
        );
      });

      return processedText;
    }

    taskElement.innerHTML = `
      <div class="task-info">
        <h3 class="task-title" style="text-decoration:none !important; border-bottom:none !important;">${preventUnderline(
          task.title
        )}</h3>
        <p class="task-description">${task.description || "Sin descripción"}</p>
        <div class="task-meta">
          <span>
            <i class="fas fa-calendar-alt"></i> Creada: ${createdDate}
          </span>
          <span>
            <i class="fas fa-clock"></i> Vence: ${dueDate}
          </span>
          <span>
            <i class="fas fa-tag"></i>
            <span class="status-badge status-${task.status.replace(
              " ",
              "-"
            )}">${formatStatus(task.status)}</span>
          </span>
          <span>
            <i class="fas fa-flag"></i>
            <span class="priority-badge priority-${
              task.priority
            }">${formatPriority(task.priority)}</span>
          </span>
        </div>
      </div>
      <div class="task-actions">
        <button class="btn btn-warning btn-icon edit-task" data-id="${task.id}">
          <i class="fas fa-edit"></i>
        </button>
        <button class="btn btn-danger btn-icon delete-task" data-id="${
          task.id
        }">
          <i class="fas fa-trash"></i>
        </button>
      </div>
    `;

    // Agregar listeners para botones de editar y eliminar
    taskElement
      .querySelector(".edit-task")
      .addEventListener("click", () => openTaskModal(task));
    taskElement
      .querySelector(".delete-task")
      .addEventListener("click", () => openConfirmModal(task.id));

    tasksList.appendChild(taskElement);
  });
}

// Abrir modal para crear/editar tarea
function openTaskModal(task = null) {
  const titleInput = document.getElementById("title");
  const descriptionInput = document.getElementById("description");
  const statusSelect = document.getElementById("status");
  const dueDateInput = document.getElementById("due-date");
  const prioritySelect = document.getElementById("priority");
  const taskIdInput = document.getElementById("task-id");

  // Limpiar formulario
  taskForm.reset();

  if (task) {
    // Modo edición
    modalTitle.textContent = "Editar Tarea";
    titleInput.value = task.title;
    descriptionInput.value = task.description || "";
    statusSelect.value = task.status;
    prioritySelect.value = task.priority;
    taskIdInput.value = task.id;
    currentTaskId = task.id;

    // Formatear fecha de vencimiento para input datetime-local
    if (task.due_date) {
      const dueDate = new Date(task.due_date);
      const formattedDate = dueDate.toISOString().slice(0, 16);
      dueDateInput.value = formattedDate;
    } else {
      dueDateInput.value = "";
    }
  } else {
    // Modo creación
    modalTitle.textContent = "Nueva Tarea";
    currentTaskId = null;
    taskIdInput.value = "";
  }

  taskModal.style.display = "block";
}

// Cerrar modal de tarea
function closeTaskModal() {
  taskModal.style.display = "none";
  taskForm.reset();
}

// Abrir modal de confirmación para eliminar
function openConfirmModal(taskId) {
  currentTaskId = taskId;
  confirmModal.style.display = "block";

  // Configurar botón de confirmación
  confirmDeleteBtn.onclick = async () => {
    await deleteTask(taskId);
    closeConfirmModal();
  };
}

// Cerrar modal de confirmación
function closeConfirmModal() {
  confirmModal.style.display = "none";
}

// Manejar envío del formulario de tarea
async function handleTaskFormSubmit(e) {
  e.preventDefault();

  const taskId = document.getElementById("task-id").value;
  const title = document.getElementById("title").value;
  const description = document.getElementById("description").value;
  const status = document.getElementById("status").value;
  const dueDate = document.getElementById("due-date").value;
  const priority = document.getElementById("priority").value;

  const taskData = {
    title,
    description,
    status,
    priority,
  };

  if (dueDate) {
    taskData.due_date = new Date(dueDate).toISOString();
  }

  try {
    if (taskId) {
      // Actualizar tarea existente
      await updateTask(taskId, taskData);
    } else {
      // Crear nueva tarea
      await createTask(taskData);
    }

    closeTaskModal();
    loadTasks();
  } catch (error) {
    console.error("Error:", error);
    alert("Ha ocurrido un error. Por favor, intenta de nuevo.");
  }
}

// Crear nueva tarea
async function createTask(taskData) {
  const response = await fetch(`${API_URL}/tasks`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(taskData),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || "Error al crear la tarea");
  }

  return response.json();
}

// Actualizar tarea existente
async function updateTask(taskId, taskData) {
  const response = await fetch(`${API_URL}/tasks/${taskId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(taskData),
  });

  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.error || "Error al actualizar la tarea");
  }

  return response.json();
}

// Eliminar tarea
async function deleteTask(taskId) {
  try {
    const response = await fetch(`${API_URL}/tasks/${taskId}`, {
      method: "DELETE",
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || "Error al eliminar la tarea");
    }

    loadTasks();
  } catch (error) {
    console.error("Error:", error);
    alert("Error al eliminar la tarea. Por favor, intenta de nuevo.");
  }
}

// Formatear estado para mostrar
function formatStatus(status) {
  const statusMap = {
    pendiente: "Pendiente",
    "en progreso": "En Progreso",
    completada: "Completada",
  };

  return statusMap[status] || status;
}

// Formatear prioridad para mostrar
function formatPriority(priority) {
  const priorityMap = {
    baja: "Baja",
    media: "Media",
    alta: "Alta",
  };

  return priorityMap[priority] || priority;
}
