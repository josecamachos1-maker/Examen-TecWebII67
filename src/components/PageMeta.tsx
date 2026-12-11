import { useLayoutEffect } from "react";

interface PageMetaProps {
  titulo: string;
  descripcion: string;
}

function actualizarMeta(selector: string, contenido: string) {
  const etiquetas = document.head.querySelectorAll<HTMLMetaElement>(selector);

  etiquetas.forEach((etiqueta, indice) => {
    if (indice === 0) {
      etiqueta.content = contenido;
    } else {
      etiqueta.remove();
    }
  });
}

export default function PageMeta({ titulo, descripcion }: PageMetaProps) {
  useLayoutEffect(() => {
    document.title = titulo;
    actualizarMeta('meta[name="description"]', descripcion);
    actualizarMeta('meta[property="og:title"]', titulo);
    actualizarMeta('meta[property="og:description"]', descripcion);
    actualizarMeta('meta[property="og:type"]', "website");
    actualizarMeta('meta[property="og:image"]', "/og-peliculas.svg");
  }, [titulo, descripcion]);

  return null;
}
