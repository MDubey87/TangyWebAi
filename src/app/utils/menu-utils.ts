import { Product } from '../models/restaurant.models';

export function filterProducts(
  products: Product[],
  searchText: string,
  categoryId: string,
): Product[] {
  const search = searchText.trim().toLowerCase();
  return products.filter((product) => {
    const matchesCategory = !categoryId || product.categoryId === categoryId;
    const matchesSearch =
      !search ||
      product.name.toLowerCase().includes(search) ||
      product.description.toLowerCase().includes(search);
    return matchesCategory && matchesSearch;
  });
}

export function isValidImageUrl(value: string): boolean {
  if (!value.trim()) return true;
  if (/^\/Images\/[^/?#]+$/i.test(value.trim())) return true;
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}
