import { describe, expect, it } from "vitest";
import {
  csvCell,
  csvDocument,
  exportInputSchema,
  getPageRange,
  getSearchFilter,
  isAllowedStatus,
  listInputSchema,
  updateInputSchema,
  validateExportSize,
} from "@/lib/admin-submissions.schema";

const token = "t".repeat(48);

describe("admin submission input validation", () => {
  it("requires a valid collection, page and token to list", () => {
    expect(
      listInputSchema.safeParse({ accessToken: token, collection: "participant", page: 1 }).success,
    ).toBe(true);
    expect(
      listInputSchema.safeParse({ accessToken: "short", collection: "participant", page: 1 })
        .success,
    ).toBe(false);
    expect(
      listInputSchema.safeParse({ accessToken: token, collection: "public", page: 1 }).success,
    ).toBe(false);
    expect(
      listInputSchema.safeParse({ accessToken: token, collection: "participant", page: 0 }).success,
    ).toBe(false);
  });

  it("requires UUIDs, valid workflow states and bounded internal notes", () => {
    const common = {
      accessToken: token,
      collection: "participant",
      id: "12f0181c-e61d-4bc5-a263-6505b8f3b081",
      status: "contacted",
      notes: "Follow-up",
    };
    expect(updateInputSchema.safeParse(common).success).toBe(true);
    expect(updateInputSchema.safeParse({ ...common, id: "not-a-uuid" }).success).toBe(false);
    expect(updateInputSchema.safeParse({ ...common, status: "published" }).success).toBe(false);
    expect(updateInputSchema.safeParse({ ...common, notes: "x".repeat(4001) }).success).toBe(false);
  });

  it("restricts export requests to the two private collections", () => {
    expect(
      exportInputSchema.safeParse({ accessToken: token, collection: "sponsorship" }).success,
    ).toBe(true);
    expect(
      exportInputSchema.safeParse({ accessToken: token, collection: "exhibitor" }).success,
    ).toBe(false);
    expect(
      exportInputSchema.safeParse({
        accessToken: token,
        collection: "participant",
        search: "Ana",
        status: "contacted",
      }).success,
    ).toBe(true);
  });
});

describe("admin submission query and export helpers", () => {
  it("calculates stable 25-row page ranges", () => {
    expect(getPageRange(1, 25)).toEqual({ from: 0, to: 24 });
    expect(getPageRange(3, 25)).toEqual({ from: 50, to: 74 });
  });

  it("rejects workflow states that belong to the other collection", () => {
    expect(isAllowedStatus("participant", "confirmed")).toBe(true);
    expect(isAllowedStatus("participant", "accepted")).toBe(false);
    expect(isAllowedStatus("sponsorship", "in_progress")).toBe(true);
    expect(isAllowedStatus("sponsorship", "contacted")).toBe(false);
  });

  it("builds collection-specific search filters and removes filter syntax", () => {
    expect(getSearchFilter("participant", "Ana Silva")).toBe(
      'reference.ilike."%Ana Silva%",full_name.ilike."%Ana Silva%",email.ilike."%Ana Silva%",phone.ilike."%Ana Silva%"',
    );
    expect(getSearchFilter("sponsorship", "empresa, (x)")).toBe(
      'reference.ilike."%empresa x%",organization.ilike."%empresa x%",contact_name.ilike."%empresa x%",email.ilike."%empresa x%",phone.ilike."%empresa x%"',
    );
    expect(getSearchFilter("participant", "   ")).toBeNull();
  });

  it("quotes CSV cells and neutralizes spreadsheet formula prefixes", () => {
    expect(csvCell('=HYPERLINK("https://example.com")')).toBe(
      '"\'=HYPERLINK(""https://example.com"")"',
    );
    expect(csvCell("plain, text")).toBe('"plain, text"');
    expect(csvCell(["A", "B"])).toBe('"A; B"');
    expect(csvCell(null)).toBe('""');
  });

  it("includes UTF-8 BOM/CRLF and permits only the configured maximum export size", () => {
    expect(csvDocument(["Nome"], [["Ana"]])).toBe('\uFEFF"Nome"\r\n"Ana"');
    expect(() => validateExportSize(20_000, 20_000)).not.toThrow();
    expect(() => validateExportSize(20_001, 20_000)).toThrow(/limite por exportação/);
  });
});
