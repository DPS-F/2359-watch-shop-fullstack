import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
const env = existsSync(new URL('../.env', import.meta.url))
  ? readFileSync(new URL('../.env', import.meta.url), 'utf8')
  : '';
const token =
  process.env.ADMIN_TOKEN || env.match(/^ADMIN_TOKEN=(.+)$/m)?.[1]?.trim() || '2359-demo-local';
const base = process.env.API_URL || 'http://localhost:4000/api';
const site = process.env.WEB_URL || 'http://localhost:3000';
async function request(path, { method = 'GET', body, status = 200, auth = true } = {}) {
  const res = await fetch(base + path, {
    method,
    headers: {
      ...(body === undefined ? {} : { 'Content-Type': 'application/json' }),
      ...(auth ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(15000),
  });
  const data = await res.json();
  assert.equal(res.status, status, `${method} ${path}: ${JSON.stringify(data)}`);
  return data;
}
const run = Date.now();
await request('/health');
for (const entity of ['brands', 'categories', 'watches'])
  assert.ok(Array.isArray(await request(`/${entity}`, { auth: false })));
const brand = await request('/brands', {
  method: 'POST',
  status: 201,
  body: { name: `Тест бренд ${run}`, country: 'Тест', description: 'Проверка API' },
});
const category = await request('/categories', {
  method: 'POST',
  status: 201,
  body: { name: `Тест категория ${run}`, description: 'Проверка API' },
});
const watch = await request('/watches', {
  method: 'POST',
  status: 201,
  body: {
    name: `Smoke ${run}`,
    description: 'Проверка API и SSR',
    price: 12345,
    stock: 2,
    movement: 'Кварцевый',
    diameter: 40,
    image: 'graphite',
    brandId: brand.id,
    categoryId: category.id,
  },
});
assert.equal(watch.brand.id, brand.id);
assert.equal(watch.category.id, category.id);
await request(`/brands/${brand.id}`, { method: 'PATCH', body: { country: 'Италия' } });
await request(`/categories/${category.id}`, {
  method: 'PATCH',
  body: { description: 'Проверка обновления категории' },
});
assert.equal((await request(`/brands/${brand.id}`)).country, 'Италия');
assert.equal(
  (await request(`/categories/${category.id}`)).description,
  'Проверка обновления категории',
);
await request(`/watches/${watch.id}`, { method: 'PATCH', body: { price: -100 }, status: 400 });
await request(`/watches/${watch.id}`, {
  method: 'PATCH',
  body: { brandId: 2147483647 },
  status: 400,
});
await request(`/watches/${watch.id}`, { method: 'PATCH', body: {}, status: 400 });
await request(`/watches/${watch.id}`, {
  method: 'PATCH',
  body: { price: 1 },
  status: 401,
  auth: false,
});
await request('/watches/2147483647', { status: 404 });
assert.equal((await request(`/watches/${watch.id}`)).price, 12345);
const original = await fetch(`${site}/watches/${watch.id}`, {
  cache: 'no-store',
  signal: AbortSignal.timeout(15000),
});
assert.equal(original.status, 200);
assert.match(await original.text(), new RegExp(`Smoke ${run}`));
const updatedName = `SSR Updated ${run}`;
await request(`/watches/${watch.id}`, {
  method: 'PATCH',
  body: { name: updatedName, price: 54321 },
});
const updated = await request(`/watches/${watch.id}`);
assert.equal(updated.price, 54321);
assert.equal(updated.brand.country, 'Италия');
assert.equal(updated.category.description, 'Проверка обновления категории');
const fresh = await fetch(`${site}/watches/${watch.id}`, {
  cache: 'no-store',
  signal: AbortSignal.timeout(15000),
});
assert.equal(fresh.status, 200);
const html = await fresh.text();
assert.ok(html.includes(updatedName), 'Новый заголовок отсутствует в HTML');
assert.ok(!html.includes(`Smoke ${run}`), 'Старое название осталось в HTML');
const filtered = await request(`/watches?brandId=${brand.id}&categoryId=${category.id}`);
assert.equal(filtered.length, 1);
const empty = await fetch(`${site}/watches?q=__no_match_${run}`);
assert.match(await empty.text(), /Часы не найдены/);
console.log(
  'OK: чтение, создание и изменение 3 сущностей, связи, 400/401/404, фильтр, пустой каталог, SSR до/после.',
);
console.log(
  `Тестовые записи сохранены: бренд #${brand.id}, категория #${category.id}, часы #${watch.id}.`,
);
