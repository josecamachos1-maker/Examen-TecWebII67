import { Navigate, useLocation } from "react-router-dom";
import type { ReactNode } from "react";
import type { AppRole } from "../types/movie";
import { useAuth } from "../context/useAuth";

interface ProtectedRouteProps {
  children: ReactNode;
  allowedRoles: AppRole[];
}

export default function ProtectedRoute({
  children,
  allowedRoles,
}: ProtectedRouteProps) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <main className="page-status" aria-live="polite">
        Validando sesión…
      </main>
    );
  }

  if (!user) {
    return (
      <Navigate to="/login" replace state={{ returnTo: location.pathname }} />
    );
  }

  if (allowedRoles.includes(user.role)) return children;

  return (
    <Navigate
      to="/peliculas"
      replace
      state={{
        aviso: "El panel de administración es exclusivo del administrador.",
      }}
    />
  );
}
