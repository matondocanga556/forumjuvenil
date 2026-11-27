import { Link } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";
import { Menu, X, ArrowUpRight, Mail, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import logo from "@/assets/official-logo.webp";
import angolaTelecomLogo from "@/assets/angola-telecom-logo.png";
import anepLogo from "@/assets/anep-logo.png";
import aasedLogo from "@/assets/aased-logo.png";
import { event } from "@/lib/event";
export function EventLayout({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <header className="site-header">
        <div className="page-width flex items-center justify-between gap-6">
          <Link to="/" aria-label="Página inicial">
            <img className="brand-logo" src={logo} alt={event.name} />
          </Link>
          <nav className="hidden items-center gap-8 lg:flex" aria-label="Navegação principal">
            <Link to="/sobre">O Fórum</Link>
            <Link to="/programa">Programa</Link>
            <Link to="/patrocinio">Patrocínio</Link>
            <Link to="/parceiros">Parceiros</Link>
            <Button asChild>
              <a href={event.ticketsUrl}>
                GARANTIR MEU INGRESSO <ArrowUpRight />
              </a>
            </Button>
          </nav>
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            aria-label={open ? "Fechar menu" : "Abrir menu"}
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </Button>
        </div>
        {open && (
          <nav className="mobile-nav" aria-label="Navegação móvel">
            <Link to="/sobre" onClick={() => setOpen(false)}>
              O Fórum
            </Link>
            <Link to="/programa" onClick={() => setOpen(false)}>
              Programa
            </Link>
            <a href={event.ticketsUrl} onClick={() => setOpen(false)}>
              GARANTIR MEU INGRESSO
            </a>
            <Link to="/patrocinio" onClick={() => setOpen(false)}>
              Patrocínio e parceria
            </Link>
            <Link to="/parceiros" onClick={() => setOpen(false)}>
              Parceiros
            </Link>
          </nav>
        )}
      </header>
      <main>{children}</main>
      <section id="parceiros" className="partner-band">
        <div className="page-width">
          <p className="eyebrow text-muted-foreground">PATROCINADORES</p>
          <div className="partner-name-list" role="group" aria-label="Patrocinadores do Fórum">
            <img src={angolaTelecomLogo} alt="Angola Telecom" className="partner-logo" />
            <span>Banco Atlântico</span>
            <span>BIC Seguros</span>
            <span>FADECOM</span>
          </div>
          <a className="ticket-partner" href={event.ticketsUrl}>
            <strong>MY Tickets</strong>
            <span>Patrocinador e plataforma oficial de ingressos</span>
          </a>
          <p className="eyebrow text-muted-foreground partner-subheading">PARCEIROS</p>
          <div
            className="partner-name-list partner-name-list-secondary"
            role="group"
            aria-label="Parceiros do Fórum"
          >
            <img src={anepLogo} alt="ANEP" className="partner-logo" />
            <img src={aasedLogo} alt="AASED" className="partner-logo" />
          </div>
        </div>
      </section>
      <footer>
        <div className="page-width footer-main">
          <div>
            <strong>TECNOLOGIA HOJE.</strong>
            <p>Uma Angola mais justa amanhã.</p>
          </div>
          <div className="footer-contacts">
            <a href={`mailto:${event.email}`}>
              <Mail size={16} />
              {event.email}
            </a>
            <a href="tel:+244923414737">
              <Phone size={16} />
              {event.phone}
            </a>
          </div>
        </div>
        <div className="page-width footer-bottom">
          <span>© 2026 Fórum Juvenil · ADCSA</span>
          <Link to="/privacidade">Privacidade</Link>
        </div>
      </footer>
    </>
  );
}
