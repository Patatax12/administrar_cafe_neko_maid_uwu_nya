const service = require('../services/AuthService');

class AuthController {
    async login(req, res, next) {
        try {
            const { nombreUsuario, contrasena } = req.body;

            const resultado = await service.login(
                nombreUsuario,
                contrasena
            );

            res.json(resultado);
        } catch (error) {
            next(error);
        }
    }
}

module.exports = new AuthController();