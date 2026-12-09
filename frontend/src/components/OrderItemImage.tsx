import { useState } from "react";
import "./OrderItemImage.css";

type OrderItemImageProps = {
  src: string | null;
  name: string;
};

export function OrderItemImage({ src, name }: OrderItemImageProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);

  if (!src || src === failedUrl) {
    return (
      <div className="order-item-image order-item-image-empty" role="img" aria-label={`No image available for ${name}`}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="3" />
          <circle cx="8" cy="8" r="1.5" />
          <path d="m3 17 5-5 4 4 4-6 5 7" />
        </svg>
        <span>No image</span>
      </div>
    );
  }

  return <img className="order-item-image" src={src} alt={name} loading="lazy" onError={() => setFailedUrl(src)} />;
}
