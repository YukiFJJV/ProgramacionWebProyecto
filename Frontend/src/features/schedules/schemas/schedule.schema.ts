import { z } from 'zod';
import { guidSchema } from '../../../schemas/common.schema';

export function createScheduleSchema(endBeforeMessage: string) {
  return z.object({
    startsAt: z.string().trim().min(1),
    endsAt: z.string().trim().min(1),
  }).refine(
    ({ startsAt, endsAt }) => endsAt > startsAt,
    { message: endBeforeMessage, path: ['endsAt'] },
  );
}

export const scheduleUpdateSchema = z.object({
  scheduleId: guidSchema('Ingresa un UUID válido de horario.'),
  weekDay: z.enum([
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
    'Sunday',
  ]),
  startsAt: z.string().trim().regex(
    /^\d{2}:\d{2}(?::\d{2})?$/,
    'Selecciona una hora de inicio válida.',
  ),
  endsAt: z.string().trim().regex(
    /^\d{2}:\d{2}(?::\d{2})?$/,
    'Selecciona una hora de finalización válida.',
  ),
}).refine(
  ({ startsAt, endsAt }) => endsAt > startsAt,
  {
    message: 'La hora final debe ser posterior a la hora inicial.',
    path: ['endsAt'],
  },
);
