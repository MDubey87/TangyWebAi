import { Injectable } from '@angular/core';
import seed from '../data/seed.json';
import { Category, Product, ProductInput } from '../models/restaurant.models';
import { isValidImageUrl } from '../utils/menu-utils';

interface Database {
  categories: Category[];
  products: Product[];
}

const STORAGE_KEY = 'tangy-restaurant-db';

@Injectable({ providedIn: 'root' })
export class LocalDataService {
  private read(): Database {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === null) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return structuredClone(seed);
    }

    const data: unknown = JSON.parse(stored);
    if (!isDatabase(data)) {
      throw new Error('Stored restaurant data is invalid.');
    }
    return data;
  }

  private write(data: Database): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }

  async getCategories(): Promise<Category[]> {
    return this.read().categories.sort((a, b) => a.name.localeCompare(b.name));
  }

  async getProducts(): Promise<Product[]> {
    return this.read().products.sort((a, b) => a.name.localeCompare(b.name));
  }

  async createCategory(name: string): Promise<void> {
    const data = this.read();
    const trimmed = this.validateCategoryName(data, name);
    data.categories.push({ id: crypto.randomUUID(), name: trimmed });
    this.write(data);
  }

  async updateCategory(id: string, name: string): Promise<void> {
    const data = this.read();
    const category = data.categories.find((item) => item.id === id);
    if (!category) throw new Error('Category not found.');
    category.name = this.validateCategoryName(data, name, id);
    this.write(data);
  }

  async getCategoryProductCount(categoryId: string): Promise<number> {
    return this.read().products.filter((item) => item.categoryId === categoryId).length;
  }

  async deleteCategory(id: string): Promise<void> {
    const data = this.read();
    if (!data.categories.some((item) => item.id === id)) throw new Error('Category not found.');
    if (data.products.some((item) => item.categoryId === id)) {
      throw new Error('Category is used by products.');
    }
    data.categories = data.categories.filter((item) => item.id !== id);
    this.write(data);
  }

  async createProduct(input: ProductInput): Promise<void> {
    const data = this.read();
    const product = this.validateProduct(data, input);
    data.products.push({ id: crypto.randomUUID(), ...product });
    this.write(data);
  }

  async updateProduct(id: string, input: ProductInput): Promise<void> {
    const data = this.read();
    const index = data.products.findIndex((item) => item.id === id);
    if (index < 0) throw new Error('Product not found.');
    data.products[index] = { ...data.products[index], ...this.validateProduct(data, input) };
    this.write(data);
  }

  async deleteProduct(id: string): Promise<void> {
    const data = this.read();
    if (!data.products.some((item) => item.id === id)) throw new Error('Product not found.');
    data.products = data.products.filter((item) => item.id !== id);
    this.write(data);
  }

  private validateCategoryName(data: Database, name: string, id?: string): string {
    const trimmed = name.trim();
    if (!trimmed) throw new Error('Category name is required.');
    if (data.categories.some((item) => item.id !== id && item.name.trim().toLowerCase() === trimmed.toLowerCase())) {
      throw new Error('Category name already exists.');
    }
    return trimmed;
  }

  private validateProduct(data: Database, input: ProductInput): ProductInput {
    const name = input.name.trim();
    const description = input.description.trim();
    const imageUrl = input.imageUrl.trim();
    if (!name || !description || !data.categories.some((item) => item.id === input.categoryId) ||
        !Number.isFinite(input.price) || input.price < 0 || !isValidImageUrl(imageUrl)) {
      throw new Error('Invalid product.');
    }
    return { ...input, name, description, imageUrl };
  }
}

function isDatabase(value: unknown): value is Database {
  if (typeof value !== 'object' || value === null ||
      !('categories' in value) || !('products' in value) ||
      !Array.isArray(value.categories) || !Array.isArray(value.products)) {
    return false;
  }
  return value.categories.every((item: unknown) =>
    typeof item === 'object' && item !== null && 'id' in item && typeof item.id === 'string' &&
    'name' in item && typeof item.name === 'string',
  ) && value.products.every((item: unknown) =>
    typeof item === 'object' && item !== null && 'id' in item && typeof item.id === 'string' &&
    'name' in item && typeof item.name === 'string' &&
    'description' in item && typeof item.description === 'string' &&
    'categoryId' in item && typeof item.categoryId === 'string' &&
    'price' in item && typeof item.price === 'number' &&
    'imageUrl' in item && typeof item.imageUrl === 'string',
  );
}
