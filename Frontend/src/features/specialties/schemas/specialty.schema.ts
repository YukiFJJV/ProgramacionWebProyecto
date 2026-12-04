import { z } from 'zod';
import { requiredStringSchema } from '../../../schemas/common.schema';

export const createSpecialtySchema = z.object({
  specialtyName: requiredStringSchema(
    'Escribe el nombre de la especialidad.',
  ),
});

export const updateSpecialtySchema = z.object({
  specialtyName: requiredStringSchema(
    'El nombre de la especialidad no puede estar vacío.',
  ),
});
