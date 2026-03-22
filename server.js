const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');
const Database = require('better-sqlite3');

const app = express();
const PORT = 3000;
const DB_PATH = path.join(__dirname, 'data', 'events.db');

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.static(path.join(__dirname))); // Servir logo y otros archivos de raíz

// Inicializar base de datos SQLite
const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');

// Crear tabla si no existe
function initializeDatabase() {
    db.exec(`
        CREATE TABLE IF NOT EXISTS events (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            titulo TEXT NOT NULL,
            lugar TEXT NOT NULL,
            horaInicio TEXT NOT NULL,
            horaFin TEXT NOT NULL,
            descripcion TEXT,
            tipo TEXT NOT NULL,
            createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
            updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `);
    
    // Insertar datos de prueba si está vacía
    const count = db.prepare('SELECT COUNT(*) as count FROM events').get();
    if (count.count === 0) {
        const events = [
            {
                titulo: 'Actividad cultural de apertura',
                lugar: 'Auditorio Principal',
                horaInicio: '2026-03-17T09:00:00',
                horaFin: '2026-03-17T10:30:00',
                descripcion: 'Ceremonia inaugural con presentaciones artísticas',
                tipo: 'cultural'
            },
            {
                titulo: 'Feria de voluntariado',
                lugar: 'Salón de Exposiciones',
                horaInicio: '2026-03-17T11:00:00',
                horaFin: '2026-03-17T13:00:00',
                descripcion: 'Oportunidades de voluntariado y participación comunitaria',
                tipo: 'volunteer'
            },
            {
                titulo: 'Galería viva: proyecciones y sonidos',
                lugar: 'Sala Multimedia',
                horaInicio: '2026-03-17T14:00:00',
                horaFin: '2026-03-17T16:00:00',
                descripcion: 'Experiencia inmersiva con proyecciones audiovisuales',
                tipo: 'gallery'
            },
            {
                titulo: 'Taller de creatividad digital',
                lugar: 'Sala de Conferencias A',
                horaInicio: '2026-03-18T10:00:00',
                horaFin: '2026-03-18T12:00:00',
                descripcion: 'Aprende herramientas digitales para crear contenido',
                tipo: 'workshop'
            },
            {
                titulo: 'Conferencia: Futuro sostenible',
                lugar: 'Auditorio Principal',
                horaInicio: '2026-03-20T10:00:00',
                horaFin: '2026-03-20T11:30:00',
                descripcion: 'Panel de expertos en sustentabilidad',
                tipo: 'cultural'
            }
        ];
        
        const insertStmt = db.prepare(`
            INSERT INTO events (titulo, lugar, horaInicio, horaFin, descripcion, tipo)
            VALUES (?, ?, ?, ?, ?, ?)
        `);
        
        const insertMany = db.transaction((eventsData) => {
            for (const evt of eventsData) {
                insertStmt.run(evt.titulo, evt.lugar, evt.horaInicio, evt.horaFin, evt.descripcion, evt.tipo);
            }
        });
        
        insertMany(events);
        console.log('✅ Base de datos inicializada con datos de prueba');
    }
}

// Inicializar DB al arrancar
initializeDatabase();

// ===== RUTAS API =====

// GET todos los eventos
app.get('/api/events', (req, res) => {
    try {
        const events = db.prepare('SELECT * FROM events ORDER BY horaInicio ASC').all();
        res.json(events);
    } catch (err) {
        console.error('Error en GET /api/events:', err);
        res.status(500).json({ error: 'Error obteniendo eventos' });
    }
});

// GET un evento por ID
app.get('/api/events/:id', (req, res) => {
    try {
        const event = db.prepare('SELECT * FROM events WHERE id = ?').get(req.params.id);
        
        if (!event) {
            return res.status(404).json({ error: 'Evento no encontrado' });
        }
        
        res.json(event);
    } catch (err) {
        console.error('Error en GET /api/events/:id:', err);
        res.status(500).json({ error: 'Error obteniendo evento' });
    }
});

// POST crear nuevo evento
app.post('/api/events', (req, res) => {
    try {
        const { titulo, lugar, horaInicio, horaFin, descripcion, tipo } = req.body;
        
        if (!titulo || !lugar || !horaInicio || !horaFin || !tipo) {
            return res.status(400).json({ error: 'Faltan campos requeridos' });
        }
        
        const insertStmt = db.prepare(`
            INSERT INTO events (titulo, lugar, horaInicio, horaFin, descripcion, tipo)
            VALUES (?, ?, ?, ?, ?, ?)
        `);
        
        const result = insertStmt.run(titulo, lugar, horaInicio, horaFin, descripcion || '', tipo);
        
        const newEvent = db.prepare('SELECT * FROM events WHERE id = ?').get(result.lastInsertRowid);
        
        res.status(201).json(newEvent);
        console.log('✅ Evento creado:', newEvent.id);
    } catch (err) {
        console.error('Error en POST /api/events:', err);
        res.status(500).json({ error: 'Error creando evento' });
    }
});

// PUT actualizar evento
app.put('/api/events/:id', (req, res) => {
    try {
        const { titulo, lugar, horaInicio, horaFin, descripcion, tipo } = req.body;
        
        const existing = db.prepare('SELECT * FROM events WHERE id = ?').get(req.params.id);
        if (!existing) {
            return res.status(404).json({ error: 'Evento no encontrado' });
        }
        
        const updateStmt = db.prepare(`
            UPDATE events 
            SET titulo = ?, lugar = ?, horaInicio = ?, horaFin = ?, descripcion = ?, tipo = ?, updatedAt = CURRENT_TIMESTAMP
            WHERE id = ?
        `);
        
        updateStmt.run(
            titulo || existing.titulo,
            lugar || existing.lugar,
            horaInicio || existing.horaInicio,
            horaFin || existing.horaFin,
            descripcion !== undefined ? descripcion : existing.descripcion,
            tipo || existing.tipo,
            req.params.id
        );
        
        const updated = db.prepare('SELECT * FROM events WHERE id = ?').get(req.params.id);
        res.json(updated);
        console.log('✅ Evento actualizado:', updated.id);
    } catch (err) {
        console.error('Error en PUT /api/events/:id:', err);
        res.status(500).json({ error: 'Error actualizando evento' });
    }
});

// DELETE eliminar evento
app.delete('/api/events/:id', (req, res) => {
    try {
        const existing = db.prepare('SELECT * FROM events WHERE id = ?').get(req.params.id);
        if (!existing) {
            return res.status(404).json({ error: 'Evento no encontrado' });
        }
        
        db.prepare('DELETE FROM events WHERE id = ?').run(req.params.id);
        
        res.json({ message: 'Evento eliminado', event: existing });
        console.log('✅ Evento eliminado:', existing.id);
    } catch (err) {
        console.error('Error en DELETE /api/events/:id:', err);
        res.status(500).json({ error: 'Error eliminando evento' });
    }
});

// Ruta para servir admin.html
app.get('/admin', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`
╔════════════════════════════════════════════════════════════╗
║  📺 Dashboard de Eventos - Universidad Los Libertadores   ║
╠════════════════════════════════════════════════════════════╣
║                                                            ║
║  🌐 Dashboard Público:  http://localhost:${PORT}          ║
║  ⚙️  Panel Admin:       http://localhost:${PORT}/admin     ║
║                                                            ║
║  API disponible en:     http://localhost:${PORT}/api/events║
║                                                            ║
╚════════════════════════════════════════════════════════════╝
    `);
});
