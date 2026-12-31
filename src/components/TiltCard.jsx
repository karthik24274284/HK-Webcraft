import React from 'react';

export default function TiltCard({ children, className = '', style = {}, reveal = false }) {
  return (
    <article
      data-reveal={reveal ? '' : undefined}
      className={`pro-card ${className}`}
      style={style}
    >
      {children}
    </article>
  );
}
