import React, { useState } from 'react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  style?: React.CSSProperties;
  fallbackLabel?: string;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  style,
  fallbackLabel,
}: ResilientImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        style={style}
        className={`flex flex-col items-center justify-center bg-gradient-to-b from-[#F3EFE6] to-[#E7E1D4] text-[#1F3A2E] p-4 text-center ${className}`}
      >
        <svg
          viewBox="0 0 48 48"
          className="w-8 h-8 text-[#C8A24A] mb-2"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          aria-hidden="true"
        >
          <path d="M24 6C19 14 14 20 14 28a10 10 0 0 0 20 0c0-8-5-14-10-22Z" />
          <path d="M12 36c4-3 8-3 12 0 4-3 8-3 12 0" />
        </svg>
        <span className="font-title text-xs text-[#4E5A53]">
          {fallbackLabel || alt}
        </span>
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
      style={style}
    />
  );
}
