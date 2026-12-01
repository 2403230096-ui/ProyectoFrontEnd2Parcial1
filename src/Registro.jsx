import { useState } from "react";
import { registrar, guardarToken } from "./api.js";

function Registro({ onRegistro, onVolver }) {
    const [usuario, setUsuario] = useState("");
    const [password, setPassword] = useState("");
    const [confirmacion, setConfirmacion] = useState("");
    const [errores, setErrores] = useState({});
    const [errorServidor, setErrorServidor] = useState("");
    const [enviando, setEnviando] = useState(false);

    // Mismas reglas que el servidor, para avisar antes de enviar
    const validar = () => {
        const e = {};
        const u = usuario.trim();
        if (!u) e.usuario = "El usuario es obligatorio";
        else if (u.length < 3) e.usuario = "El usuario debe tener al menos 3 caracteres";
        else if (!/^[\p{L}\p{N}_.@+-]+$/u.test(u))
            e.usuario = "Solo letras, números y los símbolos . @ + - _";

        if (!password) e.password = "La contraseña es obligatoria";
        else if (password.length < 8) e.password = "La contraseña debe tener al menos 8 caracteres";
        else if (/^\d+$/.test(password)) e.password = "La contraseña no puede ser solo números";

        if (!confirmacion) e.confirmacion = "Confirma tu contraseña";
        else if (confirmacion !== password) e.confirmacion = "Las contraseñas no coinciden";
        return e;
    };

    const enviar = async (ev) => {
        ev.preventDefault();
        const nuevos = validar();
        setErrores(nuevos);
        setErrorServidor("");
        if (Object.keys(nuevos).length) return;

        try {
            setEnviando(true);
            const datos = await registrar(usuario.trim(), password);
            guardarToken(datos.token); // el registro devuelve el token: entra directo
            onRegistro();
        } catch (e) {
            // Errores por campo que manda el servidor (usuario repetido, contraseña común...)
            const campos = e.campos ?? {};
            const delServidor = {};
            if (campos.username) delServidor.usuario = campos.username.join(" ");
            if (campos.password) delServidor.password = campos.password.join(" ");
            if (Object.keys(delServidor).length) setErrores(delServidor);
            else setErrorServidor(e.message);
        } finally {
            setEnviando(false);
        }
    };

    return (
        <div className="row justify-content-center">
            <div className="col-12 col-md-6 col-lg-4">
                <div className="card shadow">
                    <div className="card-body p-4">
                        <h2 className="h4 text-center mb-4">Crear cuenta</h2>

                        <form onSubmit={enviar} noValidate>
                            <div className="mb-3">
                                <label className="form-label">Usuario</label>
                                <input
                                    type="text"
                                    autoComplete="username"
                                    className={`form-control ${errores.usuario ? "is-invalid" : ""}`}
                                    value={usuario}
                                    onChange={(e) => setUsuario(e.target.value)}
                                />
                                <div className="invalid-feedback">{errores.usuario}</div>
                            </div>

                            <div className="mb-3">
                                <label className="form-label">Contraseña</label>
                                <input
                                    type="password"
                                    autoComplete="new-password"
                                    className={`form-control ${errores.password ? "is-invalid" : ""}`}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                                <div className="invalid-feedback">{errores.password}</div>
                                <div className="form-text">Mínimo 8 caracteres, no solo números.</div>
                            </div>

                            <div className="mb-3">
                                <label className="form-label">Confirmar contraseña</label>
                                <input
                                    type="password"
                                    autoComplete="new-password"
                                    className={`form-control ${errores.confirmacion ? "is-invalid" : ""}`}
                                    value={confirmacion}
                                    onChange={(e) => setConfirmacion(e.target.value)}
                                />
                                <div className="invalid-feedback">{errores.confirmacion}</div>
                            </div>

                            {errorServidor && (
                                <div className="alert alert-danger py-2">{errorServidor}</div>
                            )}

                            <button type="submit" className="btn btn-success w-100" disabled={enviando}>
                                {enviando ? "Creando cuenta..." : "Crear cuenta"}
                            </button>
                        </form>

                        <p className="text-center text-secondary small mt-3 mb-0">
                            ¿Ya tienes cuenta?{" "}
                            <button
                                type="button"
                                className="btn btn-link btn-sm p-0 align-baseline"
                                onClick={onVolver}
                            >
                                Iniciar sesión
                            </button>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Registro;