Sesion.exigir(true);

document.addEventListener('alpine:init', () => {
    Alpine.data('panelAdmin', () => ({
        disponibles: '-',
        ocupados: '-',
        cuentas: '-',
        servidorOnline: null,

        async init() {
            try {
                const r = await fetch(API_HOST + '/');
                this.servidorOnline = r.ok;
            } catch {
                this.servidorOnline = false;
            }

            try {
                const [computadores, usuarios] = await Promise.all([
                    ComputadoresAPI.listar(),
                    UsuariosAPI.listar()
                ]);
                this.disponibles = computadores.filter(pc => pc.estado === 'disponible').length;
                this.ocupados = computadores.filter(pc => pc.estado === 'ocupado').length;
                this.cuentas = usuarios.length;
            } catch (e) {
                console.error(e);
            }
        },

        textoServidor() {
            if (this.servidorOnline === null) return '...';
            return this.servidorOnline ? 'Online' : 'Offline';
        }
    }));
});