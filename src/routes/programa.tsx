import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Printer, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EventLayout } from "@/components/event-layout";
import { EventCover } from "@/components/event-cover";
import { useSiteContent } from "@/lib/site-content";
import { pageHead } from "@/lib/page-head";
import programmeCover from "@/assets/drive-backgrounds/02_stands.jpg";
export const Route = createFileRoute("/programa")({
  head: () =>
    pageHead(
      "Programa das actividades",
      "Programa completo de 15 e 16 de Dezembro de 2026: sete painéis, oficinas, laboratório, Hackathon Juvenil e encerramento.",
    ),
  component: Programme,
});
function Programme() {
  const content = useSiteContent();
  const { event, programme } = content;
  const [dayIndex, setDayIndex] = useState(0);
  const day = programme[dayIndex];
  return (
    <EventLayout>
      <EventCover
        eyebrow={content.pages.programme.eyebrow}
        title={content.pages.programme.title}
        description={content.pages.programme.description}
        backgroundImage={programmeCover}
      />
      <section className="page-width content-section">
        <div className="programme-controls">
          <div role="tablist" aria-label="Dia do programa">
            {programme.map((d, i) => (
              <Button
                key={d.day}
                role="tab"
                aria-selected={dayIndex === i}
                variant={dayIndex === i ? "default" : "outline"}
                onClick={() => setDayIndex(i)}
              >
                {d.day}
              </Button>
            ))}
          </div>
          <Button variant="outline" onClick={() => window.print()}>
            <Printer size={16} />
            Guardar em PDF
          </Button>
        </div>
        {day && (
          <div role="tabpanel">
            <p className="eyebrow text-secondary">
              {day.date} · {day.day}
            </p>
            <h2 className="programme-theme">{day.theme}</h2>
            <div className="schedule">
              {day.sessions.map(([time, title, text]) => (
                <article className="schedule-row" key={time}>
                  <time>{time}</time>
                  <div>
                    <h3>{title}</h3>
                    {text && <p>{text}</p>}
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}
        <div className="programme-cta">
          <div>
            <h2>Garanta o seu lugar</h2>
            <p>
              Entrada gratuita, mediante inscrição e reserva do ingresso. Certificado de
              participação nas actividades elegíveis.
            </p>
          </div>
          <Button asChild>
            <a href={event.ticketsUrl}>
              GARANTIR MEU INGRESSO
              <ArrowRight />
            </a>
          </Button>
        </div>
      </section>
    </EventLayout>
  );
}
