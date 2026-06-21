const express = require('express');
const cors = require('cors');
const pool = require('./db');

const app = express();
const PORT = process.env.PORT || 5000;

// Middlewares
app.use(cors());
app.use(express.json()); // Permite al servidor leer formato JSON

// RUTA 1: Obtener todos los gatos (Para mostrar en React)
app.get('/api/gatos', async (req, res) => {
    try {
        const resultado = await pool.query('SELECT * FROM gatos');
        res.json(resultado.rows); // Envía los gatos devueltos por Aiven
    } catch (error) {
        console.error(error.message);
        res.status(500).send('Error en el servidor al obtener los gatos');
    }
});

// RUTA 2: Insertar un nuevo gato (Mandando datos desde el frontend)
app.post('/api/gatos', async (req, res) => {
    try {
        const { nombre, edad, detalles } = req.body;
        
        // El ID (UUID) se genera de forma automática en Postgres gracias a gen_random_uuid()
        const nuevoGato = await pool.query(
            'INSERT INTO gatos (nombre, edad, detalles) VALUES ($1, $2, $3) RETURNING *',
            [nombre, edad, JSON.stringify(detalles)]
        );
        
        res.status(201).json(nuevoGato.rows[0]);
    } catch (error) {
        console.error(error.message);
        res.status(500).send('Error en el servidor al guardar el gato');
    }
});

// Encender el servidor
app.listen(PORT, () => {
    console.log(`🚀 Servidor backend corriendo en http://localhost:${PORT}`);
});
