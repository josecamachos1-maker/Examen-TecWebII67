import { Link } from "react-router-dom";
import PageMeta from "../components/PageMeta";

const generosEjemplo = [
  "Drama",
  "Comedia",
  "Acción",
  "Ciencia ficción",
  "Suspenso",
];

export default function HomePage() {
  return (
    <main>
      <PageMeta
        titulo="Cinéfilo | Explora el cine"
        descripcion="Descubre películas por género, revisa sus sinopsis y consulta valoraciones en un catálogo pensado para amantes del cine."
      />

      <section className="hero-section">
        <div className="hero-copy">
          <p className="eyebrow">Un buen plan empieza con una película</p>
          <h1>Historias para cada noche de cine.</h1>
          <p className="hero-description">
            Explora un catálogo curado, encuentra nuevos géneros y elige tu
            próxima película con información clara y valoraciones de 0 a 10.
          </p>
          <Link className="button button-primary button-large" to="/login">
            Entrar al catálogo <span aria-hidden="true">→</span>
          </Link>
          <p className="hero-note">
            Películas, géneros y valoraciones en un solo lugar.
          </p>
        </div>
        <div
          className="hero-art"
          aria-label="Ilustración de una claqueta de cine"
        >
          <div className="film-ticket">
            <span className="ticket-overline">CINE · SIS-215</span>
            <span className="ticket-symbol" aria-hidden="true">
              ▶
            </span>
            <span className="ticket-title">
              TU PRÓXIMA
              <br />
              PELÍCULA
            </span>
            <span className="ticket-line" />
            <span className="ticket-caption">elige · mira · valora</span>
          </div>
          <span className="hero-spark hero-spark-one" aria-hidden="true">
            ✳
          </span>
          <span className="hero-spark hero-spark-two" aria-hidden="true">
            ✦
          </span>
        </div>
      </section>

      <section className="intro-section section-container" id="catalogo">
        <div className="section-label">01 / EL CATÁLOGO</div>
        <div className="intro-grid">
          <h2>Menos tiempo buscando. Más tiempo disfrutando.</h2>
          <p>
            Consulta títulos, año de estreno, género y sinopsis antes de darle
            play. El catálogo reúne la información esencial para elegir una
            película que vaya con tu momento.
          </p>
        </div>
        <div className="catalog-points">
          <article>
            <span>01</span>
            <h3>Explora</h3>
            <p>Recorre películas en una vista simple y visual.</p>
          </article>
          <article>
            <span>02</span>
            <h3>Filtra</h3>
            <p>Encuentra títulos por nombre o por género.</p>
          </article>
          <article>
            <span>03</span>
            <h3>Elige</h3>
            <p>Compara sinopsis y valoraciones antes de decidir.</p>
          </article>
        </div>
      </section>

      <section className="genres-section" id="generos">
        <div className="section-container genres-content">
          <div>
            <div className="section-label section-label-light">
              02 / LOS GÉNEROS
            </div>
            <h2>¿Qué historia te apetece hoy?</h2>
            <p>
              Del humor ligero a los mundos imaginarios, los géneros ayudan a
              descubrir películas según el ánimo y el tipo de historia que
              buscas.
            </p>
          </div>
          <ul
            className="genre-list"
            aria-label="Ejemplos de géneros cinematográficos"
          >
            {generosEjemplo.map((genero, indice) => (
              <li key={genero}>
                <span>0{indice + 1}</span>
                {genero}
                <span aria-hidden="true">↗</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="ratings-section section-container" id="valoraciones">
        <div className="section-label">03 / LAS VALORACIONES</div>
        <div className="ratings-grid">
          <div>
            <h2>Una puntuación para orientar tu elección.</h2>
            <p>
              Cada película muestra una valoración de 0 a 10 registrada por el
              administrador. Es una referencia rápida para comparar títulos; la
              sinopsis y tus gustos siguen teniendo la última palabra.
            </p>
          </div>
          <div
            className="rating-display"
            aria-label="La valoración se muestra sobre diez puntos"
          >
            <span className="rating-star" aria-hidden="true">
              ★
            </span>
            <strong>0—10</strong>
            <span>Puntuación visible en cada ficha</span>
          </div>
        </div>
        <div className="closing-banner">
          <div>
            <span>¿Listo para encontrar tu próxima favorita?</span>
            <strong>Tu catálogo te espera.</strong>
          </div>
          <Link className="button button-light" to="/login">
            Iniciar sesión <span aria-hidden="true">→</span>
          </Link>
        </div>
      </section>
    </main>
  );
}
