import { describe, expect, it } from "vitest";
import { DEFAULT_SITE_CONTENT, validateSiteContent } from "@/lib/site-content";

describe("site content validation", () => {
  it("accepts the current editorial defaults", () => {
    expect(validateSiteContent(DEFAULT_SITE_CONTENT)).toEqual(DEFAULT_SITE_CONTENT);
  });

  it("keeps the published free-entry phrase intact", () => {
    expect(DEFAULT_SITE_CONTENT.pages.registration.description).toContain(
      "Entrada gratuita mediante inscrição e reserva do ingresso",
    );
  });

  it("rejects unsafe external logo URLs", () => {
    const value = structuredClone(DEFAULT_SITE_CONTENT);
    value.organizations[0]!.logoUrl = "javascript:alert(1)";
    expect(() => validateSiteContent(value)).toThrow();
  });

  it("rejects unknown organization categories", () => {
    const value = structuredClone(DEFAULT_SITE_CONTENT);
    (value.organizations[0] as { category: string }).category = "registrant";
    expect(() => validateSiteContent(value)).toThrow();
  });
});
