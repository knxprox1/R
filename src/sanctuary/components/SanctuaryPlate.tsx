import { useEffect, useState } from 'react';
import { resolveSanctuaryMedia } from '../data/mediaResolver';

interface SanctuaryPlateProps {
  src: string;
  alt: string;
  accent?: string;
  className?: string;
  loading?: 'eager' | 'lazy';
}

export function SanctuaryPlate({
  src,
  alt,
  accent = '#ab3b65',
  className = '',
  loading = 'eager',
}: SanctuaryPlateProps) {
  const resolvedSrc = resolveSanctuaryMedia(src);
  const [failed, setFailed] = useState(false);

  // Reset error state whenever src changes so switching scenes/covers never stays stuck
  useEffect(() => {
    setFailed(false);
  }, [resolvedSrc]);

  if (failed || !resolvedSrc) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`relative overflow-hidden ${className}`}
        style={{
          background: `radial-gradient(ellipse 80% 70% at 70% 25%, ${accent}33 0%, transparent 65%), linear-gradient(155deg, #fff5f9 0%, #ffdbe8 100%)`,
        }}
      />
    );
  }

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      loading={loading}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-cover object-center ${className}`}
    />
  );
}
