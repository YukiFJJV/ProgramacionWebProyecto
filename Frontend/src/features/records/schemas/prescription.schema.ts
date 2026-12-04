import { z } from 'zod';

export const prescriptionUpdateSchema = z.object({
  medicationId: z.string().trim().nullable(),
  dosage: z.string().trim().nullable(),
  quantity: z.number().int('La cantidad debe ser un número entero.')
    .positive('La cantidad debe ser mayor que cero.')
    .nullable(),
}).refine(
  ({ medicationId, dosage, quantity }) =>
    medicationId !== null || dosage !== null || quantity !== null,
  {
    message: 'Indica al menos un campo para actualizar.',
  },
);
