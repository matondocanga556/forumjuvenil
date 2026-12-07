import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { EventLayout } from "@/components/event-layout";
import { MediaCard } from "@/components/media-card";
import { pageHead } from "@/lib/page-head";
import {
  getPublicMediaPage,
  mediaCategories,
  MEDIA_PAGE_SIZE,
  type MediaCategory,
  type MediaType,
  type ResolvedMedia,
} from "@/lib/media";

export const Route = createFileRoute("/media")({
  head: () =>
    pageHead(
      "Fotografias e vídeos do Fórum",
      "Reviva os momentos, painéis, oficinas e projectos do Fórum Juvenil de Literacia Digital e Cidadania Global.",
    ),
  component: MediaPage,
});

function MediaPage() {
  const [mediaType, setMediaType] = useState<MediaType | "all">("all");
  const [category, setCategory] = useState<MediaCategory | "all">("all");
  const [eventDate, setEventDate] = useState("");
  const [items, setItems] = useState<ResolvedMedia[]>([]);
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError(false);
    setItems([]);
    setOffset(0);

    getPublicMediaPage({
      mediaType,
      category,
      ...(eventDate ? { eventDate } : {}),
      offset: 0,
      limit: MEDIA_PAGE_SIZE,
    })
      .then((rows) => {
        if (!active) return;
        setItems(rows);
        setOffset(rows.length);
        setHasMore(rows.length === MEDIA_PAGE_SIZE);
      })
      .catch(() => {
        if (!active) return;
        setItems([]);
        setHasMore(false);
        setLoadError(true);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [mediaType, category, eventDate, retryCount]);

  async function loadMore() {
    setLoadingMore(true);
    setLoadError(false);
    try {
      const rows = await getPublicMediaPage({
        mediaType,
        category,
        ...(eventDate ? { eventDate } : {}),
        offset,
        limit: MEDIA_PAGE_SIZE,
      });
      setItems((current) => [...current, ...rows]);
      setOffset((current) => current + rows.length);
      setHasMore(rows.length === MEDIA_PAGE_SIZE);
    } catch {
      setLoadError(true);
    } finally {
      setLoadingMore(false);
    }
  }

  return (
    <EventLayout>
      <section className="media-page-hero">
        <div className="page-width">
          <p className="eyebrow">FÓRUM JUVENIL · MEMÓRIAS</p>
          <h1>Fotografias e vídeos</h1>
          <p>Os encontros, as ideias e as soluções que construímos em conjunto.</p>
        </div>
      </section>

      <section className="page-width media-gallery-section" aria-labelledby="media-gallery-title">
        <div className="media-gallery-heading">
          <div>
            <p className="eyebrow text-secondary">A GALERIA</p>
            <h2 id="media-gallery-title">Momentos do Fórum</h2>
          </div>
          <p>Explore os registos por formato, actividade e data.</p>
        </div>

        <div className="media-filters" aria-label="Filtros da galeria">
          <label className="media-filter">
            <span>Tipo de conteúdo</span>
            <select
              value={mediaType}
              disabled={loadingMore}
              onChange={(event) => setMediaType(event.target.value as MediaType | "all")}
            >
              <option value="all">Todos</option>
              <option value="photo">Fotografias</option>
              <option value="video">Vídeos</option>
            </select>
          </label>
          <label className="media-filter">
            <span>Álbum ou actividade</span>
            <select
              value={category}
              disabled={loadingMore}
              onChange={(event) => setCategory(event.target.value as MediaCategory | "all")}
            >
              <option value="all">Todas as actividades</option>
              {mediaCategories.map((item) => (
                <option value={item.value} key={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
          <label className="media-filter">
            <span>Data do conteúdo</span>
            <input
              type="date"
              value={eventDate}
              disabled={loadingMore}
              onChange={(event) => setEventDate(event.target.value)}
            />
          </label>
        </div>

        {loading ? (
          <div className="media-loading" aria-live="polite">
            A carregar a galeria…
          </div>
        ) : loadError && items.length === 0 ? (
          <div className="media-empty" role="status">
            <p className="eyebrow">GALERIA TEMPORARIAMENTE INDISPONÍVEL</p>
            <p>Não foi possível carregar os conteúdos. Tente novamente.</p>
            <button
              className="media-secondary-button"
              type="button"
              onClick={() => setRetryCount((current) => current + 1)}
            >
              Tentar novamente
            </button>
          </div>
        ) : items.length > 0 ? (
          <>
            <div className="media-grid">
              {items.map((media) => (
                <MediaCard media={media} key={media.id} />
              ))}
            </div>
            {loadError && (
              <div className="media-inline-error" role="status">
                <p>Não foi possível carregar mais conteúdos. Tente novamente.</p>
                <button
                  className="media-secondary-button"
                  type="button"
                  onClick={loadMore}
                  disabled={loadingMore}
                >
                  Tentar novamente
                </button>
              </div>
            )}
            {hasMore && !loadError && (
              <div className="media-load-more-wrap">
                <button
                  className="media-secondary-button"
                  type="button"
                  onClick={loadMore}
                  disabled={loadingMore}
                >
                  {loadingMore ? "A carregar…" : "Carregar mais"}
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="media-empty">
            <p className="eyebrow">CONTEÚDOS EM BREVE</p>
            <p>A galeria será actualizada durante e depois do Fórum.</p>
          </div>
        )}
      </section>
    </EventLayout>
  );
}
