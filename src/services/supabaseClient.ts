import axios from "axios";
import type { AxiosError } from "axios";
import type { SupabaseSession, SupabaseSessionResponse } from "../types/movie";
import { guardarSesion, leerSesion, limpiarSesion } from "./sessionStorage";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.replace(/\/+$/, "");
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
export const sessionExpiredEvent = "supabase-session-expired";

function requireConfig(): { url: string; key: string } {
  if (!supabaseUrl || !publishableKey) {
    throw new Error(
      "Configura VITE_SUPABASE_URL y VITE_SUPABASE_PUBLISHABLE_KEY en el archivo .env.",
    );
  }

  return { url: supabaseUrl, key: publishableKey };
}

export const supabaseAuthApi = axios.create({ timeout: 15000 });
supabaseAuthApi.interceptors.request.use((config) => {
  const { url, key } = requireConfig();
  config.baseURL = url;
  config.headers.set("apikey", key);
  return config;
});

export const supabaseDataApi = axios.create({ timeout: 15000 });
let refreshInProgress: Promise<SupabaseSession> | null = null;

export function renovarSesion(refreshToken: string): Promise<SupabaseSession> {
  if (!refreshInProgress) {
    refreshInProgress = supabaseAuthApi
      .post<SupabaseSessionResponse>(
        "/auth/v1/token?grant_type=refresh_token",
        {
          refresh_token: refreshToken,
        },
      )
      .then(({ data }) => {
        const session: SupabaseSession = {
          access_token: data.access_token,
          refresh_token: data.refresh_token,
          token_type: data.token_type,
          expires_at: Math.floor(Date.now() / 1000) + data.expires_in,
          user: data.user,
        };
        guardarSesion(session);
        return session;
      })
      .catch((error: AxiosError) => {
        limpiarSesion();
        window.dispatchEvent(new Event(sessionExpiredEvent));
        throw error;
      })
      .finally(() => {
        refreshInProgress = null;
      });
  }

  return refreshInProgress;
}

async function obtenerTokenVigente(): Promise<string> {
  const session = leerSesion();
  if (!session) throw new Error("Inicia sesión para consultar estos datos.");

  const expiraPronto = session.expires_at <= Math.floor(Date.now() / 1000) + 30;
  const validSession = expiraPronto
    ? await renovarSesion(session.refresh_token)
    : session;

  return validSession.access_token;
}

supabaseDataApi.interceptors.request.use(async (config) => {
  const { url, key } = requireConfig();
  config.baseURL = url;
  config.headers.set("apikey", key);
  config.headers.set("Authorization", `Bearer ${await obtenerTokenVigente()}`);
  return config;
});

export function mensajeError(
  error: unknown,
  mensajePredeterminado: string,
): string {
  if (axios.isAxiosError(error)) {
    const respuesta = error.response?.data as
      | {
          message?: string;
          msg?: string;
          error_description?: string;
          error?: string;
        }
      | undefined;
    const mensaje =
      respuesta?.message ??
      respuesta?.msg ??
      respuesta?.error_description ??
      respuesta?.error ??
      mensajePredeterminado;
    const texto = mensaje.toLowerCase();

    if (texto.includes("invalid login credentials")) {
      return "El correo o la contraseña no son correctos.";
    }
    if (texto.includes("email not confirmed")) {
      return "Confirma tu correo antes de iniciar sesión.";
    }
    if (
      texto.includes("row-level security") ||
      texto.includes("permission denied")
    ) {
      return "Supabase no autorizó esta operación para el rol de la cuenta.";
    }
    if (texto.includes("network error") || texto.includes("failed to fetch")) {
      return "No se pudo conectar con Supabase. Revisa la conexión y la configuración.";
    }

    return mensajePredeterminado;
  }

  return error instanceof Error ? error.message : mensajePredeterminado;
}
