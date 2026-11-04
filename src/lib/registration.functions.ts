import { createServerFn } from '@tanstack/react-start';
import { registrationSchema } from './registration-schema';
// Historical endpoint deliberately rejects independent exhibitor applications.
export const submitRegistration = createServerFn({ method: 'POST' })
 .inputValidator((input: unknown) => registrationSchema.parse(input))
 .handler(async () => ({ ok: false as const, message: 'As candidaturas de expositores foram encerradas. Contacte a organização sobre patrocínio ou parceria.' }));
