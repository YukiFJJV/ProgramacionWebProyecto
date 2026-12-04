import { z } from 'zod';
import { dateOnlySchema, positiveIntegerSchema } from '../../../schemas/common.schema';

export const appointmentFiltersSchema = z.object({
  dateFrom: z.string().trim(),
  dateTo: z.string().trim(),
  timeFrom: z.string().trim(),
  timeTo: z.string().trim(),
}).refine(
  ({ dateFrom, dateTo }) => !dateFrom || !dateTo || dateTo >= dateFrom,
  {
    message: 'La fecha final debe ser igual o posterior a la inicial.',
    path: ['dateTo'],
  },
).refine(
  ({ timeFrom, timeTo }) => !timeFrom || !timeTo || timeTo >= timeFrom,
  {
    message: 'La hora final debe ser igual o posterior a la inicial.',
    path: ['timeTo'],
  },
);

export type AppointmentFiltersForm = z.infer<typeof appointmentFiltersSchema>;

export function createAppointmentAvailabilitySchema(localToday: string) {
  return z.object({
    dateAt: dateOnlySchema('Selecciona una fecha válida para consultar disponibilidad.'),
    durationMinutes: positiveIntegerSchema(
      'La duración debe estar entre 1 y 1440 minutos.',
    ).max(1440, 'La duración debe estar entre 1 y 1440 minutos.'),
  }).refine(
    ({ dateAt }) => dateAt >= localToday,
    {
      message: 'La fecha de la cita no puede ser anterior a hoy.',
      path: ['dateAt'],
    },
  );
}

export const appointmentRescheduleSchema = z.object({
  dateAt: dateOnlySchema('Selecciona una fecha válida.'),
  startsAt: z.string().trim().regex(/^\d{2}:\d{2}(?::\d{2})?$/, 'Selecciona un horario válido.'),
  endsAt: z.string().trim().regex(/^\d{2}:\d{2}(?::\d{2})?$/, 'Selecciona un horario válido.'),
}).refine(
  ({ startsAt, endsAt }) => endsAt > startsAt,
  {
    message: 'La hora final debe ser posterior a la hora inicial.',
    path: ['endsAt'],
  },
);

