import { useState, useEffect } from "react";
import Login from "./Login.jsx";
import Registro from "./Registro.jsx";
import RunMenu from "./RunMenu.jsx";
import TrackerPage from "./TrackerPage.jsx";
import { obtenerToken, borrarToken } from "./api.js";

function App() {
    const [pantalla, setPantalla] = useState(obtenerToken() ? "menu" : "login");
    const [partidaActiva, setPartidaActiva] = useState(null);

    // El fondo cambia según la pantalla (ver App.css)
    useEffect(() => {
        document.body.dataset.fondo = pantalla;
        return () => {
            delete document.body.dataset.fondo;
        };
    }, [pantalla]);

    const haySesion = pantalla === "menu" || pantalla === "tracker";

    const iniciarSesion = () => setPantalla("menu");

    const cerrarSesion = () => {
        borrarToken();
        setPartidaActiva(null);
        setPantalla("login");
    };

    const abrirPartida = (id) => {
        setPartidaActiva(id);
        setPantalla("tracker");
    };

    return (
        <>
            <nav className="navbar navbar-zelda mb-4">
                <div className="container">
                    <span className="navbar-brand mb-0 h1">Skyward Sword Tracker</span>
                    {haySesion && (
                        <button className="btn btn-outline-light btn-sm" onClick={cerrarSesion}>
                            Cerrar sesión
                        </button>
                    )}
                </div>
            </nav>

            <main className="container pb-5">
                <div key={pantalla} className="pantalla">
                    {pantalla === "login" && (
                        <Login
                            onLogin={iniciarSesion}
                            onIrARegistro={() => setPantalla("registro")}
                        />
                    )}

                    {pantalla === "registro" && (
                        <Registro
                            onRegistro={iniciarSesion}
                            onVolver={() => setPantalla("login")}
                        />
                    )}

                    {pantalla === "menu" && (
                        <RunMenu onLogout={cerrarSesion} onAbrirPartida={abrirPartida} />
                    )}

                    {pantalla === "tracker" && (
                        <TrackerPage
                            partidaId={partidaActiva}
                            onVolver={() => setPantalla("menu")}
                            onLogout={cerrarSesion}
                        />
                    )}
                </div>
            </main>
        </>
    );
}

export default App;