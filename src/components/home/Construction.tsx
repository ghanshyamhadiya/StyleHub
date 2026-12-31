"use client";
/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { collection, photo } from "./collection";
import "./construction.css";

const pieces = [
  {
    index: 0,
    label: "Shorts",
    prefix: "",
    frames: 9,
    details: [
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
    ],
  },
  {
    index: 11,
    label: "Shirt",
    prefix: "shirt-",
    frames: 8,
    details: [
      [
        "Fabric",
        "Striped linen",
        "Blue and white stripes reveal the fine variations in the linen yarn.",
      ],
      [
        "Stitching",
        "Collar stitching",
        "A fine line of white thread follows the point of the collar.",
      ],
      [
        "Button",
        "Pearl finish",
        "White thread crosses the four holes of a pearlescent button.",
      ],
      [
        "Finish",
        "Curved hem",
        "A narrow folded edge follows the curve of the shirt, ready to wear untucked.",
      ],
    ],
  },
  {
    index: 12,
    label: "Trousers",
    prefix: "trousers-",
    frames: 8,
    details: [
      [
        "Fabric",
        "Taupe twill",
        "A fine diagonal weave gives the cloth its subtle texture.",
      ],
      [
        "Stitching",
        "Belt loops",
        "Closely spaced stitches anchor each loop to the waistband.",
      ],
      [
        "Button",
        "Dark brown button",
        "A deep brown four-hole button sets off the lighter taupe waistband.",
      ],
      [
        "Finish",
        "Pressed crease",
        "A sharp crease runs from the front pleat to the full-length hem.",
      ],
    ],
  },
];
type Props = { open: (index: number, image: HTMLImageElement) => void };

export default function Construction({ open }: Props) {
  return (
    <>
      {pieces.map((piece, n) => (
        <Chapter key={piece.index} chapter={n} open={open} />
      ))}
    </>
  );
}
function Chapter({ chapter, open }: Props & { chapter: number }) {
  const { index, label, prefix, frames, details } = pieces[chapter];
  const item = collection[index];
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
      setStep(
        Math.min(details.length - 1, Math.floor(progress * details.length)),
      );
      setAngle(Math.round(progress * frames) % frames);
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
  }, [details.length, frames]);
  function go(i: number) {
    const el = root.current!;
    const distance = el.offsetHeight - el.firstElementChild!.clientHeight;
    if (distance <= 1) {
      setStep(i);
      setAngle(Math.round((i * frames) / details.length));
      return;
    }
    window.scrollTo({
      top:
        window.scrollY +
        el.getBoundingClientRect().top +
        distance * (i / (details.length - 1)),
      behavior: "smooth",
    });
  }
  return (
    <section
      className="construction"
      ref={root}
      id={"craft-" + item.id}
      aria-label={item.name + " design preview"}
    >
      <div className="craftStage">
        <nav className="craftNav" aria-label="Explore construction">
          {pieces.map((p, i) => (
            <a
              key={p.index}
              href={"#craft-" + collection[p.index].id}
              aria-current={i === chapter ? "location" : undefined}
            >
              {p.label}
            </a>
          ))}
        </nav>
        <div className="craftIntro">
          <small>Design preview · 0{chapter + 1}</small>
          <h2>{item.name}</h2>
          <button
            className="under"
            onClick={() =>
              open(
                index,
                root.current!.querySelector<HTMLImageElement>(
                  ".turntable img.active",
                )!,
              )
            }
          >
            View {label.toLowerCase()} <ArrowUpRight />
          </button>
        </div>
        <div
          className="turntable"
          role="img"
          aria-label={"Rotating views of " + item.tones[0] + " " + item.name}
        >
          {Array.from({ length: frames }, (_, i) => (
            <img
              key={i}
              alt=""
              loading="lazy"
              src={photo(prefix + "turn-" + i)}
              className={angle === i ? "active" : ""}
            />
          ))}
        </div>
        <div className="craftNotes">
          <div className="craftZoom">
            {details.map(([label], i) => (
              <img
                key={label}
                alt=""
                loading="lazy"
                className={step === i ? "active" : ""}
                src={photo(prefix + "detail-" + i)}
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
