import { Link } from "react-router-dom";
import PageMeta from "../components/PageMeta";

export default function NotFoundPage() {
  return (
    <main className="not-found-page">
      <PageMeta
        titulo="Página no encontrada | Cinéfilo"
        descripcion="La página que buscas no está disponible. Regresa al inicio de Cinéfilo."
      />
      <p className="eyebrow">Escena no encontrada</p>
      <h1>404</h1>
      <p>Esta página salió de cartelera.</p>
      <Link className="button button-primary" to="/">
        Volver al inicio
      </Link>
    </main>
  );
}
