import type { Request, Response, NextFunction } from 'express';
import { Prisma } from '@prisma/client';
import { z } from 'zod';
import { HttpError } from '../http.js';

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof HttpError) {
    res.status(err.status).json({ message: err.message });
    return;
  }
  if (err instanceof z.ZodError) {
    res.status(400).json({
      message: 'Проверьте данные',
      issues: err.issues.map((i) => ({ field: i.path.join('.'), message: i.message })),
    });
    return;
  }
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2025') {
      res.status(404).json({ message: 'Запись не найдена' });
      return;
    }
    if (err.code === 'P2002') {
      res.status(409).json({ message: 'Запись с таким названием уже существует' });
      return;
    }
    if (err.code === 'P2003') {
      res.status(400).json({ message: 'Выбранный бренд или категория не существуют' });
      return;
    }
  }
  if (
    err &&
    typeof err === 'object' &&
    'status' in err &&
    (err.status === 400 || err.status === 413)
  ) {
    res
      .status(err.status)
      .json({ message: err.status === 400 ? 'Некорректный JSON' : 'Слишком большой запрос' });
    return;
  }
  console.error(err);
  res.status(500).json({ message: 'Внутренняя ошибка сервера' });
}
