const repository = require('../repositories/ClienteRepository');

class ClienteService {
    async listar() {
        return repository.findAll();
    }

    async obtener(id) {
        const cliente = await repository.findById(id);
        if (!cliente) throw new Error('Cliente no encontrado');
        return cliente;
    }

    async crear(data) {
        if (!data.nombre || !data.nombre.trim()) {
            throw new Error('El nombre es obligatorio');
        }

        return repository.create({ nombre: data.nombre.trim() });
    }

    async actualizar(id, data) {
        const cliente = await repository.update(id, data);
        if (!cliente) throw new Error('Cliente no encontrado');
        return cliente;
    }

    async eliminar(id) {
        const cliente = await repository.delete(id);
        if (!cliente) throw new Error('Cliente no encontrado');
        return cliente;
    }
}

module.exports = new ClienteService();