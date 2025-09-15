const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

// Inicializar la aplicación Express
const app = express();
const PORT = process.env.PORT || 8000;

// Middleware
app.use(cors());
app.use(express.json());

// Configuración de la base de datos
const dbPath = path.resolve(__dirname, '../database.sqlite');
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Error al conectar con la base de datos:', err.message);
  } else {
    console.log('Conexión exitosa con la base de datos SQLite');
    
    // Crear tabla de tareas si no existe
    db.run(`CREATE TABLE IF NOT EXISTS tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT,
      status TEXT NOT NULL,
      created_at TEXT NOT NULL,
      due_date TEXT,
      priority TEXT NOT NULL
    )`, (err) => {
      if (err) {
        console.error('Error al crear la tabla de tareas:', err.message);
      } else {
        console.log('Tabla de tareas verificada/creada correctamente');
      }
    });
  }
});

// Importar rutas
const tasksRoutes = require('./routes/tasks');

// Usar rutas
app.use('/api/tasks', tasksRoutes(db));

// Ruta de prueba
app.get('/', (req, res) => {
  res.json({ message: 'API de Gestión de Tareas funcionando correctamente' });
});

// Iniciar el servidor
app.listen(PORT, () => {
  console.log(`Servidor ejecutándose en http://localhost:${PORT}`);
});

// Manejar el cierre de la aplicación
process.on('SIGINT', () => {
  db.close((err) => {
    if (err) {
      console.error('Error al cerrar la base de datos:', err.message);
    } else {
      console.log('Conexión con la base de datos cerrada');
    }
    process.exit(0);
  });
});