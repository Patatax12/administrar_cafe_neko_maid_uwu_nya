const mongoose = require('mongoose');

const sesionSchema = new mongoose.Schema({
    cliente: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Cliente',
        required: true
    },
    computador: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Computador',
        required: true
    },
    fecha: {
        type: Date,
        default: Date.now
    },
    horaInicio: {
        type: Date,
        default: Date.now
    },
    horaFin: {
        type: Date,
        default: null
    },
    duracionMin: {
        type: Number,
        default: null
    },
    precioHora: {
        type: Number,
        required: true
    },
    costoServicio: {
        type: Number,
        default: 0
    },
    montoFinal: {
        type: Number,
        default: null
    }
}, { timestamps: true });

module.exports = mongoose.model('Sesion', sesionSchema);