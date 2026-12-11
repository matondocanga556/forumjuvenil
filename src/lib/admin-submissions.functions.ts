import { createServerFn } from "@tanstack/react-start";
import {
  collectionSchema,
  csvDocument,
  exportInputSchema,
  getPageRange,
  getSearchFilter,
  isAllowedStatus,
  listInputSchema,
  updateInputSchema,
  validateExportSize,
} from "@/lib/admin-submissions.schema";

export type AdminSubmission = {
  id: string;
  collection: "participant" | "sponsorship";
  reference: string;
  createdAt: string;
  status: string;
  notes: string;
  name: string;
  email: string;
  phone: string;
  organization?: string;
  province?: string;
  institution?: string;
  profile?: string;
  workshops?: string[];
  hackathon?: boolean;
  contest?: boolean;
  youthNetwork?: boolean;
  newsletter?: boolean;
  level?: string;
  message?: string;
  sheetsState: "synced" | "error" | "pending";
};

async function requireAdmin(accessToken: string) {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin.auth.getUser(accessToken);
  const user = data.user;
  if (error || !user || !user.email_confirmed_at) {
    throw new Error("Sessão administrativa inválida ou expirada.");
  }

  const { data: admin, error: adminError } = await supabaseAdmin
    .from("media_admins")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();
  if (adminError || !admin) throw new Error("Acesso reservado a administradores autorizados.");
  return { supabaseAdmin, userId: user.id };
}

export const getAdminSubmissions = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => listInputSchema.parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await requireAdmin(data.accessToken);
    const pageSize = 25;
    const { from, to } = getPageRange(data.page, pageSize);
    const filter = getSearchFilter(data.collection, data.search);

    if (data.collection === "participant") {
      let query = supabaseAdmin
        .from("participant_registrations")
        .select(
          "id, reference, created_at, full_name, email, phone, province, institution, profile, workshops, hackathon, contest, youth_network, newsletter, consent, sheets_synced_at, sheets_error, admin_status, admin_notes",
          { count: "exact" },
        );
      if (data.status !== "all") query = query.eq("admin_status", data.status);
      if (filter) query = query.or(filter);
      const {
        data: rows,
        error,
        count,
      } = await query
        .order("created_at", { ascending: false })
        .order("id", { ascending: true })
        .range(from, to);
      if (error) throw new Error("Não foi possível consultar as inscrições.");
      return {
        rows: (rows ?? []).map((row): AdminSubmission => ({
          id: row.id,
          collection: "participant",
          reference: row.reference,
          createdAt: row.created_at,
          status: row.admin_status,
          notes: row.admin_notes,
          name: row.full_name,
          email: row.email,
          phone: row.phone,
          province: row.province,
          institution: row.institution,
          profile: row.profile,
          workshops: row.workshops,
          hackathon: row.hackathon,
          contest: row.contest,
          youthNetwork: row.youth_network,
          newsletter: row.newsletter,
          sheetsState: row.sheets_synced_at ? "synced" : row.sheets_error ? "error" : "pending",
        })),
        total: count ?? 0,
        page: data.page,
        pageSize,
      };
    }

    let query = supabaseAdmin
      .from("sponsorship_requests")
      .select(
        "id, reference, created_at, organization, contact_name, email, phone, level, message, consent, sheets_synced_at, sheets_error, admin_status, admin_notes",
        { count: "exact" },
      );
    if (data.status !== "all") query = query.eq("admin_status", data.status);
    if (filter) query = query.or(filter);
    const {
      data: rows,
      error,
      count,
    } = await query
      .order("created_at", { ascending: false })
      .order("id", { ascending: true })
      .range(from, to);
    if (error) throw new Error("Não foi possível consultar os pedidos.");
    return {
      rows: (rows ?? []).map((row): AdminSubmission => ({
        id: row.id,
        collection: "sponsorship",
        reference: row.reference,
        createdAt: row.created_at,
        status: row.admin_status,
        notes: row.admin_notes,
        name: row.contact_name,
        email: row.email,
        phone: row.phone,
        organization: row.organization,
        level: row.level,
        message: row.message,
        sheetsState: row.sheets_synced_at ? "synced" : row.sheets_error ? "error" : "pending",
      })),
      total: count ?? 0,
      page: data.page,
      pageSize,
    };
  });

export const updateAdminSubmission = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => updateInputSchema.parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin, userId } = await requireAdmin(data.accessToken);
    if (!isAllowedStatus(data.collection, data.status))
      throw new Error("Estado inválido para este tipo de registo.");

    const table =
      data.collection === "participant" ? "participant_registrations" : "sponsorship_requests";
    const { data: updated, error } = await supabaseAdmin
      .from(table)
      .update({
        admin_status: data.status,
        admin_notes: data.notes,
        admin_updated_at: new Date().toISOString(),
        admin_updated_by: userId,
      })
      .eq("id", data.id)
      .select("id")
      .maybeSingle();
    if (error || !updated) throw new Error("Não foi possível actualizar o registo.");
    return { ok: true as const };
  });

const EXPORT_PAGE_SIZE = 500;
const MAX_EXPORT_ROWS = 20_000;

export const exportAdminSubmissions = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => exportInputSchema.parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await requireAdmin(data.accessToken);
    if (data.status !== "all" && !isAllowedStatus(data.collection, data.status)) {
      throw new Error("Estado inválido para este tipo de registo.");
    }
    const filter = getSearchFilter(data.collection, data.search);
    const rows: unknown[][] = [];
    let offset = 0;
    while (offset <= MAX_EXPORT_ROWS) {
      const batchEnd = Math.min(offset + EXPORT_PAGE_SIZE - 1, MAX_EXPORT_ROWS);
      if (data.collection === "participant") {
        let query = supabaseAdmin
          .from("participant_registrations")
          .select(
            "reference, created_at, full_name, email, phone, province, institution, profile, workshops, hackathon, contest, youth_network, newsletter, consent, admin_status, admin_notes",
          );
        if (data.status !== "all") query = query.eq("admin_status", data.status);
        if (filter) query = query.or(filter);
        const { data: batch, error } = await query
          .order("created_at", { ascending: false })
          .order("id", { ascending: true })
          .range(offset, batchEnd);
        if (error) throw new Error("Não foi possível exportar as inscrições.");
        for (const row of batch ?? [])
          rows.push([
            row.reference,
            row.created_at,
            row.full_name,
            row.email,
            row.phone,
            row.province,
            row.institution,
            row.profile,
            row.workshops,
            row.hackathon,
            row.contest,
            row.youth_network,
            row.newsletter,
            row.consent,
            row.admin_status,
            row.admin_notes,
          ]);
        if (!batch || batch.length < batchEnd - offset + 1) break;
      } else {
        let query = supabaseAdmin
          .from("sponsorship_requests")
          .select(
            "reference, created_at, organization, contact_name, email, phone, level, message, consent, admin_status, admin_notes",
          );
        if (data.status !== "all") query = query.eq("admin_status", data.status);
        if (filter) query = query.or(filter);
        const { data: batch, error } = await query
          .order("created_at", { ascending: false })
          .order("id", { ascending: true })
          .range(offset, batchEnd);
        if (error) throw new Error("Não foi possível exportar os pedidos.");
        for (const row of batch ?? [])
          rows.push([
            row.reference,
            row.created_at,
            row.organization,
            row.contact_name,
            row.email,
            row.phone,
            row.level,
            row.message,
            row.consent,
            row.admin_status,
            row.admin_notes,
          ]);
        if (!batch || batch.length < batchEnd - offset + 1) break;
      }
      offset += EXPORT_PAGE_SIZE;
    }
    validateExportSize(rows.length, MAX_EXPORT_ROWS);

    const headers =
      data.collection === "participant"
        ? [
            "Referência",
            "Data",
            "Nome completo",
            "Email",
            "Telefone",
            "Província",
            "Instituição",
            "Perfil",
            "Oficinas",
            "Hackathon",
            "Concurso",
            "Rede Juvenil",
            "Novidades por email",
            "Consentimento",
            "Estado",
            "Notas internas",
          ]
        : [
            "Referência",
            "Data",
            "Organização",
            "Pessoa de contacto",
            "Email",
            "Telefone",
            "Nível",
            "Mensagem",
            "Consentimento",
            "Estado",
            "Notas internas",
          ];
    return {
      filename: `${data.collection === "participant" ? "inscricoes-participantes" : "pedidos-parceria-patrocinio"}-${new Date().toISOString().slice(0, 10)}.csv`,
      csv: csvDocument(headers, rows),
      exported: rows.length,
    };
  });
