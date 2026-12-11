import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import {
  cerrarSesion,
  iniciarSesion,
  restaurarSesion,
} from "../services/authService";
import { sessionExpiredEvent } from "../services/supabaseClient";
import type { AppUser } from "../types/movie";
import { AuthContext } from "./authContextStore";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const handleSessionExpired = () => {
      setUser(null);
      setLoading(false);
      navigate("/login", {
        replace: true,
        state: { aviso: "Tu sesión expiró. Inicia sesión nuevamente." },
      });
    };

    window.addEventListener(sessionExpiredEvent, handleSessionExpired);
    restaurarSesion()
      .then(setUser)
      .catch(() => {
        handleSessionExpired();
      })
      .finally(() => setLoading(false));

    return () => {
      window.removeEventListener(sessionExpiredEvent, handleSessionExpired);
    };
  }, [navigate]);

  const login = async (email: string, password: string) => {
    const authenticatedUser = await iniciarSesion(email, password);
    setUser(authenticatedUser);
    return authenticatedUser;
  };

  const logout = async () => {
    try {
      await cerrarSesion();
    } finally {
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}
