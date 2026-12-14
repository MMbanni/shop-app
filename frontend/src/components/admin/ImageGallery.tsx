import { useEffect, useState } from "react"
import "./ImageGallery.css"
import { ImageOff } from "lucide-react";

type ImageGalleryProps = {
  images: string[];
};

export function ImageGallery({ images }: ImageGalleryProps) {
  const [from, setFrom] = useState<number | null>(null);
  const [updatedImages, setUpdatedImages] = useState<string[]>(images);


  useEffect(()=>{

  }, [updatedImages])
 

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
    if(from === null) return;
  
    const newImages = [...updatedImages]; 
    const selectedImage = newImages[from];

    newImages[from] = updatedImages[to];
    newImages[to] = selectedImage;

    setUpdatedImages(newImages);
    setFrom(null);

  }

  return (
    <div className="image-container">
      {updatedImages!.map((image, i) => {
        return <>
          <img key={i}
          className={from === i ? "dragging" : ""}
          
          src={image} draggable={true}

            onDragStart={() => { handleDragStart(i) }}
            onDragOver={handleDragOver}
            onDrop={() => handleDrop(i)}
            onDragEnd={handleDragEnd}
          />
        </>
      })}
    </div>
  )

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