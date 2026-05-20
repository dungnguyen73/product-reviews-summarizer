export interface Product {
  id: string;
  name: string;
  price: string;
  reviewCount: number;
}

export interface ProductDetail {
  id: string;
  name: string;
  description: string | null;
  price: string;
}

export interface Review {
  id: string;
  author: string | null;
  rating: number | null;
  content: string;
  createdAt: string;
  productId: string;
}

export interface Summary {
  id: number;
  productId: string;
  content: string;
  generatedAt: string;
  expiresAt: string;
}
