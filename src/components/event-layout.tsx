import { Link } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { Menu, X, ArrowUpRight, Mail, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import fullLogo from "@/assets/drive-logos/forum-juvenil-logo-completo.png";
import iconLogo from "@/assets/drive-logos/forum-juvenil-icone.png";
import { PartnersShowcase } from "@/components/partners-showcase";
import { event } from "@/lib/event";

export function EventLayout({
  children,
  showPartnerBand = true,
}: {
  children: ReactNode;
  showPartnerBand?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [headerHidden, setHeaderHidden] = useState(false);

  useEffect(() => {
    let previousY = window.scrollY;

    const handleScroll = () => {
      const currentY = window.scrollY;

      if (window.innerWidth >= 1024) {
        setHeaderHidden(false);
        previousY = currentY;
        return;
      }

      if (currentY <= 48) {
        setHeaderHidden(false);
      } else if (currentY - previousY > 8) {
        setHeaderHidden(true);
        setOpen(false);
      } else if (previousY - currentY > 8) {
        setHeaderHidden(false);
      }

      previousY = currentY;
    };

    const handleResize = () => {
      setHeaderHidden(false);

      if (window.innerWidth >= 1024) {
        const mobileNavigation = document.getElementById("mobile-navigation");
        const mobileToggle = document.getElementById("mobile-menu-toggle");
        const focusWasInMobileHeader =
          mobileNavigation?.contains(document.activeElement) ||
          mobileToggle === document.activeElement;

        setOpen(false);

        if (focusWasInMobileHeader) {
          document.querySelector<HTMLElement>('[aria-label="Navegação principal"] a')?.focus();
        }
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  useEffect(() => {
    if (!open) return;

    const closeOnEscape = (keyboardEvent: KeyboardEvent) => {
      if (keyboardEvent.key === "Escape") {
        setOpen(false);
        document.getElementById("mobile-menu-toggle")?.focus();
      }
    };

    const closeOnOutsideClick = (mouseEvent: MouseEvent) => {
      const target = mouseEvent.target;
      if (!(target instanceof Node)) return;

      const mobileNavigation = document.getElementById("mobile-navigation");
      const mobileToggle = document.getElementById("mobile-menu-toggle");

      if (mobileNavigation?.contains(target) || mobileToggle?.contains(target)) return;

      const focusWasInNavigation = mobileNavigation?.contains(document.activeElement);
      setOpen(false);

      if (focusWasInNavigation) mobileToggle?.focus();
    };

    document.addEventListener("keydown", closeOnEscape);
    document.addEventListener("click", closeOnOutsideClick, true);
    return () => {
      document.removeEventListener("keydown", closeOnEscape);
      document.removeEventListener("click", closeOnOutsideClick, true);
    };
  }, [open]);

  return (
    <>
      <header
        className={`site-header${headerHidden ? " site-header-hidden" : ""}${open ? " site-header-menu-open" : ""}`}
      >
        <div className="page-width flex items-center justify-between gap-6">
          <Link to="/" aria-label="Página inicial">
            <img className="brand-logo brand-logo-full" src={fullLogo} alt="" />
            <img className="brand-logo brand-logo-icon" src={iconLogo} alt="" />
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
            id="mobile-menu-toggle"
            variant="ghost"
            size="icon"
            className="mobile-menu-toggle lg:hidden"
            aria-label={open ? "Fechar menu" : "Abrir menu"}
            aria-expanded={open}
            aria-controls="mobile-navigation"
            onClick={() => setOpen((isOpen) => !isOpen)}
          >
            <span className={`mobile-menu-glyph${open ? " is-open" : ""}`} aria-hidden="true">
              <Menu className="mobile-menu-icon mobile-menu-icon-open" />
              <X className="mobile-menu-icon mobile-menu-icon-close" />
            </span>
          </Button>
        </div>
        <nav
          id="mobile-navigation"
          className="mobile-nav"
          aria-label="Navegação móvel"
          aria-hidden={!open}
          inert={!open}
          data-state={open ? "open" : "closed"}
        >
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
      </header>
      <div
        className="mobile-nav-backdrop"
        aria-hidden="true"
        inert={!open}
        data-state={open ? "open" : "closed"}
      />
      <main>{children}</main>
      {showPartnerBand && <PartnersShowcase />}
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
