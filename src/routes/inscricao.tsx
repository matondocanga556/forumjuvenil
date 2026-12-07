import { createFileRoute } from "@tanstack/react-router";
import { EventLayout } from "@/components/event-layout";
import { EventCover } from "@/components/event-cover";
import { ParticipationForm } from "@/components/participation-form";
import { pageHead } from "@/lib/page-head";
import registrationCover from "@/assets/drive-backgrounds/03_participantes.jpg";
import participationPhoto from "@/assets/drive-backgrounds/07_porque_participar.jpg";
import { useSiteContent } from "@/lib/site-content";

export const Route = createFileRoute("/inscricao")({
  head: () =>
    pageHead(
      "Inscrição de participantes",
      "Inscreva-se nos painéis, oficinas, hackathon, concurso e Rede Juvenil do Fórum Juvenil 2026.",
    ),
  component: Registration,
});

function Registration() {
  const content = useSiteContent();
  return (
    <EventLayout>
      <EventCover
        eyebrow={content.pages.registration.eyebrow}
        title={content.pages.registration.title}
        description={content.pages.registration.description}
        backgroundImage={registrationCover}
      />
      <section className="page-width registration-layout">
        <aside
          className="registration-aside-photo"
          style={{
            backgroundImage: `linear-gradient(180deg, rgba(255, 255, 255, 0.94) 0%, rgba(255, 255, 255, 0.88) 100%), url(${participationPhoto})`,
          }}
        >
          <p className="eyebrow text-secondary">O QUE GANHA</p>
          <h2>
            Conhecimento.
            <br />
            Conexões. Futuro.
          </h2>
          <ul className="benefits participant-benefits">
            {content.registrationBenefits.map((benefit) => (
              <li key={benefit}>{benefit}</li>
            ))}
          </ul>
        </aside>
        <ParticipationForm kind="participant" />
      </section>
    </EventLayout>
  );
}
