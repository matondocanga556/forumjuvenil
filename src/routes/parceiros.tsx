import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { EventLayout } from "@/components/event-layout";
import { EventCover } from "@/components/event-cover";
import { useSiteContent } from "@/lib/site-content";
import { pageHead } from "@/lib/page-head";
import partnersCover from "@/assets/drive-backgrounds/04_patrocinadores.jpg";

export const Route = createFileRoute("/parceiros")({
  head: () =>
    pageHead(
      "Parceiros e instituições convidadas",
      "Conheça patrocinadores, parceiros, instituições de apoio institucional e de apoio do Fórum Juvenil.",
    ),
  component: Partners,
});

function Partners() {
  const content = useSiteContent();
  const invitedInstitutions = content.invitedInstitutions;
  const categoryGroups = [
    ["realization", "Realização"],
    ["sponsor", "Patrocinadores"],
    ["partner", "Parceiros"],
    ["institutional", "Apoio Institucional"],
    ["support", "Apoio"],
  ] as const;
  return (
    <EventLayout>
      <EventCover
        eyebrow={content.pages.partners.eyebrow}
        title={content.pages.partners.title}
        description={content.pages.partners.description}
        backgroundImage={partnersCover}
      />
      <section className="page-width content-section">
        <p className="eyebrow text-secondary">CATEGORIAS DE PARTICIPAÇÃO</p>
        <div className="institution-grid organization-category-grid mt-7">
          {categoryGroups.map(([category, title]) => {
            const names = content.organizations
              .filter((organization) => organization.active && organization.category === category)
              .sort((a, b) => a.sortOrder - b.sortOrder)
              .map((organization) => organization.name)
              .join(" · ");
            if (!names) return null;
            const cssCategory =
              category === "sponsor"
                ? "sponsors"
                : category === "partner"
                  ? "partners"
                  : category === "institutional"
                    ? "institutional-support"
                    : category;
            return (
              <article
                className="institution-item organization-category-card"
                data-category={cssCategory}
                key={title}
              >
                <h3>{title}</h3>
                <p>{names}</p>
              </article>
            );
          })}
        </div>
        <p className="eyebrow text-secondary mt-12">INSTITUIÇÕES CONVIDADAS</p>
        <div className="institution-grid mt-7">
          {invitedInstitutions.map(([title, text]) => (
            <article className="institution-item" key={title}>
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
        <div className="network-band">
          <div>
            <p className="eyebrow text-secondary">REDE JUVENIL</p>
            <h2>100 multiplicadores</h2>
            <p>
              O Fórum não termina no evento: a Rede Juvenil assegura continuidade territorial e
              digital.
            </p>
            <Button asChild>
              <Link to="/inscricao">Quero integrar a Rede</Link>
            </Button>
          </div>
          <div>
            <p className="eyebrow text-secondary">DECLARAÇÃO JUVENIL</p>
            <h2>A voz dos jovens</h2>
            <p>Compromissos e recomendações dos jovens, lidos na sessão de encerramento.</p>
            <Button asChild variant="outline">
              <a
                href={`mailto:${content.event.email}?subject=Contributo%20para%20a%20Declara%C3%A7%C3%A3o%20Juvenil`}
              >
                Contribuir
              </a>
            </Button>
          </div>
        </div>
      </section>
    </EventLayout>
  );
}
