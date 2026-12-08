import { useState } from 'react';
import { ImageOff } from 'lucide-react';

interface ProductImageProps {
  src: string;
  alt: string;
  className?: string;
}

export default function ProductImage({
  src,
  alt,
  className = '',
}: ProductImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  return (
    <div className={`product-image ${className}`}>
      {failedSrc === src ? (
        <div className="image-placeholder" role="img" aria-label={alt}>
          <ImageOff size={22} strokeWidth={1.3} />
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          onError={() => setFailedSrc(src)}
          draggable={false}
        />
      )}
    </div>
  );
}