import { Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import { useSiteContent } from "@/lib/site-content";
export function EventCover({
  eyebrow,
  title,
  description,
  backgroundImage,
}: {
  eyebrow: string;
  title: string;
  description: string;
  backgroundImage: string;
}) {
  const { event } = useSiteContent();
  return (
    <section className="exhibitor-cover">
      <img src={backgroundImage} alt="" />
      <div className="page-width relative">
        <p className="breadcrumb">
          <Link to="/">Início</Link>
          <ChevronRight size={14} />
          {eyebrow}
        </p>
        <p className="eyebrow text-primary">{eyebrow}</p>
        <h1>{title}</h1>
        <p>{description}</p>
        <span className="cover-date">
          {event.date} · {event.venue}
        </span>
      </div>
    </section>
  );
}
