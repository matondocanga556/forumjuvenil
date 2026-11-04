import { z } from 'zod';
const contact = {
 email: z.string().trim().email('Indique um email válido.').max(255).transform(v => v.toLowerCase()),
 phone: z.string().trim().regex(/^\+?[0-9 ()-]{9,25}$/, 'Indique um telefone válido.'),
 consent: z.boolean().refine(v => v, 'É necessário autorizar o tratamento dos dados.'),
 company_url: z.string().max(0),
};
export const participantSchema = z.object({
 ...contact,
 full_name: z.string().trim().min(2, 'Indique o nome completo.').max(150),
 province: z.string().trim().min(2, 'Indique a província.').max(100),
 institution: z.string().trim().max(150),
 profile: z.string().trim().min(2, 'Indique o seu perfil.').max(100),
 workshops: z.array(z.enum(['A', 'B', 'C', 'D'])).max(4),
 hackathon: z.boolean(), contest: z.boolean(), youth_network: z.boolean(), newsletter: z.boolean(),
});
export const sponsorshipSchema = z.object({
 ...contact,
 organization: z.string().trim().min(2, 'Indique a organização.').max(150),
 contact_name: z.string().trim().min(2, 'Indique o responsável.').max(100),
 level: z.enum(['Master', 'Oficial', 'Ouro', 'Prata', 'Fitas']),
 message: z.string().trim().min(2, 'Indique a sua mensagem.').max(2000),
});