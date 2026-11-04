import { createFileRoute } from '@tanstack/react-router';
import { EventLayout } from '@/components/event-layout';
import { EventCover } from '@/components/event-cover';
import { ParticipationForm } from '@/components/participation-form';
import { pageHead } from '@/lib/page-head';
export const Route = createFileRoute('/inscricao')({ head: () => pageHead('Inscrição de participantes', 'Inscreva-se nos painéis, oficinas, hackathon, concurso e Rede Juvenil do Fórum Juvenil 2026.'), component: Registration });
function Registration() {
 return <EventLayout><EventCover eyebrow="INSCRIÇÃO DE PARTICIPANTES" title="Faça parte do Fórum" description="Inscreva-se para os painéis, oficinas, hackathon e concurso."/><section className="page-width registration-layout"><aside><p className="eyebrow text-secondary">O QUE GANHA</p><h2>Conhecimento.<br/>Conexões. Futuro.</h2><ul className="benefits participant-benefits">{['Formação prática em competências digitais', 'Contacto com especialistas e empresas', 'Networking e mentoria', 'Certificado nas actividades elegíveis', 'Visibilidade para o seu projecto'].map(t => <li key={t}>{t}</li>)}</ul></aside><ParticipationForm kind="participant"/></section></EventLayout>;
}