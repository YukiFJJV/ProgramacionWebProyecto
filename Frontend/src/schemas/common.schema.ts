import { z } from 'zod';

export const requiredStringSchema = (message: string) =>
  z.string().trim().min(1, message);

export const optionalStringSchema = z.string().trim();

export const guidSchema = (message: string) =>
  z.string().trim().regex(
    /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
    message,
  );

export const dateOnlySchema = (message: string) =>
  z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/, message);

export const positiveIntegerSchema = (message: string) =>
  z.coerce.number().int(message).positive(message);

