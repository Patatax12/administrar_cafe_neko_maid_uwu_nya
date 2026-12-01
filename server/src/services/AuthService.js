const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const usuarioRepo = require('../repositories/UsuarioRepository');

class AuthService {
    async login(nombreUsuario, contrasena) {
        if (!nombreUsuario || !contrasena) {
   		 const error = new Error('Usuario y contraseña son obligatorios');
   		 error.status = 400;
    		throw error;
	    }

        const usuario = await usuarioRepo.findByUsername(
            nombreUsuario.toLowerCase().trim()
        );

        if (!usuario) {
            const error = new Error('Credenciales incorrectas');
            error.status = 401;
            throw error;
        }

        const coincide = await bcrypt.compare(
            contrasena,
            usuario.contrasena
        );

        if (!coincide) {
            const error = new Error('Credenciales incorrectas');
            error.status = 401;
            throw error;
        }


        const token = jwt.sign(
            {
                id: usuario._id,
                rol: usuario.rol
            },
            process.env.JWT_SECRET,
            { expiresIn: '8h' }
        );

        return {
            token,
            usuario: {
                id: usuario._id,
                nombreUsuario: usuario.nombreUsuario,
                rol: usuario.rol
            }
        };
    }
}

module.exports = new AuthService();
