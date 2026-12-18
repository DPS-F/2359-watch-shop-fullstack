import 'dotenv/config';
import express, { type Request, type Response, type NextFunction } from 'express';
import cors from 'cors';
import { timingSafeEqual } from 'node:crypto';
import { Prisma, PrismaClient } from '@prisma/client';
import { z } from 'zod';
import { brandSchema, categorySchema, watchSchema, idSchema } from './validation.js';

const app = express();
const db = new PrismaClient();
const token = process.env.ADMIN_TOKEN;
if (!token) throw new Error('ADMIN_TOKEN must be configured');
const port = Number(process.env.PORT || 4000);
const origins = (process.env.CORS_ORIGINS || 'http://localhost:5173,http://127.0.0.1:5173').split(',').map(s=>s.trim());
app.disable('x-powered-by');
app.use(cors({ origin: (origin, done) => done(null, !origin || origins.includes(origin)), methods:['GET','POST','PATCH','OPTIONS'], allowedHeaders:['Content-Type','Authorization'] }));
app.use(express.json({limit:'32kb'}));
app.use('/api', (_req,res,next)=>{res.set('Cache-Control','no-store');next();});

class HttpError extends Error { constructor(public status: number, message:string) {super(message);} }
function editorOnly(req:Request,_res:Response,next:NextFunction) {
  const expected = Buffer.from(`Bearer ${token}`);
  const received = Buffer.from(req.get('Authorization') || '');
  if (received.length !== expected.length || !timingSafeEqual(received,expected)) return next(new HttpError(401,'Неверный ключ редактора'));
  next();
}
const id = (req:Request) => idSchema.parse(req.params.id);
function existing<T>(value:T|null):T {if(value===null) throw new HttpError(404,'Запись не найдена');return value;}
// PATCH принимает только переданные поля; пустое изменение считаем ошибкой.
function patch<T extends z.AnyZodObject>(schema:T, body:unknown):Partial<z.infer<T>> {
  return schema.partial().refine(value=>Object.keys(value).length>0,'Передайте хотя бы одно поле').parse(body) as Partial<z.infer<T>>;
}
const withRelations = {brand:true,category:true} as const;

app.get('/api/health',async(_req,res)=>{await db.$queryRaw`SELECT 1`;res.json({status:'ok'});});
app.get('/api/editor',editorOnly,(_req,res)=>res.json({role:'editor'}));

app.get('/api/brands',async(_req,res)=>{res.json(await db.brand.findMany({orderBy:{id:'asc'}}));});
app.get('/api/brands/:id',async(req,res)=>{res.json(existing(await db.brand.findUnique({where:{id:id(req)}})));});
app.post('/api/brands',editorOnly,async(req,res)=>{res.status(201).json(await db.brand.create({data:brandSchema.parse(req.body)}));});
app.patch('/api/brands/:id',editorOnly,async(req,res)=>{res.json(await db.brand.update({where:{id:id(req)},data:patch(brandSchema,req.body)}));});

app.get('/api/categories',async(_req,res)=>{res.json(await db.category.findMany({orderBy:{id:'asc'}}));});
app.get('/api/categories/:id',async(req,res)=>{res.json(existing(await db.category.findUnique({where:{id:id(req)}})));});
app.post('/api/categories',editorOnly,async(req,res)=>{res.status(201).json(await db.category.create({data:categorySchema.parse(req.body)}));});
app.patch('/api/categories/:id',editorOnly,async(req,res)=>{res.json(await db.category.update({where:{id:id(req)},data:patch(categorySchema,req.body)}));});

app.get('/api/watches',async(req,res)=>{
  const query = z.object({q:z.string().trim().max(100).optional(),brandId:idSchema.optional(),categoryId:idSchema.optional()}).strict().parse(req.query);
  const where:Prisma.WatchWhereInput = {};
  if(query.brandId) where.brandId=query.brandId;
  if(query.categoryId) where.categoryId=query.categoryId;
  if(query.q) where.OR=[{name:{contains:query.q,mode:'insensitive'}},{brand:{name:{contains:query.q,mode:'insensitive'}}}];
  res.json(await db.watch.findMany({where,include:withRelations,orderBy:{id:'asc'}}));
});
app.get('/api/watches/:id',async(req,res)=>{res.json(existing(await db.watch.findUnique({where:{id:id(req)},include:withRelations})));});
app.post('/api/watches',editorOnly,async(req,res)=>{res.status(201).json(await db.watch.create({data:watchSchema.parse(req.body),include:withRelations}));});
app.patch('/api/watches/:id',editorOnly,async(req,res)=>{res.json(await db.watch.update({where:{id:id(req)},data:patch(watchSchema,req.body),include:withRelations}));});

app.use((_req,_res,next)=>next(new HttpError(404,'Маршрут не найден')));
// Единый формат ошибок, никаких stack trace и SQL в ответах клиенту.
app.use((err:unknown,_req:Request,res:Response,_next:NextFunction)=>{
  if(err instanceof HttpError) {res.status(err.status).json({message:err.message});return;}
  if(err instanceof z.ZodError) {res.status(400).json({message:'Проверьте данные',issues:err.issues.map(i=>({field:i.path.join('.'),message:i.message}))});return;}
  if(err instanceof Prisma.PrismaClientKnownRequestError) {
    if(err.code==='P2025'){res.status(404).json({message:'Запись не найдена'});return;}
    if(err.code==='P2002'){res.status(409).json({message:'Запись с таким названием уже существует'});return;}
    if(err.code==='P2003'){res.status(400).json({message:'Выбранный бренд или категория не существуют'});return;}
  }
  if(err && typeof err==='object' && 'status' in err && (err.status===400 || err.status===413)) {res.status(err.status).json({message:err.status===400?'Некорректный JSON':'Слишком большой запрос'});return;}
  console.error(err);res.status(500).json({message:'Внутренняя ошибка сервера'});
});
const server = app.listen(port,'0.0.0.0',()=>console.log(`API: http://localhost:${port}/api`));
for(const signal of ['SIGINT','SIGTERM'] as const) process.on(signal,()=>server.close(()=>void db.$disconnect()));
