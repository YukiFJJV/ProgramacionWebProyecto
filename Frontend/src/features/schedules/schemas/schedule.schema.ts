import { z } from 'zod';

export function createScheduleSchema(endBeforeMessage: string) {
  return z.object({
    startsAt: z.string().trim().min(1),
    endsAt: z.string().trim().min(1),
  }).refine(
    ({ startsAt, endsAt }) => endsAt > startsAt,
    { message: endBeforeMessage, path: ['endsAt'] },
  );
}
