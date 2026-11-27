import angolaTelecomLogo from "@/assets/drive-logos/angola-telecom-sponsor.png";
import bancoAtlanticoLogo from "@/assets/drive-logos/banco-atlantico-sponsor.png";
import bicSegurosLogo from "@/assets/drive-logos/bic-seguros-sponsor.png";
import fadcomLogo from "@/assets/drive-logos/fadcom-partner.png";
import emisLogo from "@/assets/drive-logos/emis-partner.png";
import anepLogo from "@/assets/drive-logos/anep-partner.png";
import aasedLogo from "@/assets/drive-logos/aased-partner.png";
import myTicketsLogo from "@/assets/drive-logos/my-tickets-partner.png";
import { event } from "@/lib/event";

type PartnersShowcaseProps = {
  variant?: "featured" | "footer";
};

export function PartnersShowcase({ variant = "footer" }: PartnersShowcaseProps) {
  const featured = variant === "featured";

  return (
    <section
      id="parceiros"
      className={`partner-showcase partner-showcase-${variant}`}
      aria-label="Patrocinadores e parceiros do Fórum Juvenil"
    >
      <div className="page-width">
        {featured && (
          <div className="partner-showcase-heading">
            <div>
              <p className="eyebrow text-secondary">PATROCINADORES E PARCEIROS</p>
              <h2>EMPRESAS PÚBLICAS E PRIVADAS</h2>
            </div>
            <p>
              Uma rede de instituições que apoia a juventude, a literacia digital e a cidadania
              global.
            </p>
          </div>
        )}

        <div className="partner-showcase-group">
          <p className="eyebrow text-muted-foreground">PATROCINADORES</p>
          <div
            className="partner-name-list sponsor-logo-list"
            role="group"
            aria-label="Patrocinadores do Fórum"
          >
            <img src={angolaTelecomLogo} alt="Angola Telecom" className="partner-logo" />
            <img src={bancoAtlanticoLogo} alt="Banco Atlântico" className="partner-logo" />
            <img src={bicSegurosLogo} alt="BIC Seguros" className="partner-logo" />
            <span>FADECOM</span>
            <a className="ticket-partner" href={event.ticketsUrl}>
              <img src={myTicketsLogo} alt="MY Tickets" className="ticket-logo" />
              <span>Patrocinador e plataforma oficial de ingressos</span>
            </a>
          </div>
        </div>

        <div className="partner-showcase-group">
          <p className="eyebrow text-muted-foreground partner-subheading">PARCEIROS</p>
          <div
            className="partner-name-list partner-name-list-secondary"
            role="group"
            aria-label="Parceiros do Fórum"
          >
            <img src={anepLogo} alt="ANEP" className="partner-logo" />
            <img src={aasedLogo} alt="AASED" className="partner-logo" />
            <img src={fadcomLogo} alt="FADCOM" className="partner-logo" />
            <img src={emisLogo} alt="EMIS" className="partner-logo" />
          </div>
        </div>
      </div>
    </section>
  );
}
