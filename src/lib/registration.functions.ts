import { createServerFn } from '@tanstack/react-start';
import { registrationSchema } from './registration-schema';
export const submitRegistration = createServerFn({ method: 'POST' })
 .inputValidator((input: unknown) => registrationSchema.parse(input))
 .handler(async ({ data }) => {
  const { supabaseAdmin } = await import('@/integrations/supabase/client.server');
  const { company_url: _honeypot, ...fields } = data;
  const email = fields.email.toLowerCase();
  const { count, error: countError } = await supabaseAdmin.from('exhibitor_registrations').select('id', { count: 'exact', head: true }).eq('email', email).gte('created_at', new Date(Date.now() - 3600000).toISOString());
  if (countError) return { ok: false as const, message: 'Não foi possível receber a candidatura. Tente novamente.' };
  if ((count ?? 0) >= 3) return { ok: false as const, message: 'Já recebemos candidaturas recentes deste email. Contacte a organização.' };
  const reference = `FJ26-${crypto.randomUUID().slice(0, 8).toUpperCase()}`;
  const { error } = await supabaseAdmin.from('exhibitor_registrations').insert({ ...fields, email, reference });
  if (error) return { ok: false as const, message: 'Não foi possível receber a candidatura. Tente novamente.' };
  return { ok: true as const, reference };
 });