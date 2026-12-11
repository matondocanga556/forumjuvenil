import { z } from "zod";

export const adminTokenSchema = z.string().min(40).max(4096);
export const collectionSchema = z.enum(["participant", "sponsorship"]);
export const listInputSchema = z.object({
  accessToken: adminTokenSchema,
  collection: collectionSchema,
  page: z.number().int().min(1).max(100_000),
  search: z.string().trim().max(100).default(""),
  status: z.string().max(40).default("all"),
});
export const updateInputSchema = z.object({
  accessToken: adminTokenSchema,
  collection: collectionSchema,
  id: z.string().uuid(),
  status: z.enum([
    "received",
    "contacted",
    "confirmed",
    "cancelled",
    "in_progress",
    "accepted",
    "declined",
  ]),
  notes: z.string().max(4000),
});
export const exportInputSchema = z.object({
  accessToken: adminTokenSchema,
  collection: collectionSchema,
  search: z.string().trim().max(100).default(""),
  status: z.string().max(40).default("all"),
});

export type AdminCollection = z.infer<typeof collectionSchema>;
export type AdminSubmissionStatus = z.infer<typeof updateInputSchema>["status"];

export function isAllowedStatus(collection: AdminCollection, status: string): boolean {
  const allowed =
    collection === "participant"
      ? ["received", "contacted", "confirmed", "cancelled"]
      : ["received", "in_progress", "accepted", "declined"];
  return allowed.includes(status);
}

export function sanitizedSearch(value: string): string {
  return value
    .replace(/[^\p{L}\p{N}@+.\-_ ]/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 80);
}

export function getSearchFilter(collection: AdminCollection, search: string): string | null {
  const term = sanitizedSearch(search);
  if (!term) return null;
  const pattern = `"%${term}%"`;
  return collection === "participant"
    ? `reference.ilike.${pattern},full_name.ilike.${pattern},email.ilike.${pattern},phone.ilike.${pattern}`
    : `reference.ilike.${pattern},organization.ilike.${pattern},contact_name.ilike.${pattern},email.ilike.${pattern},phone.ilike.${pattern}`;
}

export function getPageRange(page: number, pageSize: number): { from: number; to: number } {
  const from = (page - 1) * pageSize;
  return { from, to: from + pageSize - 1 };
}

export function csvCell(value: unknown): string {
  let text =
    value === null || value === undefined
      ? ""
      : Array.isArray(value)
        ? value.join("; ")
        : String(value);
  if (/^\s*[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

export function csvDocument(headers: string[], rows: unknown[][]): string {
  return `\uFEFF${[headers, ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n")}`;
}

export function validateExportSize(rowCount: number, limit: number): void {
  if (rowCount > limit)
    throw new Error(
      "O volume excede o limite por exportação. Aplique um filtro e tente novamente.",
    );
}
