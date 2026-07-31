import React, { useState } from 'react';

export default function Marquee({
  children,
  duration = 30,
  pauseOnHover = true,
  direction = 'left',
  fade = true,
  fadeAmount = 8,
  className = '',
}) {
  const [isPaused, setIsPaused] = useState(false);
  const items = React.Children.toArray(children);
  const isReverse = direction === 'right';

  const maskStyle = fade
    ? {
        maskImage: `linear-gradient(to right, transparent 0%, black ${fadeAmount}%, black ${100 - fadeAmount}%, transparent 100%)`,
        WebkitMaskImage: `linear-gradient(to right, transparent 0%, black ${fadeAmount}%, black ${100 - fadeAmount}%, transparent 100%)`,
      }
    : {};

  return (
    <div
      className={`marquee-container ${className}`}
      style={maskStyle}
      onMouseEnter={() => pauseOnHover && setIsPaused(true)}
      onMouseLeave={() => pauseOnHover && setIsPaused(false)}
    >
      <div
        className={`marquee-track ${isPaused ? 'marquee-paused' : ''}`}
        style={{
          animationDuration: `${duration}s`,
          animationDirection: isReverse ? 'reverse' : 'normal',
        }}
      >
        {items.map((item, i) => (
          <div key={`a-${i}`} className="marquee-item">{item}</div>
        ))}
        {items.map((item, i) => (
          <div key={`b-${i}`} className="marquee-item">{item}</div>
        ))}
      </div>
    </div>
  );
}
