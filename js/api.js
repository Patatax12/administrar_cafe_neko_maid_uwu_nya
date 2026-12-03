async function api(ruta, metodo = 'GET', datos = null) {
    const opciones = { method: metodo, headers: { 'Content-Type': 'application/json' } };
    const token = sessionStorage.getItem('token');
    if (token) opciones.headers.Authorization = 'Bearer ' + token;
    if (datos) opciones.body = JSON.stringify(datos);

    const respuesta = await fetch(API_URL + ruta, opciones);
    const json = await respuesta.json().catch(() => ({}));

    if (respuesta.status === 401 && token) {
        sessionStorage.clear();
        window.location.href = location.pathname.includes('/paginas/') ? 'login.html' : 'paginas/login.html';
        return;
    }
    if (!respuesta.ok) throw new Error(json.mensaje || json.error || 'Error ' + respuesta.status);
    return json;
}


const AuthAPI = {
    login: (nombreUsuario, contrasena) => api('/auth/login', 'POST', { nombreUsuario, contrasena })
};

const ClientesAPI = {
    listar: () => api('/clientes'),
    obtener: (id) => api('/clientes/' + id),
    crear: (datos) => api('/clientes', 'POST', datos),
    actualizar: (id, datos) => api('/clientes/' + id, 'PUT', datos),
    eliminar: (id) => api('/clientes/' + id, 'DELETE')
};

const ComputadoresAPI = {
    listar: () => api('/computadores'),
    obtener: (id) => api('/computadores/' + id),
    crear: (datos) => api('/computadores', 'POST', datos),
    actualizar: (id, datos) => api('/computadores/' + id, 'PUT', datos),
    eliminar: (id) => api('/computadores/' + id, 'DELETE')
};

const SesionesAPI = {
    listar: () => api('/sesiones'),
    activas: () => api('/sesiones/activas'),
    obtener: (id) => api('/sesiones/' + id),
    iniciar: (clienteId, computadorId) => api('/sesiones', 'POST', { cliente: clienteId, computador: computadorId }),
    finalizar: (id, duracionMin, costoServicio = 0) => api('/sesiones/' + id + '/finalizar', 'PUT', { duracionMin, costoServicio }),
    eliminar: (id) => api('/sesiones/' + id, 'DELETE')
};

const UsuariosAPI = {
    listar: () => api('/usuarios'),
    obtener: (id) => api('/usuarios/' + id),
    crear: (datos) => api('/usuarios', 'POST', datos),
    actualizar: (id, datos) => api('/usuarios/' + id, 'PUT', datos),
    eliminar: (id) => api('/usuarios/' + id, 'DELETE')
};


const EN_PAGINAS = location.pathname.includes('/paginas/');
const RUTA_LOGIN = EN_PAGINAS ? 'login.html' : 'paginas/login.html';
const RUTA_INICIO = EN_PAGINAS ? '../index.html' : 'index.html';
const RUTA_ADMIN = EN_PAGINAS ? 'inicio_admin.html' : 'paginas/inicio_admin.html';

const Sesion = {
    guardar(token, usuario) {
        sessionStorage.setItem('token', token);
        sessionStorage.setItem('usuario', JSON.stringify(usuario));
    },
    usuario() {
        try { return JSON.parse(sessionStorage.getItem('usuario')); }
        catch { return null; }
    },
    esAdmin() {
        const u = this.usuario();
        return !!u && u.rol === 'admin';
    },
    // Se llama al inicio de cada página protegida
    exigir(soloAdmin = false) {
        if (!sessionStorage.getItem('token')) {
            location.href = RUTA_LOGIN;
            return false;
        }
        if (soloAdmin && !this.esAdmin()) {
            alert('Esta sección es solo para administradores.');
            location.href = RUTA_INICIO;
            return false;
        }
        return true;
    },
    cerrar() {
        sessionStorage.clear();
        location.href = RUTA_LOGIN;
    }
};

const formato = {
    hora: (f) => f ? new Date(f).toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' }) : '-',
    fecha: (f) => f ? new Date(f).toLocaleDateString('es-CL') : '-',
    // yyyy-mm-dd en hora local, para comparar con <input type="date">
    fechaInput(f) {
        const d = new Date(f);
        return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    },
    dinero: (v) => (v === null || v === undefined) ? '-' : '$' + Number(v).toLocaleString('es-CL'),
    pc: (c) => c ? 'PC-' + String(c.numero).padStart(2, '0') : '(eliminado)',
    cliente: (c) => c ? c.nombre : '(eliminado)',
    minutosDesde: (f) => Math.max(0, Math.floor((Date.now() - new Date(f).getTime()) / 60000))
};

document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.cerrar-sesion').forEach((a) => {
        a.addEventListener('click', (e) => { e.preventDefault(); Sesion.cerrar(); });
    });
});