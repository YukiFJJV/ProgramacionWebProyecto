import { z } from 'zod';
import { positiveIntegerSchema, requiredStringSchema } from '../../../schemas/common.schema';

export const medicationCreateSchema = z.object({
  name: requiredStringSchema('El nombre del medicamento es obligatorio.'),
  content: positiveIntegerSchema(
    'El contenido debe ser un número entero mayor que cero.',
  ),
  presentation: requiredStringSchema(
    'La presentación del medicamento es obligatoria.',
  ),
});
