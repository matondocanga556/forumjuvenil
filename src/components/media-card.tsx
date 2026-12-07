import { ImageOff, Play } from "lucide-react";
import {
  formatMediaDate,
  getYouTubeVideoId,
  mediaCategories,
  type ResolvedAdminMedia,
  type ResolvedMedia,
} from "@/lib/media";

type MediaCardMedia = ResolvedMedia | ResolvedAdminMedia;

function categoryLabel(category: string) {
  return mediaCategories.find((item) => item.value === category)?.label ?? "Outros momentos";
}

export function MediaVisual({ media }: { media: MediaCardMedia }) {
  if (media.source_type === "youtube") {
    const videoId = media.youtubeVideoId ?? getYouTubeVideoId(media.youtube_url);
    if (!videoId) return <UnavailableMedia />;

    return (
      <div className="media-card-visual media-video-visual">
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${videoId}?rel=0`}
          title={`Vídeo: ${media.title}`}
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      </div>
    );
  }

  if (!media.previewUrl) return <UnavailableMedia />;

  if (media.media_type === "video") {
    return (
      <div className="media-card-visual media-video-visual">
        <video
          src={media.previewUrl}
          controls
          preload="metadata"
          playsInline
          aria-label={media.title}
        />
      </div>
    );
  }

  return (
    <div className="media-card-visual media-photo-visual">
      <img src={media.previewUrl} alt={media.alt_text || media.title} loading="lazy" />
    </div>
  );
}

function UnavailableMedia() {
  return (
    <div className="media-card-visual media-unavailable" aria-label="Pré-visualização indisponível">
      <ImageOff aria-hidden="true" />
      <span>Pré-visualização indisponível</span>
    </div>
  );
}

export function MediaCard({ media, admin = false }: { media: MediaCardMedia; admin?: boolean }) {
  const displayDate = formatMediaDate(media.event_date);

  return (
    <article className={`media-card${admin ? " media-card-admin" : ""}`}>
      <MediaVisual media={media} />
      <div className="media-card-copy">
        <div className="media-card-meta">
          <span className="media-category-tag">{categoryLabel(media.category)}</span>
          {media.media_type === "video" && (
            <span className="media-type-tag">
              <Play size={12} aria-hidden="true" /> Vídeo
            </span>
          )}
        </div>
        <h3>{media.title}</h3>
        {media.description && <p>{media.description}</p>}
        {displayDate && <time dateTime={media.event_date ?? undefined}>{displayDate}</time>}
      </div>
    </article>
  );
}
