Sesion.exigir(true);

document.addEventListener('alpine:init', () => {
    Alpine.data('gestionPCs', () => ({
        computadoras: [],
        activas: [],
        nuevoNumero: '',
        nuevoPrecio: 1000,
        error: '',
        mensaje: '',

        async init() {
            await this.cargar();
        },

        async cargar() {
            try {
                const [computadoras, activas] = await Promise.all([
                    ComputadoresAPI.listar(),
                    SesionesAPI.activas()
                ]);
                this.computadoras = computadoras;
                this.activas = activas;
            } catch (e) {
                this.error = e.message;
            }
        },

        sesionDe(pc) {
            return this.activas.find(s => s.computador && s.computador._id === pc._id) || null;
        },

        usuarioActual(pc) {
            const s = this.sesionDe(pc);
            return s ? formato.cliente(s.cliente) : '-';
        },

        tiempo(pc) {
            const s = this.sesionDe(pc);
            return s ? formato.minutosDesde(s.horaInicio) + ' min' : '-';
        },

        async crear() {
            this.error = '';
            this.mensaje = '';
            const numero = Number(this.nuevoNumero);
            const precio = Number(this.nuevoPrecio);

            if (!Number.isInteger(numero) || numero <= 0) {
                this.error = 'El número del equipo debe ser un entero mayor a 0.';
                return;
            }
            if (isNaN(precio) || precio < 0) {
                this.error = 'El precio por hora no puede ser negativo.';
                return;
            }
            if (this.computadoras.some(pc => pc.numero === numero)) {
                this.error = 'Ya existe el equipo ' + formato.pc({ numero }) + '.';
                return;
            }

            try {
                await ComputadoresAPI.crear({ numero, precioPorHora: precio });
                this.mensaje = 'Equipo creado uwu';
                this.nuevoNumero = '';
                this.nuevoPrecio = 1000;
                await this.cargar();
            } catch (e) {
                this.error = e.message;
            }
        },

        async editar(pc) {
            this.error = '';
            const valor = prompt('Nuevo precio por hora para ' + formato.pc(pc) + ':', pc.precioPorHora);
            if (valor === null) return;
            const precio = Number(valor);
            if (isNaN(precio) || precio < 0) {
                this.error = 'El precio debe ser un número desde 0.';
                return;
            }
            try {
                await ComputadoresAPI.actualizar(pc._id, { precioPorHora: precio });
                this.mensaje = 'Precio actualizado.';
                await this.cargar();
            } catch (e) {
                this.error = e.message;
            }
        },
        
        async liberar(pc) {
            const s = this.sesionDe(pc);
            if (!s) return;
            if (!confirm('¿Confirmas finalizar la nekosesión del equipo ' + formato.pc(pc) + '?')) return;
            try {
                const fin = await SesionesAPI.finalizar(s._id, Math.max(1, formato.minutosDesde(s.horaInicio)), 0);
                this.mensaje = 'Sesión finalizada. Total cobrado: ' + formato.dinero(fin.montoFinal);
                await this.cargar();
            } catch (e) {
                this.error = e.message;
            }
        },

        async eliminar(pc) {
            this.error = '';
            if (pc.estado === 'ocupado') {
                this.error = 'No puedes eliminar un equipo ocupado. Libéralo primero.';
                return;
            }
            if (!confirm('¿Eliminar el equipo ' + formato.pc(pc) + '?')) return;
            try {
                await ComputadoresAPI.eliminar(pc._id);
                this.mensaje = 'Equipo eliminado.';
                await this.cargar();
            } catch (e) {
                this.error = e.message;
            }
        }
    }));
});