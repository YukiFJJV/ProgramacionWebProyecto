import { z } from 'zod';
import { guidSchema, requiredStringSchema } from '../../../schemas/common.schema';

export const laboratoryCreateSchema = z.object({
  name: requiredStringSchema('El nombre del laboratorio es obligatorio.'),
  phoneId: z.union([
    z.literal(''),
    guidSchema('El ID del teléfono debe ser un GUID válido.'),
  ]).transform((value) => value || null),
});

export const laboratoryUpdateSchema = laboratoryCreateSchema;
