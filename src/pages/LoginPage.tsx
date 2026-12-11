import { useState } from "react";
import type { FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import PageMeta from "../components/PageMeta";
import { useAuth } from "../context/useAuth";

interface LoginLocationState {
  aviso?: string;
  returnTo?: string;
}

interface LoginErrors {
  email?: string;
  password?: string;
  general?: string;
}

function rutaInicial(role: "admin" | "invitado"): string {
  return role === "admin" ? "/admin/peliculas" : "/peliculas";
}

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errores, setErrores] = useState<LoginErrors>({});
  const [enviando, setEnviando] = useState(false);
  const { user, loading, login } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state as LoginLocationState | null;

  if (loading) return <main className="page-status">Comprobando sesión…</main>;
  if (user) return <Navigate to={rutaInicial(user.role)} replace />;

  async function manejarEnvio(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setErrores({});

    const correoValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
    if (!correoValido) {
      setErrores((actuales) => ({
        ...actuales,
        email: "Escribe un correo electrónico válido.",
      }));
    }
    if (!password) {
      setErrores((actuales) => ({
        ...actuales,
        password: "Escribe tu contraseña.",
      }));
    }
    if (!correoValido || !password) return;

    setEnviando(true);
    try {
      const authenticatedUser = await login(email.trim(), password);
      const rutaSolicitada =
        state?.returnTo === "/peliculas" ||
        state?.returnTo === "/admin/peliculas"
          ? state.returnTo
          : undefined;
      const accesoAdminDenegado =
        rutaSolicitada?.startsWith("/admin") &&
        authenticatedUser.role !== "admin";
      const destino = accesoAdminDenegado
        ? "/peliculas"
        : (rutaSolicitada ?? rutaInicial(authenticatedUser.role));

      navigate(destino, {
        replace: true,
        state: accesoAdminDenegado
          ? {
              aviso:
                "El panel de administración es exclusivo del administrador.",
            }
          : undefined,
      });
    } catch (loginError) {
      const mensaje =
        loginError instanceof Error
          ? loginError.message
          : "No se pudo iniciar sesión.";
      const credencialesIncorrectas = mensaje
        .toLowerCase()
        .includes("invalid login credentials");
      setErrores({
        general: credencialesIncorrectas
          ? "El correo o la contraseña no son correctos."
          : mensaje,
      });
    } finally {
      setEnviando(false);
    }
  }

  return (
    <main className="login-page">
      <PageMeta
        titulo="Iniciar sesión | Cinéfilo"
        descripcion="Inicia sesión para explorar el catálogo privado de películas."
      />
      <section className="login-card" aria-labelledby="login-titulo">
        <p className="eyebrow">Acceso a Cinéfilo</p>
        <h1 id="login-titulo">¿Qué película vemos hoy?</h1>
        <p>Ingresa con tu cuenta para explorar el catálogo.</p>
        {state?.aviso && (
          <p className="notice" role="status">
            {state.aviso}
          </p>
        )}

        <form className="login-form" onSubmit={manejarEnvio} noValidate>
          <div className="form-field">
            <label htmlFor="email">Correo electrónico</label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              inputMode="email"
              value={email}
              onChange={(evento) => setEmail(evento.target.value)}
              aria-invalid={Boolean(errores.email)}
              aria-describedby={errores.email ? "error-email" : undefined}
              required
            />
            {errores.email && (
              <p className="field-error" id="error-email">
                {errores.email}
              </p>
            )}
          </div>
          <div className="form-field">
            <label htmlFor="password">Contraseña</label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(evento) => setPassword(evento.target.value)}
              aria-invalid={Boolean(errores.password)}
              aria-describedby={errores.password ? "error-password" : undefined}
              required
            />
            {errores.password && (
              <p className="field-error" id="error-password">
                {errores.password}
              </p>
            )}
          </div>
          {errores.general && (
            <p className="form-error" role="alert">
              {errores.general}
            </p>
          )}
          <button
            className="button button-primary button-large"
            type="submit"
            disabled={enviando}
          >
            {enviando ? "Ingresando…" : "Iniciar sesión"}
            {!enviando && <span aria-hidden="true">→</span>}
          </button>
        </form>
        <Link className="text-link" to="/">
          ← Volver al inicio
        </Link>
      </section>
    </main>
  );
}
