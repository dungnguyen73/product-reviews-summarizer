import React from 'react';

interface ReviewFormProps {
  onSubmit: (e: React.FormEvent) => void;
  formAuthor: string;
  setFormAuthor: (val: string) => void;
  formRating: number;
  setFormRating: (val: number) => void;
  formContent: string;
  setFormContent: (val: string) => void;
  isSubmitting: boolean;
  showRegenerateHint: boolean;
}

export function ReviewForm({
  onSubmit,
  formAuthor,
  setFormAuthor,
  formRating,
  setFormRating,
  formContent,
  setFormContent,
  isSubmitting,
  showRegenerateHint,
}: ReviewFormProps) {
  return (
    <div className="form-card">
      <h3 className="form-title">Write a Review</h3>
      <form onSubmit={onSubmit}>
        
        {/* Rating stars selector */}
        <div className="form-group">
          <label className="form-label">Overall Rating</label>
          <div className="star-rating-selector">
            {[1, 2, 3, 4, 5].map(star => (
              <span
                key={star}
                className={star <= formRating ? 'selected' : ''}
                onClick={() => setFormRating(star)}
                style={{ color: star <= formRating ? 'var(--warning)' : '#cbd5e1' }}
              >
                ★
              </span>
            ))}
          </div>
        </div>

        {/* Customer Name */}
        <div className="form-group">
          <label className="form-label" htmlFor="review-author">Your Name</label>
          <input
            type="text"
            id="review-author"
            className="form-input"
            placeholder="e.g. John Doe"
            value={formAuthor}
            onChange={e => setFormAuthor(e.target.value)}
          />
        </div>

        {/* Review Description */}
        <div className="form-group">
          <label className="form-label" htmlFor="review-content">Review Description *</label>
          <textarea
            id="review-content"
            className="form-input"
            placeholder="Share your honest thoughts about this product..."
            rows={4}
            required
            value={formContent}
            onChange={e => setFormContent(e.target.value)}
            style={{ resize: 'vertical' }}
          />
        </div>

        {/* Dynamic Alert hint after posting a review */}
        {showRegenerateHint && (
          <div className="review-hint-box">
            <span><strong>💡 New reviews added!</strong></span>
            <span>The AI Review Summary above can now be recalculated to include your feedback.</span>
          </div>
        )}

        <button
          type="submit"
          className="btn btn-primary"
          disabled={isSubmitting || !formContent.trim()}
          style={{ width: '100%' }}
        >
          {isSubmitting ? 'Publishing...' : 'Publish Review'}
        </button>
      </form>
    </div>
  );
}
export default ReviewForm;
