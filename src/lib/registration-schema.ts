import { z } from 'zod';
export const registrationSchema = z.object({
 organization: z.string().trim().min(2, 'Indique a organização.').max(150),
 contact_name: z.string().trim().min(2, 'Indique o nome.').max(100),
 email: z.string().trim().email('Indique um email válido.').max(255),
 phone: z.string().trim().regex(/^\+?[0-9 ()-]{9,25}$/, 'Indique um telefone válido.'),
 category: z.enum(['Empresa', 'Startup', 'Instituição', 'Organização da sociedade civil', 'Outro']),
 description: z.string().trim().min(10, 'Descreva a sua proposta (mínimo 10 caracteres).').max(1500),
 website: z.union([z.literal(''), z.string().trim().url().max(255).refine(v => /^https?:\/\//.test(v), 'Utilize https:// ou http://.')]),
 needs: z.string().trim().max(1000),
 consent: z.boolean().refine(v => v, 'É necessário autorizar o tratamento dos dados.'),
 company_url: z.string().max(0),
});
export type RegistrationInput = z.infer<typeof registrationSchema>;