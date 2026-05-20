import type { Product } from '../types';
import { ProductCard } from './ProductCard';

interface ProductGridProps {
  products: Product[];
  isLoading: boolean;
  onSelectProduct: (id: string) => void;
}

export function ProductGrid({ products, isLoading, onSelectProduct }: ProductGridProps) {
  if (isLoading) {
    return (
      <div className="skeleton-loader product-grid">
        <div className="skeleton-card"></div>
        <div className="skeleton-card"></div>
        <div className="skeleton-card"></div>
      </div>
    );
  }

  return (
    <div className="product-grid">
      {products.map(product => (
        <ProductCard
          key={product.id}
          product={product}
          onSelect={onSelectProduct}
        />
      ))}
    </div>
  );
}
export default ProductGrid;
