import { z } from 'zod';
const text = (max: number) =>
  z.string().trim().min(1, 'Обязательное поле').max(max, `Не более ${max} символов`);
export const brandSchema = z
  .object({ name: text(80), country: text(80), description: text(2000) })
  .strict();
export const categorySchema = z.object({ name: text(80), description: text(2000) }).strict();
export const watchSchema = z
  .object({
    name: text(100),
    description: text(2000),
    price: z.number().int().min(1, 'Цена должна быть больше нуля').max(100000000),
    stock: z.number().int().min(0, 'Количество не может быть отрицательным').max(100000),
    movement: z.enum(['Кварцевый', 'Механический', 'Автоматический']),
    diameter: z.number().int().min(20).max(60),
    image: z.enum(['graphite', 'ocean', 'champagne', 'forest', 'rally', 'blanc']),
    brandId: z.number().int().positive(),
    categoryId: z.number().int().positive(),
  })
  .strict();
export const idSchema = z
  .string()
  .regex(/^[1-9]\d*$/, 'Некорректный ID')
  .transform(Number)
  .pipe(z.number().int().max(2147483647));
