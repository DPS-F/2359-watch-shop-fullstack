import { Router } from 'express';
import { Prisma } from '@prisma/client';
import { z } from 'zod';
import { db } from '../db.js';
import { editorOnly } from '../middleware/editorOnly.js';
import { readId, requireRecord, parsePatch } from '../http.js';
import { watchSchema, idSchema } from '../validation.js';

const router = Router();
const withRelations = { brand: true, category: true } as const;

router.get('/', async (req, res) => {
  const query = z
    .object({
      q: z.string().trim().max(100).optional(),
      brandId: idSchema.optional(),
      categoryId: idSchema.optional(),
    })
    .strict()
    .parse(req.query);
  const where: Prisma.WatchWhereInput = {};
  if (query.brandId) where.brandId = query.brandId;
  if (query.categoryId) where.categoryId = query.categoryId;
  if (query.q)
    where.OR = [
      { name: { contains: query.q, mode: 'insensitive' } },
      { brand: { name: { contains: query.q, mode: 'insensitive' } } },
    ];
  const watches = await db.watch.findMany({
    where,
    include: withRelations,
    orderBy: { id: 'asc' },
  });
  res.json(watches);
});
router.get('/:id', async (req, res) => {
  const watch = await db.watch.findUnique({
    where: { id: readId(req) },
    include: withRelations,
  });
  res.json(requireRecord(watch));
});

router.post('/', editorOnly, async (req, res) => {
  const data = watchSchema.parse(req.body);
  const watch = await db.watch.create({ data, include: withRelations });
  res.status(201).json(watch);
});

router.patch('/:id', editorOnly, async (req, res) => {
  const id = readId(req);
  const data = parsePatch(watchSchema, req.body);
  const watch = await db.watch.update({
    where: { id },
    data,
    include: withRelations,
  });
  res.json(watch);
});

export default router;
