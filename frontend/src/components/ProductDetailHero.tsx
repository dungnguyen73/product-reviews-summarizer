import type { ProductDetail } from '../types';

interface ProductDetailHeroProps {
  product: ProductDetail;
  totalReviewCount: number;
}

export function ProductDetailHero({ product, totalReviewCount }: ProductDetailHeroProps) {
  return (
    <div className="product-detail-hero">
      <div className="detail-meta-grid">
        <div>
          <span className="product-tag">Premium Product</span>
          <h2 className="detail-title">{product.name}</h2>
          <p className="detail-desc">{product.description || 'No description available for this item.'}</p>
        </div>
        <div className="detail-price-card">
          <span className="price-label">Official Retailing Price</span>
          <span className="price-value" style={{ fontSize: '2rem' }}>${parseFloat(product.price).toFixed(2)}</span>
          <span className="review-badge" style={{ alignSelf: 'center' }}>
            ★ 4.8 Rating • {totalReviewCount} Reviews
          </span>
        </div>
      </div>
    </div>
  );
}
export default ProductDetailHero;
