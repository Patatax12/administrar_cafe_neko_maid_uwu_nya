Sesion.exigir();

document.addEventListener('alpine:init', () => {
    Alpine.data('inicio', () => ({
        computadores: [],
        sesiones: [],
        totalRecaudado: 0,
        error: '',
        ahora: Date.now(),

        async init() {
            await this.cargar();
            setInterval(() => { this.ahora = Date.now(); }, 30000);
        },

        async cargar() {
            this.error = '';
            try {
                const [computadores, activas, todas] = await Promise.all([
                    ComputadoresAPI.listar(),
                    SesionesAPI.activas(),
                    SesionesAPI.listar()
                ]);

                this.computadores = computadores;
                this.sesiones = activas;

                const hoy = formato.fechaInput(new Date());
                this.totalRecaudado = todas
                    .filter(s => s.horaFin && formato.fechaInput(s.horaFin) === hoy)
                    .reduce((suma, s) => suma + (s.montoFinal || 0), 0);
            } catch (e) {
                this.error = e.message;
            }
        },

        disponibles() {
            return this.computadores.filter(pc => pc.estado === 'disponible').length;
        },

        ordenar(campo) {
            const valor = (s) => {
                if (campo === 'cliente') return formato.cliente(s.cliente).toLowerCase();
                if (campo === 'computador') return s.computador ? s.computador.numero : 0;
                return new Date(s.horaInicio).getTime();
            };
            this.sesiones.sort((a, b) => (valor(a) > valor(b) ? 1 : valor(a) < valor(b) ? -1 : 0));
        },

        minutos(s) {
            this.ahora;
            return formato.minutosDesde(s.horaInicio);
        }
    }));
});