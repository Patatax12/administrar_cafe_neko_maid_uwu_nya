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
        throw new Error('Sesión no encontrada');
    }

    return sesion;
}

    async activas() {
        return sesionRepo.findActivas();
    }

    async iniciar(data) {
        const cliente = await clienteRepo.findById(data.cliente);
        if (!cliente) throw new Error('Cliente no encontrado');

        const computador = await computadorRepo.findById(data.computador);
        if (!computador) throw new Error('Computador no encontrado');

        if (computador.estado !== 'disponible') {
            throw new Error('El computador ya está ocupado');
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

        if (!sesion) throw new Error('Sesión no encontrada');
        if (sesion.horaFin) throw new Error('La sesión ya está finalizada');

        const duracion = Number(data.duracionMin);
        const servicios = Number(data.costoServicio ?? 0);

        if (!Number.isFinite(duracion) || duracion <= 0) {
            throw new Error('La duración debe ser mayor a cero');
        }

        if (!Number.isFinite(servicios) || servicios < 0) {
            throw new Error('El costo de servicios no puede ser negativo');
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
        if (!sesion) throw new Error('Sesión no encontrada');

        if (!sesion.horaFin) {
            await computadorRepo.update(sesion.computador._id, {
                estado: 'disponible'
            });
        }

        return sesionRepo.delete(id);
}

}
module.exports = new SesionService();
