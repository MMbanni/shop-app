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
  const isDragging = useRef(false);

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

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    isDragging.current = true;

    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function handlePointerUp(event: PointerEvent<HTMLDivElement>) {
    isDragging.current = false;
    if (!track.current) return;

    if (draft) onPriceChange(draft);

    event.currentTarget.releasePointerCapture(event.pointerId);
  }


  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!track.current) return;
    if (!isDragging.current) return;

    const rect = track.current.getBoundingClientRect();
    if (!rect?.width) return;

    const fraction = (event.clientX - rect.left) / rect.width;
    const price = fraction * maxAllowed;

    if (event.currentTarget.className === "slider-min") {
      setDraft(move("min", price));
    } else if (event.currentTarget.className === "slider-max") {
      setDraft(move("max", price));
    }
  }

  return (
    <>
      <div ref={track} className="slider-track">
        <div
          className="slider-min"
          onPointerDown={(event) => handlePointerDown(event)}
          onPointerMove={(event) => handlePointerMove(event)}
          onPointerUp={(event) => handlePointerUp(event)}

          style={{ left: ` ${left}%` }}
        ></div>

        <div className="slider-active"
          style={{
            left: `${left}%`,
            width: `${right - left}%`
          }}
        >

        </div>

        <div className="slider-max"
          onPointerDown={(event) => handlePointerDown(event)}
          onPointerMove={(event) => handlePointerMove(event)}
          onPointerUp={(event) => handlePointerUp(event)}

          style={{ left: ` ${right}%` }}
        ></div>
        <p>{range.min}</p>
        <p>{range.max}</p>

      </div>
    </>
  )

}