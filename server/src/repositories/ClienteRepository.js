const Cliente = require('../models/Cliente');

class ClienteRepository {
    findAll() {
        return Cliente.find();
    }

    findById(id) {
        return Cliente.findById(id);
    }

    create(data) {
        return Cliente.create(data);
    }

    update(id, data) {
        return Cliente.findByIdAndUpdate(id, data, {
            new: true,
            runValidators: true
        });
    }

    delete(id) {
        return Cliente.findByIdAndDelete(id);
    }
}

module.exports = new ClienteRepository();