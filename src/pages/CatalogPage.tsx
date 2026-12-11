import { useEffect, useMemo, useState } from "react";
import type { ChangeEvent } from "react";
import { useLocation } from "react-router-dom";
import MovieCard from "../components/MovieCard";
import PageMeta from "../components/PageMeta";
import { cargarCatalogo } from "../services/movieService";
import { mensajeError } from "../services/supabaseClient";
import type { Genero, PeliculaConGenero } from "../types/movie";

type OrdenValoracion = "mayor" | "menor";
type FiltroGenero = number | "sin-genero" | "";

export default function CatalogPage() {
  const [peliculas, setPeliculas] = useState<PeliculaConGenero[]>([]);
  const [generos, setGeneros] = useState<Genero[]>([]);
  const [busqueda, setBusqueda] = useState("");
  const [generoSeleccionado, setGeneroSeleccionado] =
    useState<FiltroGenero>("");
  const [orden, setOrden] = useState<OrdenValoracion>("mayor");
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const location = useLocation();
  const aviso = (location.state as { aviso?: string } | null)?.aviso;

  useEffect(() => {
    cargarCatalogo()
      .then((catalogo) => {
        setPeliculas(catalogo.peliculas);
        setGeneros(catalogo.generos);
      })
      .catch((requestError: unknown) => {
        setError(mensajeError(requestError, "No se pudo cargar el catálogo."));
      })
      .finally(() => setCargando(false));
  }, []);

  const peliculasFiltradas = useMemo(() => {
    const textoBuscado = busqueda.trim().toLocaleLowerCase("es");
    return [...peliculas]
      .filter((pelicula) =>
        pelicula.titulo.toLocaleLowerCase("es").includes(textoBuscado) ||
        pelicula.genero.toLocaleLowerCase("es").includes(textoBuscado),
      )
      .filter(
        (pelicula) =>
          generoSeleccionado === "" ||
          (generoSeleccionado === "sin-genero"
            ? pelicula.genero_id === null
            : pelicula.genero_id === generoSeleccionado),
      )
      .sort((primera, segunda) =>
        orden === "mayor"
          ? segunda.valoracion - primera.valoracion
          : primera.valoracion - segunda.valoracion,
      );
  }, [busqueda, generoSeleccionado, orden, peliculas]);

  function actualizarBusqueda(evento: ChangeEvent<HTMLInputElement>) {
    setBusqueda(evento.target.value);
  }

  return (
    <main className="page-container catalog-page">
      <PageMeta
        titulo="Catálogo de películas | Cinéfilo"
        descripcion="Busca películas por título o género y compara sus valoraciones."
      />
      <section className="page-heading">
        <p className="eyebrow">Tu próxima historia está aquí</p>
        <h1>Catálogo de películas</h1>
        <p>Explora títulos, géneros y valoraciones para elegir qué ver.</p>
      </section>

      {aviso && (
        <p className="notice" role="status">
          {aviso}
        </p>
      )}

      <section
        className="catalog-controls"
        aria-label="Buscar y ordenar películas"
      >
        <div className="form-field search-field">
          <label htmlFor="buscar-pelicula">Buscar por título o género</label>
          <input
            id="buscar-pelicula"
            type="search"
            value={busqueda}
            onChange={actualizarBusqueda}
            placeholder="Ej. El viaje de Chihiro"
          />
        </div>
        <div className="form-field">
          <label htmlFor="filtrar-genero">Género</label>
          <select
            id="filtrar-genero"
            value={generoSeleccionado}
            onChange={(evento) => {
              const valor = evento.target.value;
              setGeneroSeleccionado(
                valor === ""
                  ? ""
                  : valor === "sin-genero"
                    ? "sin-genero"
                    : Number(valor),
              );
            }}
          >
            <option value="">Todos los géneros</option>
            <option value="sin-genero">Sin género</option>
            {generos.map((genero) => (
              <option key={genero.id} value={genero.id}>
                {genero.nombre}
              </option>
            ))}
          </select>
        </div>
        <div className="form-field">
          <label htmlFor="ordenar-valoracion">Ordenar valoración</label>
          <select
            id="ordenar-valoracion"
            value={orden}
            onChange={(evento) =>
              setOrden(evento.target.value as OrdenValoracion)
            }
          >
            <option value="mayor">Mayor valoración</option>
            <option value="menor">Menor valoración</option>
          </select>
        </div>
      </section>

      <section className="catalog-results" aria-label="Películas disponibles">
        <div className="results-heading">
          <h2>Películas</h2>
          {!cargando && !error && (
            <span>{peliculasFiltradas.length} resultados</span>
          )}
        </div>
        {cargando && (
          <p className="page-status" role="status">
            Cargando catálogo…
          </p>
        )}
        {error && (
          <p className="feedback feedback-error" role="alert">
            {error}
          </p>
        )}
        {!cargando && !error && peliculas.length === 0 && (
          <p className="empty-state">
            Todavía no hay películas en el catálogo.
          </p>
        )}
        {!cargando &&
          !error &&
          peliculas.length > 0 &&
          peliculasFiltradas.length === 0 && (
            <p className="empty-state">
              No encontramos películas con esos filtros.
            </p>
          )}
        {!cargando && !error && peliculasFiltradas.length > 0 && (
          <div className="movie-grid">
            {peliculasFiltradas.map((pelicula) => (
              <MovieCard key={pelicula.id} pelicula={pelicula} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
