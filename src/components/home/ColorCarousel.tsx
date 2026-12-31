"use client";

import { useEffect, useRef, useState } from "react";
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
  const orbit = useRef<HTMLDivElement>(null);
  const wheel = useRef({
    last: -Infinity,
    distance: 0,
    changed: -Infinity,
    direction: 0,
  });
  const start = useRef<{ x: number; y: number } | null>(null);
  const dragged = useRef(false);
  const [zoom, setZoom] = useState(false);
  function step(delta: number) {
    setZoom(false);
    select(tones[(active + delta + tones.length) % tones.length]);
  }
  useEffect(() => {
    const node = orbit.current;
    if (!node || zoom || tones.length < 2) return;
    function rotate(event: WheelEvent) {
      if (event.ctrlKey || event.metaKey || event.defaultPrevented) return;
      const horizontal = Math.abs(event.deltaX) > Math.abs(event.deltaY);
      const delta = horizontal ? event.deltaX : event.deltaY;
      if (!delta) return;
      const now = performance.now();
      const gesture = wheel.current;
      const pause = now - gesture.last;
      gesture.last = now;
      if (pause > 160 || gesture.direction !== Math.sign(delta)) {
        gesture.distance = 0;
        gesture.changed = -Infinity;
        gesture.direction = Math.sign(delta);
      }
      // Release sustained vertical scrolling to the page after one change.
      const elapsed = now - gesture.changed;
      if (!horizontal && Number.isFinite(elapsed) && elapsed > 200) return;
      if (event.cancelable) event.preventDefault();
      if (Number.isFinite(elapsed)) return;
      const unit =
        event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1;
      gesture.distance += delta * unit;
      if (Math.abs(gesture.distance) < 32) return;
      gesture.changed = now;
      gesture.distance = 0;
      select(tones[(active + Math.sign(delta) + tones.length) % tones.length]);
    }
    node.addEventListener("wheel", rotate, { passive: false });
    return () => node.removeEventListener("wheel", rotate);
  }, [active, select, tones, zoom]);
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
        ref={orbit}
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
        onPointerDown={(e) => {
          dragged.current = false;
          if (e.pointerType !== "mouse" || e.button !== 0 || zoom) return;
          start.current = { x: e.clientX, y: e.clientY };
          (e.target as Element).setPointerCapture(e.pointerId);
        }}
        onPointerCancel={() => {
          start.current = null;
        }}
        onPointerUp={(e) => {
          if (e.pointerType !== "mouse" || !start.current) return;
          const dx = e.clientX - start.current.x;
          const dy = e.clientY - start.current.y;
          start.current = null;
          if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy)) {
            dragged.current = true;
            step(dx > 0 ? -1 : 1);
          }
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
