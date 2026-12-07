import { createFileRoute } from "@tanstack/react-router";
import { EventLayout } from "@/components/event-layout";
import { EventCover } from "@/components/event-cover";
import { ParticipationForm } from "@/components/participation-form";
import { pageHead } from "@/lib/page-head";
import registrationCover from "@/assets/drive-backgrounds/03_participantes.jpg";
import participationPhoto from "@/assets/drive-backgrounds/07_porque_participar.jpg";

export const Route = createFileRoute("/inscricao")({
  head: () =>
    pageHead(
      "Inscrição de participantes",
      "Inscreva-se nos painéis, oficinas, hackathon, concurso e Rede Juvenil do Fórum Juvenil 2026.",
    ),
  component: Registration,
});

function Registration() {
  return (
    <EventLayout>
      <EventCover
        eyebrow="INSCRIÇÃO DE PARTICIPANTES"
        title="Faça parte do Fórum"
        description="Esta página destina-se à inscrição nas actividades. O acesso ao evento é gratuito, mediante inscrição e reserva do ingresso na plataforma MY Tickets."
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
            {[
              "Formação prática em competências digitais",
              "Contacto com especialistas e empresas",
              "Networking e mentoria",
              "Certificado nas actividades elegíveis",
              "Visibilidade para o seu projecto",
            ].map((benefit) => (
              <li key={benefit}>{benefit}</li>
            ))}
          </ul>
        </aside>
        <ParticipationForm kind="participant" />
      </section>
    </EventLayout>
  );
}
