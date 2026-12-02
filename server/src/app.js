const express = require('express');
const cors = require('cors');

const verificarToken = require('./middlewares/authMiddleware');

const clienteRoutes = require('./routes/clienteRoutes');
const computadorRoutes = require('./routes/computadorRoutes');
const sesionRoutes = require('./routes/sesionRoutes');
const authRoutes = require('./routes/authRoutes');
const usuarioRoutes = require('./routes/usuarioRoutes');

const app = express();

app.use(cors());
app.use(express.json());


app.get('/', (req, res) => {
    res.json({
        mensaje: 'API Café Neko Maid funcionando correctamente'
    });
});


app.use('/api/auth', authRoutes);


app.use('/api/clientes', verificarToken, clienteRoutes);
app.use('/api/computadores', verificarToken, computadorRoutes);
app.use('/api/sesiones', verificarToken, sesionRoutes);
app.use('/api/usuarios', verificarToken, usuarioRoutes);


app.use((req, res) => {
    res.status(404).json({
        mensaje: 'Endpoint no encontrado'
    });
});


app.use((error, req, res, next) => {
    console.error(error);

    let status = error.status || error.statusCode || 500;
    let mensaje = error.message || 'Error interno del servidor';

    if (error.name === 'ValidationError') {
        status = 400;
        mensaje = 'Datos inválidos';
    }

    if (error.name === 'CastError' || error.name === 'BSONError') {
        status = 400;
        mensaje = 'Identificador inválido';
    }

    if (error.code === 11000) {
        status = 409;
        mensaje = 'El registro ya existe';
    }

    if (error instanceof SyntaxError && error.status === 400) {
        status = 400;
        mensaje = 'JSON inválido';
    }

    res.status(status).json({
        mensaje,
        ...(status === 400 && error.name === 'ValidationError'
            ? { detalles: error.message }
            : {})
    });
});
module.exports = app;