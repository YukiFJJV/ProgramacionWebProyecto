import { z } from 'zod';

export function createPatientUpdateSchema(originalPhone: string) {
  return z.object({
    phoneNumber: z.string().trim(),
  }).superRefine(({ phoneNumber }, context) => {
    if (phoneNumber && !/^\d{8}$/.test(phoneNumber)) {
      context.addIssue({
        code: 'custom',
        message: 'El teléfono debe tener exactamente 8 dígitos.',
        path: ['phoneNumber'],
      });
    }
    if (originalPhone && !phoneNumber) {
      context.addIssue({
        code: 'custom',
        message: 'No puedes borrar el teléfono desde este endpoint.',
        path: ['phoneNumber'],
      });
    }
  });
}
