import angolaTelecomLogo from "@/assets/drive-logos/display/angola-telecom-sponsor-display.png";
import bancoAtlanticoLogo from "@/assets/drive-logos/display/banco-atlantico-sponsor-display.png";
import bicSegurosLogo from "@/assets/drive-logos/display/bic-seguros-sponsor-display.png";
import fadcomLogo from "@/assets/drive-logos/display/fadcom-partner-display.png";
import emisLogo from "@/assets/drive-logos/display/emis-partner-display.png";
import anepLogo from "@/assets/drive-logos/display/anep-partner-display.png";
import aasedLogo from "@/assets/drive-logos/display/aased-partner-display.png";
import abancLogo from "@/assets/drive-logos/display/abanc-partner-display.png";
import jectosLogo from "@/assets/drive-logos/display/jectos-partner-display.png";
import pfraLogo from "@/assets/drive-logos/display/pfra-partner-display.png";
import myTicketsLogo from "@/assets/drive-logos/display/my-tickets-partner-2-display.png";
import mintticsLogo from "@/assets/drive-logos/display/minttics-institutional-display.png";
import medLogo from "@/assets/drive-logos/display/med-institutional-display.png";
import sonangolLogo from "@/assets/drive-logos/display/sonangol-sponsor-display.png";
import unitelLogo from "@/assets/drive-logos/display/unitel-sponsor-display.png";
import mesctiLogo from "@/assets/drive-logos/display/mescti-institutional-display.png";
import minjusdhLogo from "@/assets/drive-logos/display/minjusdh-display.png";
import unescoLogo from "@/assets/drive-logos/display/unesco-support-display.png";
import governoAngolaLogo from "@/assets/drive-logos/display/governo-angola-support-display.png";
import adcsaLogo from "@/assets/drive-logos/display/adcsa-realization-display.png";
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
      aria-label="Patrocinadores, parceiros e instituições de apoio do Fórum Juvenil"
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

        {!featured && <h2 className="partner-showcase-title">ENTIDADES DO FÓRUM</h2>}
        <div className="partner-showcase-groups">
          <div className="partner-showcase-group partner-showcase-group-sponsors">
            <h3 className="partner-showcase-group-title">PATROCINADORES</h3>
            <div
              className="partner-name-list sponsor-logo-list"
              role="group"
              aria-label="Patrocinadores do Fórum"
            >
              <img src={angolaTelecomLogo} alt="Angola Telecom" className="partner-logo" />
              <img src={bancoAtlanticoLogo} alt="Banco Atlântico" className="partner-logo" />
              <img src={bicSegurosLogo} alt="BIC Seguros" className="partner-logo" />
              <img src={sonangolLogo} alt="Sonangol" className="partner-logo" />
              <img src={unitelLogo} alt="Unitel" className="partner-logo" />
            </div>
          </div>

          <div className="partner-showcase-group partner-showcase-group-partners">
            <h3 className="partner-showcase-group-title">PARCEIROS</h3>
            <div
              className="partner-name-list partner-name-list-secondary"
              role="group"
              aria-label="Parceiros do Fórum"
            >
              <img src={pfraLogo} alt="PFRA" className="partner-logo" />
              <img src={jectosLogo} alt="Jectos" className="partner-logo" />
              <img src={anepLogo} alt="ANEP" className="partner-logo" />
              <img src={aasedLogo} alt="AASED" className="partner-logo" />
              <img src={fadcomLogo} alt="FADCOM" className="partner-logo" />
              <img src={emisLogo} alt="EMIS" className="partner-logo" />
              <img src={abancLogo} alt="ABANC" className="partner-logo" />
              <a
                className="ticket-partner"
                href={event.ticketsUrl}
                aria-label="MY Tickets, parceiro do Fórum; garantir ingresso"
              >
                <img src={myTicketsLogo} alt="MY Tickets" className="ticket-logo" />
              </a>
              <img src={unescoLogo} alt="UNESCO" className="partner-logo" />
            </div>
          </div>

          <div className="partner-showcase-group partner-showcase-group-institutional">
            <h3 className="partner-showcase-group-title">APOIO INSTITUCIONAL</h3>
            <div
              className="partner-name-list partner-name-list-secondary"
              role="group"
              aria-label="Instituições de apoio institucional"
            >
              <img
                src={mintticsLogo}
                alt="MINTTICS — Ministério das Telecomunicações, Tecnologias de Informação e Comunicação Social"
                className="partner-logo"
              />
              <img
                src={minjusdhLogo}
                alt="MINJUSDH — Ministério da Justiça e dos Direitos Humanos"
                className="partner-logo"
              />
              <img src={medLogo} alt="MED — Ministério da Educação" className="partner-logo" />
              <img
                src={mesctiLogo}
                alt="MESCTI — Ministério do Ensino Superior, Ciência, Tecnologia e Inovação"
                className="partner-logo"
              />
            </div>
          </div>

          <div className="partner-showcase-group partner-showcase-group-support">
            <h3 className="partner-showcase-group-title">APOIO</h3>
            <div
              className="partner-name-list partner-name-list-secondary"
              role="group"
              aria-label="Instituições de apoio"
            >
              <img src={governoAngolaLogo} alt="Governo de Angola" className="partner-logo" />
            </div>
          </div>

          <div className="partner-showcase-group partner-showcase-group-realization">
            <h3 className="partner-showcase-group-title">REALIZAÇÃO</h3>
            <div
              className="partner-name-list partner-name-list-secondary realization-logo-list"
              role="group"
              aria-label="Realização do Fórum"
            >
              <img
                src={adcsaLogo}
                alt="ADCSA — Acção para Desenvolvimento Cultural e Social de Angola"
                className="partner-logo realization-logo"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
