export type AppRole = "admin" | "invitado";

export interface SupabaseAuthUser {
  id: string;
  email?: string;
  app_metadata?: Record<string, unknown>;
}

export interface AppUser {
  id: string;
  email: string;
  role: AppRole;
}

export interface SupabaseSession {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_at: number;
  user?: SupabaseAuthUser;
}

export interface SupabaseSessionResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
  user: SupabaseAuthUser;
}

export interface Genero {
  id: number;
  nombre: string;
}

export interface Pelicula {
  id: string;
  titulo: string;
  anio: number;
  valoracion: number;
  genero_id: number | null;
  sinopsis: string;
  poster_url: string | null;
}

export interface PeliculaConGenero extends Pelicula {
  genero: string;
}

export interface PeliculaFormulario {
  id?: string;
  titulo: string;
  anio: number;
  valoracion: number;
  genero_id: number;
  sinopsis: string;
  poster_url: string | null;
}
