
import { useId, useRef, useState } from "react";
import "./ProductImagesEditor.css";
import { ImageGallery } from "./ImageGallery";


type Props = {
  images: string[];
  onImagesChange: (images: string[]) => void;
  disabled?: boolean;
  serverError?: string;
};

export function ImagesEditor({ images, onImagesChange, disabled }: Props) {

  const [url, setUrl] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");

  const inputId = useId();
  const errorId = useId();


  function addImage() {
    if (disabled) return;
    const next = url.trim();

    if (images.length >= 10) {
      setError("Max 10 images.");
      return;
    }

    try {
      const parsed = new URL(next);

      if (
        parsed.protocol !== "https:" ||
        !parsed.hostname ||
        next.length > 2048
      ) {
        throw new Error();
      }
    } catch {
      setError("Enter a complete HTTPS image URL, up to 2048 characters.");
      return;
    }

    if (images.includes(next)) {
      setError("That image URL is already in the list.");
      return;
    }
    const newImages = [...images, next];

    onImagesChange(newImages);

    setUrl("");
    setError(null);
    setAnnouncement("Image added.");
  }


  function removeImage(index: number) {
    onImagesChange(images.filter((_, i) => i !== index));
    setError(null);
    setAnnouncement(`Image ${index + 1} removed.`);
  }


  return (
    <div className="product-images-field">      
       <div className="product-images-heading">
        <span>Product images ({images.length}/10)</span>
      </div>

      <ImageGallery
      images={images}
      onChange={(i) => { onImagesChange(i) }} 
      onRemove={removeImage}
      />

      <label htmlFor={inputId}>Image URL</label>

      <div className="product-image-add">
        <input
          id={inputId}
          type="url"
          value={url}
          maxLength={2048}
          placeholder="https://example.com/product.jpg"
          autoFocus
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          onChange={(event) => {
            setUrl(event.target.value);
            setError(null);
          }}
        />

        <button
          type="button"
          className="button"
          disabled={images.length >= 10}
          onClick={addImage}
        >
          Add image
        </button>
      </div>

      {error && (
        <p id={errorId} className="field-error" role="alert">
          {error}
        </p>
      )}

      <p role="status" className="product-image-status">
        {announcement}
      </p>

      {!images.length && (
        <p className="product-images-empty">
          No images yet. Add your first image above.
        </p>
      )}

    </div>
  );
}

