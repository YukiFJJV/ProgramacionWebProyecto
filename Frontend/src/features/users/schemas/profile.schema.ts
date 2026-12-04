import { z } from 'zod';
import { requiredStringSchema } from '../../../schemas/common.schema';

export const profileUpdateSchema = z.object({
  email: requiredStringSchema('El correo electrónico es obligatorio.')
    .email('Ingresa un correo electrónico válido.'),
  firstName: requiredStringSchema('El nombre es obligatorio.'),
  lastName: requiredStringSchema('El apellido es obligatorio.'),
  birthDate: z.string().trim(),
});
