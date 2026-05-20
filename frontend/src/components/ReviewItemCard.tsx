import type { Review } from '../types';
import { Stars } from './Stars';

interface ReviewItemCardProps {
  review: Review;
  formatDate: (isoString: string) => string;
}

export function ReviewItemCard({ review, formatDate }: ReviewItemCardProps) {
  return (
    <div className="review-item-card">
      <div className="review-card-header">
        <span className="reviewer-name">{review.author || 'Anonymous'}</span>
        <Stars rating={review.rating} />
      </div>
      <span className="review-date">{formatDate(review.createdAt)}</span>
      <p className="review-body">{review.content}</p>
    </div>
  );
}
export default ReviewItemCard;
