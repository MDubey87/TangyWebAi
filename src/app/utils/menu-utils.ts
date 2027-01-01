import { Product } from '../models/restaurant.models';

export const MAX_IMAGE_BYTES = 1024 * 1024;
const MAX_IMAGE_BASE64_LENGTH = 4 * Math.ceil(MAX_IMAGE_BYTES / 3);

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
  const image = value.trim();
  if (!image) return true;
  if (/^\/Images\/[^/?#]+$/i.test(image)) return true;
  const dataUrl = /^data:image\/(?:png|jpeg|gif|webp);base64,(.*)$/i.exec(image);
  if (dataUrl) {
    const data = dataUrl[1];
    const padding = data.endsWith('==') ? 2 : data.endsWith('=') ? 1 : 0;
    return data.length > 0 && data.length <= MAX_IMAGE_BASE64_LENGTH &&
      data.length % 4 === 0 && data.length / 4 * 3 - padding <= MAX_IMAGE_BYTES &&
      /^[A-Za-z0-9+/]+={0,2}$/.test(data);
  }
  try {
    const url = new URL(image);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}
