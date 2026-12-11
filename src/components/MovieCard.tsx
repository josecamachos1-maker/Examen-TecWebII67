import { useState } from "react";
import posterPlaceholder from "../assets/poster-placeholder.svg";
import avatarFuegoYCeniza from "../assets/posters/avatar-fuego-y-ceniza.jpeg";
import posterCoco from "../assets/posters/coco.jpeg";
import posterShrek from "../assets/posters/shrek.jpeg";
import type { PeliculaConGenero } from "../types/movie";

const postersLocales: Record<string, string> = {
  "/posters/avatar-fuego-y-ceniza.jpeg": avatarFuegoYCeniza,
  "/posters/coco.jpeg": posterCoco,
  "/posters/shrek.jpeg": posterShrek,
};

interface MovieCardProps {
  pelicula: PeliculaConGenero;
  accionesAdmin?: boolean;
  alEditar?: (pelicula: PeliculaConGenero) => void;
  alEliminar?: (pelicula: PeliculaConGenero) => void;
}

export default function MovieCard({
  pelicula,
  accionesAdmin = false,
  alEditar,
  alEliminar,
}: MovieCardProps) {
  const [posterFallido, setPosterFallido] = useState<string | null>(null);
  const urlPoster = pelicula.poster_url
    ? (postersLocales[pelicula.poster_url] ?? pelicula.poster_url)
    : null;
  const mostrarPoster =
    Boolean(urlPoster) && posterFallido !== urlPoster;

  return (
    <article className="movie-card">
      <div className="movie-poster">
        {mostrarPoster ? (
          <img
            src={urlPoster ?? undefined}
            alt={`Póster de la película ${pelicula.titulo}`}
            loading="lazy"
            onError={() => setPosterFallido(urlPoster)}
          />
        ) : (
          <div
            className="poster-placeholder"
            role="img"
            aria-label={`No hay póster disponible para ${pelicula.titulo}`}
          >
            <img className="poster-placeholder-art" src={posterPlaceholder} alt="" />
            <span aria-hidden="true">▶</span>
            <small>Sin póster</small>
          </div>
        )}
        <span className="movie-year">{pelicula.anio}</span>
      </div>
      <div className="movie-details">
        <div className="movie-heading">
          <div>
            <p className="movie-genre">{pelicula.genero}</p>
            <h3>{pelicula.titulo}</h3>
          </div>
          <span
            className="movie-rating"
            aria-label={`Valoración ${pelicula.valoracion} de 10`}
          >
            <span aria-hidden="true">★</span> {pelicula.valoracion.toFixed(1)}
          </span>
        </div>
        <p className="movie-synopsis">{pelicula.sinopsis}</p>
        {accionesAdmin && (
          <div className="movie-actions">
            <button
              className="button button-outline"
              onClick={() => alEditar?.(pelicula)}
            >
              Editar
            </button>
            <button
              className="button button-danger"
              onClick={() => alEliminar?.(pelicula)}
            >
              Eliminar
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
