"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { photo } from "./collection";
import "./construction.css";

const details = [
  [
    "Thread",
    "Tonal stitching",
    "Two lines of olive thread trace the edge of each pocket flap.",
  ],
  [
    "Button",
    "Brass-tone snap",
    "A single press stud sits beneath the flap, keeping the fastening out of sight.",
  ],
  [
    "Finish",
    "Washed twill",
    "A soft, matte surface with a lighter wash along the seams.",
  ],
];
const frames = [0, 1, 2, 3, 4, 5, 6, 7, 8, 0];
export default function Construction({
  open,
}: {
  open: (image: HTMLImageElement) => void;
}) {
  const root = useRef<HTMLElement>(null);
  const [step, setStep] = useState(0);
  const [angle, setAngle] = useState(0);
  useEffect(() => {
    const el = root.current!;
    const motion = matchMedia(
      "(prefers-reduced-motion: reduce), (max-height: 560px)",
    );
    let raf = 0;
    function paint() {
      raf = 0;
      const rect = el.getBoundingClientRect();
      if (motion.matches || rect.bottom < 0 || rect.top > innerHeight) return;
      const progress = Math.max(
        0,
        Math.min(
          1,
          -rect.top /
            Math.max(1, rect.height - el.firstElementChild!.clientHeight),
        ),
      );
      setStep(Math.min(2, Math.floor(progress * 3)));
      setAngle(Math.round(progress * (frames.length - 1)));
    }
    function schedule() {
      if (!raf) raf = requestAnimationFrame(paint);
    }
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    motion.addEventListener("change", schedule);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      motion.removeEventListener("change", schedule);
    };
  }, []);
  function go(i: number) {
    const el = root.current!;
    const distance = el.offsetHeight - el.firstElementChild!.clientHeight;
    if (distance <= 1) {
      setStep(i);
      setAngle(i * 4);
      return;
    }
    window.scrollTo({
      top:
        window.scrollY +
        el.getBoundingClientRect().top +
        distance * [0, 0.5, 1][i],
      behavior: "smooth",
    });
  }
  return (
    <section
      className="construction"
      ref={root}
      aria-label="Utility Cargo Shorts design preview"
    >
      <div className="craftStage">
        <div className="craftIntro">
          <small>Design preview · 01</small>
          <h2>Utility Cargo Shorts</h2>
          <button
            className="under"
            onClick={() =>
              open(
                root.current!.querySelector<HTMLImageElement>(
                  ".turntable img.active",
                )!,
              )
            }
          >
            View shorts <ArrowUpRight />
          </button>
        </div>
        <div
          className="turntable"
          role="img"
          aria-label="Rotating views of olive utility cargo shorts"
        >
          {frames.slice(0, -1).map((i) => (
            <img
              key={i}
              alt=""
              src={photo("turn-" + i)}
              className={frames[angle] === i ? "active" : ""}
            />
          ))}
        </div>
        <div className="craftNotes">
          <div className="craftZoom">
            {details.map(([label], i) => (
              <img
                key={label}
                alt=""
                className={step === i ? "active" : ""}
                src={photo("detail-" + i)}
              />
            ))}
          </div>
          <div className="craftTabs">
            {details.map(([label], i) => (
              <button
                key={label}
                aria-pressed={step === i}
                onClick={() => go(i)}
              >
                {label}
              </button>
            ))}
          </div>
          <h3>{details[step][1]}</h3>
          <p>{details[step][2]}</p>
        </div>
      </div>
    </section>
  );
}
