// Dirección del backend Django. Se puede cambiar con un archivo .env:
//   VITE_API_URL=http://localhost:8000/api
const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000/api";

export const obtenerToken = () => localStorage.getItem("token");
export const guardarToken = (token) => localStorage.setItem("token", token);
export const borrarToken = () => localStorage.removeItem("token");

// Función base: agrega el token y convierte los errores en excepciones
async function peticion(ruta, opciones = {}) {
    const token = obtenerToken();

    const respuesta = await fetch(`${API_URL}${ruta}`, {
        ...opciones,
        headers: {
            "Content-Type": "application/json",
            ...(token && { Authorization: `Token ${token}` }),
        },
    });

    if (respuesta.status === 401) {
        borrarToken(); // token inválido o vencido
        throw new Error("Sesión expirada");
    }
    if (respuesta.status === 429) {
        throw new Error("Demasiados intentos. Espera un momento e inténtalo de nuevo.");
    }

    if (!respuesta.ok) {
        const datos = await respuesta.json().catch(() => ({}));
        const error = new Error(
            datos.non_field_errors?.[0] ?? datos.error ?? "Error al comunicarse con el servidor"
        );
        error.campos = datos; // errores por campo, ej. { username: ["Ese usuario ya existe."] }
        throw error;
    }

    return respuesta.status === 204 ? null : respuesta.json();
}

// --- Endpoints ---
export const login = (username, password) =>
    peticion("/login/", {
        method: "POST",
        body: JSON.stringify({ username, password }),
    });

export const obtenerPartidas = () => peticion("/partidas/");

export const crearPartida = (nombre) =>
    peticion("/partidas/", {
        method: "POST",
        body: JSON.stringify({ nombre }),
    });

export const obtenerTracker = (partidaId) =>
    peticion(`/partidas/${partidaId}/tracker/`);

// delta = +1 (clic izquierdo) o -1 (clic derecho)
export const ajustarItem = (partidaId, itemId, delta) =>
    peticion(`/partidas/${partidaId}/items/${itemId}/ajustar/`, {
        method: "POST",
        body: JSON.stringify({ delta }),
    });

// campo = "llaves" | "mapa" | "llave_jefe"
export const ajustarMazmorra = (partidaId, mazmorraId, campo, delta) =>
    peticion(`/partidas/${partidaId}/mazmorras/${mazmorraId}/ajustar/`, {
        method: "POST",
        body: JSON.stringify({ campo, delta }),
    });

// Guarda el cronómetro: segundos acumulados y si está en pausa.
// keepalive permite que la petición termine aunque se cierre la pestaña.
export const guardarTiempo = (partidaId, segundos, pausado, keepalive = false) =>
    peticion(`/partidas/${partidaId}/tiempo/`, {
        method: "POST",
        body: JSON.stringify({ segundos, pausado }),
        keepalive,
    });

// Marca la partida como terminada y guarda el tiempo final del cronómetro
export const terminarPartida = (partidaId, segundos) =>
    peticion(`/partidas/${partidaId}/terminar/`, {
        method: "POST",
        body: JSON.stringify({ segundos }),
    });

// Quita el estado de terminada (el cronómetro queda en pausa)
export const reabrirPartida = (partidaId) =>
    peticion(`/partidas/${partidaId}/reabrir/`, { method: "POST" });

// Crea la cuenta y devuelve { token }, igual que login()
export const registrar = (username, password) =>
    peticion("/registro/", {
        method: "POST",
        body: JSON.stringify({ username, password }),
    });