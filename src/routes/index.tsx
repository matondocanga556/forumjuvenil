import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
  ArrowRight,
  CalendarDays,
  ShieldCheck,
  MessageCircle,
  Cpu,
  Lightbulb,
  Mic2,
  Users,
  MoveDown,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { EventLayout } from "@/components/event-layout";
import { PartnersShowcase } from "@/components/partners-showcase";
import { MediaPreview } from "@/components/media-preview";
import { TicketAccessNotice } from "@/components/ticket-access-notice";
import hero from "@/assets/drive-backgrounds/01_oficial.jpg";
import { dimensions, event, formats } from "@/lib/event";
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Fórum Juvenil 2026 | Literacia Digital e Cidadania Global" },
      {
        name: "description",
        content:
          "Participação gratuita no Fórum Juvenil 2026, mediante inscrição e reserva de ingresso na MY Tickets. 15 e 16 de Dezembro, na ENAPP. Conheça o programa e participe.",
      },
      {
        property: "og:title",
        content: "Fórum Juvenil de Literacia Digital e Cidadania Global 2026",
      },
      {
        property: "og:description",
        content: "Tecnologia hoje. Uma Angola mais justa amanhã. 15 e 16 de Dezembro de 2026.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});
function Index() {
  return (
    <EventLayout showPartnerBand={false}>
      <section className="hero">
        <img
          className="hero-photo"
          src={hero}
          alt="Jovens participantes do Fórum Juvenil junto à ENAPP"
        />
        <div className="hero-shade" />
        <div className="page-width hero-content">
          <p className="eyebrow hero-eyebrow">
            <span /> JUVENTUDE · TECNOLOGIA · CIDADANIA
          </p>
          <h1>
            Fórum Juvenil
            <span>
              de Literacia Digital
              <br />e Cidadania Global
            </span>
          </h1>
          <p className="hero-message hero-motto">
            Juventude na Era Digital: Competências, Cidadania e Oportunidades para Transformação de
            Angola
          </p>
          <div className="hero-date">
            <CalendarDays />
            <span>
              15 e 16 de Dezembro <strong>2026</strong>
            </span>
          </div>
          <p className="hero-venue">{event.venue}</p>
          <TicketAccessNotice />
          <div className="hero-actions">
            <Button asChild size="lg">
              <a href={event.ticketsUrl}>
                GARANTIR MEU INGRESSO <ArrowUpRight />
              </a>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/patrocinio">
                Ser patrocinador <ArrowRight />
              </Link>
            </Button>
          </div>
          <a className="discover" href="#forum">
            <MoveDown size={16} /> UM FUTURO DIGITAL MAIS INCLUSIVO
          </a>
        </div>
        <span className="hero-year" aria-hidden="true">
          2026
        </span>
      </section>
      <section className="event-numbers">
        <div className="page-width">
          {[
            ["2", "dias"],
            ["7", "painéis"],
            ["1.000", "jovens · meta de formação"],
            ["100", "multiplicadores · rede juvenil"],
          ].map(([value, label]) => (
            <div key={label}>
              <strong>{value}</strong>
              <span>{label}</span>
            </div>
          ))}
        </div>
      </section>
      <section className="event-strip">
        <div className="page-width">
          <span>
            <ShieldCheck /> Literacia digital
          </span>
          <span>
            <MessageCircle /> Cidadania global
          </span>
          <span>
            <Cpu /> Inovação
          </span>
          <span>
            <Users /> Conexões que transformam
          </span>
        </div>
      </section>
      <section id="forum" className="page-width about-section">
        <div>
          <p className="eyebrow text-secondary">O FÓRUM</p>
          <h2>
            Uma geração conectada.
            <br />
            <span className="text-muted-foreground">Uma sociedade mais preparada.</span>
          </h2>
        </div>
        <div>
          <p>
            Um encontro para aproximar a juventude, a tecnologia e a cidadania. O Fórum reúne
            jovens, instituições, empresas e sociedade civil em torno de um futuro digital
            inclusivo.
          </p>
          <p className="mt-4 text-muted-foreground">
            Do conhecimento à prática, um espaço para compreender o mundo digital, criar soluções e
            participar de forma informada e responsável.
          </p>
          <Link to="/programa" className="text-link">
            Explore o programa <ArrowUpRight size={18} />
          </Link>
        </div>
      </section>
      <section className="page-width content-section">
        <p className="eyebrow text-secondary">MODELO PRÓPRIO</p>
        <h2 className="mt-4">Cinco dimensões</h2>
        <div className="dimension-list">
          {dimensions.map(([title, text], i) => (
            <article key={title}>
              <span>{i + 1}</span>
              <div>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            </article>
          ))}
        </div>
        <p className="eyebrow text-secondary mt-10">FORMATO</p>
        <h2 className="mt-4">Mais do que uma conferência</h2>
        <div className="format-grid">
          {formats.map((f) => (
            <div key={f}>{f}</div>
          ))}
        </div>
      </section>
      <section id="programa" className="program-section">
        <div className="page-width">
          <div className="section-heading">
            <div>
              <p className="eyebrow text-secondary">CONHECER. CRIAR. PARTICIPAR.</p>
              <h2>Do diálogo à inovação.</h2>
            </div>
            <p className="text-muted-foreground">
              Dois dias. Diferentes perspectivas.
              <br />
              Um futuro em comum.
            </p>
          </div>
          <div className="program-grid">
            {[
              {
                icon: Mic2,
                n: "01",
                title: "Painéis temáticos",
                text: "Direitos digitais, inteligência artificial, desinformação e cidadania.",
                label: "DIÁLOGO",
              },
              {
                icon: Cpu,
                n: "02",
                title: "Workshops e labs",
                text: "Conhecimento prático, segurança digital e verificação de factos.",
                label: "APRENDIZAGEM",
              },
              {
                icon: Lightbulb,
                n: "03",
                title: "Hackathon juvenil",
                text: "Criatividade e colaboração para construir soluções digitais.",
                label: "CRIAÇÃO",
              },
              {
                icon: Users,
                n: "04",
                title: "Feira Digital",
                text: "Projectos, marcas e soluções num espaço de inovação e conexões.",
                label: "OPORTUNIDADES",
              },
            ].map((p) => (
              <article key={p.n} className="program-item">
                <div className="flex justify-between">
                  <p.icon size={27} />
                  <span className="program-number">{p.n}</span>
                </div>
                <p className="eyebrow mt-8 text-muted-foreground">{p.label}</p>
                <h3>{p.title}</h3>
                <p>{p.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <PartnersShowcase variant="featured" />
      <MediaPreview />
      <section className="exhibitor-band">
        <div className="page-width">
          <div>
            <p className="eyebrow text-primary">PATROCÍNIO & PARCERIA</p>
            <h2>
              EMPRESAS PÚBLICAS
              <br />E PRIVADAS
            </h2>
            <p>
              Mentoria, tecnologia, bolsas e equipamentos.
              <br />
              Contribua para um futuro digital mais inclusivo.
            </p>
          </div>
          <div className="exhibitor-actions">
            <Button asChild size="lg">
              <Link to="/patrocinio">
                Conhecer níveis de patrocínio <ArrowUpRight />
              </Link>
            </Button>
            <a href={`mailto:${event.email}?subject=Parceria%20F%C3%B3rum%20Juvenil%202026`}>
              Quero apoiar o Fórum <ArrowUpRight size={16} />
            </a>
          </div>
        </div>
      </section>
    </EventLayout>
  );
}
