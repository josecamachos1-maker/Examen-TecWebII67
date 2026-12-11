import { useState } from "react";
import type { FormEvent } from "react";
import type {
  Genero,
  PeliculaConGenero,
  PeliculaFormulario,
} from "../types/movie";

interface FormularioValores {
  titulo: string;
  anio: string;
  valoracion: string;
  genero_id: string;
  sinopsis: string;
  poster_url: string;
}

type ErroresFormulario = Partial<Record<keyof FormularioValores, string>>;

interface MovieFormProps {
  generos: Genero[];
  pelicula?: PeliculaConGenero;
  alGuardar: (pelicula: PeliculaFormulario) => Promise<void>;
  alCancelar: () => void;
}

function valoresIniciales(pelicula?: PeliculaConGenero): FormularioValores {
  return {
    titulo: pelicula?.titulo ?? "",
    anio: pelicula ? String(pelicula.anio) : "",
    valoracion: pelicula ? String(pelicula.valoracion) : "",
    genero_id:
      pelicula?.genero_id === null || pelicula?.genero_id === undefined
        ? ""
        : String(pelicula.genero_id),
    sinopsis: pelicula?.sinopsis ?? "",
    poster_url: pelicula?.poster_url ?? "",
  };
}

function validarValores(
  valores: FormularioValores,
  generos: Genero[],
): ErroresFormulario {
  const errores: ErroresFormulario = {};
  const titulo = valores.titulo.trim();
  const anio = Number(valores.anio);
  const valoracion = Number(valores.valoracion);
  const anioActual = new Date().getFullYear();

  if (titulo.length < 3)
    errores.titulo = "Escribe un título de al menos 3 caracteres.";
  if (
    !valores.anio.trim() ||
    !Number.isInteger(anio) ||
    anio < 1888 ||
    anio > anioActual
  ) {
    errores.anio = `Ingresa un año entero entre 1888 y ${anioActual}.`;
  }
  if (
    !valores.valoracion.trim() ||
    !Number.isFinite(valoracion) ||
    valoracion < 0 ||
    valoracion > 10
  ) {
    errores.valoracion = "La valoración debe estar entre 0 y 10.";
  }
  if (
    !valores.genero_id ||
    !Number.isInteger(Number(valores.genero_id)) ||
    !generos.some((genero) => genero.id === Number(valores.genero_id))
  ) {
    errores.genero_id = "Selecciona un género válido.";
  }
  if (!valores.sinopsis.trim()) errores.sinopsis = "Escribe una sinopsis.";

  const poster = valores.poster_url.trim();
  if (poster && !poster.startsWith("/posters/")) {
    try {
      const url = new URL(poster);
      if (url.protocol !== "https:" && url.protocol !== "http:") {
        errores.poster_url = "Usa una ruta /posters/ o una URL HTTP/HTTPS.";
      }
    } catch {
      errores.poster_url = "Usa una ruta /posters/ o una URL HTTP/HTTPS válida.";
    }
  } else if (poster.includes("..") || poster.includes("\\")) {
    errores.poster_url = "La ruta local del póster no es válida.";
  }

  return errores;
}

export default function MovieForm({
  generos,
  pelicula,
  alGuardar,
  alCancelar,
}: MovieFormProps) {
  const [valores, setValores] = useState(() => valoresIniciales(pelicula));
  const [errores, setErrores] = useState<ErroresFormulario>({});
  const [errorServidor, setErrorServidor] = useState("");
  const [guardando, setGuardando] = useState(false);

  function cambiarCampo(campo: keyof FormularioValores, valor: string) {
    setValores((actuales) => ({ ...actuales, [campo]: valor }));
    setErrores((actuales) => ({ ...actuales, [campo]: undefined }));
  }

  async function manejarEnvio(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const nuevosErrores = validarValores(valores, generos);
    setErrores(nuevosErrores);
    setErrorServidor("");

    if (Object.keys(nuevosErrores).length > 0) return;

    setGuardando(true);
    try {
      await alGuardar({
        id: pelicula?.id,
        titulo: valores.titulo.trim(),
        anio: Number(valores.anio),
        valoracion: Number(valores.valoracion),
        genero_id: Number(valores.genero_id),
        sinopsis: valores.sinopsis.trim(),
        poster_url: valores.poster_url.trim() || null,
      });
    } catch (error) {
      setErrorServidor(
        error instanceof Error
          ? error.message
          : "No se pudo guardar la película.",
      );
    } finally {
      setGuardando(false);
    }
  }

  return (
    <form className="movie-form" onSubmit={manejarEnvio} noValidate>
      <div className="form-grid">
        <div className="form-field form-field-wide">
          <label htmlFor="titulo">Título</label>
          <input
            id="titulo"
            value={valores.titulo}
            onChange={(evento) => cambiarCampo("titulo", evento.target.value)}
            aria-invalid={Boolean(errores.titulo)}
            aria-describedby={errores.titulo ? "error-titulo" : undefined}
            maxLength={140}
            minLength={3}
            required
          />
          {errores.titulo && (
            <p className="field-error" id="error-titulo">
              {errores.titulo}
            </p>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="anio">Año de estreno</label>
          <input
            id="anio"
            type="number"
            inputMode="numeric"
            value={valores.anio}
            onChange={(evento) => cambiarCampo("anio", evento.target.value)}
            aria-invalid={Boolean(errores.anio)}
            aria-describedby={errores.anio ? "error-anio" : undefined}
            min={1888}
            max={new Date().getFullYear()}
            step={1}
            required
          />
          {errores.anio && (
            <p className="field-error" id="error-anio">
              {errores.anio}
            </p>
          )}
        </div>

        <div className="form-field">
          <label htmlFor="valoracion">Valoración (0 a 10)</label>
          <input
            id="valoracion"
            type="number"
            inputMode="decimal"
            value={valores.valoracion}
            onChange={(evento) =>
              cambiarCampo("valoracion", evento.target.value)
            }
            aria-invalid={Boolean(errores.valoracion)}
            aria-describedby={
              errores.valoracion ? "error-valoracion" : undefined
            }
            min={0}
            max={10}
            step={0.1}
            required
          />
          {errores.valoracion && (
            <p className="field-error" id="error-valoracion">
              {errores.valoracion}
            </p>
          )}
        </div>

        <div className="form-field form-field-wide">
          <label htmlFor="genero_id">Género</label>
          <select
            id="genero_id"
            value={valores.genero_id}
            onChange={(evento) =>
              cambiarCampo("genero_id", evento.target.value)
            }
            aria-invalid={Boolean(errores.genero_id)}
            aria-describedby={errores.genero_id ? "error-genero_id" : undefined}
            required
          >
            <option value="">Selecciona un género</option>
            {generos.map((genero) => (
              <option key={genero.id} value={genero.id}>
                {genero.nombre}
              </option>
            ))}
          </select>
          {errores.genero_id && (
            <p className="field-error" id="error-genero_id">
              {errores.genero_id}
            </p>
          )}
        </div>

        <div className="form-field form-field-wide">
          <label htmlFor="sinopsis">Sinopsis</label>
          <textarea
            id="sinopsis"
            value={valores.sinopsis}
            onChange={(evento) => cambiarCampo("sinopsis", evento.target.value)}
            aria-invalid={Boolean(errores.sinopsis)}
            aria-describedby={errores.sinopsis ? "error-sinopsis" : undefined}
            rows={4}
            maxLength={2000}
            required
          />
          {errores.sinopsis && (
            <p className="field-error" id="error-sinopsis">
              {errores.sinopsis}
            </p>
          )}
        </div>

        <div className="form-field form-field-wide">
          <label htmlFor="poster_url">
            URL del póster <span>(opcional)</span>
          </label>
          <input
            id="poster_url"
            type="text"
            inputMode="url"
            value={valores.poster_url}
            onChange={(evento) =>
              cambiarCampo("poster_url", evento.target.value)
            }
            aria-invalid={Boolean(errores.poster_url)}
            aria-describedby={
              errores.poster_url ? "error-poster_url" : undefined
            }
            placeholder="/posters/coco.jpeg o https://ejemplo.com/poster.jpg"
          />
          {errores.poster_url && (
            <p className="field-error" id="error-poster_url">
              {errores.poster_url}
            </p>
          )}
        </div>
      </div>

      {errorServidor && (
        <p className="form-error" role="alert">
          {errorServidor}
        </p>
      )}
      <div className="form-actions">
        <button
          className="button button-outline"
          type="button"
          onClick={alCancelar}
          disabled={guardando}
        >
          Cancelar
        </button>
        <button
          className="button button-primary"
          type="submit"
          disabled={guardando}
        >
          {guardando
            ? "Guardando…"
            : pelicula
              ? "Guardar cambios"
              : "Crear película"}
        </button>
      </div>
    </form>
  );
}
