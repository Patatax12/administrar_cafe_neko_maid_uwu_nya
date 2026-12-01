const repository = require('../repositories/ComputadorRepository');

class ComputadorService {
    async listar() {
        return repository.findAll();
    }

    async obtener(id) {
        const computador = await repository.findById(id);
        if (!computador) throw new Error('Computador no encontrado');
        return computador;
    }

    async crear(data) {
        if (!Number.isInteger(Number(data.numero))) {
            throw new Error('El número del computador debe ser válido');
        }

        return repository.create({
            numero: Number(data.numero),
            precioPorHora: Number(data.precioPorHora ?? 1000)
        });
    }

    async actualizar(id, data) {
        const computador = await repository.update(id, data);
        if (!computador) throw new Error('Computador no encontrado');
        return computador;
    }

    async eliminar(id) {
        const computador = await repository.delete(id);
        if (!computador) throw new Error('Computador no encontrado');
        return computador;
    }
}

module.exports = new ComputadorService();