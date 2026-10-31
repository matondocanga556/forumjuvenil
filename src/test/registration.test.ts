import { describe, expect, it } from 'vitest';
import { registrationSchema } from '@/lib/registration-schema';
import { event } from '@/lib/event';
const valid = { organization:'Empresa exemplo', contact_name:'Pessoa exemplo', email:'example@example.com', phone:'+244923414737', category:'Empresa', description:'Soluções de literacia digital', website:'', needs:'', consent:true, company_url:'' };
describe('Event rules', () => {
 it('keeps the approved December dates', () => expect(event.date).toBe('5 e 6 de Dezembro de 2026'));
 it('does not store a venue in event data', () => expect(Object.keys(event)).not.toContain('venue'));
 it('requires consent before registration', () => expect(registrationSchema.safeParse({...valid, consent:false}).success).toBe(false));
 it('validates a complete registration', () => expect(registrationSchema.safeParse(valid).success).toBe(true));
 it('rejects unsafe website protocols', () => expect(registrationSchema.safeParse({...valid, website:'javascript:alert(1)'}).success).toBe(false));
 it('rejects spam trap submissions', () => expect(registrationSchema.safeParse({...valid, company_url:'spam'}).success).toBe(false));
});
