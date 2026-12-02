const bcrypt = require('bcryptjs');
const repository = require('../repositories/UsuarioRepository');

class UsuarioService {
    async listar() {
        return repository.findAll();
    }

    async obtener(id) {
        const usuario = await repository.findById(id);
        if (!usuario) {
            const error = new Error('NekoUsuario no encontrado');
            error.status = 404;
            throw error;
        }
        return usuario;
    }

    async crear(data) {
        if (!data.nombreUsuario || !data.nombreUsuario.trim()) {
            const error = new Error('El nombre del nekousuario es obligatorio');
            error.status = 400;
            throw error;
        }

        if (!data.contrasena || data.contrasena.length < 4) {
            const error = new Error('La contraseña debe tener al menos 4 caracteres');
            error.status = 400;
            throw error;
        }

        const nombreNormalizado = data.nombreUsuario.toLowerCase().trim();
        const existente = await repository.findByUsername(nombreNormalizado);
        if (existente) {
            const error = new Error('El nombre de este nekousuario ya está en uso');
            error.status = 409;
            throw error;
        }

        if (data.rol && !['nekoadmin', 'nekoencargado'].includes(data.rol)) {
            const error = new Error('Rol inválido');
            error.status = 400;
            throw error;
        }

        const contrasenaHash = await bcrypt.hash(data.contrasena, 10);

        const creado = await repository.create({
            nombreUsuario: nombreNormalizado,
            contrasena: contrasenaHash,
            rol: data.rol || 'nekoencargado'
        });

        return {
            _id: creado._id,
            nombreUsuario: creado.nombreUsuario,
            rol: creado.rol,
            createdAt: creado.createdAt,
            updatedAt: creado.updatedAt
        };
    }

    async actualizar(id, data) {
        const actualizacion = {};

        if (data.nombreUsuario !== undefined) {
            if (!data.nombreUsuario.trim()) {
                const error = new Error('El nombre del nekousuario no puede estar vacío');
                error.status = 400;
                throw error;
            }
            actualizacion.nombreUsuario = data.nombreUsuario.toLowerCase().trim();
        }

        if (data.rol !== undefined) {
            if (!['nekoadmin', 'nekoencargado'].includes(data.rol)) {
                const error = new Error('Rol inválido');
                error.status = 400;
                throw error;
            }
            actualizacion.rol = data.rol;
        }

        if (data.contrasena !== undefined && data.contrasena !== '') {
            if (data.contrasena.length < 4) {
                const error = new Error('La contraseña debe tener al menos 4 caracteres');
                error.status = 400;
                throw error;
            }
            actualizacion.contrasena = await bcrypt.hash(data.contrasena, 10);
        }

        const usuario = await repository.update(id, actualizacion);
        if (!usuario) {
            const error = new Error('Usuario no encontrado');
            error.status = 404;
            throw error;
        }

        return usuario;
    }

    async eliminar(id) {
        const usuario = await repository.delete(id);
        if (!usuario) {
            const error = new Error('NekoUsuario no encontrado');
            error.status = 404;
            throw error;
        }
        return usuario;
    }
}

module.exports = new UsuarioService();