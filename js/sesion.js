Sesion.exigir();

document.addEventListener('alpine:init', () => {
    Alpine.data('sesionApp', () => ({
        clientes: [],
        computadores: [],
        activas: [],
        clienteElegido: '',
        compElegido: '',
        error: '',
        boletaTexto: '',

        async init() {
            await this.cargar();
        },

        async cargar() {
            try {
                const [clientes, computadores, activas] = await Promise.all([
                    ClientesAPI.listar(),
                    ComputadoresAPI.listar(),
                    SesionesAPI.activas()
                ]);
                this.clientes = clientes;
                this.computadores = computadores;
                this.activas = activas;
            } catch (e) {
                this.error = e.message;
            }
        },

        disponibles() {
            return this.computadores.filter(pc => pc.estado === 'disponible');
        },

        async iniciarsesion() {
            this.error = '';

            if (this.clienteElegido === '') {
                this.error = 'Debes seleccionar un cliente.';
                return;
            }
            if (this.compElegido === '') {
                this.error = 'Debes seleccionar un computador.';
                return;
            }

            try {
                await SesionesAPI.iniciar(this.clienteElegido, this.compElegido);
                this.clienteElegido = '';
                this.compElegido = '';
                await this.cargar();
            } catch (e) {
                this.error = e.message;
            }
        },

        async finalizarsesion(s) {
            this.error = '';
            const nombre = formato.cliente(s.cliente);

            if (!confirm('¿Finalizar la sesión de ' + nombre + '?')) return;

            // Se sugiere la duración real transcurrida (mínimo 1 minuto)
            const sugerida = Math.max(1, formato.minutosDesde(s.horaInicio));
            let duracion = prompt('Duración de la sesión en minutos:', String(sugerida));
            if (duracion === null) return;
            duracion = Number(duracion);
            if (isNaN(duracion) || duracion <= 0) {
                this.error = 'La duración debe ser un número mayor a 0.';
                return;
            }

            let servicios = prompt('Costo fijo por servicios (0 si no aplica):', '0');
            if (servicios === null) return;
            servicios = Number(servicios);
            if (isNaN(servicios) || servicios < 0) {
                this.error = 'El costo de servicios debe ser un número desde 0.';
                return;
            }

            try {
                const finalizada = await SesionesAPI.finalizar(s._id, duracion, servicios);
                this.mostrarboleta(finalizada);
                await this.cargar();
            } catch (e) {
                this.error = e.message;
            }
        },

        mostrarboleta(s) {
            const costouso = Math.round((s.duracionMin / 60) * s.precioHora);

            let texto = 'Cliente: ' + formato.cliente(s.cliente) + '\n';
            texto += 'Computador: ' + formato.pc(s.computador) + '\n';
            texto += 'Fecha: ' + formato.fecha(s.fecha) + '\n';
            texto += 'Inicio: ' + formato.hora(s.horaInicio) + '  |  Fin: ' + formato.hora(s.horaFin) + '\n';
            texto += 'Duración: ' + s.duracionMin + ' minutos\n';
            texto += 'Precio por hora: ' + formato.dinero(s.precioHora) + '\n';
            texto += 'Costo uso computador: ' + formato.dinero(costouso) + '\n';
            texto += 'Costo servicios: ' + formato.dinero(s.costoServicio) + '\n';
            texto += '------------------------\n';
            texto += 'TOTAL: ' + formato.dinero(s.montoFinal);

            this.boletaTexto = texto;
        }
    }));
});