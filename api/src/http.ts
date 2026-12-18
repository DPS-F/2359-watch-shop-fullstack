import type { Request } from 'express';
import { z } from 'zod';
import { idSchema } from './validation.js';

export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

export const readId = (req: Request) => idSchema.parse(req.params.id);
export function requireRecord<T>(value: T | null): T {
  if (value === null) throw new HttpError(404, 'Запись не найдена');
  return value;
}
export function parsePatch<T extends z.AnyZodObject>(
  schema: T,
  body: unknown,
): Partial<z.infer<T>> {
  return schema
    .partial()
    .refine((value) => Object.keys(value).length > 0, 'Передайте хотя бы одно поле')
    .parse(body) as Partial<z.infer<T>>;
}
