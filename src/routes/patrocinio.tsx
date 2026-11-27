import { createFileRoute } from "@tanstack/react-router";
import { EventLayout } from "@/components/event-layout";
import { EventCover } from "@/components/event-cover";
import { ParticipationForm } from "@/components/participation-form";
import { Button } from "@/components/ui/button";
import { pageHead } from "@/lib/page-head";
import { sponsorshipLevels } from "@/lib/event";
import sponsorshipCover from "@/assets/drive-backgrounds/08_porque_apoiar.jpg";

export const Route = createFileRoute("/patrocinio")({
  head: () =>
    pageHead(
      "Patrocínio e parceria",
      "Apoie a formação de 1.000 jovens. Conheça os níveis Master, Oficial, Ouro, Prata e Fitas e peça uma proposta.",
    ),
  component: Sponsorship,
});

function Sponsorship() {
  return (
    <EventLayout>
      <EventCover
        eyebrow="PATROCÍNIO E PARCERIA"
        title="Apoie a formação de 1.000 jovens"
        description="Mais do que publicidade: mentoria, demonstração tecnológica, recrutamento de talentos, apoio ao hackathon, bolsas, equipamentos ou financiamento."
        backgroundImage={sponsorshipCover}
      />
      <section className="page-width content-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow text-secondary">NÍVEIS</p>
            <h2>Escolha o nível de contribuição</h2>
          </div>
          <Button asChild>
            <a href="#proposta">Pedir proposta</a>
          </Button>
        </div>
        <p className="muted-copy mb-8">
          Marca · Exposição · Conteúdo · Networking · Talento · Responsabilidade social · Resultados
          · Continuidade
        </p>
        <div className="sponsor-grid">
          {sponsorshipLevels.map((level) => (
            <article className="sponsor-item" key={level.name}>
              <p className="eyebrow text-secondary">{level.name}</p>
              <h3>{new Intl.NumberFormat("pt-PT").format(level.amount)} Kz</h3>
              <ul>
                {level.benefits.map((benefit) => (
                  <li key={benefit}>{benefit}</li>
                ))}
                <li>{level.vip} credenciais VIP</li>
                {level.space && <li>Espaço de {level.space}</li>}
              </ul>
            </article>
          ))}
        </div>
        <p className="muted-copy mt-6">
          Não há venda de stands. Os espaços de exposição integram as contrapartidas de patrocínio
          ou parceria e são articulados com a organização.
        </p>
      </section>
      <section className="page-width registration-layout" id="proposta">
        <aside>
          <p className="eyebrow text-secondary">PORQUÊ PATROCINAR</p>
          <h2>Impacto que se mede</h2>
          <div className="impact-list">
            {[
              ["Formação de 1.000 jovens", "Competências relevantes para a sociedade digital."],
              [
                "Marca ligada à inovação",
                "Iniciativa nacional de juventude, tecnologia e educação.",
              ],
              ["Talentos e parcerias", "Exposição, networking e hackathon."],
              [
                "Evidências de resultados",
                "Relatório técnico, registos de actividades e responsabilidade social empresarial.",
              ],
            ].map(([title, text]) => (
              <div key={title}>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
        </aside>
        <ParticipationForm kind="sponsor" />
      </section>
    </EventLayout>
  );
}
