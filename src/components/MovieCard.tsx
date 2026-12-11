import { useState } from "react";
import type { PeliculaConGenero } from "../types/movie";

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
  const mostrarPoster =
    Boolean(pelicula.poster_url) && posterFallido !== pelicula.poster_url;

  return (
    <article className="movie-card">
      <div className="movie-poster">
        {mostrarPoster ? (
          <img
            src={pelicula.poster_url ?? undefined}
            alt={`Póster de la película ${pelicula.titulo}`}
            loading="lazy"
            onError={() => setPosterFallido(pelicula.poster_url)}
          />
        ) : (
          <div
            className="poster-placeholder"
            role="img"
            aria-label={`No hay póster disponible para ${pelicula.titulo}`}
          >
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
