import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
const db = new PrismaClient();

async function main() {
  await db.$transaction(async (tx) => {
    if ((await tx.brand.count()) || (await tx.category.count()) || (await tx.watch.count())) {
      console.log('Seed: база уже содержит записи; пропуск.');
      return;
    }
    const nord = await tx.brand.create({
      data: {
        name: 'NORD',
        country: 'Дания',
        description: 'Сдержанный северный дизайн и чистая геометрия циферблата.',
      },
    });
    const meridian = await tx.brand.create({
      data: {
        name: 'Meridian',
        country: 'Япония',
        description: 'Функциональные модели для путешествий и активного ритма.',
      },
    });
    const atelier = await tx.brand.create({
      data: {
        name: 'Atelier 12',
        country: 'Швейцария',
        description: 'Внимание к пропорциям, классическим деталям и отделке корпуса.',
      },
    });
    const classic = await tx.category.create({
      data: {
        name: 'Классические',
        description: 'Элегантные модели для делового и вечернего образа.',
      },
    });
    const sport = await tx.category.create({
      data: { name: 'Спортивные', description: 'Читаемые циферблаты и выразительный характер.' },
    });
    const daily = await tx.category.create({
      data: { name: 'Повседневные', description: 'Универсальные часы на каждый день.' },
    });
    await tx.watch.createMany({
      data: [
        {
          name: 'No. 01 — Graphite',
          description:
            'Графитовый циферблат, тонкие часовые метки и лаконичный корпус. Модель для тех, кто ценит спокойную выразительность.',
          price: 24900,
          stock: 7,
          movement: 'Кварцевый',
          diameter: 40,
          image: 'graphite',
          brandId: nord.id,
          categoryId: daily.id,
        },
        {
          name: 'Ocean 200',
          description:
            'Контрастный синий циферблат и массивный корпус. Спортивный силуэт для повседневных приключений.',
          price: 38900,
          stock: 4,
          movement: 'Автоматический',
          diameter: 42,
          image: 'ocean',
          brandId: meridian.id,
          categoryId: sport.id,
        },
        {
          name: 'Époque 38',
          description:
            'Тёплый светлый циферблат, аккуратные индексы и кожаный ремешок. Классика в современном прочтении.',
          price: 54900,
          stock: 3,
          movement: 'Механический',
          diameter: 38,
          image: 'champagne',
          brandId: atelier.id,
          categoryId: classic.id,
        },
        {
          name: 'No. 02 — Forest',
          description:
            'Глубокий зелёный оттенок и строгий минимализм. Универсальная модель для рабочего дня и выходных.',
          price: 27900,
          stock: 5,
          movement: 'Кварцевый',
          diameter: 39,
          image: 'forest',
          brandId: nord.id,
          categoryId: daily.id,
        },
        {
          name: 'Rally 42',
          description: 'Выразительный тёмный циферблат, контрастные стрелки и спортивный ремешок.',
          price: 41900,
          stock: 0,
          movement: 'Автоматический',
          diameter: 42,
          image: 'rally',
          brandId: meridian.id,
          categoryId: sport.id,
        },
        {
          name: 'Blanc 36',
          description:
            'Молочный циферблат и деликатный корпус. Сдержанная модель с мягкими линиями.',
          price: 46900,
          stock: 6,
          movement: 'Механический',
          diameter: 36,
          image: 'blanc',
          brandId: atelier.id,
          categoryId: classic.id,
        },
      ],
    });
  });
}
main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
