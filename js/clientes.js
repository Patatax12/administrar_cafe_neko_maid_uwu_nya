Sesion.exigir();

document.addEventListener('alpine:init', () => {
    Alpine.data('clientesApp', () => ({
        clientes: [],
        busqueda: '',
        nombre: '',
        editandoId: null,
        error: '',
        mensaje: '',

        async init() {
            await this.cargar();
        },

        async cargar() {
            try {
                this.clientes = await ClientesAPI.listar();
            } catch (e) {
                this.error = e.message;
            }
        },

        filtrados() {
            const texto = this.busqueda.trim().toLowerCase();
            if (!texto) return this.clientes;
            return this.clientes.filter(c => c.nombre.toLowerCase().includes(texto));
        },

        async guardar() {
            this.error = '';
            this.mensaje = '';

            const nombre = this.nombre.trim();
            if (nombre.length < 2) {
                this.error = 'El nombre debe tener al menos 2 caracteres.';
                return;
            }

            try {
                if (this.editandoId) {
                    await ClientesAPI.actualizar(this.editandoId, { nombre });
                    this.mensaje = 'Cliente actualizado.';
                } else {
                    await ClientesAPI.crear({ nombre });
                    this.mensaje = 'Cliente registrado.';
                }
                this.cancelar();
                await this.cargar();
            } catch (e) {
                this.error = e.message;
            }
        },

        editar(cliente) {
            this.editandoId = cliente._id;
            this.nombre = cliente.nombre;
            this.error = '';
            this.mensaje = '';
        },

        cancelar() {
            this.editandoId = null;
            this.nombre = '';
        },

        async eliminar(cliente) {
            if (!confirm('¿Eliminar al cliente "' + cliente.nombre + '"?')) return;
            this.error = '';
            try {
                await ClientesAPI.eliminar(cliente._id);
                this.mensaje = 'Cliente eliminado.';
                await this.cargar();
            } catch (e) {
                this.error = e.message;
            }
        }
    }));
});