import { useState } from 'react';

export default function StarRating({ value = 0, onChange, readonly = false, size = 20, light = false }) {
  const [hover, setHover] = useState(0);

  return (
    <div style={{ display: 'flex', gap: '3px' }}>
      {[1, 2, 3, 4, 5].map(star => (
        <span
          key={star}
          onClick={() => !readonly && onChange?.(star)}
          onMouseEnter={() => !readonly && setHover(star)}
          onMouseLeave={() => !readonly && setHover(0)}
          style={{
            fontSize: `${size}px`,
            cursor: readonly ? 'default' : 'pointer',
            color: star <= (hover || value) ? '#f59e0b' : '#e2e8f0',
            transition: 'all 0.15s',
            lineHeight: 1,
          }}
        >★</span>
      ))}
    </div>
  );
}