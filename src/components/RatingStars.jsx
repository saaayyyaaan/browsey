import React from 'react';
import { StarIcon } from './Icons';

export default function RatingStars({ rating, size = 13 }) {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.25;
  const stars = [];
  for (let i = 0; i < 5; i++) {
    stars.push(
      <StarIcon key={i} size={size} filled={i < full || (i === full && half)}
        style={{ color: i < full || (i === full && half) ? '#f59e0b' : 'var(--line)' }} />
    );
  }
  return <span className="rating-stars">{stars}</span>;
}
