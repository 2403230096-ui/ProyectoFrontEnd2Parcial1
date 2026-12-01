import { useState, useEffect } from "react";
import { obtenerPartidas, crearPartida } from "./api.js";
import { formatearTiempo, formatearFecha } from "./utils.js";

function FilaPartida({ p, onAbrir }) {
    return (
        <li className="list-group-item d-flex align-items-center gap-2">
            <div className="me-auto">
                <strong>{p.nombre}</strong>
                <div className="small text-secondary">
                    {formatearTiempo(p.tiempo_segundos)} · {p.porcentaje}%
                    {p.terminada && ` · Terminada el ${formatearFecha(p.fecha_termino)}`}
                </div>
            </div>
            {p.terminada && <span className="badge text-bg-success">Terminada</span>}
            <button className="btn btn-sm btn-outline-light" onClick={() => onAbrir(p.id)}>
                {p.terminada ? "Ver" : "Abrir"}
            </button>
        </li>
    );
}

function RunMenu({ onLogout, onAbrirPartida }) {
    const [partidas, setPartidas] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");
    const [mostrarRegistros, setMostrarRegistros] = useState(false);
    const [creando, setCreando] = useState(false);
    const [nombre, setNombre] = useState("");

    // "Continuar partida" solo considera las partidas en curso
    const enCurso = partidas.filter((p) => !p.terminada);
    const terminadas = partidas.filter((p) => p.terminada);
    const safeRunOn = enCurso.length > 0;

    useEffect(() => {
        obtenerPartidas()
            .then(setPartidas)
            .catch((e) => {
                setError(e.message);
                if (e.message === "Sesión expirada") onLogout();
            })
            .finally(() => setCargando(false));
    }, [onLogout]);

    const startNewRun = async () => {
        if (nombre.trim() === "") {
            setError("Escribe un nombre para la partida");
            return;
        }
        try {
            setError("");
            const nueva = await crearPartida(nombre.trim());
            setNombre("");
            setCreando(false);
            onAbrirPartida(nueva.id);
        } catch (e) {
            setError(e.message);
        }
    };

    // El backend las ordena por última actualización: la primera en curso es la más reciente
    const continueRun = () => onAbrirPartida(enCurso[0].id);
    const seeRecord = () => setMostrarRegistros(!mostrarRegistros);

    if (cargando) {
        return (
            <div className="text-center py-5">
                <div className="spinner-border text-warning" role="status" />
            </div>
        );
    }

    return (
        <div className="row justify-content-center">
            <div className="col-12 col-md-8 col-lg-6 panel-vidrio">
                <h2 className="text-center mb-4">¿Qué quieres hacer?</h2>

                <div className="d-grid gap-2 mb-4">
                    <button className="btn btn-success btn-lg" onClick={() => setCreando(!creando)}>
                        Iniciar nueva partida
                    </button>
                    <button className="btn btn-primary btn-lg" onClick={continueRun} disabled={!safeRunOn}>
                        Continuar partida
                    </button>
                    <button className="btn btn-outline-warning btn-lg" onClick={seeRecord}>
                        Ver registros
                    </button>
                </div>

                {creando && (
                    <div className="input-group mb-4">
                        <input
                            type="text"
                            className="form-control"
                            placeholder="Nombre de la partida"
                            value={nombre}
                            onChange={(e) => setNombre(e.target.value)}
                        />
                        <button className="btn btn-success" onClick={startNewRun}>
                            Crear
                        </button>
                    </div>
                )}

                {!safeRunOn && (
                    <p className="text-center text-secondary">
                        {partidas.length === 0
                            ? "No hay ninguna partida guardada."
                            : "No tienes partidas en curso."}
                    </p>
                )}

                {mostrarRegistros && (
                    <div className="mb-4">
                        {enCurso.length > 0 && (
                            <>
                                <h3 className="h6 text-uppercase text-secondary">En curso</h3>
                                <ul className="list-group mb-3">
                                    {enCurso.map((p) => (
                                        <FilaPartida key={p.id} p={p} onAbrir={onAbrirPartida} />
                                    ))}
                                </ul>
                            </>
                        )}

                        {terminadas.length > 0 && (
                            <>
                                <h3 className="h6 text-uppercase text-secondary">Terminadas</h3>
                                <ul className="list-group">
                                    {terminadas.map((p) => (
                                        <FilaPartida key={p.id} p={p} onAbrir={onAbrirPartida} />
                                    ))}
                                </ul>
                            </>
                        )}

                        {partidas.length === 0 && (
                            <p className="text-center text-secondary">Aún no hay registros.</p>
                        )}
                    </div>
                )}

                {error && <div className="alert alert-danger">{error}</div>}
            </div>
        </div>
    );
}

export default RunMenu;