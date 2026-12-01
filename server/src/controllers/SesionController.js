const service = require('../services/SesionService');

class SesionController {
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

    async activas(req, res, next) {
        try {
            res.json(await service.activas());
        } catch (error) {
            next(error);
        }
    }

    async iniciar(req, res, next) {
        try {
            const sesion = await service.iniciar(req.body);
            res.status(201).json(sesion);
        } catch (error) {
            next(error);
        }
    }

    async finalizar(req, res, next) {
        try {
            const sesion = await service.finalizar(
                req.params.id,
                req.body
            );
            res.json(sesion);
        } catch (error) {
            next(error);
        }
    }

    async eliminar(req, res, next) {
        try {
            await service.eliminar(req.params.id);
            res.json({ mensaje: 'Sesión eliminada correctamente' });
        } catch (error) {
            next(error);
        }
    }
}

module.exports = new SesionController();