document.addEventListener('alpine:init', () => {
    Alpine.data('loginApp', () => ({
        usuario: '',
        contrasena: '',
        aviso: '',
        cargando: false,

        init() {
            if (sessionStorage.getItem('token')) {
                location.href = Sesion.esAdmin() ? RUTA_ADMIN : RUTA_INICIO;
            }
        },

        async ingresar() {
            this.aviso = '';

            if (this.usuario.trim() === '' || this.contrasena === '') {
                this.aviso = 'Oye yapo como no vai a poner nada.';
                return;
            }

            this.cargando = true;
            try {
                const datos = await AuthAPI.login(this.usuario.trim(), this.contrasena);
                Sesion.guardar(datos.token, datos.usuario);
                location.href = datos.usuario.rol === 'admin' ? RUTA_ADMIN : RUTA_INICIO;
            } catch (error) {
                this.aviso = error.message === 'Credenciales incorrectas'
                    ? 'ta mala la custion ermano.'
                    : 'No se pudo conectar con el servidor.';
            } finally {
                this.cargando = false;
            }
        }
    }));
});