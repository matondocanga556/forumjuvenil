import { useEffect, useState } from "react";
import { Save, Settings2 } from "lucide-react";
import {
  DEFAULT_SITE_CONTENT,
  getAdminSiteContent,
  saveSiteContent,
  validateSiteContent,
  type SiteContent,
} from "@/lib/site-content";

const complexFields = [
  ["Programa", "programme", "Dias, horários, sessões e descrições."],
  [
    "Entidades e logótipos",
    "organizations",
    "Patrocinadores, parceiros, apoios, ordem, estado e endereços dos logótipos.",
  ],
  ["Níveis de patrocínio", "sponsorshipLevels", "Valores, credenciais, áreas e contrapartidas."],
  ["Dimensões", "dimensions", "Pares [nome, descrição] apresentados nas páginas."],
  ["Formatos", "formats", "Lista de formatos do evento."],
  ["Instituições convidadas", "invitedInstitutions", "Pares [categoria, instituições]."],
  [
    "Benefícios de inscrição",
    "registrationBenefits",
    "Lista de benefícios apresentada aos participantes.",
  ],
] as const;

type ComplexKey = (typeof complexFields)[number][1];

export function AdminSiteContent() {
  const [content, setContent] = useState<SiteContent>(DEFAULT_SITE_CONTENT);
  const [drafts, setDrafts] = useState<Record<ComplexKey, string>>({
    programme: JSON.stringify(DEFAULT_SITE_CONTENT.programme, null, 2),
    organizations: JSON.stringify(DEFAULT_SITE_CONTENT.organizations, null, 2),
    sponsorshipLevels: JSON.stringify(DEFAULT_SITE_CONTENT.sponsorshipLevels, null, 2),
    dimensions: JSON.stringify(DEFAULT_SITE_CONTENT.dimensions, null, 2),
    formats: JSON.stringify(DEFAULT_SITE_CONTENT.formats, null, 2),
    invitedInstitutions: JSON.stringify(DEFAULT_SITE_CONTENT.invitedInstitutions, null, 2),
    registrationBenefits: JSON.stringify(DEFAULT_SITE_CONTENT.registrationBenefits, null, 2),
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    void getAdminSiteContent()
      .then((saved) => {
        if (!active) return;
        setContent(saved);
        setDrafts({
          programme: JSON.stringify(saved.programme, null, 2),
          organizations: JSON.stringify(saved.organizations, null, 2),
          sponsorshipLevels: JSON.stringify(saved.sponsorshipLevels, null, 2),
          dimensions: JSON.stringify(saved.dimensions, null, 2),
          formats: JSON.stringify(saved.formats, null, 2),
          invitedInstitutions: JSON.stringify(saved.invitedInstitutions, null, 2),
          registrationBenefits: JSON.stringify(saved.registrationBenefits, null, 2),
        });
      })
      .catch(() => {
        if (active)
          setError(
            "Não foi possível carregar o conteúdo. Confirme se a migração editorial já foi aplicada.",
          );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  function setEventField(key: keyof SiteContent["event"], value: string) {
    setContent((current) => ({ ...current, event: { ...current.event, [key]: value } }));
  }

  function setHomeField(key: keyof SiteContent["home"], value: string) {
    setContent((current) => ({ ...current, home: { ...current.home, [key]: value } }));
  }

  function setAboutParagraph(index: 0 | 1, value: string) {
    setContent((current) => {
      const paragraphs: [string, string] = [...current.home.aboutParagraphs];
      paragraphs[index] = value;
      return { ...current, home: { ...current.home, aboutParagraphs: paragraphs } };
    });
  }

  function setPageField(
    page: keyof SiteContent["pages"],
    key: keyof SiteContent["pages"][typeof page],
    value: string,
  ) {
    setContent((current) => ({
      ...current,
      pages: { ...current.pages, [page]: { ...current.pages[page], [key]: value } },
    }));
  }

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const merged = { ...content };
      for (const [, key] of complexFields) {
        (merged as Record<string, unknown>)[key] = JSON.parse(drafts[key]);
      }
      const validated = validateSiteContent(merged);
      await saveSiteContent(validated);
      setContent(validated);
      setMessage("Conteúdo do site guardado e publicado.");
    } catch (cause) {
      setError(
        cause instanceof SyntaxError
          ? "Há um bloco JSON inválido. Verifique vírgulas, aspas e parênteses."
          : cause instanceof Error
            ? cause.message
            : "Não foi possível guardar o conteúdo.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="admin-content-editor" aria-labelledby="site-content-title">
      <div className="admin-panel-heading">
        <div className="admin-panel-icon">
          <Settings2 size={20} aria-hidden="true" />
        </div>
        <div>
          <h2 id="site-content-title">Conteúdo e operações do site</h2>
          <p>
            Edite os dados que alimentam as páginas públicas. Os formulários e registos pessoais não
            são mostrados neste painel.
          </p>
        </div>
      </div>
      {loading ? (
        <p className="media-loading">A carregar conteúdo…</p>
      ) : (
        <form className="admin-site-content-form" onSubmit={handleSave}>
          <fieldset className="admin-content-section">
            <legend>Dados do evento</legend>
            <div className="admin-form-row">
              <label className="field">
                <span>Nome</span>
                <input
                  maxLength={140}
                  value={content.event.name}
                  onChange={(e) => setEventField("name", e.target.value)}
                  required
                />
              </label>
              <label className="field">
                <span>Data</span>
                <input
                  maxLength={100}
                  value={content.event.date}
                  onChange={(e) => setEventField("date", e.target.value)}
                  required
                />
              </label>
            </div>
            <label className="field">
              <span>Local</span>
              <input
                maxLength={200}
                value={content.event.venue}
                onChange={(e) => setEventField("venue", e.target.value)}
                required
              />
            </label>
            <div className="admin-form-row">
              <label className="field">
                <span>Link oficial de ingressos</span>
                <input
                  type="url"
                  value={content.event.ticketsUrl}
                  onChange={(e) => setEventField("ticketsUrl", e.target.value)}
                  required
                />
              </label>
              <label className="field">
                <span>Email público</span>
                <input
                  type="email"
                  value={content.event.email}
                  onChange={(e) => setEventField("email", e.target.value)}
                  required
                />
              </label>
            </div>
            <label className="field">
              <span>Telefone público</span>
              <input
                value={content.event.phone}
                onChange={(e) => setEventField("phone", e.target.value)}
                required
              />
            </label>
          </fieldset>

          <fieldset className="admin-content-section">
            <legend>Homepage</legend>
            <label className="field">
              <span>Título principal</span>
              <input
                value={content.home.heroTitle}
                onChange={(e) => setHomeField("heroTitle", e.target.value)}
                required
              />
            </label>
            <label className="field">
              <span>Lema central</span>
              <textarea
                rows={2}
                value={content.home.heroMotto}
                onChange={(e) => setHomeField("heroMotto", e.target.value)}
                required
              />
            </label>
            <label className="field">
              <span>Texto alternativo da imagem principal</span>
              <input
                value={content.home.heroImageAlt}
                onChange={(e) => setHomeField("heroImageAlt", e.target.value)}
                required
              />
            </label>
            <label className="field">
              <span>Título sobre o Fórum</span>
              <input
                value={content.home.aboutTitle}
                onChange={(e) => setHomeField("aboutTitle", e.target.value)}
                required
              />
            </label>
            <label className="field">
              <span>Primeiro parágrafo sobre o Fórum</span>
              <textarea
                rows={3}
                value={content.home.aboutParagraphs[0]}
                onChange={(e) => setAboutParagraph(0, e.target.value)}
                required
              />
            </label>
            <label className="field">
              <span>Segundo parágrafo sobre o Fórum</span>
              <textarea
                rows={3}
                value={content.home.aboutParagraphs[1]}
                onChange={(e) => setAboutParagraph(1, e.target.value)}
                required
              />
            </label>
            <label className="field">
              <span>Título das entidades</span>
              <input
                value={content.home.organizationHeading}
                onChange={(e) => setHomeField("organizationHeading", e.target.value)}
                required
              />
            </label>
            <label className="field">
              <span>Descrição das entidades</span>
              <textarea
                rows={2}
                value={content.home.organizationIntro}
                onChange={(e) => setHomeField("organizationIntro", e.target.value)}
              />
            </label>
          </fieldset>

          <fieldset className="admin-content-section">
            <legend>Textos das páginas</legend>
            {(
              Object.entries(content.pages) as [
                keyof SiteContent["pages"],
                SiteContent["pages"][keyof SiteContent["pages"]],
              ][]
            ).map(([page, values]) => (
              <details className="admin-page-copy" key={page}>
                <summary>
                  {page === "about"
                    ? "Sobre"
                    : page === "programme"
                      ? "Programa"
                      : page === "partners"
                        ? "Parceiros"
                        : page === "sponsorship"
                          ? "Patrocínio"
                          : "Inscrição"}
                </summary>
                <label className="field">
                  <span>Antetítulo</span>
                  <input
                    value={values.eyebrow}
                    onChange={(e) => setPageField(page, "eyebrow", e.target.value)}
                  />
                </label>
                <label className="field">
                  <span>Título</span>
                  <input
                    value={values.title}
                    onChange={(e) => setPageField(page, "title", e.target.value)}
                  />
                </label>
                <label className="field">
                  <span>Descrição</span>
                  <textarea
                    rows={2}
                    value={values.description}
                    onChange={(e) => setPageField(page, "description", e.target.value)}
                  />
                </label>
                <label className="field">
                  <span>Título SEO</span>
                  <input
                    value={values.seoTitle}
                    onChange={(e) => setPageField(page, "seoTitle", e.target.value)}
                  />
                </label>
                <label className="field">
                  <span>Descrição SEO</span>
                  <textarea
                    rows={2}
                    value={values.seoDescription}
                    onChange={(e) => setPageField(page, "seoDescription", e.target.value)}
                  />
                </label>
              </details>
            ))}
          </fieldset>

          <fieldset className="admin-content-section">
            <legend>Programa, entidades e listas</legend>
            <p className="admin-content-help">
              As listas abaixo são editáveis em JSON para permitir gerir itens, categorias, ordem,
              visibilidade e logótipos. Use a estrutura actual como modelo; cada bloco é validado
              antes de ser guardado.
            </p>
            {complexFields.map(([label, key, help]) => (
              <label className="field admin-json-field" key={key}>
                <span>{label}</span>
                <small>{help}</small>
                <textarea
                  rows={key === "programme" || key === "organizations" ? 15 : 8}
                  spellCheck={false}
                  value={drafts[key]}
                  onChange={(e) => setDrafts((current) => ({ ...current, [key]: e.target.value }))}
                />
              </label>
            ))}
          </fieldset>
          {error && (
            <p className="admin-error" role="alert">
              {error}
            </p>
          )}
          {message && (
            <p className="admin-success" role="status">
              {message}
            </p>
          )}
          <button className="admin-primary-button" type="submit" disabled={saving}>
            {saving ? (
              "A guardar…"
            ) : (
              <>
                <Save size={16} /> Guardar e publicar conteúdo
              </>
            )}
          </button>
        </form>
      )}
    </section>
  );
}
