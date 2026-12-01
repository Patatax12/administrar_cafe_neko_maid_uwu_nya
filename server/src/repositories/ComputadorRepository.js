const Computador = require('../models/Computador');

class ComputadorRepository {
    findAll() {
        return Computador.find().sort({ numero: 1 });
    }

    findById(id) {
        return Computador.findById(id);
    }

    create(data) {
        return Computador.create(data);
    }

    update(id, data) {
        return Computador.findByIdAndUpdate(id, data, {
            new: true,
            runValidators: true
        });
    }

    delete(id) {
        return Computador.findByIdAndDelete(id);
    }
}

module.exports = new ComputadorRepository();