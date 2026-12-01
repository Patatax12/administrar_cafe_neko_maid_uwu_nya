const Usuario = require('../models/Usuario');

class UsuarioRepository {
    findAll() {
        return Usuario.find().select('-contrasena');
    }

    findById(id) {
        return Usuario.findById(id).select('-contrasena');
    }

    findByUsername(nombreUsuario) {
        return Usuario.findOne({ nombreUsuario });
    }

    create(data) {
        return Usuario.create(data);
    }

    update(id, data) {
        return Usuario.findByIdAndUpdate(id, data, {
            new: true,
            runValidators: true
        }).select('-contrasena');
    }

    delete(id) {
        return Usuario.findByIdAndDelete(id);
    }
}

module.exports = new UsuarioRepository();