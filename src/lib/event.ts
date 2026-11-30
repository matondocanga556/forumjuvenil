export const event = {
  name: "Fórum Juvenil de Literacia Digital e Cidadania Global",
  date: "15 e 16 de Dezembro de 2026",
  venue: "ENAPP – Luanda, Angola",
  ticketsUrl:
    "https://mytickets.macroyetu.com/e/forum-juvenil-literacia-digital-cidadania-global-2026",
  email: "geral@forumjuvenildigital.ao",
  phone: "+244 923 414 737",
};
export const eventTargets = {
  days: 2,
  panels: 7,
  youngPeople: 1000,
  multipliers: 100,
  standSales: false,
};
export const dimensions = [
  ["Conhecer", "Competências e legislação"],
  ["Pensar", "Pensamento crítico"],
  ["Proteger", "Dados, contas e fraude"],
  ["Criar", "IA, inovação e emprego"],
  ["Participar", "Cidadania digital"],
];
export const formats = [
  "Painéis temáticos",
  "Workshops",
  "Fact-checking Lab",
  "AI & Safety Lab",
  "Hackathon Juvenil",
  "Feira Digital",
];
export const workshops = [
  { id: "A", label: "Segurança digital, privacidade e protecção de dados" },
  { id: "B", label: "Inteligência artificial e ferramentas digitais" },
  { id: "C", label: "Fact-checking e verificação de informação" },
  { id: "D", label: "Direitos e deveres do cidadão no espaço digital" },
];
export const sponsorshipLevels = [
  {
    name: "Master",
    amount: 30000000,
    vip: 10,
    space: "18 a 36 m²",
    benefits: [
      "Maior destaque institucional",
      "Logótipo em peças principais",
      "Espaço premium",
      "Vídeo institucional e relatório de impacto",
    ],
  },
  {
    name: "Oficial",
    amount: 20000000,
    vip: 7,
    space: "9 a 27 m²",
    benefits: ["Logótipo em materiais", "Vídeo institucional e menção"],
  },
  {
    name: "Ouro",
    amount: 15000000,
    vip: 5,
    space: "9 a 18 m²",
    benefits: ["Logótipo em materiais seleccionados", "Menção institucional"],
  },
  {
    name: "Prata",
    amount: 10000000,
    vip: 4,
    space: "9 m²",
    benefits: ["Logótipo em materiais colectivos", "Menção institucional"],
  },
  {
    name: "Fitas",
    amount: 5000000,
    vip: 3,
    space: "",
    benefits: ["Logótipo em materiais colectivos", "Menção institucional"],
  },
];
export const invitedInstitutions = [
  [
    "Juventude",
    "Ministério da Juventude e Desportos · Instituto Angolano da Juventude · Conselho Nacional da Juventude",
  ],
  [
    "Direitos Humanos e Justiça",
    "Ministério da Justiça e dos Direitos Humanos · Provedoria de Justiça · organizações de defesa dos direitos humanos",
  ],
  ["Protecção de Dados", "Agência de Protecção de Dados (APD)"],
  [
    "Tecnologias Digitais",
    "Ministério das Telecomunicações, Tecnologias de Informação e Comunicação Social · empresas do sector das TIC",
  ],
  ["Regulação e Internet", "Entidades reguladoras competentes e especialistas jurídicos"],
  ["Empreendedorismo", "INAPEM · associações empresariais · incubadoras"],
  ["Sector Financeiro", "Bancos comerciais · fintechs · instituições financeiras"],
  ["Comunicação Social", "Associações de jornalistas e profissionais de comunicação"],
  ["Academia", "Instituições académicas"],
  [
    "Sociedade Civil",
    "Organizações juvenis · associações de direitos humanos · associações profissionais",
  ],
];
export const programme = [
  {
    day: "1.º Dia",
    date: "15 de Dezembro",
    theme: "Literacia digital, cidadania, direitos e transformação social",
    sessions: [
      ["08h00–09h00", "Recepção e credenciamento", "Registo, materiais e organização das salas."],
      ["09h00–09h30", "Sessão de abertura", "Objectivos, metodologia e resultados esperados."],
      [
        "09h30–10h30",
        "Conferência nacional de abertura",
        "Juventude, Tecnologia e Cidadania: Construindo uma Sociedade Digital Inclusiva.",
      ],
      ["10h30–11h00", "Pausa e networking", ""],
      [
        "11h00–12h00",
        "Painel 1 · Sociologia Digital",
        "Juventude, redes sociais e transformações da sociedade digital.",
      ],
      [
        "12h00–13h00",
        "Painel 2 · Direito Digital",
        "Internet, liberdade de expressão e responsabilidade no ambiente digital.",
      ],
      ["13h00–14h00", "Almoço", ""],
      [
        "14h00–15h00",
        "Painel 3 · Direitos, Privacidade e Segurança",
        "Protecção de dados, privacidade e direitos fundamentais.",
      ],
      [
        "15h00–16h00",
        "Painel 4 · TIC e Inteligência Artificial",
        "IA, inovação tecnológica e futuro do trabalho.",
      ],
      ["16h00–16h30", "Pausa e networking", ""],
      [
        "16h30–17h30",
        "Painel 5 · Informação e Sociedade",
        "Desinformação, fake news, deepfakes e pensamento crítico.",
      ],
      ["17h30–18h00", "Síntese do 1.º dia", "Conclusões, questões prioritárias e recomendações."],
    ],
  },
  {
    day: "2.º Dia",
    date: "16 de Dezembro",
    theme: "Capacitação, inovação, empreendedorismo e soluções digitais",
    sessions: [
      ["08h30–09h00", "Acolhimento", "Organização dos grupos e metodologia de trabalho."],
      [
        "09h00–10h00",
        "Painel 6 · Economia Digital",
        "Juventude, empreendedorismo e novas profissões.",
      ],
      [
        "10h00–11h00",
        "Painel 7 · Cidadania Global",
        "Participação juvenil e democracia na sociedade conectada.",
      ],
      ["11h00–11h30", "Pausa e networking", ""],
      [
        "11h30–13h00",
        "Oficinas práticas paralelas",
        workshops.map((w) => `${w.id} · ${w.label}`).join("\n"),
      ],
      ["13h00–14h00", "Almoço", ""],
      [
        "14h00–15h30",
        "Laboratório aberto de soluções digitais",
        "Apps, plataformas e projectos desenvolvidos por jovens.",
      ],
      ["15h30–17h00", "Hackathon Juvenil", "Tecnologia para resolver problemas da comunidade."],
      ["17h00–17h30", "Concurso “Jovem Solução Digital”", "Avaliação por júri multidisciplinar."],
      ["17h30–18h00", "Campanha “5 Minutos para Estar Mais Seguro”", ""],
      [
        "18h00–18h30",
        "Sessão de encerramento",
        "Recomendações, compromissos, certificados e prémios.",
      ],
    ],
  },
];
