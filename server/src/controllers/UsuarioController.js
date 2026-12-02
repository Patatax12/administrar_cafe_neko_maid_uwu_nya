const service = require('../services/UsuarioService');

class UsuarioController {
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
            const usuario = await service.crear(req.body);
            res.status(201).json(usuario);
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
            res.json({ mensaje: 'NekoUsuario eliminado correctamente' });
        } catch (error) {
            next(error);
        }
    }
}

module.exports = new UsuarioController();