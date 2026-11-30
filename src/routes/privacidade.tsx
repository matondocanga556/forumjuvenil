import { createFileRoute } from "@tanstack/react-router";
import { EventLayout } from "@/components/event-layout";

export const Route = createFileRoute("/privacidade")({
  head: () => ({
    meta: [
      { title: "Privacidade | Fórum Juvenil 2026" },
      {
        name: "description",
        content: "Tratamento dos dados de participantes e pedidos de patrocínio do Fórum Juvenil.",
      },
      { property: "og:title", content: "Privacidade | Fórum Juvenil 2026" },
      {
        property: "og:description",
        content: "Saiba como são utilizados os dados da sua candidatura.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: () => (
    <EventLayout>
      <article className="page-width privacy-content">
        <p className="eyebrow">FÓRUM JUVENIL 2026</p>
        <h1>Privacidade</h1>
        <h2>Dados de inscrição e patrocínio</h2>
        <p>
          A inscrição recolhe nome, email, telefone, província, instituição, perfil, oficinas e
          interesses em actividades. O pedido de patrocínio recolhe organização, responsável,
          contactos, nível de interesse e mensagem. O consentimento é obrigatório; receber novidades
          por email é opcional.
        </p>
        <h2>Finalidade e acesso</h2>
        <p>
          Os dados destinam-se à gestão das inscrições, actividades e pedidos de patrocínio ou
          parceria e ao contacto pela ADCSA. São guardados de forma privada na Lovable Cloud, com
          cópia na folha Google Sheets da organização, e não são apresentados publicamente neste
          site. A preferência por novidades é registada, sem envio automático de emails neste
          momento.
        </p>
        <h2>Os seus pedidos</h2>
        <p>
          Para solicitar acesso, correcção ou eliminação dos seus dados, ou retirar a autorização de
          tratamento, contacte{" "}
          <a href="mailto:geral@forumjuvenildigital.ao">geral@forumjuvenildigital.ao</a>, indicando
          a referência da candidatura quando disponível.
        </p>
        <h2>Patrocínio e exposição</h2>
        <p>
          Não há venda de stands. Os pedidos de patrocínio ou parceria e os espaços de exposição
          associados são articulados com a organização; o envio do pedido não constitui pagamento
          nem reserva automática.
        </p>
      </article>
    </EventLayout>
  ),
});
