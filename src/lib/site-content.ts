import { z } from "zod";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import {
  dimensions,
  event,
  formats,
  invitedInstitutions,
  programme,
  sponsorshipLevels,
} from "@/lib/event";

import angolaTelecomLogo from "@/assets/drive-logos/display/angola-telecom-sponsor-display.png";
import bancoAtlanticoLogo from "@/assets/drive-logos/display/banco-atlantico-sponsor-display.png";
import bicSegurosLogo from "@/assets/drive-logos/display/bic-seguros-sponsor-display.png";
import fadcomLogo from "@/assets/drive-logos/display/fadcom-partner-display.png";
import emisLogo from "@/assets/drive-logos/display/emis-partner-display.png";
import anepLogo from "@/assets/drive-logos/display/anep-partner-display.png";
import aasedLogo from "@/assets/drive-logos/display/aased-partner-display.png";
import abancLogo from "@/assets/drive-logos/display/abanc-partner-display.png";
import jectosLogo from "@/assets/drive-logos/display/jectos-partner-display.png";
import pfraLogo from "@/assets/drive-logos/display/pfra-partner-display.png";
import myTicketsLogo from "@/assets/drive-logos/display/my-tickets-partner-2-display.png";
import mintticsLogo from "@/assets/drive-logos/display/minttics-institutional-display.png";
import medLogo from "@/assets/drive-logos/display/med-institutional-display.png";
import sonangolLogo from "@/assets/drive-logos/display/sonangol-sponsor-display.png";
import unitelLogo from "@/assets/drive-logos/display/unitel-sponsor-display.png";
import mesctiLogo from "@/assets/drive-logos/display/mescti-institutional-display.png";
import minjusdhLogo from "@/assets/drive-logos/display/minjusdh-display.png";
import unescoLogo from "@/assets/drive-logos/display/unesco-support-display.png";
import governoAngolaLogo from "@/assets/drive-logos/display/governo-angola-support-display.png";
import adcsaLogo from "@/assets/drive-logos/display/adcsa-realization-display.png";

export const organizationCategories = [
  { value: "sponsor", label: "Patrocinador" },
  { value: "partner", label: "Parceiro" },
  { value: "institutional", label: "Apoio institucional" },
  { value: "support", label: "Apoio" },
  { value: "realization", label: "Realização" },
] as const;

export type OrganizationCategory = (typeof organizationCategories)[number]["value"];

const httpsUrl = z
  .string()
  .trim()
  .max(500)
  .refine((value) => {
    if (!value) return true;
    try {
      return new URL(value).protocol === "https:";
    } catch {
      return value.startsWith("/") && !value.startsWith("//");
    }
  }, "Use um endereço HTTPS seguro ou uma rota interna do site.");

const eventSchema = z.object({
  name: z.string().trim().min(1).max(140),
  date: z.string().trim().min(1).max(100),
  venue: z.string().trim().min(1).max(200),
  ticketsUrl: httpsUrl,
  email: z.string().email().max(254),
  phone: z.string().trim().min(5).max(40),
});

const pageHeroSchema = z.object({
  eyebrow: z.string().trim().min(1).max(100),
  title: z.string().trim().min(1).max(180),
  description: z.string().trim().max(600),
  seoTitle: z.string().trim().min(1).max(180),
  seoDescription: z.string().trim().max(320),
});

const programmeSchema = z
  .array(
    z.object({
      day: z.string().trim().min(1).max(60),
      date: z.string().trim().min(1).max(80),
      theme: z.string().trim().min(1).max(240),
      sessions: z
        .array(
          z.tuple([z.string().max(40), z.string().trim().min(1).max(180), z.string().max(1200)]),
        )
        .max(80),
    }),
  )
  .min(1)
  .max(10);

const siteContentSchema = z.object({
  event: eventSchema,
  home: z.object({
    heroEyebrow: z.string().trim().min(1).max(100),
    heroTitle: z.string().trim().min(1).max(180),
    heroMotto: z.string().trim().min(1).max(400),
    heroImageAlt: z.string().trim().min(1).max(240),
    aboutTitle: z.string().trim().min(1).max(200),
    aboutParagraphs: z.tuple([
      z.string().trim().min(1).max(600),
      z.string().trim().min(1).max(600),
    ]),
    programHeading: z.string().trim().min(1).max(180),
    programIntro: z.string().trim().min(1).max(360),
    organizationHeading: z.string().trim().min(1).max(180),
    organizationIntro: z.string().trim().min(1).max(400),
    sponsorHeading: z.string().trim().min(1).max(180),
    sponsorDescription: z.string().trim().min(1).max(500),
  }),
  pages: z.object({
    about: pageHeroSchema,
    programme: pageHeroSchema,
    partners: pageHeroSchema,
    sponsorship: pageHeroSchema,
    registration: pageHeroSchema,
  }),
  dimensions: z
    .array(z.tuple([z.string().trim().min(1).max(100), z.string().trim().min(1).max(240)]))
    .max(20),
  formats: z.array(z.string().trim().min(1).max(140)).max(30),
  programme: programmeSchema,
  sponsorshipLevels: z
    .array(
      z.object({
        name: z.string().trim().min(1).max(80),
        amount: z.number().int().nonnegative().max(10_000_000_000),
        vip: z.number().int().nonnegative().max(1000),
        space: z.string().trim().max(100),
        benefits: z.array(z.string().trim().min(1).max(240)).max(30),
      }),
    )
    .max(20),
  invitedInstitutions: z
    .array(z.tuple([z.string().trim().min(1).max(100), z.string().trim().min(1).max(500)]))
    .max(50),
  organizations: z
    .array(
      z.object({
        id: z.string().trim().min(1).max(80),
        name: z.string().trim().min(1).max(140),
        category: z.enum(["sponsor", "partner", "institutional", "support", "realization"]),
        altText: z.string().trim().min(1).max(240),
        logoUrl: httpsUrl,
        linkUrl: httpsUrl,
        sortOrder: z.number().int().min(-10000).max(10000),
        active: z.boolean(),
        prominent: z.boolean(),
      }),
    )
    .max(100),
  registrationBenefits: z.array(z.string().trim().min(1).max(240)).max(20),
});

export type SiteContent = z.infer<typeof siteContentSchema>;
export type Organization = SiteContent["organizations"][number];

export const DEFAULT_SITE_CONTENT: SiteContent = {
  event,
  home: {
    heroEyebrow: "JUVENTUDE · TECNOLOGIA · CIDADANIA",
    heroTitle: "Fórum Juvenil de Literacia Digital e Cidadania Global",
    heroMotto:
      "Juventude na Era Digital: Competências, Cidadania e Oportunidades para Transformação de Angola",
    heroImageAlt: "Jovens participantes do Fórum Juvenil junto à ENAPP",
    aboutTitle: "Uma geração conectada. Uma sociedade mais preparada.",
    aboutParagraphs: [
      "Um encontro para aproximar a juventude, a tecnologia e a cidadania. O Fórum reúne jovens, instituições, empresas e sociedade civil em torno de um futuro digital inclusivo.",
      "Do conhecimento à prática, um espaço para compreender o mundo digital, criar soluções e participar de forma informada e responsável.",
    ],
    programHeading: "Do diálogo à inovação.",
    programIntro: "Dois dias. Diferentes perspectivas. Um futuro em comum.",
    organizationHeading: "EMPRESAS PÚBLICAS E PRIVADAS",
    organizationIntro:
      "Uma rede de instituições que apoia a juventude, a literacia digital e a cidadania global.",
    sponsorHeading: "EMPRESAS PÚBLICAS E PRIVADAS",
    sponsorDescription:
      "Mentoria, tecnologia, bolsas e equipamentos. Contribua para um futuro digital mais inclusivo.",
  },
  pages: {
    about: {
      eyebrow: "O FÓRUM",
      title: "Jovens conectados, informados e responsáveis",
      description: "Plataforma nacional de aprendizagem, inovação e participação juvenil.",
      seoTitle: "Sobre o Fórum",
      seoDescription:
        "Plataforma nacional de aprendizagem, inovação e participação juvenil, com cinco dimensões de literacia digital e cidadania.",
    },
    programme: {
      eyebrow: "PROGRAMA DAS ACTIVIDADES",
      title: "Dois dias para conhecer, criar e participar",
      description: "Literacia digital, cidadania, inovação e soluções para a comunidade.",
      seoTitle: "Programa das actividades",
      seoDescription:
        "Programa completo de 15 e 16 de Dezembro de 2026: sete painéis, oficinas, laboratório, Hackathon Juvenil e encerramento.",
    },
    partners: {
      eyebrow: "PARCEIROS E INSTITUIÇÕES",
      title: "EMPRESAS PÚBLICAS E PRIVADAS",
      description:
        "Instituições convidadas a integrar o Fórum como prelectores, parceiros e entidades de apoio.",
      seoTitle: "Parceiros e instituições convidadas",
      seoDescription:
        "Conheça patrocinadores, parceiros, instituições de apoio institucional e de apoio do Fórum Juvenil.",
    },
    sponsorship: {
      eyebrow: "PATROCÍNIO E PARCERIA",
      title: "Apoie a formação de 1.000 jovens",
      description:
        "Mais do que publicidade: mentoria, demonstração tecnológica, recrutamento de talentos, apoio ao hackathon, bolsas, equipamentos ou financiamento.",
      seoTitle: "Patrocínio e parceria",
      seoDescription:
        "Apoie a formação de 1.000 jovens. Conheça os níveis Master, Oficial, Ouro, Prata e Fitas e peça uma proposta.",
    },
    registration: {
      eyebrow: "INSCRIÇÃO DE PARTICIPANTES",
      title: "Faça parte do Fórum",
      description:
        "Esta página destina-se à inscrição nas actividades. Entrada gratuita mediante inscrição e reserva do ingresso.",
      seoTitle: "Inscrição de participantes",
      seoDescription:
        "Inscreva-se nos painéis, oficinas, hackathon, concurso e Rede Juvenil do Fórum Juvenil 2026.",
    },
  },
  dimensions: dimensions.map(([title, description]) => [title, description] as [string, string]),
  formats,
  programme: programme.map((day) => ({
    ...day,
    sessions: day.sessions.map(
      ([time, title, description]) => [time, title, description] as [string, string, string],
    ),
  })),
  sponsorshipLevels,
  invitedInstitutions: invitedInstitutions.map(
    ([title, institutions]) => [title, institutions] as [string, string],
  ),
  organizations: [
    {
      id: "angola-telecom",
      name: "Angola Telecom",
      category: "sponsor",
      altText: "Angola Telecom",
      logoUrl: angolaTelecomLogo,
      linkUrl: "",
      sortOrder: 10,
      active: true,
      prominent: true,
    },
    {
      id: "banco-atlantico",
      name: "Banco Atlântico",
      category: "sponsor",
      altText: "Banco Atlântico",
      logoUrl: bancoAtlanticoLogo,
      linkUrl: "",
      sortOrder: 20,
      active: true,
      prominent: true,
    },
    {
      id: "bic-seguros",
      name: "BIC Seguros",
      category: "sponsor",
      altText: "BIC Seguros",
      logoUrl: bicSegurosLogo,
      linkUrl: "",
      sortOrder: 30,
      active: true,
      prominent: true,
    },
    {
      id: "sonangol",
      name: "Sonangol",
      category: "sponsor",
      altText: "Sonangol",
      logoUrl: sonangolLogo,
      linkUrl: "",
      sortOrder: 40,
      active: true,
      prominent: true,
    },
    {
      id: "unitel",
      name: "Unitel",
      category: "sponsor",
      altText: "Unitel",
      logoUrl: unitelLogo,
      linkUrl: "",
      sortOrder: 50,
      active: true,
      prominent: true,
    },
    {
      id: "pfra",
      name: "PFRA",
      category: "partner",
      altText: "PFRA",
      logoUrl: pfraLogo,
      linkUrl: "",
      sortOrder: 10,
      active: true,
      prominent: true,
    },
    {
      id: "jectos",
      name: "Jectos",
      category: "partner",
      altText: "Jectos",
      logoUrl: jectosLogo,
      linkUrl: "",
      sortOrder: 20,
      active: true,
      prominent: true,
    },
    {
      id: "anep",
      name: "ANEP",
      category: "partner",
      altText: "ANEP",
      logoUrl: anepLogo,
      linkUrl: "",
      sortOrder: 30,
      active: true,
      prominent: true,
    },
    {
      id: "aased",
      name: "AASED",
      category: "partner",
      altText: "AASED",
      logoUrl: aasedLogo,
      linkUrl: "",
      sortOrder: 40,
      active: true,
      prominent: true,
    },
    {
      id: "fadcom",
      name: "FADCOM",
      category: "partner",
      altText: "FADCOM",
      logoUrl: fadcomLogo,
      linkUrl: "",
      sortOrder: 50,
      active: true,
      prominent: true,
    },
    {
      id: "emis",
      name: "EMIS",
      category: "partner",
      altText: "EMIS",
      logoUrl: emisLogo,
      linkUrl: "",
      sortOrder: 60,
      active: true,
      prominent: true,
    },
    {
      id: "abanc",
      name: "ABANC",
      category: "partner",
      altText: "ABANC",
      logoUrl: abancLogo,
      linkUrl: "",
      sortOrder: 70,
      active: true,
      prominent: true,
    },
    {
      id: "my-tickets",
      name: "MY Tickets",
      category: "partner",
      altText: "MY Tickets",
      logoUrl: myTicketsLogo,
      linkUrl: event.ticketsUrl,
      sortOrder: 80,
      active: true,
      prominent: true,
    },
    {
      id: "unesco",
      name: "UNESCO",
      category: "partner",
      altText: "UNESCO",
      logoUrl: unescoLogo,
      linkUrl: "",
      sortOrder: 90,
      active: true,
      prominent: true,
    },
    {
      id: "minttics",
      name: "MINTTICS",
      category: "institutional",
      altText:
        "MINTTICS — Ministério das Telecomunicações, Tecnologias de Informação e Comunicação Social",
      logoUrl: mintticsLogo,
      linkUrl: "",
      sortOrder: 10,
      active: true,
      prominent: true,
    },
    {
      id: "minjusdh",
      name: "MINJUSDH",
      category: "institutional",
      altText: "MINJUSDH — Ministério da Justiça e dos Direitos Humanos",
      logoUrl: minjusdhLogo,
      linkUrl: "",
      sortOrder: 20,
      active: true,
      prominent: true,
    },
    {
      id: "med",
      name: "MED",
      category: "institutional",
      altText: "MED — Ministério da Educação",
      logoUrl: medLogo,
      linkUrl: "",
      sortOrder: 30,
      active: true,
      prominent: true,
    },
    {
      id: "mescti",
      name: "MESCTI",
      category: "institutional",
      altText: "MESCTI — Ministério do Ensino Superior, Ciência, Tecnologia e Inovação",
      logoUrl: mesctiLogo,
      linkUrl: "",
      sortOrder: 40,
      active: true,
      prominent: true,
    },
    {
      id: "governo-angola",
      name: "Governo de Angola",
      category: "support",
      altText: "Governo de Angola",
      logoUrl: governoAngolaLogo,
      linkUrl: "",
      sortOrder: 10,
      active: true,
      prominent: true,
    },
    {
      id: "adcsa",
      name: "ADCSA",
      category: "realization",
      altText: "ADCSA — Acção para Desenvolvimento Cultural e Social de Angola",
      logoUrl: adcsaLogo,
      linkUrl: "",
      sortOrder: 10,
      active: true,
      prominent: true,
    },
  ],
  registrationBenefits: [
    "Formação prática em competências digitais",
    "Contacto com especialistas e empresas",
    "Networking e mentoria",
    "Certificado nas actividades elegíveis",
    "Visibilidade para o seu projecto",
  ],
};

export function validateSiteContent(value: unknown): SiteContent {
  return siteContentSchema.parse(value);
}

const contentClient = supabase as unknown as import("@supabase/supabase-js").SupabaseClient;

export async function getPublicSiteContent(): Promise<SiteContent> {
  const { data, error } = await contentClient
    .from("site_content")
    .select("content")
    .eq("id", "main")
    .maybeSingle();
  if (error || !data?.content) return DEFAULT_SITE_CONTENT;

  const parsed = siteContentSchema.safeParse(data.content);
  return parsed.success ? parsed.data : DEFAULT_SITE_CONTENT;
}

export async function getAdminSiteContent(): Promise<SiteContent> {
  const { data, error } = await contentClient
    .from("site_content")
    .select("content")
    .eq("id", "main")
    .maybeSingle();
  if (error) throw error;
  if (!data?.content) return DEFAULT_SITE_CONTENT;
  return siteContentSchema.parse(data.content);
}

export async function saveSiteContent(value: SiteContent): Promise<void> {
  const content = siteContentSchema.parse(value);
  const { data: userData, error: userError } = await contentClient.auth.getUser();
  if (userError || !userData.user)
    throw new Error("É necessário iniciar sessão para guardar o conteúdo.");

  const { error } = await contentClient
    .from("site_content")
    .upsert({ id: "main", content, updated_by: userData.user.id }, { onConflict: "id" });
  if (error) throw error;
}

export function useSiteContent(): SiteContent {
  const [content, setContent] = useState(DEFAULT_SITE_CONTENT);

  useEffect(() => {
    let active = true;
    void getPublicSiteContent()
      .then((nextContent) => {
        if (active) setContent(nextContent);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  return content;
}
