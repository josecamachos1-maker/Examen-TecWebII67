import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/useAuth";

export default function SiteLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout().catch(() => undefined);
    navigate("/", { replace: true });
  }

  return (
    <>
      <header className="site-header">
        <Link className="brand" to="/" aria-label="Cinéfilo, inicio">
          <span className="brand-mark" aria-hidden="true">
            ▶
          </span>
          <span>Cinéfilo</span>
        </Link>
        <nav aria-label="Navegación principal">
          <NavLink to="/" end>
            Inicio
          </NavLink>
          {user && <NavLink to="/peliculas">Catálogo</NavLink>}
          {user?.role === "admin" && (
            <NavLink to="/admin/peliculas">Administración</NavLink>
          )}
        </nav>
        <div className="header-account">
          {user ? (
            <>
              <span className="user-label">
                {user.email} ·{" "}
                {user.role === "admin" ? "Administrador" : "Invitado"}
              </span>
              <button className="button button-outline" onClick={handleLogout}>
                Cerrar sesión
              </button>
            </>
          ) : (
            <Link className="button button-primary" to="/login">
              Iniciar sesión
            </Link>
          )}
        </div>
      </header>

      <Outlet />

      <footer className="site-footer">
        <Link className="brand" to="/">
          <span className="brand-mark" aria-hidden="true">
            ▶
          </span>
          <span>Cinéfilo</span>
        </Link>
        <p>Una guía para descubrir tu próxima película favorita.</p>
        <small>Proyecto final · SIS-215 · José Ignacio Camacho Sánchez</small>
      </footer>
    </>
  );
}
