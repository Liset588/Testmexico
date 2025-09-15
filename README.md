# Sistema de Gestión de Tareas

Una aplicación web para gestionar tareas con funcionalidades completas de CRUD (Crear, Leer, Actualizar, Eliminar).

## Descripción

Este proyecto implementa un sistema de gestión de tareas con una API REST en el backend y una interfaz de usuario en el frontend. Permite crear, listar, editar y eliminar tareas, así como filtrarlas por estado y prioridad.

## Tecnologías Utilizadas

### Backend
- Node.js
- Express.js
- SQLite3 (base de datos)
- CORS (para permitir peticiones desde el frontend)

### Frontend
- HTML5
- CSS3
- JavaScript (Vanilla)
- Font Awesome (iconos)

## Estructura del Proyecto

```
/
├── backend/
│   ├── src/
│   │   ├── index.js          # Punto de entrada del servidor
│   │   └── routes/
│   │       └── tasks.js      # Rutas para la API de tareas
│   ├── package.json          # Dependencias del backend
│   └── postman_collection.json # Colección de Postman para probar la API
│
└── frontend/
    ├── src/
    │   ├── index.html        # Página principal
    │   ├── styles.css        # Estilos CSS
    │   └── app.js            # Lógica del frontend
    └── package.json          # Dependencias del frontend
```

## Requisitos Previos

- Node.js (v14 o superior)
- npm (v6 o superior)

## Instalación

### Backend

1. Navega al directorio del backend:
   ```bash
   cd backend
   ```

2. Instala las dependencias:
   ```bash
   npm install
   ```

### Frontend

1. Navega al directorio del frontend:
   ```bash
   cd frontend
   ```

2. Instala las dependencias:
   ```bash
   npm install
   ```

## Ejecución

### Backend

1. Desde el directorio del backend, inicia el servidor:
   ```bash
   npm start
   ```
   El servidor se ejecutará en http://localhost:8000

### Frontend

1. Desde el directorio del frontend, inicia el servidor web:
   ```bash
   npm start
   ```
   La aplicación estará disponible en http://localhost:3000

## Cómo se usa la aplicación una vez está corriendo

Abrir http://localhost:3000 en el navegador

## Uso de la API

El endpoint principal de la API es http://localhost:8000/api/tasks

La API proporciona los siguientes endpoints:

- `GET /api/tasks`: Obtiene todas las tareas
  - Parámetros de consulta opcionales:
    - `status`: Filtra por estado ('pendiente', 'en progreso', 'completada')
    - `priority`: Filtra por prioridad ('baja', 'media', 'alta')

- `GET /api/tasks/:id`: Obtiene una tarea específica por su ID

- `POST /api/tasks`: Crea una nueva tarea
  - Cuerpo de la solicitud:
    ```json
    {
      "title": "Título de la tarea",
      "description": "Descripción de la tarea",
      "status": "pendiente",
      "due_date": "2023-12-31T23:59:59.999Z",
      "priority": "alta"
    }
    ```

- `PUT /api/tasks/:id`: Actualiza una tarea existente
  - Cuerpo de la solicitud: Igual que en la creación

- `PATCH /api/tasks/:id/status`: Actualiza solo el estado de una tarea
  - Cuerpo de la solicitud:
    ```json
    {
      "status": "completada"
    }
    ```

- `DELETE /api/tasks/:id`: Elimina una tarea

## Colección de Postman

Se incluye una colección de Postman en el archivo `backend/postman_collection.json` que puedes importar para probar la API.

## Funcionalidades

- Crear nuevas tareas con título, descripción, estado, fecha de vencimiento y prioridad
- Listar todas las tareas
- Filtrar tareas por estado y prioridad
- Editar tareas existentes
- Cambiar el estado de las tareas
- Eliminar tareas (con confirmación)
- Persistencia de datos en base de datos SQLite

## Notas Adicionales

- La base de datos SQLite se crea automáticamente en el directorio del backend
- La API incluye validación básica de datos
- La interfaz de usuario es responsive y se adapta a diferentes tamaños de pantalla

## Solución de Problemas

### Corrección del Subrayado Automático en Palabras Específicas

Se implementó una solución para evitar que palabras como "historia" y "español" aparezcan subrayadas automáticamente en los títulos de las tareas. Este problema ocurre porque algunos navegadores aplican automáticamente estilos de subrayado a palabras que reconocen como términos en otro idioma.

#### Cambios en CSS

Se agregaron las siguientes reglas CSS para prevenir cualquier tipo de subrayado en los títulos de las tareas:

```css
/* Asegurarse de que los títulos de tareas no tengan subrayado por defecto */
.task-title {
  text-decoration: none !important;
}

/* Asegurarse de que los títulos de tareas en español e historia no tengan subrayado */
.task-card h3.task-title {
  text-decoration: none !important;
}

/* Regla específica para evitar que palabras como 'historia' y 'español' tengan subrayado */
.task-card .task-title {
  text-decoration: none !important;
  border-bottom: none !important;
}

/* Desactivar cualquier estilo de enlace que pueda estar afectando a los títulos */
.task-card .task-title a,
.task-card .task-title span,
.task-card .task-title * {
  text-decoration: none !important;
  border-bottom: none !important;
}

/* Regla específica para palabras como 'historia' y 'español' */
.task-title:lang(es) {
  text-decoration: none !important;
  border-bottom: none !important;
}
```

#### Cambios en JavaScript

Se implementó una función en JavaScript para procesar específicamente palabras problemáticas y envolverlas en elementos `span` con estilos inline que previenen el subrayado:

```javascript
// Función para prevenir subrayado automático en palabras específicas
function preventUnderline(text) {
  // Lista de palabras que suelen subrayarse automáticamente
  const wordsToFix = ['historia', 'español', 'espanol', 'ingles', 'inglés', 'frances', 'francés'];
  
  // Reemplazar palabras problemáticas con spans que tienen estilo específico
  let processedText = text;
  wordsToFix.forEach(word => {
    const regex = new RegExp(word, 'gi');
    processedText = processedText.replace(regex, `<span style="text-decoration:none !important; border-bottom:none !important;">${word}</span>`);
  });
  
  return processedText;
}
```

Esta función se utiliza al renderizar los títulos de las tareas:

```javascript
taskElement.innerHTML = `
  <div class="task-info">
    <h3 class="task-title" style="text-decoration:none !important; border-bottom:none !important;">${preventUnderline(task.title)}</h3>
    ...
  </div>
`;
```