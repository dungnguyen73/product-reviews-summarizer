import type { Product } from '../types';

interface ProductCardProps {
  product: Product;
  onSelect: (id: string) => void;
}

export function ProductCard({ product, onSelect }: ProductCardProps) {
  return (
    <div className="product-card">
      <div className="card-header">
        <span className="product-tag">Hot Item</span>
        <h3 className="product-name">{product.name}</h3>
        <p className="product-desc">Smart premium tech product. Complete feedback and customer reviews catalog analysis accessible below.</p>
      </div>

      <div className="product-footer">
        <div className="price-box">
          <span className="price-label">Price</span>
          <span className="price-value">${parseFloat(product.price).toFixed(2)}</span>
        </div>
        <button className="btn btn-primary" onClick={() => onSelect(product.id)}>
          View Details
          <span className="review-badge">
            💬 {product.reviewCount}
          </span>
        </button>
      </div>
    </div>
  );
}
export default ProductCard;
