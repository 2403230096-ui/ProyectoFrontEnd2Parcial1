import { useEffect, useState } from "react";
import { obtenerTracker, alternarItem } from "./api.js";

function TrackerPage({ partidaId, onVolver, onLogout }) {
    const [datos, setDatos] = useState(null);
    const [error, setError] = useState("");

    const manejarError = (e) => {
        setError(e.message);
        if (e.message === "Sesión expirada") onLogout();
    };

    const cargar = () => obtenerTracker(partidaId).then(setDatos).catch(manejarError);

    useEffect(() => {
        cargar();
    }, [partidaId]);

    const alternar = async (itemId) => {
        try {
            setError("");
            await alternarItem(partidaId, itemId);
            await cargar();
        } catch (e) {
            manejarError(e);
        }
    };

    if (!datos) {
        return error ? (
            <div className="alert alert-danger">{error}</div>
        ) : (
            <div className="text-center py-5">
                <div className="spinner-border text-warning" role="status" />
            </div>
        );
    }

    return (
        <div>
            <div className="d-flex align-items-center gap-3 mb-4">
                <button className="btn btn-outline-light btn-sm" onClick={onVolver}>
                    ← Menú
                </button>
                <div className="progress flex-grow-1" role="progressbar" aria-valuenow={datos.porcentaje}>
                    <div className="progress-bar" style={{ width: `${datos.porcentaje}%` }}>
                        {datos.porcentaje}%
                    </div>
                </div>
            </div>

            {error && <div className="alert alert-danger">{error}</div>}

            {datos.categorias.map((cat) => (
                <section key={cat.id} className="mb-5">
                    <h2 className="h4 categoria-titulo mb-3">{cat.nombre}</h2>
                    <div className="row row-cols-2 row-cols-sm-3 row-cols-md-4 row-cols-lg-6 g-3">
                        {cat.items.map((it, i) => (
                            <div className="col" key={it.id}>
                                <div
                                    className={`card item-card h-100 text-center ${it.obtenido ? "obtained" : ""}`}
                                    style={{ animationDelay: `${i * 40}ms` }}
                                    onClick={() => alternar(it.id)}
                                >
                                    <div className="card-body d-flex flex-column align-items-center justify-content-center p-2">
                                        {it.icono && (
                                            <img
                                                src={`/items/${it.icono}`}
                                                alt={it.nombre}
                                                className="item-icon mb-2"
                                                onError={(e) => (e.currentTarget.style.display = "none")}
                                            />
                                        )}
                                        <small>{it.nombre}</small>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            ))}
        </div>
    );
}

export default TrackerPage;