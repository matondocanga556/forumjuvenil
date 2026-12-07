import { ArrowUpRight, ShieldCheck } from "lucide-react";
import { useSiteContent } from "@/lib/site-content";

export function TicketAccessNotice() {
  const { event } = useSiteContent();
  return (
    <div className="ticket-access-notice" role="note" aria-label="Acesso gratuito ao evento">
      <ShieldCheck size={19} aria-hidden="true" />
      <div className="ticket-access-copy">
        <strong>ACESSO LIVRE</strong>
        <p>Entrada gratuita mediante inscrição e reserva do ingresso.</p>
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
