import { z } from 'zod';

export const tenantRegistrationLinkSchema = z.object({
  validFrom: z.string().trim().min(1),
  validTo: z.string().trim().min(1),
}).superRefine((value, context) => {
  const validFromDate = new Date(value.validFrom);
  const validToDate = new Date(value.validTo);
  if (
    !Number.isFinite(validFromDate.getTime()) ||
    !Number.isFinite(validToDate.getTime()) ||
    validToDate <= validFromDate
  ) {
    context.addIssue({
      code: 'custom',
      message: 'La fecha final debe ser posterior a la fecha inicial.',
      path: ['validTo'],
    });
  }
});
