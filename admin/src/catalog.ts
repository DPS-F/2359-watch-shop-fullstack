import type { Entity } from './api';

export const sections: Record<
  Entity,
  { title: string; singular: string; hint: string; icon: string }
> = {
  watches: {
    title: 'Часы',
    singular: 'часы',
    hint: 'Управляйте моделями, ценами и наличием.',
    icon: '◷',
  },
  brands: {
    title: 'Бренды',
    singular: 'бренд',
    hint: 'Редактируйте информацию о производителях.',
    icon: '◇',
  },
  categories: {
    title: 'Категории',
    singular: 'категорию',
    hint: 'Организуйте модели по коллекциям.',
    icon: '▤',
  },
};
export const images = [
  ['graphite', 'Графит'],
  ['ocean', 'Океан'],
  ['champagne', 'Шампань'],
  ['forest', 'Лес'],
  ['rally', 'Ралли'],
  ['blanc', 'Белый'],
];
export const movements = ['Кварцевый', 'Механический', 'Автоматический'];
export const entityFromHash = (): Entity => {
  const h = window.location.hash.slice(1);
  return h === 'brands' || h === 'categories' ? h : 'watches';
};
