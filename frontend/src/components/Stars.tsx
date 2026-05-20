interface StarsProps {
  rating: number | null;
}

export function Stars({ rating }: StarsProps) {
  if (rating === null) return null;
  
  const stars = [];
  for (let i = 1; i <= 5; i++) {
    stars.push(
      <span
        key={i}
        className={i <= rating ? 'star-filled' : 'star-empty'}
        style={{ color: i <= rating ? 'var(--warning)' : '#cbd5e1', fontSize: '1rem' }}
      >
        ★
      </span>
    );
  }
  return <div className="review-stars">{stars}</div>;
}
export default Stars;
