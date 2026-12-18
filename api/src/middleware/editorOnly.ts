import type { Request, Response, NextFunction } from 'express';
import { timingSafeEqual } from 'node:crypto';
import { HttpError } from '../http.js';

const token = process.env.ADMIN_TOKEN;
if (!token) {
  throw new Error('ADMIN_TOKEN must be configured');
}

export function editorOnly(req: Request, _res: Response, next: NextFunction) {
  const expected = Buffer.from(`Bearer ${token}`);
  const received = Buffer.from(req.get('Authorization') || '');
  if (received.length !== expected.length || !timingSafeEqual(received, expected))
    return next(new HttpError(401, 'Неверный ключ редактора'));
  next();
}
