import { createFileRoute } from "@tanstack/react-router";
import { EventLayout } from "@/components/event-layout";
import { EventCover } from "@/components/event-cover";
import { useSiteContent } from "@/lib/site-content";
import { pageHead } from "@/lib/page-head";
import aboutCover from "@/assets/drive-backgrounds/05_o_que_e_forum.jpg";
import aboutSectionPhoto from "@/assets/drive-backgrounds/06_porque_forum.jpg";

export const Route = createFileRoute("/sobre")({
  head: () =>
    pageHead(
      "Sobre o Fórum",
      "Plataforma nacional de aprendizagem, inovação e participação juvenil, com cinco dimensões de literacia digital e cidadania.",
    ),
  component: About,
});

function About() {
  const content = useSiteContent();
  const { dimensions, formats } = content;
  return (
    <EventLayout>
      <EventCover
        eyebrow={content.pages.about.eyebrow}
        title={content.pages.about.title}
        description={content.pages.about.description}
        backgroundImage={aboutCover}
      />
      <section
        className="content-section about-feature"
        style={{
          backgroundImage: `linear-gradient(90deg, rgba(255, 255, 255, 0.96) 0%, rgba(255, 255, 255, 0.88) 52%, rgba(255, 255, 255, 0.78) 100%), url(${aboutSectionPhoto})`,
        }}
      >
        <div className="page-width">
          <p className="eyebrow text-secondary">MODELO PRÓPRIO</p>
          <h2 className="mt-4">Cinco dimensões</h2>
          <div className="dimension-list">
            {dimensions.map(([title, description], index) => (
              <article key={title}>
                <span>{index + 1}</span>
                <div>
                  <h3>{title}</h3>
                  <p>{description}</p>
                </div>
              </article>
            ))}
          </div>
          <p className="eyebrow text-secondary mt-12">FORMATO</p>
          <h2 className="mt-4">Mais do que uma conferência</h2>
          <div className="format-grid">
            {formats.map((format) => (
              <div key={format}>{format}</div>
            ))}
          </div>
        </div>
      </section>
    </EventLayout>
  );
}
