const mongoose = require('mongoose');

const computadorSchema = new mongoose.Schema({
    numero: {
        type: Number,
        required: true,
        unique: true
    },
    estado: {
        type: String,
        enum: ['disponible', 'ocupado'],
        default: 'disponible'
    },
    precioPorHora: {
        type: Number,
        default: 1000,
        min: 0
    }
}, { timestamps: true });

module.exports = mongoose.model('Computador', computadorSchema);