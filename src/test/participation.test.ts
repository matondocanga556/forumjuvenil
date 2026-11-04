import { describe, expect, it } from 'vitest';
import { participantSchema, sponsorshipSchema } from '@/lib/participation-schema';
import { sponsorshipLevels, eventTargets, programme, workshops } from '@/lib/event';
const contact = { email: 'test@example.com', phone: '+244923414737', consent: true, company_url: '' };
const participant = { ...contact, full_name: 'Pessoa Teste', province: 'Luanda', institution: '', profile: 'Estudante', workshops: ['A', 'C'], hackathon: true, contest: false, youth_network: true, newsletter: false };
const sponsor = { ...contact, organization: 'Instituição Teste', contact_name: 'Pessoa Teste', level: 'Master', message: 'Pedido de proposta' };
describe('Documented participation rules', () => {
 it('does not sell stands', () => expect(eventTargets.standSales).toBe(false));
 it.each([['Master',30000000,10,'18 a 36 m²'],['Oficial',20000000,7,'9 a 27 m²'],['Ouro',15000000,5,'9 a 18 m²'],['Prata',10000000,4,'9 m²'],['Fitas',5000000,3,'']])('%s has the documented contribution and benefits', (name, amount, vip, space) => {
  expect(sponsorshipLevels.find(l => l.name === name)).toMatchObject({ amount, vip, space });
 });
 it('requires participant consent', () => expect(participantSchema.safeParse({ ...participant, consent: false }).success).toBe(false));
 it('requires sponsor consent', () => expect(sponsorshipSchema.safeParse({ ...sponsor, consent: false }).success).toBe(false));
 it('does not require newsletter consent', () => expect(participantSchema.safeParse(participant).success).toBe(true));
 it('accepts the four documented workshop choices', () => expect(workshops.map(w => w.id)).toEqual(['A','B','C','D']));
 it('rejects unknown workshops', () => expect(participantSchema.safeParse({ ...participant, workshops: ['E'] }).success).toBe(false));
 it('ends day two at 18h30', () => expect(programme[1]?.sessions.at(-1)?.[0]).toBe('18h00–18h30'));
 it('includes seven numbered panels', () => expect(programme.flatMap(d => d.sessions).filter(s => /^Painel [1-7] ·/.test(s[1] ?? '')).length).toBe(7));
});