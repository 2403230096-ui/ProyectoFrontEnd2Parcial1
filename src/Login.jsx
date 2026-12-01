import { useState } from "react";
import { login, guardarToken } from "./api.js";

function Login({ onLogin, onIrARegistro }) {
    const [usuario, setUsuario] = useState("");
    const [password, setPassword] = useState("");
    const [errores, setErrores] = useState({});
    const [errorServidor, setErrorServidor] = useState("");
    const [enviando, setEnviando] = useState(false);

    const enviar = async (e) => {
        e.preventDefault();
        const nuevos = {};
        if (!usuario.trim()) nuevos.usuario = "El usuario es obligatorio";
        if (!password) nuevos.password = "La contraseña es obligatoria";
        setErrores(nuevos);
        setErrorServidor("");
        if (Object.keys(nuevos).length) return;

        try {
            setEnviando(true);
            const datos = await login(usuario.trim(), password);
            guardarToken(datos.token);
            onLogin();
        } catch {
            setErrorServidor("Usuario o contraseña incorrectos");
        } finally {
            setEnviando(false);
        }
    };

    return (
        <div className="row justify-content-center">
            <div className="col-12 col-md-6 col-lg-4">
                <div className="card shadow">
                    <div className="card-body p-4">
                        <h2 className="h4 text-center mb-4">Iniciar sesión</h2>

                        <form onSubmit={enviar} noValidate>
                            <div className="mb-3">
                                <label className="form-label">Usuario</label>
                                <input
                                    type="text"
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
                                    className={`form-control ${errores.password ? "is-invalid" : ""}`}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                                <div className="invalid-feedback">{errores.password}</div>
                            </div>

                            {errorServidor && (
                                <div className="alert alert-danger py-2">{errorServidor}</div>
                            )}

                            <button type="submit" className="btn btn-success w-100" disabled={enviando}>
                                {enviando ? "Entrando..." : "Entrar"}
                            </button>
                        </form>
                            <p className="text-center text-secondary small mt-3 mb-0">
                            ¿No tienes cuenta?{" "}
                            <button
                                type="button"
                                className="btn btn-link btn-sm p-0 align-baseline"
                                onClick={onIrARegistro}
                            >
                                Crear cuenta
                            </button>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Login;