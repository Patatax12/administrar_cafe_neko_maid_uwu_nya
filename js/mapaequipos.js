Sesion.exigir();

function textoEstado(estado) {
    const textos = {
        disponible: 'Disponible :D',
        ocupado: 'Ocupado UnU'
    };
    return textos[estado] || estado;
}

function claseEstado(estado) {
    return 'estado-' + String(estado).replace(/\s+/g, '-');
}

document.addEventListener('alpine:init', () => {
    Alpine.data('mapa', () => ({
        computadores: [],
        clientes: [],
        activas: [],
        filtro: '',
        equipoElegido: null,
        clienteElegido: '',
        error: '',

        async init() {
            await this.cargar();
        },

        async cargar() {
            try {
                const [computadores, clientes, activas] = await Promise.all([
                    ComputadoresAPI.listar(),
                    ClientesAPI.listar(),
                    SesionesAPI.activas()
                ]);
                this.computadores = computadores;
                this.clientes = clientes;
                this.activas = activas;
            } catch (e) {
                this.error = e.message;
            }
        },

        visibles() {
            if (this.filtro === '') return this.computadores;
            return this.computadores.filter(pc => pc.estado === this.filtro);
        },

        detalle(pc) {
            const s = this.activas.find(s => s.computador && s.computador._id === pc._id);
            if (s) return formato.cliente(s.cliente) + ' · ' + formato.minutosDesde(s.horaInicio) + ' min';
            return formato.dinero(pc.precioPorHora) + ' / hora';
        },

        clickEquipo(pc) {
            this.error = '';
            if (pc.estado !== 'disponible') {
                this.error = formato.pc(pc) + ' está ocupado. Finaliza su sesión en "Registro de Sesión".';
                return;
            }
            this.equipoElegido = pc;
            this.clienteElegido = '';
        },

        async iniciarSesion() {
            if (this.clienteElegido === '') {
                this.error = 'Elige un cliente para iniciar la sesión.';
                return;
            }
            try {
                await SesionesAPI.iniciar(this.clienteElegido, this.equipoElegido._id);
                this.equipoElegido = null;
                this.error = '';
                await this.cargar();
            } catch (e) {
                this.error = e.message;
            }
        },

        cancelar() {
            this.equipoElegido = null;
            this.error = '';
        }
    }));
});