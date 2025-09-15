const express = require('express');

function tasksRoutes(db) {
  const router = express.Router();

  // GET - Listar todas las tareas (con filtros opcionales)
  router.get('/', (req, res) => {
    const { status, priority } = req.query;
    let query = 'SELECT * FROM tasks';
    const params = [];

    // Aplicar filtros si existen
    if (status || priority) {
      query += ' WHERE';
      
      if (status) {
        query += ' status = ?';
        params.push(status);
      }

      if (status && priority) {
        query += ' AND';
      }

      if (priority) {
        query += ' priority = ?';
        params.push(priority);
      }
    }

    // Ordenar por fecha de creación (más reciente primero)
    query += ' ORDER BY created_at DESC';

    db.all(query, params, (err, rows) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json(rows);
    });
  });

  // GET - Obtener una tarea por ID
  router.get('/:id', (req, res) => {
    const { id } = req.params;
    
    db.get('SELECT * FROM tasks WHERE id = ?', [id], (err, row) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      if (!row) {
        return res.status(404).json({ error: 'Tarea no encontrada' });
      }
      res.json(row);
    });
  });

  // POST - Crear una nueva tarea
  router.post('/', (req, res) => {
    const { title, description, status, due_date, priority } = req.body;
    
    // Validación básica
    if (!title) {
      return res.status(400).json({ error: 'El título es obligatorio' });
    }
    
    if (!status || !['pendiente', 'en progreso', 'completada'].includes(status)) {
      return res.status(400).json({ error: 'Estado no válido' });
    }
    
    if (!priority || !['baja', 'media', 'alta'].includes(priority)) {
      return res.status(400).json({ error: 'Prioridad no válida' });
    }
    
    const created_at = new Date().toISOString();
    
    const sql = `INSERT INTO tasks (title, description, status, created_at, due_date, priority) 
                VALUES (?, ?, ?, ?, ?, ?)`;
    
    db.run(sql, [title, description, status, created_at, due_date, priority], function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      
      // Devolver la tarea creada con su ID
      db.get('SELECT * FROM tasks WHERE id = ?', [this.lastID], (err, row) => {
        if (err) {
          return res.status(500).json({ error: err.message });
        }
        res.status(201).json(row);
      });
    });
  });

  // PUT - Actualizar una tarea existente
  router.put('/:id', (req, res) => {
    const { id } = req.params;
    const { title, description, status, due_date, priority } = req.body;
    
    // Validación básica
    if (status && !['pendiente', 'en progreso', 'completada'].includes(status)) {
      return res.status(400).json({ error: 'Estado no válido' });
    }
    
    if (priority && !['baja', 'media', 'alta'].includes(priority)) {
      return res.status(400).json({ error: 'Prioridad no válida' });
    }
    
    // Verificar si la tarea existe
    db.get('SELECT * FROM tasks WHERE id = ?', [id], (err, row) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      if (!row) {
        return res.status(404).json({ error: 'Tarea no encontrada' });
      }
      
      // Actualizar solo los campos proporcionados
      const updates = {};
      if (title !== undefined) updates.title = title;
      if (description !== undefined) updates.description = description;
      if (status !== undefined) updates.status = status;
      if (due_date !== undefined) updates.due_date = due_date;
      if (priority !== undefined) updates.priority = priority;
      
      // Construir la consulta SQL dinámica
      const fields = Object.keys(updates);
      if (fields.length === 0) {
        return res.status(400).json({ error: 'No se proporcionaron campos para actualizar' });
      }
      
      const sql = `UPDATE tasks SET ${fields.map(field => `${field} = ?`).join(', ')} WHERE id = ?`;
      const values = [...fields.map(field => updates[field]), id];
      
      db.run(sql, values, function(err) {
        if (err) {
          return res.status(500).json({ error: err.message });
        }
        
        if (this.changes === 0) {
          return res.status(404).json({ error: 'Tarea no encontrada' });
        }
        
        // Devolver la tarea actualizada
        db.get('SELECT * FROM tasks WHERE id = ?', [id], (err, row) => {
          if (err) {
            return res.status(500).json({ error: err.message });
          }
          res.json(row);
        });
      });
    });
  });

  // PATCH - Actualizar el estado de una tarea
  router.patch('/:id/status', (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    
    if (!status || !['pendiente', 'en progreso', 'completada'].includes(status)) {
      return res.status(400).json({ error: 'Estado no válido' });
    }
    
    db.run('UPDATE tasks SET status = ? WHERE id = ?', [status, id], function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Tarea no encontrada' });
      }
      
      // Devolver la tarea actualizada
      db.get('SELECT * FROM tasks WHERE id = ?', [id], (err, row) => {
        if (err) {
          return res.status(500).json({ error: err.message });
        }
        res.json(row);
      });
    });
  });

  // DELETE - Eliminar una tarea
  router.delete('/:id', (req, res) => {
    const { id } = req.params;
    
    db.run('DELETE FROM tasks WHERE id = ?', [id], function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Tarea no encontrada' });
      }
      
      res.json({ message: 'Tarea eliminada correctamente' });
    });
  });

  return router;
}

module.exports = tasksRoutes;