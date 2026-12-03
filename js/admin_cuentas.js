Sesion.exigir(true);

document.addEventListener('alpine:init', () => {
    Alpine.data('gestionCuentas', () => ({
        usuarios: [],
        busqueda: '',
        editandoId: null,
        nombreUsuario: '',
        contrasena: '',
        rol: 'encargado',
        error: '',
        mensaje: '',

        async init() {
            await this.cargar();
        },

        async cargar() {
            try {
                this.usuarios = await UsuariosAPI.listar();
            } catch (e) {
                this.error = e.message;
            }
        },

        filtrados() {
            const t = this.busqueda.trim().toLowerCase();
            return this.usuarios.filter(u => u.nombreUsuario.includes(t));
        },

        esYo(u) {
            const yo = Sesion.usuario();
            return !!yo && yo.id === u._id;
        },

        textoRol(rol) {
            return rol === 'admin' ? 'NekoAdmin' : 'NekoEncargado';
        },

        async guardar() {
            this.error = '';
            this.mensaje = '';
            const nombre = this.nombreUsuario.trim();

            if (nombre.length < 3) {
                this.error = 'El nombre de usuario debe tener al menos 3 caracteres.';
                return;
            }

            if (!this.editandoId && this.contrasena.length < 4) {
                this.error = 'La contraseña debe tener al menos 4 caracteres.';
                return;
            }
            if (this.editandoId && this.contrasena !== '' && this.contrasena.length < 4) {
                this.error = 'La nueva contraseña debe tener al menos 4 caracteres.';
                return;
            }

            const datos = { nombreUsuario: nombre, rol: this.rol };
            if (this.contrasena !== '') datos.contrasena = this.contrasena;

            try {
                if (this.editandoId) {
                    await UsuariosAPI.actualizar(this.editandoId, datos);
                    this.mensaje = 'NekoCuenta actualizada uwu';
                } else {
                    await UsuariosAPI.crear(datos);
                    this.mensaje = '¡NekoCuenta creada exitosamente uwu!';
                }
                this.cancelar();
                await this.cargar();
            } catch (e) {
                this.error = e.message;
            }
        },

        editar(u) {
            this.editandoId = u._id;
            this.nombreUsuario = u.nombreUsuario;
            this.rol = u.rol;
            this.contrasena = '';
            this.error = '';
            this.mensaje = '';
        },

        cancelar() {
            this.editandoId = null;
            this.nombreUsuario = '';
            this.contrasena = '';
            this.rol = 'encargado';
        },

        async eliminar(u) {
            if (this.esYo(u)) {
                this.error = 'No puedes eliminar tu propia cuenta mientras la usas.';
                return;
            }
            if (!confirm('¿Eliminar la cuenta "' + u.nombreUsuario + '"?')) return;
            try {
                await UsuariosAPI.eliminar(u._id);
                this.mensaje = 'NekoCuenta eliminada.';
                await this.cargar();
            } catch (e) {
                this.error = e.message;
            }
        }
    }));
});