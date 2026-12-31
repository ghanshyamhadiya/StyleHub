"use client";

import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Minus, Plus } from "lucide-react";
import Garment from "./Garment";
import { collection, type Tone } from "./collection";

export default function ColorCarousel({
  product,
  tone,
  select,
}: {
  product: number;
  tone: Tone;
  select: (color: Tone) => void;
}) {
  const { tones, name } = collection[product];
  const active = tones.indexOf(tone);
  const start = useRef<{ x: number; y: number } | null>(null);
  const dragged = useRef(false);
  const [zoom, setZoom] = useState(false);
  function step(delta: number) {
    setZoom(false);
    select(tones[(active + delta + tones.length) % tones.length]);
  }
  return (
    <section
      aria-label={name + " colours"}
      aria-roledescription="carousel"
      className="colourViewer"
      onKeyDown={(e) => {
        if (e.key === "Escape") setZoom(false);
        if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
          e.preventDefault();
          step(e.key === "ArrowRight" ? 1 : -1);
        }
      }}
    >
      <div
        className="colourOrbit"
        data-zoom={zoom}
        onTouchStart={(e) => {
          const t = e.touches[0];
          start.current = { x: t.clientX, y: t.clientY };
          dragged.current = false;
        }}
        onTouchEnd={(e) => {
          if (!start.current) return;
          const t = e.changedTouches[0],
            dx = t.clientX - start.current.x,
            dy = t.clientY - start.current.y;
          start.current = null;
          if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
            dragged.current = true;
            step(dx > 0 ? -1 : 1);
          }
        }}
        onPointerDown={() => {
          dragged.current = false;
        }}
        onPointerMove={(e) => {
          if (!zoom) return;
          const el = e.currentTarget,
            r = el.getBoundingClientRect();
          el.style.setProperty(
            "--focus",
            ((e.clientX - r.left) / r.width) * 100 +
              "% " +
              ((e.clientY - r.top) / r.height) * 100 +
              "%",
          );
        }}
      >
        {tones.map((c, i) => {
          const offset = (i - active + tones.length) % tones.length;
          const slot =
            offset === 0
              ? "centre"
              : offset === 1
                ? "right"
                : offset === tones.length - 1
                  ? "left"
                  : "back";
          const centre = slot === "centre",
            hidden = slot === "back" || (zoom && !centre);
          return (
            <button
              key={c}
              className="colourPiece"
              data-slot={slot}
              aria-label={
                centre
                  ? (zoom ? "Zoom out" : "Zoom in") + " · " + c
                  : "Select " + c
              }
              aria-hidden={hidden}
              tabIndex={hidden ? -1 : 0}
              onClick={() => {
                if (dragged.current) {
                  dragged.current = false;
                  return;
                }
                if (centre) setZoom(!zoom);
                else select(c);
              }}
            >
              <Garment index={product} tone={c} />
            </button>
          );
        })}
      </div>
      <div className="orbitControls">
        <button onClick={() => step(-1)} aria-label="Previous colour">
          <ArrowLeft />
        </button>
        <button onClick={() => setZoom(!zoom)}>
          {zoom ? <Minus /> : <Plus />} {zoom ? "Zoom out" : "Zoom in"}
        </button>
        <button onClick={() => step(1)} aria-label="Next colour">
          <ArrowRight />
        </button>
      </div>
    </section>
  );
}
