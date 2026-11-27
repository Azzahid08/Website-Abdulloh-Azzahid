import { useState } from 'react';
import { BookOpen } from 'lucide-react';

interface MediaImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function MediaImage({ src, alt, className = '', fallbackLabel }: MediaImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#F0EDE6] via-[#E8E4DA] to-[#DFDAD0] text-[#57534E] p-6 text-center ${className}`}
      >
        <BookOpen className="w-7 h-7 text-[#0F5132] mb-2 opacity-75" aria-hidden="true" />
        <span className="text-xs font-medium tracking-wide text-[#57534E] max-w-[20ch] line-clamp-2">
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
    />
  );
}
