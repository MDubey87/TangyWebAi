export interface Category {
  id: string;
  name: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  categoryId: string;
  price: number;
  imageUrl: string;
}

export interface ProductInput {
  name: string;
  description: string;
  categoryId: string;
  price: number;
  imageUrl: string;
}
