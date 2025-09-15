# Ejemplos de comandos curl para probar la API

A continuación se presentan ejemplos de comandos curl para probar los diferentes endpoints de la API de gestión de tareas.

## Listar todas las tareas

```bash
curl -X GET http://localhost:3000/api/tasks
```

## Filtrar tareas por estado

```bash
curl -X GET http://localhost:3000/api/tasks?status=pendiente
```

## Filtrar tareas por prioridad

```bash
curl -X GET http://localhost:3000/api/tasks?priority=alta
```

## Filtrar tareas por estado y prioridad

```bash
curl -X GET "http://localhost:3000/api/tasks?status=pendiente&priority=alta"
```

## Obtener una tarea específica por ID

```bash
curl -X GET http://localhost:3000/api/tasks/1
```

## Crear una nueva tarea

```bash
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Completar proyecto",
    "description": "Finalizar el proyecto de gestión de tareas",
    "status": "pendiente",
    "due_date": "2023-12-31T23:59:59.999Z",
    "priority": "alta"
  }'
```

## Actualizar una tarea existente

```bash
curl -X PUT http://localhost:3000/api/tasks/1 \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Completar proyecto (actualizado)",
    "description": "Finalizar el proyecto de gestión de tareas con mejoras",
    "status": "en progreso",
    "due_date": "2023-12-31T23:59:59.999Z",
    "priority": "alta"
  }'
```

## Actualizar solo el estado de una tarea

```bash
curl -X PATCH http://localhost:3000/api/tasks/1/status \
  -H "Content-Type: application/json" \
  -d '{
    "status": "completada"
  }'
```

## Eliminar una tarea

```bash
curl -X DELETE http://localhost:3000/api/tasks/1
```

## Notas

- Reemplaza `1` con el ID real de la tarea cuando sea necesario.
- Asegúrate de que el servidor esté en ejecución antes de probar estos comandos.
- En Windows, es posible que necesites escapar las comillas de manera diferente o usar comillas dobles en lugar de comillas simples.