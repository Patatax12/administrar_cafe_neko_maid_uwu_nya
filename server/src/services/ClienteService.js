const repository = require('../repositories/ClienteRepository');

class ClienteService {
    async listar() {
        return repository.findAll();
    }

    async obtener(id) {
        const cliente = await repository.findById(id);
        if (!cliente) {
            const error = new Error('NekoCliente no encontrado');
            error.status = 404;
            throw error;
        }
        return cliente;
    }

    async crear(data) {
        if (!data.nombre || !data.nombre.trim()) {
            const error = new Error('El nekonombre es obligatorio');
            error.status = 400;
            throw error;
        }

        return repository.create({ nombre: data.nombre.trim() });
    }

    async actualizar(id, data) {
        if (data.nombre !== undefined && !data.nombre.trim()) {
            const error = new Error('El nekonombre no puede estar vacío');
            error.status = 400;
            throw error;
        }

        const cliente = await repository.update(id, data);
        if (!cliente) {
            const error = new Error('NekoCliente no encontrado');
            error.status = 404;
            throw error;
        }
        return cliente;
    }

    async eliminar(id) {
        const cliente = await repository.delete(id);
        if (!cliente) {
            const error = new Error('NekoCliente no encontrado');
            error.status = 404;
            throw error;
        }
        return cliente;
    }
}

module.exports = new ClienteService();