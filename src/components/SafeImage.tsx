import React, { useState } from 'react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackIcon?: string;
  fallbackLabel?: string;
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  className = '',
  fallbackIcon = 'bolt',
  fallbackLabel,
}) => {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`bg-gradient-to-br from-primary to-primary-deep text-on-primary flex flex-col items-center justify-center gap-2 p-4 text-center ${className}`}
      >
        <span
          className="material-symbols-outlined text-electric-yellow text-3xl"
          aria-hidden="true"
        >
          {fallbackIcon}
        </span>
        {fallbackLabel && (
          <span className="font-label text-xs text-primary-container">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
