import { useRef, useState, type PointerEvent } from "react";
import { PriceRange } from "../types/product";
import "./ProductFilter.css"

type SliderProps = {
  maxAllowed: number;
  priceRange: PriceRange;
  onPriceChange: (range: PriceRange) => void;
};

type Handle = keyof PriceRange;

export function Slider({ maxAllowed, priceRange, onPriceChange }: SliderProps) {
  const track = useRef<HTMLDivElement>(null);
  const [draft, setDraft] = useState<PriceRange | null>(null);

  const range = draft ?? priceRange;

  const gap = maxAllowed > 100 ? 100 : Math.min(1, maxAllowed);

  const left = range.min / maxAllowed * 100;
  const right = range.max / maxAllowed * 100;


  function bounds(handle: Handle) {
    return handle === "min"
      ? { low: 0, high: range.max - gap }
      : { low: range.min + gap, high: maxAllowed };
  }

  function move(handle: Handle, price: number) {
    const { low, high } = bounds(handle);
    const value = Math.max(low, Math.min(high, price));

    return {
      ...range,
      [handle]: Math.round(value * 100) / 100
    };
  }

  function handlePointerUp(event: PointerEvent<HTMLDivElement>) {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    if (draft) onPriceChange(draft);
    setDraft(null);

  }


  function handlePointerMove(event: PointerEvent<HTMLDivElement>, handle: Handle) {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    if (!track.current) return;

    const rect = track.current.getBoundingClientRect();
    if (!rect?.width) return;

    const fraction = (event.clientX - rect.left) / rect.width;
    setDraft(move(handle, fraction * maxAllowed));
  }

  return (
    <div ref={track} className="slider-track">
      <div
        className="slider-active"
        style={{
          left: `${left}%`,
          width: `${right - left}%`
        }}
      />

      {(["min", "max"] as const).map(handle => (
        <div
          key={handle}
          className={`slider-${handle}`}
          style={{
            left: `${handle === "min" ? left : right}%`
          }}
          role="slider"
          aria-label={
            handle === "min"
              ? "Minimum price in SEK"
              : "Maximum price in SEK"
          }
          aria-valuemin={bounds(handle).low}
          aria-valuemax={bounds(handle).high}
          aria-valuenow={range[handle]}
          onPointerDown={event => {
            if (event.isPrimary && event.button === 0) {
              event.currentTarget.setPointerCapture(event.pointerId);
            }
          }}
          onPointerMove={event => handlePointerMove(event, handle)}
          onPointerUp={handlePointerUp}
          onPointerCancel={() => setDraft(null)}
          onLostPointerCapture={() => setDraft(null)}
        />
      ))}

      <p>{range.min}</p>
      <p>{range.max}</p>
    </div>
  );

}