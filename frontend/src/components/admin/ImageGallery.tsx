import { useState, type DragEvent } from "react"
import "./ImageGallery.css"
import { ChevronLeft, ChevronRight, GripVertical, ImageOff, ImagePlus, Trash2 } from "lucide-react";

type ImageGalleryProps = {
  images: string[];
  onChange: (images: string[]) => void;
  onRemove: (index: number) => void;
  disabled?: boolean;
};

export function ImageGallery({ images, onChange, onRemove, disabled }: ImageGalleryProps) {
  const [fromIndex, setFromIndex] = useState<number | null>(null);
  const [toIndex, setToIndex] = useState<number | null>(null);

  function moveImage(from: number, to: number) {
    if (
      disabled ||
      from === to ||
      from < 0 ||
      to < 0 ||
      from >= images.length ||
      to >= images.length
    ) return;

    const next = [...images];
    const [image] = next.splice(from, 1);

    next.splice(to, 0, image);
    onChange(next);
  }

  
  function handleDragStart(index: number) {
    setFromIndex(index);
  }

  function handleDragOver(event: DragEvent, index: number) {
    if (disabled || fromIndex === null) return;

    event.preventDefault();
    setToIndex(index);
  }

  function handleDragEnd() {
    setFromIndex(null);
    setToIndex(null);
  }

  function handleDrop(event: DragEvent, to: number) {
    event.preventDefault();
    event.stopPropagation();
    if (fromIndex !== null) {
      moveImage(fromIndex, to);
    }
    handleDragEnd();
  }

  return (
    <div
      className="image-gallery"
      onDragOver={event => event.preventDefault()}
      onDrop={event => {
        event.preventDefault();
        handleDragEnd();
      }}
    >
      {images.length === 0 ? (
        <div className="image-gallery-empty">
          <ImagePlus size={32} aria-hidden="true" />
          <strong>No product images yet</strong>
          <span>Paste an image URL below to get started.</span>
        </div>
      ) : (
        <ol
          className="image-gallery-grid"
          aria-label="Product images in display order"
        >
          {images.map((image, index) => (
            <li
              key={`${image}:${images.slice(0, index).filter(url => url === image).length}`}
              className={`image-gallery-card
                ${index === 0 ? "is-main" : ""}
                ${fromIndex === index ? "is-dragging" : ""}
                ${toIndex === index && fromIndex !== index
                  ? "is-drop-target" : ""}
              `}
              onDragOver={event => handleDragOver(event, index)}
              onDrop={event => handleDrop(event, index)}
            >
              <div
                className="image-gallery-preview"
                draggable={!disabled}
                onDragStart={() => handleDragStart(index)}
                onDragEnd={handleDragEnd}
                title={disabled ? undefined : "Drag to reorder"}
              >
                <ImageThumbnail
                  url={image}
                  alt={`Product image ${index + 1}`}
                />

                <span className="image-gallery-position">
                  {index === 0 ? "Main image" : `Image ${index + 1}`}
                </span>

                {!disabled && (
                  <span className="image-gallery-grip">
                    <GripVertical size={17} aria-hidden="true" />
                  </span>
                )}
              </div>

              <div className="image-gallery-actions">
                <button
                  type="button"
                  disabled={disabled || index === 0}
                  onClick={() => moveImage(index, index - 1)}
                  aria-label={`Move image ${index + 1} earlier`}
                  title="Move earlier"
                >
                  <ChevronLeft size={17} aria-hidden="true" />
                </button>

                <button
                  type="button"
                  disabled={disabled || index === images.length - 1}
                  onClick={() => moveImage(index, index + 1)}
                  aria-label={`Move image ${index + 1} later`}
                  title="Move later"
                >
                  <ChevronRight size={17} aria-hidden="true" />
                </button>

                <button
                  type="button"
                  className="image-gallery-remove"
                  disabled={disabled}
                  onClick={() => onRemove(index)}
                  aria-label={`Remove image ${index + 1}`}
                  title="Remove image"
                >
                  <Trash2 size={15} aria-hidden="true" />
                </button>
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  );

}

export function ImageThumbnail({ url, alt }: { url?: string; alt: string }) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);

  if (!url || url === failedUrl) {
    return (
      <span className="image-thumbnail-fallback" role="img" aria-label={`${alt}: image unavailable`}>
        <ImageOff size={22} aria-hidden="true" />
      </span>
    );
  }

  return (
    <img
      className="image-thumbnail"
      src={url}
      alt={alt}
      draggable={false}
      onError={() => setFailedUrl(url)}
    />
  );
}