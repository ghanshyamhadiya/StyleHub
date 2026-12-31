"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import Garment from "./Garment";
import { collection, price, type Tone } from "./collection";
import "./showcase.css";

export const featured = [5, 10, 11, 12];

export default function FieldShowcase({
  tones,
  open,
  swatches,
}: {
  tones: Tone[];
  open: (index: number) => void;
  swatches: (index: number) => ReactNode;
}) {
  const section = useRef<HTMLElement>(null);
  const [current, setCurrent] = useState(0);
  const index = featured[current];
  const item = collection[index];
  useEffect(() => {
    const node = section.current!;
    const stage = node.querySelector<HTMLElement>(".fieldStage")!;
    const cards = Array.from(node.querySelectorAll<HTMLElement>(".fieldPiece"));
    const motion = matchMedia(
      "(prefers-reduced-motion: reduce), (max-height:500px)",
    );
    let frame = 0,
      position = 0;
    function paint() {
      frame = 0;
      const rect = node.getBoundingClientRect();
      if (motion.matches || rect.bottom < 0 || rect.top > innerHeight) return;
      const distance = Math.max(1, rect.height - stage.offsetHeight);
      const progress = Math.max(0, Math.min(1, -rect.top / distance));
      const goal = progress * (cards.length - 1);
      position += (goal - position) * 0.16;
      if (Math.abs(position - goal) > 0.001)
        frame = requestAnimationFrame(paint);
      else position = goal;
      setCurrent(Math.round(position));
      const radius =
        stage.clientWidth * (stage.clientWidth < 720 ? 0.55 : 0.32);
      cards.forEach((card, i) => {
        const distance = Math.max(-1.5, Math.min(1.5, i - position));
        const angle = (distance * Math.PI) / 2;
        card.style.transform =
          "translate3d(" +
          Math.sin(angle) * radius +
          "px,0," +
          (Math.cos(angle) - 1) * radius +
          "px) rotateY(" +
          distance * 58 +
          "deg)";
        card.style.opacity = String(Math.max(0, 1 - Math.abs(distance) * 1.04));
      });
      node.style.setProperty(
        "--progress",
        String((position + 1) / cards.length),
      );
    }
    function update() {
      if (!frame) frame = requestAnimationFrame(paint);
    }
    update();
    motion.addEventListener("change", update);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      motion.removeEventListener("change", update);
    };
  }, []);
  function go(delta: number) {
    const next = (current + delta + featured.length) % featured.length;
    const el = section.current!;
    const travel = el.offsetHeight - el.firstElementChild!.clientHeight;
    if (
      matchMedia("(prefers-reduced-motion: reduce), (max-height:500px)")
        .matches ||
      travel <= 0
    ) {
      setCurrent(next);
      return;
    }
    window.scrollTo({
      top:
        window.scrollY +
        el.getBoundingClientRect().top +
        (travel * next) / (featured.length - 1),
      behavior: "smooth",
    });
  }
  return (
    <section
      id="featured"
      className="fieldShowcase"
      ref={section}
      aria-label="Selected pieces"
    >
      <div className="fieldStage">
        <div className="fieldIntro">
          <small>Selected pieces</small>
          <h2>
            The art of
            <br />
            <em>layering</em>
          </h2>
          <div className="fieldArrows">
            <button onClick={() => go(-1)} aria-label="Previous piece">
              <ArrowLeft />
            </button>
            <span>0{current + 1} / 04</span>
            <button onClick={() => go(1)} aria-label="Next piece">
              <ArrowRight />
            </button>
          </div>
        </div>
        <div className="fieldSpace">
          {featured.map((i, n) => (
            <button
              key={i}
              data-product={i}
              className="fieldPiece"
              aria-hidden={n !== current}
              tabIndex={n === current ? 0 : -1}
              onClick={() => open(i)}
            >
              <Garment index={i} tone={tones[i]} />
            </button>
          ))}
        </div>
        <div className="fieldInfo" key={index}>
          <small>{item.group}</small>
          <h3>{item.name}</h3>
          <p>{price(item.price)}</p>
          {swatches(index)}
          <button className="under" onClick={() => open(index)}>
            View details <ArrowUpRight />
          </button>
        </div>
      </div>
    </section>
  );
}
