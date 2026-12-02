const sesionRepo = require('../repositories/SesionRepository');
const clienteRepo = require('../repositories/ClienteRepository');
const computadorRepo = require('../repositories/ComputadorRepository');

class SesionService {
    async listar() {
        return sesionRepo.findAll();
    }

    async obtener(id) {
        const sesion = await sesionRepo.findById(id);
        if (!sesion) {
            const error = new Error('Sesión no encontrada');
            error.status = 404;
            throw error;
        }
        return sesion;
    }

    async activas() {
        return sesionRepo.findActivas();
    }

    async iniciar(data) {
        const cliente = await clienteRepo.findById(data.cliente);
        if (!cliente) {
            const error = new Error('Cliente no encontrado');
            error.status = 404;
            throw error;
        }

        const computador = await computadorRepo.findById(data.computador);
        if (!computador) {
            const error = new Error('Computador no encontrado');
            error.status = 404;
            throw error;
        }

        if (computador.estado !== 'disponible') {
            const error = new Error('El computador ya está ocupado');
            error.status = 400;
            throw error;
        }

        computador.estado = 'ocupado';
        await computador.save();

        return sesionRepo.create({
            cliente: cliente._id,
            computador: computador._id,
            precioHora: computador.precioPorHora
        });
    }

    async finalizar(id, data) {
        const sesion = await sesionRepo.findById(id);

        if (!sesion) {
            const error = new Error('Sesión no encontrada');
            error.status = 404;
            throw error;
        }
        if (sesion.horaFin) {
            const error = new Error('La sesión ya está finalizada');
            error.status = 400;
            throw error;
        }

        const duracion = Number(data.duracionMin);
        const servicios = Number(data.costoServicio ?? 0);

        if (!Number.isFinite(duracion) || duracion <= 0) {
            const error = new Error('La duración debe ser mayor a cero');
            error.status = 400;
            throw error;
        }

        if (!Number.isFinite(servicios) || servicios < 0) {
            const error = new Error('El costo de servicios no puede ser negativo');
            error.status = 400;
            throw error;
        }

        sesion.horaFin = new Date();
        sesion.duracionMin = duracion;
        sesion.costoServicio = servicios;
        sesion.montoFinal = Math.round(
            (duracion / 60) * sesion.precioHora + servicios
        );

        await sesion.save();

        await computadorRepo.update(sesion.computador._id, {
            estado: 'disponible'
        });

        return sesionRepo.findById(id);
    }

    async eliminar(id) {
        const sesion = await sesionRepo.findById(id);
        if (!sesion) {
            const error = new Error('Sesión no encontrada');
            error.status = 404;
            throw error;
        }

        if (!sesion.horaFin) {
            await computadorRepo.update(sesion.computador._id, {
                estado: 'disponible'
            });
        }

        return sesionRepo.delete(id);
    }
}

module.exports = new SesionService();