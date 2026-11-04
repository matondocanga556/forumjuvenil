import { createFileRoute } from '@tanstack/react-router';
import { EventLayout } from '@/components/event-layout';
import { EventCover } from '@/components/event-cover';
import { dimensions, formats } from '@/lib/event';
import { pageHead } from '@/lib/page-head';
export const Route = createFileRoute('/sobre')({ head: () => pageHead('Sobre o Fórum', 'Plataforma nacional de aprendizagem, inovação e participação juvenil, com cinco dimensões de literacia digital e cidadania.'), component: About });
function About() {
 return <EventLayout><EventCover eyebrow="O FÓRUM" title="Jovens conectados, informados e responsáveis" description="Plataforma nacional de aprendizagem, inovação e participação juvenil."/><section className="page-width content-section"><p className="eyebrow text-secondary">MODELO PRÓPRIO</p><h2 className="mt-4">Cinco dimensões</h2><div className="dimension-list">{dimensions.map(([title, description], i) => <article key={title}><span>{i + 1}</span><div><h3>{title}</h3><p>{description}</p></div></article>)}</div><p className="eyebrow text-secondary mt-12">FORMATO</p><h2 className="mt-4">Mais do que uma conferência</h2><div className="format-grid">{formats.map(f => <div key={f}>{f}</div>)}</div></section></EventLayout>;
}