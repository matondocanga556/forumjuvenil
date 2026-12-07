import { useSiteContent } from "@/lib/site-content";

type PartnersShowcaseProps = {
  variant?: "featured" | "footer";
};

const categories = [
  ["sponsor", "PATROCINADORES", "sponsors"],
  ["partner", "PARCEIROS", "partners"],
  ["institutional", "APOIO INSTITUCIONAL", "institutional"],
  ["support", "APOIO", "support"],
  ["realization", "REALIZAÇÃO", "realization"],
] as const;

export function PartnersShowcase({ variant = "footer" }: PartnersShowcaseProps) {
  const featured = variant === "featured";
  const content = useSiteContent();
  const organizations = content.organizations.filter((organization) => organization.active);

  return (
    <section
      id="parceiros"
      className={`partner-showcase partner-showcase-${variant}`}
      aria-label="Patrocinadores, parceiros e instituições de apoio do Fórum Juvenil"
    >
      <div className="page-width">
        {featured ? (
          <div className="partner-showcase-heading">
            <div>
              <p className="eyebrow text-secondary">PATROCINADORES E PARCEIROS</p>
              <h2>{content.home.organizationHeading}</h2>
            </div>
            <p>{content.home.organizationIntro}</p>
          </div>
        ) : (
          <h2 className="partner-showcase-title">ENTIDADES DO FÓRUM</h2>
        )}
        <div className="partner-showcase-groups">
          {categories.map(([category, title, cssCategory]) => {
            const members = organizations
              .filter((organization) => organization.category === category)
              .sort((left, right) => left.sortOrder - right.sortOrder);
            if (members.length === 0) return null;
            return (
              <div
                className={`partner-showcase-group partner-showcase-group-${cssCategory}`}
                key={category}
              >
                <h3 className="partner-showcase-group-title">
                  {category === "sponsor" && featured ? content.home.sponsorHeading : title}
                </h3>
                {category === "sponsor" && featured && (
                  <p className="partner-group-description">{content.home.sponsorDescription}</p>
                )}
                <div
                  className="partner-name-list partner-name-list-secondary"
                  role="group"
                  aria-label={title}
                >
                  {members.map((organization) => {
                    const image = (
                      <img
                        src={organization.logoUrl}
                        alt={organization.altText}
                        className={`partner-logo${organization.prominent ? " partner-logo-prominent" : ""}`}
                      />
                    );
                    const href =
                      organization.linkUrl ||
                      (organization.id === "my-tickets" ? content.event.ticketsUrl : "");
                    return href ? (
                      <a
                        className={
                          organization.id === "my-tickets" ? "ticket-partner" : "partner-logo-link"
                        }
                        href={href}
                        key={organization.id}
                        aria-label={
                          organization.id === "my-tickets"
                            ? "MY Tickets, parceiro oficial de ingressos do Fórum"
                            : organization.name
                        }
                        target={href.startsWith("http") ? "_blank" : undefined}
                        rel={href.startsWith("http") ? "noreferrer" : undefined}
                      >
                        {image}
                        {organization.id === "my-tickets" && (
                          <span>Plataforma oficial de ingressos</span>
                        )}
                      </a>
                    ) : (
                      <div className="partner-logo-item" key={organization.id}>
                        {image}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
