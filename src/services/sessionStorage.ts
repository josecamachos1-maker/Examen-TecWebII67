import type { SupabaseSession } from "../types/movie";

const SESSION_KEY = "gestion-peliculas-session";

function esSesion(value: unknown): value is SupabaseSession {
  if (!value || typeof value !== "object") return false;

  const session = value as Partial<SupabaseSession>;
  return (
    typeof session.access_token === "string" &&
    typeof session.refresh_token === "string" &&
    typeof session.token_type === "string" &&
    typeof session.expires_at === "number" &&
    Number.isFinite(session.expires_at)
  );
}

export function leerSesion(): SupabaseSession | null {
  const storedSession = localStorage.getItem(SESSION_KEY);
  if (!storedSession) return null;

  try {
    const session: unknown = JSON.parse(storedSession);
    if (esSesion(session)) return session;
    localStorage.removeItem(SESSION_KEY);
    return null;
  } catch {
    localStorage.removeItem(SESSION_KEY);
    return null;
  }
}

export function guardarSesion(session: SupabaseSession): void {
  localStorage.setItem(SESSION_KEY, JSON.stringify(session));
}

export function limpiarSesion(): void {
  localStorage.removeItem(SESSION_KEY);
}
