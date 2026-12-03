Sesion.exigir();

function valorordenar(s, campo) {
    if (campo === 'cliente') return formato.cliente(s.cliente).toLowerCase();
    if (campo === 'computador') return s.computador ? s.computador.numero : 0;
    if (campo === 'fecha' || campo === 'horaInicio') return new Date(s.horaInicio).getTime();
    return s[campo] ?? -1;
}

document.addEventListener('alpine:init', () => {
    Alpine.data('historialApp', () => ({
        listaclientes: [],
        listacomp: [],
        listasesiones: [],
        filtFecha: '',
        filtComp: '',
        filtCliente: '',
        ordenCampo: '',
        ordenAsc: true,
        error: '',

        async init() {
            await this.cargar();
        },

        async cargar() {
            try {
                const [sesiones, clientes, computadores] = await Promise.all([
                    SesionesAPI.listar(),
                    ClientesAPI.listar(),
                    ComputadoresAPI.listar()
                ]);
                this.listasesiones = sesiones;
                this.listaclientes = clientes;
                this.listacomp = computadores;
            } catch (e) {
                this.error = e.message;
            }
        },

        filtradas() {
            let resultado = this.listasesiones.filter((s) => {
                if (this.filtFecha && formato.fechaInput(s.horaInicio) !== this.filtFecha) return false;
                if (this.filtComp && (!s.computador || s.computador._id !== this.filtComp)) return false;
                if (this.filtCliente && (!s.cliente || s.cliente._id !== this.filtCliente)) return false;
                return true;
            });

            if (this.ordenCampo) {
                const campo = this.ordenCampo;
                const signo = this.ordenAsc ? 1 : -1;
                resultado = [...resultado].sort((a, b) => {
                    const va = valorordenar(a, campo);
                    const vb = valorordenar(b, campo);
                    return va > vb ? signo : va < vb ? -signo : 0;
                });
            }
            return resultado;
        },

        ordenarPor(campo) {
            if (this.ordenCampo === campo) {
                this.ordenAsc = !this.ordenAsc;
            } else {
                this.ordenCampo = campo;
                this.ordenAsc = true;
            }
        },

        flecha(campo) {
            if (this.ordenCampo !== campo) return '';
            return this.ordenAsc ? ' ▲' : ' ▼';
        },

        limpiar() {
            this.filtFecha = '';
            this.filtComp = '';
            this.filtCliente = '';
        },

        async eliminar(s) {
            const texto = s.horaFin
                ? '¿Eliminar del historial la sesión de ' + formato.cliente(s.cliente) + '?'
                : 'Esta sesión sigue ACTIVA. Si la eliminas, el computador quedará disponible. ¿Continuar?';
            if (!confirm(texto)) return;
            try {
                await SesionesAPI.eliminar(s._id);
                await this.cargar();
            } catch (e) {
                this.error = e.message;
            }
        }
    }));
});