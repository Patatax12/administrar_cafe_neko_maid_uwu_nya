require('dotenv').config();

const app = require('./app');
const conectarDB = require('./config/database');

const PORT = process.env.PORT || 3000;

const iniciarServidor = async () => {
    await conectarDB();

    app.listen(PORT, () => {
        console.log(`Servidor funcionando en http://localhost:${PORT}`);
    });
};

iniciarServidor();