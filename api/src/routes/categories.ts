import { Router } from 'express';
import { db } from '../db.js';
import { editorOnly } from '../middleware/editorOnly.js';
import { readId, requireRecord, parsePatch } from '../http.js';
import { categorySchema } from '../validation.js';

const router = Router();

router.get('/', async (_req, res) => {
  const records = await db.category.findMany({ orderBy: { id: 'asc' } });
  res.json(records);
});

router.get('/:id', async (req, res) => {
  const record = await db.category.findUnique({
    where: { id: readId(req) },
  });
  res.json(requireRecord(record));
});

router.post('/', editorOnly, async (req, res) => {
  const data = categorySchema.parse(req.body);
  const record = await db.category.create({ data });
  res.status(201).json(record);
});

router.patch('/:id', editorOnly, async (req, res) => {
  const id = readId(req);
  const data = parsePatch(categorySchema, req.body);
  const record = await db.category.update({ where: { id }, data });
  res.json(record);
});

export default router;
