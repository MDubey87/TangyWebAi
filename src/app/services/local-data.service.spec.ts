import { beforeEach, describe, expect, it, vi } from 'vitest';
import { LocalDataService } from './local-data.service';

describe('LocalDataService', () => {
  let service: LocalDataService;

  beforeEach(() => {
    localStorage.clear();
    service = new LocalDataService();
  });

  it('seeds three categories and twelve products on first use', async () => {
    expect(await service.getCategories()).toHaveLength(3);
    const products = await service.getProducts();
    expect(products).toHaveLength(12);
    expect(products.every((product) => product.imageUrl.startsWith('/Images/'))).toBe(true);
  });

  it('persists category and product changes across service instances without reseeding deleted products', async () => {
    await service.createCategory('  Drinks  ');
    const category = (await service.getCategories()).find((item) => item.name === 'Drinks');
    expect(category).toBeDefined();
    await service.createProduct({
      name: 'Tea', description: 'Hot tea', categoryId: category!.id, price: 2, imageUrl: '',
    });
    const tea = (await service.getProducts()).find((item) => item.name === 'Tea');
    expect(tea).toBeDefined();
    await service.updateProduct(tea!.id, {
      name: 'Iced Tea', description: 'Cold tea', categoryId: category!.id, price: 3, imageUrl: '/Images/Caprese.png',
    });
    await service.deleteProduct('caprese');

    const reloaded = new LocalDataService();
    expect((await reloaded.getProducts()).some((item) => item.id === 'caprese')).toBe(false);
    expect((await reloaded.getProducts()).find((item) => item.id === tea!.id)?.name).toBe('Iced Tea');
    await reloaded.deleteProduct(tea!.id);
    await reloaded.updateCategory(category!.id, 'Beverages');
    expect((await reloaded.getCategories()).find((item) => item.id === category!.id)?.name).toBe('Beverages');
    await reloaded.deleteCategory(category!.id);
    expect((await reloaded.getCategories()).some((item) => item.id === category!.id)).toBe(false);
  });

  it('prevents duplicate categories and deletion of referenced categories', async () => {
    await expect(service.createCategory(' ENTREE ')).rejects.toThrow();
    await expect(service.deleteCategory('entree')).rejects.toThrow();
    expect((await service.getCategories()).some((item) => item.id === 'entree')).toBe(true);
  });

  it('rejects products referencing missing categories', async () => {
    await expect(service.createProduct({
      name: 'Tea', description: 'Hot tea', categoryId: 'missing', price: 2, imageUrl: '',
    })).rejects.toThrow();
  });

  it('reports malformed stored data without overwriting it', async () => {
    localStorage.setItem('tangy-restaurant-db', '{bad json');
    await expect(service.getProducts()).rejects.toThrow();
    expect(localStorage.getItem('tangy-restaurant-db')).toBe('{bad json');
  });

  it('reports storage write errors rather than claiming success', async () => {
    await service.getCategories();
    const write = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Storage unavailable');
    });
    try {
      await expect(service.createCategory('Drinks')).rejects.toThrow('Storage unavailable');
    } finally {
      write.mockRestore();
    }
  });
});
