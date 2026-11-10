import { useState, useEffect } from "react";
import { obtenerPartidas, crearPartida } from "./api.js";

function RunMenu({ onLogout, onAbrirPartida }) {
    const [partidas, setPartidas] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");
    const [mostrarRegistros, setMostrarRegistros] = useState(false);
    const [creando, setCreando] = useState(false);
    const [nombre, setNombre] = useState("");

    const safeRunOn = partidas.length > 0;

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

    const continueRun = () => onAbrirPartida(partidas[0].id);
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
            <div className="col-12 col-md-8 col-lg-6">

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
                    <p className="text-center text-secondary">No hay ninguna partida guardada.</p>
                )}

                {mostrarRegistros && (
                    <ul className="list-group mb-4">
                        {partidas.map((p) => (
                            <li
                                key={p.id}
                                className="list-group-item d-flex justify-content-between align-items-center"
                            >
                                <div>
                                    <strong>{p.nombre}</strong>
                                    <span className="badge text-bg-secondary ms-2">Skyward Sword</span>
                                </div>
                                <button
                                    className="btn btn-sm btn-outline-light"
                                    onClick={() => onAbrirPartida(p.id)}
                                >
                                    Abrir
                                </button>
                            </li>
                        ))}
                    </ul>
                )}

                {error && <div className="alert alert-danger">{error}</div>}
            </div>
        </div>
    );
}

export default RunMenu;