import { useEffect, useRef, useState } from "react";
import {
    obtenerTracker,
    ajustarItem,
    ajustarMazmorra,
    guardarTiempo,
    terminarPartida,
    reabrirPartida,
} from "./api.js";
import { formatearTiempo, formatearFecha } from "./utils.js";

const ruta = (archivo) => `/items/${archivo}`;

// Clic izquierdo = +1 (siguiente), clic derecho = -1 (anterior)
const clics = (onMas, onMenos) => ({
    onClick: onMas,
    onContextMenu: (e) => {
        e.preventDefault();
        onMenos();
    },
});

/* ---------- Tarjeta: objetos simples y mejoras por niveles ---------- */
function TarjetaItem({ item, indice, onAjustar }) {
    const esMejora = item.tipo === "mejora";
    const nivel = item.cantidad;

    let icono = item.icono;
    let nombre = item.nombre;
    if (esMejora) {
        // Con nivel 0 se muestra el primer nivel atenuado
        const actual = item.niveles[Math.max(nivel, 1) - 1];
        icono = actual.icono;
        nombre = nivel > 0 ? actual.nombre : item.nombre;
    }

    return (
        <div className="col">
            <div
                className={`card item-card h-100 text-center ${nivel > 0 ? "obtained" : ""}`}
                style={{ animationDelay: `${indice * 40}ms` }}
                {...clics(() => onAjustar(item.id, 1), () => onAjustar(item.id, -1))}
            >
                {esMejora && (
                    <span className="badge text-bg-warning nivel-badge">
                        {nivel}/{item.maximo}
                    </span>
                )}
                <div className="card-body d-flex flex-column align-items-center justify-content-center p-2">
                    {icono && (
                        <img
                            src={ruta(icono)}
                            alt={nombre}
                            className="item-icon mb-2"
                            draggable="false"
                            onError={(e) => (e.currentTarget.style.display = "none")}
                        />
                    )}
                    <small>{nombre}</small>
                </div>
            </div>
        </div>
    );
}

/* ---------- Tabla con contador (insectos y tesoros) ---------- */
function TablaContadores({ categoria, onAjustar }) {
    return (
        <div className="card">
            <div className="card-header categoria-titulo fw-bold">{categoria.nombre}</div>
            <div className="table-responsive">
                <table className="table table-sm table-hover align-middle mb-0 tabla-zelda">
                    <tbody>
                        {categoria.items.map((it) => (
                            <tr key={it.id} className={it.cantidad > 0 ? "fila-activa" : ""}>
                                <td>
                                    <img
                                        src={ruta(it.icono)}
                                        alt=""
                                        className="icono-fila me-2"
                                        draggable="false"
                                        onError={(e) => (e.currentTarget.style.display = "none")}
                                    />
                                    {it.nombre}
                                </td>
                                <td className="text-end text-nowrap">
                                    <button
                                        className="btn btn-outline-secondary btn-sm btn-contador"
                                        onClick={() => onAjustar(it.id, -1)}
                                        disabled={it.cantidad === 0}
                                        aria-label={`Quitar ${it.nombre}`}
                                    >
                                        −
                                    </button>
                                    <span className="contador">{it.cantidad}</span>
                                    <button
                                        className="btn btn-outline-warning btn-sm btn-contador"
                                        onClick={() => onAjustar(it.id, 1)}
                                        disabled={it.cantidad >= it.maximo}
                                        aria-label={`Agregar ${it.nombre}`}
                                    >
                                        +
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

/* ---------- Icono que se enciende o apaga con clic izquierdo/derecho ---------- */
function Casilla({ activa, icono, nombre, onMas, onMenos }) {
    return (
        <img
            src={ruta(icono)}
            alt={nombre}
            title={nombre}
            className={`casilla ${activa ? "activa" : ""}`}
            draggable="false"
            {...clics(onMas, onMenos)}
        />
    );
}

/* ---------- Tabla de mazmorras ---------- */
function TablaMazmorras({ mazmorras, onAjustar }) {
    return (
        <div className="card">
            <div className="table-responsive">
                <table className="table align-middle text-center mb-0 tabla-zelda">
                    <thead>
                        <tr>
                            <th className="text-start">Dungeon</th>
                            <th>Small Keys</th>
                            <th>Map</th>
                            <th>Boss Key</th>
                        </tr>
                    </thead>
                    <tbody>
                        {mazmorras.map((m) => (
                            <tr key={m.id}>
                                <td className="text-start fw-semibold">{m.nombre}</td>

                                <td className="text-nowrap">
                                    {m.llaves_max > 0 ? (
                                        <>
                                            <button
                                                className="btn btn-outline-secondary btn-sm btn-contador"
                                                onClick={() => onAjustar(m.id, "llaves", -1)}
                                                disabled={m.llaves === 0}
                                            >
                                                −
                                            </button>
                                            <img
                                                src={ruta("SS_Small_Key_Icon.png")}
                                                alt="Small Key"
                                                className="icono-fila mx-2"
                                                draggable="false"
                                            />
                                            <span className="contador">
                                                {m.llaves}/{m.llaves_max}
                                            </span>
                                            <button
                                                className="btn btn-outline-warning btn-sm btn-contador"
                                                onClick={() => onAjustar(m.id, "llaves", 1)}
                                                disabled={m.llaves >= m.llaves_max}
                                            >
                                                +
                                            </button>
                                        </>
                                    ) : (
                                        <span className="text-secondary">—</span>
                                    )}
                                </td>

                                <td>
                                    {m.tiene_mapa ? (
                                        <Casilla
                                            activa={m.mapa}
                                            icono="SS_Dungeon_Map_Icon.png"
                                            nombre="Dungeon Map"
                                            onMas={() => onAjustar(m.id, "mapa", 1)}
                                            onMenos={() => onAjustar(m.id, "mapa", -1)}
                                        />
                                    ) : (
                                        <span className="text-secondary">—</span>
                                    )}
                                </td>

                                <td>
                                    {m.tiene_llave_jefe ? (
                                        <Casilla
                                            activa={m.llave_jefe}
                                            icono={m.icono_llave_jefe}
                                            nombre={m.nombre_llave_jefe}
                                            onMas={() => onAjustar(m.id, "llave_jefe", 1)}
                                            onMenos={() => onAjustar(m.id, "llave_jefe", -1)}
                                        />
                                    ) : (
                                        <span className="text-secondary">—</span>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

/* ---------- Cronómetro: solo se puede pausar y reanudar ---------- */
function Cronometro({
    partidaId,
    segundosIniciales,
    pausadoInicial,
    terminada,
    controlRef,
    onSesionExpirada,
}) {
    const [segundos, setSegundos] = useState(segundosIniciales);
    const [pausado, setPausado] = useState(pausadoInicial);
    // Se calcula con Date.now() para no perder tiempo si la pestaña queda en segundo plano
    const baseRef = useRef(segundosIniciales); // segundos acumulados antes del tramo actual
    const inicioRef = useRef(pausadoInicial ? null : Date.now()); // inicio del tramo (null en pausa)
    const pausadoRef = useRef(pausadoInicial);
    const guardadoRef = useRef({ segundos: segundosIniciales, pausado: pausadoInicial });
    const terminadaRef = useRef(terminada);
    terminadaRef.current = terminada;

    const actual = () =>
        baseRef.current +
        (inicioRef.current ? Math.floor((Date.now() - inicioRef.current) / 1000) : 0);

    // Guarda solo si cambió el tiempo o el estado de pausa (y la partida no está terminada)
    const guardar = (keepalive = false) => {
        if (terminadaRef.current) return;
        const valor = { segundos: actual(), pausado: pausadoRef.current };
        const previo = guardadoRef.current;
        if (valor.segundos === previo.segundos && valor.pausado === previo.pausado) return;
        guardadoRef.current = valor;
        guardarTiempo(partidaId, valor.segundos, valor.pausado, keepalive).catch((e) => {
            if (e.message === "Sesión expirada") onSesionExpirada();
        });
    };

    // Detiene el reloj y devuelve el tiempo final (lo usa "Marcar como terminada")
    const detener = () => {
        baseRef.current = actual();
        inicioRef.current = null;
        pausadoRef.current = true;
        setPausado(true);
        setSegundos(baseRef.current);
        return baseRef.current;
    };
    controlRef.current = { detener };

    // Refresca el reloj en pantalla
    useEffect(() => {
        const id = setInterval(() => setSegundos(actual()), 250);
        return () => clearInterval(id);
    }, []);

    // Guarda cada 15 s, al cerrar la pestaña y al salir del tracker
    useEffect(() => {
        const id = setInterval(() => guardar(), 15000);
        const alSalir = () => guardar(true);
        window.addEventListener("pagehide", alSalir);
        return () => {
            clearInterval(id);
            window.removeEventListener("pagehide", alSalir);
            guardar();
        };
    }, [partidaId]);

    const alternarPausa = () => {
        if (pausadoRef.current) {
            inicioRef.current = Date.now();
            pausadoRef.current = false;
            setPausado(false);
        } else {
            baseRef.current = actual();
            inicioRef.current = null;
            pausadoRef.current = true;
            setPausado(true);
            setSegundos(baseRef.current);
        }
        guardar(); // el estado de pausa se guarda al momento
    };

    return (
        <div className="cronometro d-flex align-items-center justify-content-center gap-3 mb-3">
            <span className={`cronometro-tiempo ${pausado ? "en-pausa" : ""}`}>
                {formatearTiempo(segundos)}
            </span>
            {terminada ? (
                <span className="badge text-bg-success">Tiempo final</span>
            ) : (
                <button className="btn btn-outline-warning btn-sm" onClick={alternarPausa}>
                    {pausado ? "Reanudar" : "Pausar"}
                </button>
            )}
        </div>
    );
}

/* ---------- Pantalla principal ---------- */
function TrackerPage({ partidaId, onVolver, onLogout }) {
    const [datos, setDatos] = useState(null);
    const [error, setError] = useState("");
    const controlRef = useRef(null); // el cronómetro registra aquí su función detener()

    const manejarError = (e) => {
        setError(e.message);
        if (e.message === "Sesión expirada") onLogout();
    };

    useEffect(() => {
        obtenerTracker(partidaId).then(setDatos).catch(manejarError);
    }, [partidaId]);

    const ajustarObjeto = async (itemId, delta) => {
        if (datos.terminada) return;
        try {
            setError("");
            const r = await ajustarItem(partidaId, itemId, delta);
            setDatos((d) => ({
                ...d,
                porcentaje: r.porcentaje,
                categorias: d.categorias.map((c) => ({
                    ...c,
                    items: c.items.map((i) =>
                        i.id === r.item ? { ...i, cantidad: r.cantidad } : i
                    ),
                })),
            }));
        } catch (e) {
            manejarError(e);
        }
    };

    const ajustarDungeon = async (mazmorraId, campo, delta) => {
        if (datos.terminada) return;
        try {
            setError("");
            const r = await ajustarMazmorra(partidaId, mazmorraId, campo, delta);
            setDatos((d) => ({
                ...d,
                porcentaje: r.porcentaje,
                mazmorras: d.mazmorras.map((m) =>
                    m.id === r.mazmorra
                        ? { ...m, llaves: r.llaves, mapa: r.mapa, llave_jefe: r.llave_jefe }
                        : m
                ),
            }));
        } catch (e) {
            manejarError(e);
        }
    };

    const terminar = async () => {
        const ok = window.confirm(
            "¿Marcar esta partida como terminada?\n\nEl cronómetro se detendrá y la partida quedará en solo lectura. Podrás reabrirla más tarde."
        );
        if (!ok) return;
        try {
            setError("");
            const segundos = controlRef.current
                ? controlRef.current.detener()
                : datos.tiempo_segundos;
            const r = await terminarPartida(partidaId, segundos);
            setDatos((d) => ({
                ...d,
                terminada: true,
                fecha_termino: r.fecha_termino,
                tiempo_segundos: r.tiempo_segundos,
                cronometro_pausado: true,
            }));
        } catch (e) {
            manejarError(e);
        }
    };

    const reabrir = async () => {
        try {
            setError("");
            await reabrirPartida(partidaId);
            setDatos((d) => ({ ...d, terminada: false, fecha_termino: null }));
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

    const esTabla = (cat) => cat.items.length > 0 && cat.items.every((i) => i.tipo === "contador");
    const tarjetas = datos.categorias.filter((c) => !esTabla(c));
    const tablas = datos.categorias.filter(esTabla);

    return (
        <div>
            <div className="d-flex align-items-center gap-3 mb-4">
                <button className="btn btn-outline-light btn-sm" onClick={onVolver}>
                    ← Menú
                </button>
                <div
                    className="progress barra-progreso flex-grow-1"
                    role="progressbar"
                    aria-valuenow={datos.porcentaje}
                    aria-valuemin="0"
                    aria-valuemax="100"
                >
                    <div className="progress-bar" style={{ width: `${datos.porcentaje}%` }} />
                    <span className="barra-porcentaje">{datos.porcentaje}%</span>
                </div>
            </div>

            <Cronometro
                key={partidaId}
                partidaId={partidaId}
                segundosIniciales={datos.tiempo_segundos}
                pausadoInicial={datos.cronometro_pausado}
                terminada={datos.terminada}
                controlRef={controlRef}
                onSesionExpirada={onLogout}
            />

            {datos.terminada ? (
                <div className="alert alert-success d-flex flex-wrap justify-content-between align-items-center gap-2">
                    <span>
                        Partida terminada el {formatearFecha(datos.fecha_termino)} · Tiempo final{" "}
                        {formatearTiempo(datos.tiempo_segundos)} · {datos.porcentaje}%
                    </span>
                    <button className="btn btn-sm btn-outline-light" onClick={reabrir}>
                        Reabrir partida
                    </button>
                </div>
            ) : (
                <div className="text-center mb-4">
                    <button className="btn btn-success btn-sm" onClick={terminar}>
                        Marcar como terminada
                    </button>
                    <p className="text-secondary small mt-2 mb-0">
                        Clic izquierdo: siguiente / agregar · Clic derecho: anterior / quitar
                    </p>
                </div>
            )}

            {error && <div className="alert alert-danger">{error}</div>}

            <div className={datos.terminada ? "solo-lectura" : ""}>
            {tarjetas.map((cat) => (
                <section key={cat.id} className="mb-5">
                    <h2 className="h4 categoria-titulo mb-3">{cat.nombre}</h2>
                    <div className="row row-cols-2 row-cols-sm-3 row-cols-md-4 row-cols-lg-6 g-3">
                        {cat.items.map((it, i) => (
                            <TarjetaItem key={it.id} item={it} indice={i} onAjustar={ajustarObjeto} />
                        ))}
                    </div>
                </section>
            ))}

            {tablas.length > 0 && (
                <section className="mb-5">
                    <div className="row g-4">
                        {tablas.map((cat) => (
                            <div className="col-12 col-lg-6" key={cat.id}>
                                <TablaContadores categoria={cat} onAjustar={ajustarObjeto} />
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {datos.mazmorras.length > 0 && (
                <section className="mb-5">
                    <h2 className="h4 categoria-titulo mb-3">Mazmorras</h2>
                    <TablaMazmorras mazmorras={datos.mazmorras} onAjustar={ajustarDungeon} />
                </section>
            )}
            </div>
        </div>
    );
}

export default TrackerPage;