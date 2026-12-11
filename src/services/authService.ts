import type {
  AppRole,
  AppUser,
  SupabaseAuthUser,
  SupabaseSession,
  SupabaseSessionResponse,
} from "../types/movie";
import { mensajeError, renovarSesion, supabaseAuthApi } from "./supabaseClient";
import { guardarSesion, leerSesion, limpiarSesion } from "./sessionStorage";

function crearSesion(response: SupabaseSessionResponse): SupabaseSession {
  return {
    access_token: response.access_token,
    refresh_token: response.refresh_token,
    token_type: response.token_type,
    expires_at: Math.floor(Date.now() / 1000) + response.expires_in,
    user: response.user,
  };
}

function obtenerRol(user: SupabaseAuthUser): AppRole {
  const role = user.app_metadata?.role;
  if (role === "admin" || role === "invitado") return role;
  throw new Error(
    "Esta cuenta no tiene un rol válido. Pide al administrador que asigne admin o invitado en Supabase.",
  );
}

async function consultarUsuario(
  accessToken: string,
): Promise<SupabaseAuthUser> {
  const { data } = await supabaseAuthApi.get<SupabaseAuthUser>(
    "/auth/v1/user",
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    },
  );
  return data;
}

function crearUsuarioAplicacion(user: SupabaseAuthUser): AppUser {
  return {
    id: user.id,
    email: user.email ?? "",
    role: obtenerRol(user),
  };
}

export async function iniciarSesion(
  email: string,
  password: string,
): Promise<AppUser> {
  try {
    const { data } = await supabaseAuthApi.post<SupabaseSessionResponse>(
      "/auth/v1/token?grant_type=password",
      { email, password },
    );
    const session = crearSesion(data);
    const user = await consultarUsuario(session.access_token);
    const appUser = crearUsuarioAplicacion(user);

    guardarSesion({ ...session, user });
    return appUser;
  } catch (error) {
    limpiarSesion();
    throw new Error(
      mensajeError(
        error,
        "No se pudo iniciar sesión. Revisa el correo y la contraseña.",
      ),
    );
  }
}

export async function restaurarSesion(): Promise<AppUser | null> {
  const storedSession = leerSesion();
  if (!storedSession) return null;

  try {
    const expiresSoon =
      storedSession.expires_at <= Math.floor(Date.now() / 1000) + 30;
    const session = expiresSoon
      ? await renovarSesion(storedSession.refresh_token)
      : storedSession;
    const user = await consultarUsuario(session.access_token);
    const appUser = crearUsuarioAplicacion(user);

    guardarSesion({ ...session, user });
    return appUser;
  } catch (error) {
    limpiarSesion();
    throw new Error(
      mensajeError(error, "La sesión expiró. Inicia sesión nuevamente."),
    );
  }
}

export async function cerrarSesion(): Promise<void> {
  const session = leerSesion();

  try {
    if (session) {
      await supabaseAuthApi.post("/auth/v1/logout", null, {
        headers: { Authorization: `Bearer ${session.access_token}` },
      });
    }
  } finally {
    limpiarSesion();
  }
}
