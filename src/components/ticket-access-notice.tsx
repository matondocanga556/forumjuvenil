import { ArrowUpRight, ShieldCheck } from "lucide-react";
import { event } from "@/lib/event";

export function TicketAccessNotice() {
  return (
    <div className="ticket-access-notice" role="note" aria-label="Acesso gratuito ao evento">
      <ShieldCheck size={19} aria-hidden="true" />
      <div className="ticket-access-copy">
        <strong>ACESSO LIVRE</strong>
        <p>Entrada gratuita mediante inscrição e reserva do ingresso na plataforma MY Tickets.</p>
      </div>
      <a
        className="ticket-access-action"
        href={event.ticketsUrl}
        target="_blank"
        rel="noopener noreferrer"
      >
        INSCREVA-TE AQUI
        <ArrowUpRight size={15} aria-hidden="true" />
      </a>
    </div>
  );
}
