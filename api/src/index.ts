import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { db } from './db.js';
import { HttpError } from './http.js';
import { editorOnly } from './middleware/editorOnly.js';
import { errorHandler } from './middleware/errorHandler.js';
import brands from './routes/brands.js';
import categories from './routes/categories.js';
import watches from './routes/watches.js';

const app = express();
const port = Number(process.env.PORT || 4000);
const origins = (process.env.CORS_ORIGINS || 'http://localhost:5173,http://127.0.0.1:5173')
  .split(',')
  .map((s) => s.trim());
app.disable('x-powered-by');
app.use(
  cors({
    origin: (origin, done) => done(null, !origin || origins.includes(origin)),
    methods: ['GET', 'POST', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  }),
);
app.use(express.json({ limit: '32kb' }));
app.use('/api', (_req, res, next) => {
  res.set('Cache-Control', 'no-store');
  next();
});

app.get('/api/health', async (_req, res) => {
  await db.$queryRaw`SELECT 1`;
  res.json({ status: 'ok' });
});
app.get('/api/editor', editorOnly, (_req, res) => res.json({ role: 'editor' }));

app.use('/api/brands', brands);
app.use('/api/categories', categories);
app.use('/api/watches', watches);

app.use((_req, _res, next) => next(new HttpError(404, 'Маршрут не найден')));
app.use(errorHandler);

const server = app.listen(port, '0.0.0.0', () => console.log(`API: http://localhost:${port}/api`));
for (const signal of ['SIGINT', 'SIGTERM'] as const)
  process.on(signal, () => server.close(() => void db.$disconnect()));
