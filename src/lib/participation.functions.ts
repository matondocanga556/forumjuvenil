import { createServerFn } from '@tanstack/react-start';
import { participantSchema, sponsorshipSchema } from './participation-schema';
export const submitParticipant = createServerFn({ method: 'POST' })
 .inputValidator((input: unknown) => participantSchema.parse(input))
 .handler(async ({ data }) => {
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const { appendToSheets } = await import('./sheets.server');
  const { company_url: _trap, ...fields } = data;
  const id = crypto.randomUUID(); const reference = `FJ26-P-${id.slice(0, 8).toUpperCase()}`;
  const created_at = new Date().toISOString();
  const { error } = await supabaseAdmin.from('participant_registrations').insert({ ...fields, id, reference, created_at });
  if (error) return { ok: false as const, message: 'Não foi possível receber a inscrição. Tente novamente.' };
  try {
   await appendToSheets('Participantes', [reference, created_at, fields.full_name, fields.email, fields.phone, fields.province, fields.institution, fields.profile, fields.workshops.join(', '), fields.hackathon, fields.contest, fields.youth_network, fields.newsletter, fields.consent, id, 'Recebida']);
   await supabaseAdmin.from('participant_registrations').update({ sheets_synced_at: new Date().toISOString() }).eq('id', id);
  } catch (error) {
   await supabaseAdmin.from('participant_registrations').update({ sheets_error: error instanceof Error ? error.message : 'Google Sheets error' }).eq('id', id);
  }
  return { ok: true as const, reference };
 });
export const submitSponsorship = createServerFn({ method: 'POST' })
 .inputValidator((input: unknown) => sponsorshipSchema.parse(input))
 .handler(async ({ data }) => {
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const { appendToSheets } = await import('./sheets.server');
  const { company_url: _trap, ...fields } = data;
  const id = crypto.randomUUID(); const reference = `FJ26-S-${id.slice(0, 8).toUpperCase()}`;
  const created_at = new Date().toISOString();
  const { error } = await supabaseAdmin.from('sponsorship_requests').insert({ ...fields, id, reference, created_at });
  if (error) return { ok: false as const, message: 'Não foi possível receber o pedido. Tente novamente.' };
  try {
   await appendToSheets('Patrocínios', [reference, created_at, fields.organization, fields.contact_name, fields.email, fields.phone, fields.level, fields.message, fields.consent, id, 'Recebido']);
   await supabaseAdmin.from('sponsorship_requests').update({ sheets_synced_at: new Date().toISOString() }).eq('id', id);
  } catch (error) {
   await supabaseAdmin.from('sponsorship_requests').update({ sheets_error: error instanceof Error ? error.message : 'Google Sheets error' }).eq('id', id);
  }
  return { ok: true as const, reference };
 });