import { describe, expect, it, vi } from "vitest";

vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));

import { getYouTubeVideoId, PUBLIC_MEDIA_COLUMNS } from "@/lib/media";
import { uploadMediaFile } from "@/lib/tus-upload";

describe("getYouTubeVideoId", () => {
  it.each([
    "https://www.youtube.com/watch?v=AbCdEf12345",
    "https://youtu.be/AbCdEf12345?t=20",
    "https://youtube.com/embed/AbCdEf12345",
    "https://m.youtube.com/shorts/AbCdEf12345",
    "https://www.youtube-nocookie.com/embed/AbCdEf12345",
  ])("accepts supported YouTube URL %s", (url) => {
    expect(getYouTubeVideoId(url)).toBe("AbCdEf12345");
  });

  it.each([
    "http://www.youtube.com/watch?v=AbCdEf12345",
    "https://youtube.com.evil.example/watch?v=AbCdEf12345",
    "https://vimeo.com/AbCdEf12345",
    "https://youtube.com/watch?v=too-short",
    "not a URL",
  ])("rejects unsupported video URL %s", (url) => {
    expect(getYouTubeVideoId(url)).toBeNull();
  });
});

describe("public media data", () => {
  it("does not select the internal creator identifier", () => {
    expect(PUBLIC_MEDIA_COLUMNS.split(",")).not.toContain("created_by");
  });
});

describe("uploadMediaFile", () => {
  function stubFile(type: string, size: number): File {
    return { type, size, name: "media.test" } as File;
  }

  it("rejects photographs larger than 20 MB before requesting credentials", async () => {
    await expect(
      uploadMediaFile(stubFile("image/jpeg", 20 * 1024 * 1024 + 1), "photo", vi.fn()),
    ).rejects.toThrow("20 MB");
  });

  it("rejects uploaded videos larger than 50 MB before requesting credentials", async () => {
    await expect(
      uploadMediaFile(stubFile("video/mp4", 50 * 1024 * 1024 + 1), "video", vi.fn()),
    ).rejects.toThrow("50 MB");
  });

  it("rejects unsupported MIME types", async () => {
    await expect(uploadMediaFile(stubFile("image/svg+xml", 100), "photo", vi.fn())).rejects.toThrow(
      "Formato não suportado",
    );
  });
});
