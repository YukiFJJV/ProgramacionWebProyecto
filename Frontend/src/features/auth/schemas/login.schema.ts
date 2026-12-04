import { z } from 'zod';
import { requiredStringSchema } from '../../../schemas/common.schema';

export const loginSchema = z.object({
  email: requiredStringSchema('El correo electrónico es obligatorio.')
    .email('Ingresa un correo electrónico válido.'),
  password: requiredStringSchema('La contraseña es obligatoria.'),
});

export type LoginFormValues = z.infer<typeof loginSchema>;
