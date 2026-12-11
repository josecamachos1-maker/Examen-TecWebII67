import { Helmet } from "react-helmet-async";

interface PageMetaProps {
  titulo: string;
  descripcion: string;
}

export default function PageMeta({ titulo, descripcion }: PageMetaProps) {
  return (
    <Helmet>
      <title>{titulo}</title>
      <meta name="description" content={descripcion} data-rh="true" />
      <meta property="og:title" content={titulo} data-rh="true" />
      <meta property="og:description" content={descripcion} data-rh="true" />
      <meta property="og:type" content="website" data-rh="true" />
      <meta property="og:image" content="/og-peliculas.svg" data-rh="true" />
      <meta name="twitter:card" content="summary_large_image" />
    </Helmet>
  );
}
