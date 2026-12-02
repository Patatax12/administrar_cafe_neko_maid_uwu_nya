const repository = require('../repositories/ComputadorRepository');

class ComputadorService {
    async listar() {
        return repository.findAll();
    }

    async obtener(id) {
        const computador = await repository.findById(id);
        if (!computador) {
            const error = new Error('Computador no encontrado');
            error.status = 404;
            throw error;
        }
        return computador;
    }

    async crear(data) {
        if (!Number.isInteger(Number(data.numero))) {
            const error = new Error('El número del computador debe ser válido');
            error.status = 400;
            throw error;
        }

        return repository.create({
            numero: Number(data.numero),
            precioPorHora: Number(data.precioPorHora ?? 1000)
        });
    }

    async actualizar(id, data) {
        const computador = await repository.update(id, data);
        if (!computador) {
            const error = new Error('Computador no encontrado');
            error.status = 404;
            throw error;
        }
        return computador;
    }

    async eliminar(id) {
        const computador = await repository.delete(id);
        if (!computador) {
            const error = new Error('Computador no encontrado');
            error.status = 404;
            throw error;
        }
        return computador;
    }
}

module.exports = new ComputadorService();