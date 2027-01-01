import { describe, expect, it } from 'vitest';
import { Product } from '../models/restaurant.models';
import { filterProducts, isValidImageUrl } from './menu-utils';

const products: Product[] = [
  {
    id: 'caprese',
    name: 'Caprese',
    description: 'Tomato and fresh mozzarella',
    categoryId: 'appetizer',
    price: 12.5,
    imageUrl: 'https://example.com/caprese.png',
  },
  {
    id: 'tiramisu',
    name: 'Tiramisu',
    description: 'Espresso mascarpone dessert',
    categoryId: 'dessert',
    price: 10,
    imageUrl: 'https://example.com/tiramisu.png',
  },
];

describe('menu filtering', () => {
  it('finds a product by name regardless of case', () => {
    expect(filterProducts(products, 'CAPRE', '').map((product) => product.name)).toEqual(['Caprese']);
  });

  it('finds a product by description', () => {
    expect(filterProducts(products, 'espresso', '').map((product) => product.name)).toEqual(['Tiramisu']);
  });

  it('combines search and category filters', () => {
    expect(filterProducts(products, 'tomato', 'dessert')).toEqual([]);
  });

  it('shows all products when category and search are empty', () => {
    expect(filterProducts(products, '', '')).toEqual(products);
  });

  it('rejects malformed image URLs', () => {
    expect(isValidImageUrl('not-a-url')).toBe(false);
    expect(isValidImageUrl('https://example.com/dish.png')).toBe(true);
    expect(isValidImageUrl('/Images/Caprese.png')).toBe(true);
    expect(isValidImageUrl('//example.com/image.png')).toBe(false);
  });

  it('accepts supported, size-limited uploaded images and rejects other data URLs', () => {
    expect(isValidImageUrl('data:image/png;base64,YQ==')).toBe(true);
    expect(isValidImageUrl('data:image/svg+xml;base64,YQ==')).toBe(false);
    expect(isValidImageUrl('data:image/png;base64,%%%')).toBe(false);
    expect(isValidImageUrl(`data:image/png;base64,${'YWFh'.repeat(349526)}`)).toBe(false);
  });
});
