import { z } from 'zod';
import { requiredStringSchema } from '../../../schemas/common.schema';

export const diagnosisCreateSchema = z.object({
  name: requiredStringSchema('El nombre del diagnóstico es obligatorio.'),
  description: z.string().trim().optional().nullable(),
});

export const diagnosisUpdateSchema = z.object({
  name: requiredStringSchema('El nombre del diagnóstico es obligatorio.'),
  description: z.string().trim(),
});
