import React, { useState } from 'react';

interface ProductImageProps {
  src?: string;
  alt: string;
  className?: string;
}

const FALLBACK_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" fill="none">
  <rect width="400" height="400" fill="#0B111E"/>
  <circle cx="200" cy="200" r="120" stroke="#00D4FF" stroke-opacity="0.25" stroke-width="2"/>
  <circle cx="200" cy="200" r="85" stroke="#D4AF37" stroke-opacity="0.3" stroke-width="1.5"/>
  <text x="200" y="205" text-anchor="middle" font-family="Arial Black, sans-serif" font-size="38" fill="#CBD5E1" letter-spacing="4">SCR</text>
  <text x="200" y="238" text-anchor="middle" font-family="monospace" font-size="12" fill="#64748B">STUDIO PREVIEW</text>
</svg>`);

export const ProductImage: React.FC<ProductImageProps> = ({ src, alt, className = '' }) => {
  const [errored, setErrored] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const imgSrc = !src || errored ? FALLBACK_SVG : src;

  return (
    <div className={`relative overflow-hidden bg-obsidian-900/90 ${className}`}>
      {!loaded && !errored && (
        <div className="absolute inset-0 animate-pulse bg-gradient-to-br from-obsidian-800 via-obsidian-850 to-obsidian-900" />
      )}
      <img
        src={imgSrc}
        alt={alt}
        loading="lazy"
        onLoad={() => setLoaded(true)}
        onError={() => {
          setErrored(true);
          setLoaded(true);
        }}
        className={`w-full h-full object-contain transition-opacity duration-300 ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
};
