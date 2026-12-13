
import { useId, useState } from "react";
import "./ProductImagesEditor.css";

type Props = {
  images: string[];
  onImagesChange: (images: string[]) => void;
  disabled?: boolean;
};

export function ImagesEditor({ images, onImagesChange, disabled }: Props) {

  const [url, setUrl] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");

  const titleId = useId();
  const inputId = useId();
  const errorId = useId();

  function addImage() {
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
    const newImages = [...images];
    newImages.filter((_, i) => i !== index);
    setError(null);
    setAnnouncement(`Image ${index + 1} removed.`);
  }


  return (
    <div className="product-images-field">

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

      <div className="product-images-heading">
        <span>Product images ({images.length}/10)</span>
      </div>

      <ImageGallery images={images} onChange={(i) => { onImagesChange(i) }}></ImageGallery>
    </div>
  );
}

type ImageGalleryProps = {
  images: string[];
  onChange: (images: string[]) => void
};

export function ImageGallery({ images, onChange }: ImageGalleryProps) {
  const [from, setFrom] = useState<number | null>(null);


  function handleDragStart(index: number) {
    setFrom(index);
  }

  function handleDragOver(event: React.DragEvent<HTMLImageElement>) {
    event.preventDefault();
  }

  function handleDragEnd() {
    setFrom(null);
  }

  function handleDrop(to: number) {
    if (from === null) return;

    const newImages = [...images];
    const selectedImage = newImages[from];

    newImages[from] = newImages[to];
    newImages[to] = selectedImage;

    onChange(newImages);
    setFrom(null);

  }

  return (
    <div className="image-container">
      {images.map((image, i) => (
        <img key={i}
          className={from === i ? "dragging" : ""}
          src={image}
          draggable={true}

          onDragStart={() => { handleDragStart(i) }}
          onDragOver={handleDragOver}
          onDrop={() => handleDrop(i)}
          onDragEnd={handleDragEnd}
        />

      ))}
    </div>
  )

}
