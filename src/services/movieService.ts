import type {
  Genero,
  Pelicula,
  PeliculaConGenero,
  PeliculaFormulario,
} from "../types/movie";
import { listarGeneros } from "./genreService";
import { supabaseDataApi } from "./supabaseClient";

const camposPelicula =
  "id,titulo,anio,valoracion,genero_id,sinopsis,poster_url";

export async function listarPeliculas(): Promise<Pelicula[]> {
  const { data } = await supabaseDataApi.get<Pelicula[]>("/rest/v1/peliculas", {
    params: { select: camposPelicula, order: "titulo.asc" },
  });
  return data;
}

export function agregarGenero(
  peliculas: Pelicula[],
  generos: Genero[],
): PeliculaConGenero[] {
  const nombrePorId = new Map(
    generos.map((genero) => [genero.id, genero.nombre]),
  );
  return peliculas.map((pelicula) => ({
    ...pelicula,
    genero:
      pelicula.genero_id === null
        ? "Sin género"
        : nombrePorId.get(pelicula.genero_id) ?? "Género desconocido",
  }));
}

export async function cargarCatalogo(): Promise<{
  peliculas: PeliculaConGenero[];
  generos: Genero[];
}> {
  const [peliculas, generos] = await Promise.all([
    listarPeliculas(),
    listarGeneros(),
  ]);

  return { peliculas: agregarGenero(peliculas, generos), generos };
}

export async function crearPelicula(
  pelicula: PeliculaFormulario,
): Promise<void> {
  const nuevaPelicula = {
    titulo: pelicula.titulo,
    anio: pelicula.anio,
    valoracion: pelicula.valoracion,
    genero_id: pelicula.genero_id,
    sinopsis: pelicula.sinopsis,
    poster_url: pelicula.poster_url,
  };
  await supabaseDataApi.post("/rest/v1/peliculas", nuevaPelicula, {
    headers: { Prefer: "return=minimal" },
  });
}

export async function actualizarPelicula(
  pelicula: PeliculaFormulario,
): Promise<void> {
  if (!pelicula.id) throw new Error("Falta el identificador de la película.");

  const peliculaCompleta: Pelicula = {
    ...pelicula,
    id: pelicula.id,
  };
  await supabaseDataApi.put("/rest/v1/peliculas", peliculaCompleta, {
    params: { id: `eq.${pelicula.id}` },
    headers: { Prefer: "return=minimal" },
  });
}

export async function eliminarPelicula(id: string): Promise<void> {
  await supabaseDataApi.delete("/rest/v1/peliculas", {
    params: { id: `eq.${id}` },
  });
}
