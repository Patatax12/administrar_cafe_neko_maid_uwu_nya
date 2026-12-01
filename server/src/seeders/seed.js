require('dotenv').config();

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const conectarDB = require('../config/database');
const Cliente = require('../models/Cliente');
const Computador = require('../models/Computador');
const Sesion = require('../models/Sesion');
const Usuario = require('../models/Usuario');

async function ejecutarSeeder() {
    try {
        if (!process.env.SEED_ADMIN_PASSWORD) {
            throw new Error('Falta SEED_ADMIN_PASSWORD en .env');
        }

        await conectarDB();

       
        const nombres = [
            'Juan Pérez',
            'María González',
            'Carlos Muñoz',
            'Camila Rojas',
            'Diego Fernández'
        ];

        const clientes = [];

        for (const nombre of nombres) {
            const cliente = await Cliente.findOneAndUpdate(
                { nombre },
                { $setOnInsert: { nombre } },
                { upsert: true, returnDocument: 'after', runValidators: true }
            );
            clientes.push(cliente);
        }

        
        const computadores = [];

        for (let numero = 1; numero <= 6; numero++) {
            const computador = await Computador.findOneAndUpdate(
                { numero },
                {
                    $setOnInsert: {
                        numero,
                        estado: 'disponible',
                        precioPorHora: 1000
                    }
                },
                { upsert: true, returnDocument: 'after', runValidators: true }
            );
            computadores.push(computador);
        }

       
        const nombreUsuario = (
            process.env.SEED_ADMIN_USER || 'admin'
        ).toLowerCase();

        const usuarioExistente = await Usuario.findOne({ nombreUsuario });

        if (!usuarioExistente) {
            const contrasena = await bcrypt.hash(
                process.env.SEED_ADMIN_PASSWORD,
                10
            );

            await Usuario.create({
                nombreUsuario,
                contrasena,
                rol: 'admin'
            });
        }

           if (await Sesion.countDocuments() === 0) {
            const ahora = new Date();

            const inicio1 = new Date(ahora.getTime() - 3 * 3600000);
            const fin1 = new Date(ahora.getTime() - 2 * 3600000);

            const inicio2 = new Date(ahora.getTime() - 2 * 3600000);
            const fin2 = new Date(ahora.getTime() - 3600000);

            const inicio3 = new Date(ahora.getTime() - 1800000);

            await Sesion.create([
                {
                    cliente: clientes[0]._id,
                    computador: computadores[0]._id,
                    fecha: inicio1,
                    horaInicio: inicio1,
                    horaFin: fin1,
                    duracionMin: 60,
                    precioHora: 1000,
                    costoServicio: 0,
                    montoFinal: 1000
                },
                {
                    cliente: clientes[1]._id,
                    computador: computadores[1]._id,
                    fecha: inicio2,
                    horaInicio: inicio2,
                    horaFin: fin2,
                    duracionMin: 60,
                    precioHora: 1000,
                    costoServicio: 500,
                    montoFinal: 1500
                },
                {
                    cliente: clientes[2]._id,
                    computador: computadores[2]._id,
                    fecha: inicio3,
                    horaInicio: inicio3,
                    horaFin: null,
                    duracionMin: null,
                    precioHora: 1000,
                    costoServicio: 0,
                    montoFinal: null
                }
            ]);

            await Computador.findByIdAndUpdate(computadores[2]._id, {
                estado: 'ocupado'
            });

            console.log('3 sesiones creadas.');
        }

        console.log('Poblado inicial completado.');
        console.log('Clientes:', clientes.length);
        console.log('Computadores:', computadores.length);
        console.log('Administrador:', nombreUsuario);

    } catch (error) {
        console.error('Error en el Seeder:', error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }
}

ejecutarSeeder();
