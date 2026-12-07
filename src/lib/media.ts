import type { SupabaseClient } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

export const MEDIA_BUCKET = "forum-media";
export const SIGNED_MEDIA_URL_TTL_SECONDS = 900;
export const MEDIA_PAGE_SIZE = 12;

export const PUBLIC_MEDIA_COLUMNS =
  "id,title,description,media_type,source_type,object_path,youtube_url,category,event_date,alt_text,status,is_featured,publication_authorized,sort_order,created_at,updated_at,published_at";
const ADMIN_MEDIA_COLUMNS = PUBLIC_MEDIA_COLUMNS;

export const mediaCategories = [
  { value: "painel", label: "Painéis" },
  { value: "workshop", label: "Workshops e laboratórios" },
  { value: "hackathon", label: "Hackathon" },
  { value: "feira", label: "Feira Digital" },
  { value: "bastidores", label: "Bastidores" },
  { value: "outro", label: "Outros momentos" },
] as const;

export type MediaCategory = (typeof mediaCategories)[number]["value"];
export type MediaType = "photo" | "video";
export type MediaSource = "upload" | "youtube";
export type MediaStatus = "draft" | "published";

export interface PublicForumMedia {
  id: string;
  title: string;
  description: string;
  media_type: MediaType;
  source_type: MediaSource;
  object_path: string | null;
  youtube_url: string | null;
  category: MediaCategory;
  event_date: string | null;
  alt_text: string;
  status: "published";
  is_featured: boolean;
  publication_authorized: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
  published_at: string | null;
}

export interface ForumMedia extends Omit<PublicForumMedia, "status"> {
  status: MediaStatus;
}

export type ForumMediaInput = Omit<ForumMedia, "id" | "created_at" | "updated_at" | "published_at">;

export interface ResolvedMedia extends PublicForumMedia {
  previewUrl: string | null;
  youtubeVideoId: string | null;
}

export interface ResolvedAdminMedia extends ForumMedia {
  previewUrl: string | null;
  youtubeVideoId: string | null;
}

const mediaClient = supabase as unknown as SupabaseClient;

export function getYouTubeVideoId(value: string | null | undefined): string | null {
  if (!value) return null;

  try {
    const url = new URL(value);
    const host = url.hostname.toLowerCase().replace(/^www\./, "");
    const allowedHosts = new Set([
      "youtube.com",
      "m.youtube.com",
      "youtu.be",
      "youtube-nocookie.com",
    ]);
    if (url.protocol !== "https:" || !allowedHosts.has(host)) return null;

    const segments = url.pathname.split("/").filter(Boolean);
    let videoId: string | null = null;

    if (host === "youtu.be") {
      videoId = segments[0] ?? null;
    } else {
      videoId = url.searchParams.get("v");
      if (!videoId && ["embed", "shorts", "live"].includes(segments[0] ?? "")) {
        videoId = segments[1] ?? null;
      }
    }

    return videoId && /^[A-Za-z0-9_-]{11}$/.test(videoId) ? videoId : null;
  } catch {
    return null;
  }
}

async function attachPreviewUrls<
  T extends Pick<ForumMedia, "source_type" | "youtube_url" | "object_path">,
>(rows: T[]): Promise<(T & { previewUrl: string | null; youtubeVideoId: string | null })[]> {
  return Promise.all(
    rows.map(async (row) => {
      const youtubeVideoId =
        row.source_type === "youtube" ? getYouTubeVideoId(row.youtube_url) : null;
      if (row.source_type === "youtube" || !row.object_path) {
        return { ...row, previewUrl: null, youtubeVideoId };
      }

      const { data, error } = await mediaClient.storage
        .from(MEDIA_BUCKET)
        .createSignedUrl(row.object_path, SIGNED_MEDIA_URL_TTL_SECONDS);

      return {
        ...row,
        previewUrl: error ? null : data.signedUrl,
        youtubeVideoId: null,
      };
    }),
  );
}

export async function getHomepageMedia(): Promise<ResolvedMedia[]> {
  const { data, error } = await mediaClient
    .from("forum_media")
    .select(PUBLIC_MEDIA_COLUMNS)
    .eq("status", "published")
    .order("is_featured", { ascending: false })
    .order("sort_order", { ascending: true })
    .order("published_at", { ascending: false })
    .limit(6);

  if (error) throw error;
  return attachPreviewUrls((data ?? []) as PublicForumMedia[]);
}

export async function getPublicMediaPage(options: {
  offset: number;
  limit?: number;
  mediaType?: MediaType | "all";
  category?: MediaCategory | "all";
  eventDate?: string;
}): Promise<ResolvedMedia[]> {
  let query = mediaClient
    .from("forum_media")
    .select(PUBLIC_MEDIA_COLUMNS)
    .eq("status", "published");

  if (options.mediaType && options.mediaType !== "all") {
    query = query.eq("media_type", options.mediaType);
  }
  if (options.category && options.category !== "all") {
    query = query.eq("category", options.category);
  }
  if (options.eventDate) {
    query = query.eq("event_date", options.eventDate);
  }

  const { data, error } = await query
    .order("event_date", { ascending: false, nullsFirst: false })
    .order("published_at", { ascending: false })
    .order("id", { ascending: true })
    .range(options.offset, options.offset + (options.limit ?? MEDIA_PAGE_SIZE) - 1);
  if (error) throw error;
  return attachPreviewUrls((data ?? []) as PublicForumMedia[]);
}

export async function getAdminMedia(): Promise<ResolvedAdminMedia[]> {
  const { data, error } = await mediaClient
    .from("forum_media")
    .select(ADMIN_MEDIA_COLUMNS)
    .order("status", { ascending: true })
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (error) throw error;
  return attachPreviewUrls((data ?? []) as ForumMedia[]);
}

export async function checkMediaAdmin(): Promise<boolean> {
  const { data, error } = await mediaClient.rpc("is_media_admin");
  return !error && data === true;
}

export async function createMediaItem(input: ForumMediaInput): Promise<ForumMedia> {
  const { data, error } = await mediaClient
    .from("forum_media")
    .insert(input)
    .select(ADMIN_MEDIA_COLUMNS)
    .single();
  if (error) throw error;
  return data as ForumMedia;
}

export async function updateMediaItem(
  id: string,
  changes: Partial<ForumMediaInput>,
): Promise<ForumMedia> {
  const { data, error } = await mediaClient
    .from("forum_media")
    .update(changes)
    .eq("id", id)
    .select(ADMIN_MEDIA_COLUMNS)
    .single();
  if (error) throw error;
  return data as ForumMedia;
}

export async function deleteMediaItem(item: ForumMedia): Promise<void> {
  if (item.object_path) {
    const { error: storageError } = await mediaClient.storage
      .from(MEDIA_BUCKET)
      .remove([item.object_path]);
    if (storageError) throw storageError;
  }

  const { error } = await mediaClient.from("forum_media").delete().eq("id", item.id);
  if (error) throw error;
}

export function formatMediaDate(value: string | null | undefined): string | null {
  if (!value) return null;
  const date = new Date(`${value.slice(0, 10)}T00:00:00`);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat("pt-PT", { dateStyle: "medium" }).format(date);
}
