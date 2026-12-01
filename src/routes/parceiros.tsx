import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { EventLayout } from "@/components/event-layout";
import { EventCover } from "@/components/event-cover";
import { invitedInstitutions, event } from "@/lib/event";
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
  return (
    <EventLayout>
      <EventCover
        eyebrow="PARCEIROS E INSTITUIÇÕES"
        title="EMPRESAS PÚBLICAS E PRIVADAS"
        description="Instituições convidadas a integrar o Fórum como prelectores, parceiros e entidades de apoio."
        backgroundImage={partnersCover}
      />
      <section className="page-width content-section">
        <p className="eyebrow text-secondary">CATEGORIAS DE PARTICIPAÇÃO</p>
        <div className="institution-grid organization-category-grid mt-7">
          {[
            [
              "realization",
              "Realização",
              "ADCSA, Acção para Desenvolvimento Cultural e Social de Angola",
            ],
            [
              "sponsors",
              "Patrocinadores",
              "Angola Telecom · Banco Atlântico · BIC Seguros · Sonangol · Unitel",
            ],
            [
              "partners",
              "Parceiros",
              "PFRA · Jectos · ANEP · AASED · FADCOM · EMIS · ABANC · MY Tickets · UNESCO",
            ],
            ["institutional-support", "Apoio Institucional", "MINTTICS · MINJUSDH · MED · MESCTI"],
            ["support", "Apoio", "Governo de Angola"],
          ].map(([category, title, text]) => (
            <article
              className="institution-item organization-category-card"
              data-category={category}
              key={title}
            >
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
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
                href={`mailto:${event.email}?subject=Contributo%20para%20a%20Declara%C3%A7%C3%A3o%20Juvenil`}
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
