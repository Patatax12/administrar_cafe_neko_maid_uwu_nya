const service = require('../services/ComputadorService');

class ComputadorController {
    async listar(req, res, next) {
        try {
            res.json(await service.listar());
        } catch (error) {
            next(error);
        }
    }

    async obtener(req, res, next) {
        try {
            res.json(await service.obtener(req.params.id));
        } catch (error) {
            next(error);
        }
    }

    async crear(req, res, next) {
        try {
            const computador = await service.crear(req.body);
            res.status(201).json(computador);
        } catch (error) {
            next(error);
        }
    }

    async actualizar(req, res, next) {
        try {
            res.json(await service.actualizar(req.params.id, req.body));
        } catch (error) {
            next(error);
        }
    }

    async eliminar(req, res, next) {
        try {
            await service.eliminar(req.params.id);
            res.json({ mensaje: 'Computador eliminado correctamente' });
        } catch (error) {
            next(error);
        }
    }
}

module.exports = new ComputadorController();