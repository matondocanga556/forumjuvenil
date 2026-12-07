import { supabase } from "@/integrations/supabase/client";
import { MEDIA_BUCKET } from "@/lib/media";

const MAX_PHOTO_BYTES = 20 * 1024 * 1024;
const MAX_VIDEO_BYTES = 50 * 1024 * 1024;
const CHUNK_BYTES = 6 * 1024 * 1024;
const EXTENSION_BY_TYPE: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "video/mp4": "mp4",
  "video/webm": "webm",
};

interface SavedUpload {
  uploadUrl: string;
  objectPath: string;
}

class TusUploadError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

function tusEndpoint(): string {
  const projectUrl = import.meta.env["VITE_SUPABASE_URL"] as string | undefined;
  if (!projectUrl) throw new Error("A configuração de armazenamento não está disponível.");

  const url = new URL(projectUrl);
  if (url.hostname.endsWith(".supabase.co")) {
    const projectRef = url.hostname.slice(0, -".supabase.co".length);
    return `https://${projectRef}.storage.supabase.co/storage/v1/upload/resumable`;
  }
  return `${url.origin}/storage/v1/upload/resumable`;
}

function encodeMetadata(value: string): string {
  return window.btoa(value);
}

function objectExtension(file: File): string {
  const extension = EXTENSION_BY_TYPE[file.type];
  if (!extension) throw new Error("Formato não suportado. Use JPG, PNG, WebP, MP4 ou WebM.");
  return extension;
}

async function getResumeKey(userId: string, file: File): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", await file.arrayBuffer());
  const fingerprint = Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");
  return `forum-media-tus:${encodeURIComponent(userId)}:${fingerprint}`;
}

function readSavedUpload(key: string, endpoint: string): SavedUpload | null {
  try {
    const value: unknown = JSON.parse(window.localStorage.getItem(key) ?? "null");
    if (!value || typeof value !== "object") return null;

    const candidate = value as Partial<SavedUpload>;
    if (typeof candidate.uploadUrl !== "string" || typeof candidate.objectPath !== "string")
      return null;
    if (!/^uploads\/[0-9a-f-]+\.(jpg|jpeg|png|webp|mp4|webm)$/.test(candidate.objectPath))
      return null;

    const uploadUrl = new URL(candidate.uploadUrl);
    const endpointUrl = new URL(endpoint);
    if (
      uploadUrl.origin !== endpointUrl.origin ||
      !uploadUrl.pathname.startsWith(`${endpointUrl.pathname}/`)
    ) {
      return null;
    }

    return { uploadUrl: uploadUrl.toString(), objectPath: candidate.objectPath };
  } catch {
    return null;
  }
}

function saveUpload(key: string, upload: SavedUpload): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(upload));
  } catch {
    // Keep the current transfer usable when browser storage is disabled or full.
  }
}

function removeSavedUpload(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // The upload is complete; stale browser state can be overwritten on the next transfer.
  }
}

async function uploadOffset(
  uploadUrl: string,
  accessToken: string,
  apiKey: string,
): Promise<number> {
  const response = await fetch(uploadUrl, {
    method: "HEAD",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      apikey: apiKey,
      "Tus-Resumable": "1.0.0",
    },
  });

  if (!response.ok) {
    throw new TusUploadError("Não foi possível retomar o carregamento.", response.status);
  }
  const offset = Number(response.headers.get("Upload-Offset"));
  if (!Number.isFinite(offset) || offset < 0) {
    throw new Error("O servidor devolveu um progresso inválido.");
  }
  return offset;
}

function patchChunk(
  uploadUrl: string,
  chunk: Blob,
  offset: number,
  fileSize: number,
  accessToken: string,
  apiKey: string,
  onProgress: (progress: number) => void,
): Promise<number> {
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open("PATCH", uploadUrl);
    request.setRequestHeader("Authorization", `Bearer ${accessToken}`);
    request.setRequestHeader("apikey", apiKey);
    request.setRequestHeader("Tus-Resumable", "1.0.0");
    request.setRequestHeader("Upload-Offset", String(offset));
    request.setRequestHeader("Content-Type", "application/offset+octet-stream");

    request.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        onProgress(Math.min(99, ((offset + event.loaded) / fileSize) * 100));
      }
    };

    request.onerror = () =>
      reject(new TusUploadError("A ligação foi interrompida durante o carregamento.", 0));
    request.onload = () => {
      if (request.status !== 204) {
        reject(new TusUploadError("O Supabase recusou um bloco do ficheiro.", request.status));
        return;
      }

      const nextOffset = Number(request.getResponseHeader("Upload-Offset"));
      if (!Number.isFinite(nextOffset) || nextOffset <= offset) {
        reject(new Error("O servidor não confirmou o bloco carregado."));
        return;
      }
      resolve(nextOffset);
    };

    request.send(chunk);
  });
}

async function createUpload(
  endpoint: string,
  objectPath: string,
  file: File,
  accessToken: string,
  apiKey: string,
): Promise<string> {
  const metadata: [string, string][] = [
    ["bucketName", MEDIA_BUCKET],
    ["objectName", objectPath],
    ["contentType", file.type],
    ["cacheControl", "3600"],
  ];
  const uploadMetadata = metadata
    .map(([key, value]) => `${key} ${encodeMetadata(value)}`)
    .join(",");

  const creation = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      apikey: apiKey,
      "Tus-Resumable": "1.0.0",
      "Upload-Length": String(file.size),
      "Upload-Metadata": uploadMetadata,
    },
  });

  if (creation.status !== 201) {
    throw new TusUploadError(
      "Não foi possível iniciar o carregamento do ficheiro.",
      creation.status,
    );
  }

  const location = creation.headers.get("Location");
  if (!location) throw new Error("O servidor não devolveu o endereço do carregamento.");
  const uploadUrl = new URL(location, endpoint);
  if (uploadUrl.origin !== new URL(endpoint).origin) {
    throw new Error("O servidor devolveu um endereço de carregamento inválido.");
  }
  return uploadUrl.toString();
}

export async function uploadMediaFile(
  file: File,
  mediaType: "photo" | "video",
  onProgress: (progress: number) => void,
): Promise<string> {
  const extension = objectExtension(file);
  const maximum = mediaType === "photo" ? MAX_PHOTO_BYTES : MAX_VIDEO_BYTES;

  if (file.size <= 0 || file.size > maximum) {
    const limit = mediaType === "photo" ? 20 : 50;
    throw new Error(`O ficheiro excede o limite de ${limit} MB para este tipo de media.`);
  }
  if (mediaType === "photo" && !file.type.startsWith("image/")) {
    throw new Error("Escolha um ficheiro de imagem JPG, PNG ou WebP.");
  }
  if (mediaType === "video" && !file.type.startsWith("video/")) {
    throw new Error("Escolha um vídeo MP4 ou WebM.");
  }

  const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
  const session = sessionData.session;
  const accessToken = session?.access_token;
  const apiKey = import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"] as string | undefined;
  if (sessionError || !session || !accessToken || !apiKey) {
    throw new Error("A sessão administrativa expirou. Inicie sessão novamente.");
  }

  const endpoint = tusEndpoint();
  const resumeKey = await getResumeKey(session.user.id, file);
  let savedUpload = readSavedUpload(resumeKey, endpoint);
  let uploadUrl = "";
  let objectPath = "";
  let offset = 0;

  if (savedUpload) {
    try {
      offset = await uploadOffset(savedUpload.uploadUrl, accessToken, apiKey);
      if (offset > file.size) throw new Error("O servidor devolveu um progresso inválido.");
      uploadUrl = savedUpload.uploadUrl;
      objectPath = savedUpload.objectPath;
    } catch (error) {
      if (error instanceof TusUploadError && [404, 410].includes(error.status)) {
        removeSavedUpload(resumeKey);
        savedUpload = null;
      } else {
        throw error;
      }
    }
  }

  if (!savedUpload) {
    objectPath = `uploads/${crypto.randomUUID()}.${extension}`;
    uploadUrl = await createUpload(endpoint, objectPath, file, accessToken, apiKey);
    saveUpload(resumeKey, { uploadUrl, objectPath });
    offset = 0;
  }

  let retries = 0;
  onProgress(file.size === 0 ? 0 : Math.min(99, (offset / file.size) * 100));

  while (offset < file.size) {
    const end = Math.min(offset + CHUNK_BYTES, file.size);
    try {
      offset = await patchChunk(
        uploadUrl,
        file.slice(offset, end),
        offset,
        file.size,
        accessToken,
        apiKey,
        onProgress,
      );
      retries = 0;
      onProgress(Math.min(99, (offset / file.size) * 100));
    } catch (error) {
      const status = error instanceof TusUploadError ? error.status : 0;
      if ((status >= 400 && status < 500) || retries >= 4) throw error;
      retries += 1;
      await new Promise((resolve) => setTimeout(resolve, 750 * retries));
      offset = await uploadOffset(uploadUrl, accessToken, apiKey);
      onProgress(Math.min(99, (offset / file.size) * 100));
    }
  }

  removeSavedUpload(resumeKey);
  onProgress(100);
  return objectPath;
}
