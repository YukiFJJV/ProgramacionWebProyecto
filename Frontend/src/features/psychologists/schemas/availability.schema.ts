import { z } from 'zod';
import { dateOnlySchema, positiveIntegerSchema } from '../../../schemas/common.schema';

export function createPsychologistAvailabilitySchema(localToday: string) {
  return z.object({
    dateFrom: dateOnlySchema('El rango de fechas debe ser válido y no superar 31 días.'),
    dateTo: dateOnlySchema('El rango de fechas debe ser válido y no superar 31 días.'),
    durationMinutes: positiveIntegerSchema(
      'La duración debe estar entre 1 y 1440 minutos.',
    ).max(1440, 'La duración debe estar entre 1 y 1440 minutos.'),
    timezone: z.string().trim().min(1, 'Ingresa una zona horaria válida.'),
  }).superRefine((value, context) => {
    try {
      new Intl.DateTimeFormat('es-HN', { timeZone: value.timezone });
    } catch {
      context.addIssue({
        code: 'custom',
        message: 'Ingresa una zona horaria válida.',
        path: ['timezone'],
      });
    }
    const from = Date.parse(`${value.dateFrom}T00:00:00Z`);
    const to = Date.parse(`${value.dateTo}T00:00:00Z`);
    if (
      !Number.isFinite(from) ||
      !Number.isFinite(to) ||
      to < from ||
      (to - from) / 86_400_000 > 31
    ) {
      context.addIssue({
        code: 'custom',
        message: 'El rango de fechas debe ser válido y no superar 31 días.',
        path: ['dateTo'],
      });
    }
    if (value.dateFrom < localToday) {
      context.addIssue({
        code: 'custom',
        message: 'La fecha inicial no puede ser anterior a hoy.',
        path: ['dateFrom'],
      });
    }
  });
}
