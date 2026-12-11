import { useCallback, useEffect, useRef, useState } from "react";
import MovieCard from "../components/MovieCard";
import MovieForm from "../components/MovieForm";
import PageMeta from "../components/PageMeta";
import {
  cargarCatalogo,
  actualizarPelicula,
  crearPelicula,
  eliminarPelicula,
} from "../services/movieService";
import { mensajeError } from "../services/supabaseClient";
import type {
  Genero,
  PeliculaConGenero,
  PeliculaFormulario,
} from "../types/movie";

export default function AdminMoviesPage() {
  const [peliculas, setPeliculas] = useState<PeliculaConGenero[]>([]);
  const [generos, setGeneros] = useState<Genero[]>([]);
  const [peliculaEditada, setPeliculaEditada] = useState<PeliculaConGenero>();
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [errorCarga, setErrorCarga] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [esError, setEsError] = useState(false);
  const dialogoMensaje = useRef<HTMLDialogElement>(null);

  const actualizarCatalogo = useCallback(async () => {
    const catalogo = await cargarCatalogo();
    setPeliculas(catalogo.peliculas);
    setGeneros(catalogo.generos);
  }, []);

  useEffect(() => {
    actualizarCatalogo()
      .catch((error: unknown) => {
        setErrorCarga(
          mensajeError(error, "No se pudo cargar la administración."),
        );
      })
      .finally(() => setCargando(false));
  }, [actualizarCatalogo]);

  useEffect(() => {
    if (mensaje && dialogoMensaje.current && !dialogoMensaje.current.open) {
      dialogoMensaje.current.showModal();
    }
  }, [mensaje]);

  function cerrarMensaje() {
    dialogoMensaje.current?.close();
    setMensaje("");
  }

  function abrirFormulario(pelicula?: PeliculaConGenero) {
    setPeliculaEditada(pelicula);
    setMostrarFormulario(true);
    setMensaje("");
  }

  function cerrarFormulario() {
    setMostrarFormulario(false);
    setPeliculaEditada(undefined);
  }

  async function guardarPelicula(datos: PeliculaFormulario) {
    try {
      if (datos.id) {
        await actualizarPelicula(datos);
        setMensaje("La película se actualizó correctamente.");
      } else {
        await crearPelicula(datos);
        setMensaje("La película se creó correctamente.");
      }
      setEsError(false);
      cerrarFormulario();
      await actualizarCatalogo();
    } catch (error) {
      const textoError = mensajeError(error, "No se pudo guardar la película.");
      setMensaje(textoError);
      setEsError(true);
      throw new Error(textoError);
    }
  }

  async function confirmarEliminacion(pelicula: PeliculaConGenero) {
    const confirmado = window.confirm(
      `¿Eliminar “${pelicula.titulo}” del catálogo? Esta acción no se puede deshacer.`,
    );
    if (!confirmado) return;

    try {
      await eliminarPelicula(pelicula.id);
      setMensaje(`“${pelicula.titulo}” se eliminó correctamente.`);
      setEsError(false);
      await actualizarCatalogo();
    } catch (error) {
      setMensaje(mensajeError(error, "No se pudo eliminar la película."));
      setEsError(true);
    }
  }

  return (
    <main className="page-container admin-page">
      <PageMeta
        titulo="Administrar películas | Cinéfilo"
        descripcion="Panel privado para crear, editar y eliminar películas del catálogo."
      />
      <section className="page-heading admin-heading">
        <div>
          <p className="eyebrow">Panel de administración</p>
          <h1>Películas</h1>
          <p>Organiza los títulos, géneros y valoraciones del catálogo.</p>
        </div>
        {!mostrarFormulario && (
          <button
            className="button button-primary"
            onClick={() => abrirFormulario()}
          >
            <span aria-hidden="true">＋</span> Nueva película
          </button>
        )}
      </section>

      <dialog
        ref={dialogoMensaje}
        className="feedback-modal"
        aria-labelledby="mensaje-titulo"
        aria-describedby="mensaje-descripcion"
        onClose={() => setMensaje("")}
      >
        <div className="feedback-modal-content">
          <p className={`feedback-modal-label ${esError ? "is-error" : ""}`}>
            {esError ? "No se pudo completar" : "Acción completada"}
          </p>
          <h2 id="mensaje-titulo">
            {esError ? "Revisa el resultado" : "Operación completada"}
          </h2>
          <p id="mensaje-descripcion">{mensaje}</p>
          <button
            className="button button-primary"
            type="button"
            onClick={cerrarMensaje}
            autoFocus
          >
            Cerrar
          </button>
        </div>
      </dialog>

      {mostrarFormulario && (
        <section
          className="admin-form-panel"
          aria-labelledby="formulario-titulo"
        >
          <div className="panel-heading">
            <div>
              <p className="eyebrow">Ficha de película</p>
              <h2 id="formulario-titulo">
                {peliculaEditada ? "Editar película" : "Agregar al catálogo"}
              </h2>
            </div>
            <button
              className="icon-button"
              type="button"
              onClick={cerrarFormulario}
              aria-label="Cerrar formulario"
            >
              ×
            </button>
          </div>
          <MovieForm
            key={peliculaEditada?.id ?? "nueva-pelicula"}
            generos={generos}
            pelicula={peliculaEditada}
            alGuardar={guardarPelicula}
            alCancelar={cerrarFormulario}
          />
        </section>
      )}

      <section className="admin-list-section" aria-label="Administrar catálogo">
        <div className="results-heading">
          <h2>Catálogo actual</h2>
          {!cargando && <span>{peliculas.length} películas</span>}
        </div>
        {cargando && (
          <p className="page-status" role="status">
            Cargando películas…
          </p>
        )}
        {errorCarga && (
          <p className="feedback feedback-error" role="alert">
            {errorCarga}
          </p>
        )}
        {!cargando && !errorCarga && peliculas.length === 0 && (
          <p className="empty-state">
            Aún no hay películas. Puedes agregar la primera.
          </p>
        )}
        {!cargando && peliculas.length > 0 && (
          <div className="movie-grid">
            {peliculas.map((pelicula) => (
              <MovieCard
                key={pelicula.id}
                pelicula={pelicula}
                accionesAdmin
                alEditar={abrirFormulario}
                alEliminar={confirmarEliminacion}
              />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
