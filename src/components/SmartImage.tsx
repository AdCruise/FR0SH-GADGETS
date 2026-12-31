import React, { useEffect, useState } from 'react';
import { Zap } from 'lucide-react';

interface SmartImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  style?: React.CSSProperties;
  priority?: boolean;
  eager?: boolean;
}

export const SmartImage: React.FC<SmartImageProps> = ({
  src,
  alt,
  className = 'w-full h-full object-contain',
  fallbackLabel,
  style,
  priority = false,
  eager = true,
}) => {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        className="w-full h-full flex flex-col items-center justify-center bg-[#F4F4F6] dark:bg-[#141418] text-[#1447E6] dark:text-blue-400 p-4 text-center"
        role="img"
        aria-label={alt}
      >
        <Zap className="w-8 h-8 mb-1.5 opacity-80" />
        <span className="text-xs font-bold text-zinc-600 dark:text-zinc-300 line-clamp-2">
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
      loading={eager || priority ? 'eager' : 'lazy'}
      decoding="async"
      fetchPriority={priority ? 'high' : 'auto'}
      onError={() => setFailed(true)}
      className={className}
      style={style}
    />
  );
};
