const Sesion = require('../models/Sesion');

class SesionRepository {
    findAll() {
        return Sesion.find()
            .populate('cliente', 'nombre')
            .populate('computador', 'numero')
            .sort({ fecha: -1 });
    }

    findById(id) {
        return Sesion.findById(id)
            .populate('cliente', 'nombre')
            .populate('computador', 'numero');
    }

    findActivas() {
        return Sesion.find({ horaFin: null })
            .populate('cliente', 'nombre')
            .populate('computador', 'numero');
    }

    create(data) {
        return Sesion.create(data);
    }

    update(id, data) {
        return Sesion.findByIdAndUpdate(id, data, {
            new: true,
            runValidators: true
        });
    }

    delete(id) {
        return Sesion.findByIdAndDelete(id);
    }
}

module.exports = new SesionRepository();