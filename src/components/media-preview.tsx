import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { MediaCard } from "@/components/media-card";
import { getHomepageMedia, type ResolvedMedia } from "@/lib/media";

export function MediaPreview() {
  const [items, setItems] = useState<ResolvedMedia[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let active = true;
    getHomepageMedia()
      .then((rows) => {
        if (active) setItems(rows);
      })
      .catch(() => {
        if (active) {
          setItems([]);
          setLoadError(true);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="media-preview-section" aria-labelledby="media-preview-title">
      <div className="page-width">
        <div className="media-section-heading">
          <div>
            <p className="eyebrow text-secondary">FÓRUM EM IMAGENS</p>
            <h2 id="media-preview-title">Momentos que ficam.</h2>
          </div>
          <p>Fotografias e vídeos das conversas, oficinas e ideias que dão vida ao Fórum.</p>
        </div>

        {loading ? (
          <div className="media-loading" aria-live="polite">
            A carregar a galeria…
          </div>
        ) : items.length > 0 ? (
          <div className="media-grid media-grid-preview">
            {items.map((media) => (
              <MediaCard media={media} key={media.id} />
            ))}
          </div>
        ) : (
          <div className="media-empty media-empty-preview" role={loadError ? "status" : undefined}>
            <p className="eyebrow">
              {loadError ? "GALERIA TEMPORARIAMENTE INDISPONÍVEL" : "CONTEÚDOS EM BREVE"}
            </p>
            <p>
              {loadError
                ? "Não foi possível carregar os conteúdos neste momento."
                : "A galeria será actualizada durante e depois do Fórum."}
            </p>
          </div>
        )}

        <Link to="/media" className="media-more-link">
          Explorar a galeria completa <ArrowRight size={17} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
