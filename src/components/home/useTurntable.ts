import { useEffect, useRef, type RefObject } from "react";
import { makeTurntable } from "./turntable";
const circle = 2 * Math.PI;
// Each stop centres the inspected seam or fastening in model space.
const points: Record<string, number[][]> = {
  "shirt-": [
    [0.112, 0.01, 1.65],
    [0.09, 0.379, 2.45],
    [-0.002, 0.206, 3.1],
    [0.114, -0.426, 2.35],
  ],
  "trousers-": [
    [-0.084, -0.09, 1.9],
    [0.069, 0.471, 3.2],
    [0.008, 0.479, 4.3],
    [0.092, -0.464, 2.8],
  ],
  "": [
    [0.335, -0.037, 1.9],
    [0.335, -0.07, 2.65],
    [0.235, -0.442, 2],
  ],
};
export const stopFor = (i: number, count: number) =>
  0.4 + i * (0.5 / (count - 1));
export function useTurntable(
  root: RefObject<HTMLElement | null>,
  prefix: string,
  steps: number,
  setStep: (n: number) => void,
  targets?: number[][],
) {
  const manual = useRef<(i: number) => void>(() => {});
  useEffect(() => {
    const el = root.current!,
      stage = el.querySelector<HTMLElement>(".craftStage")!;
    const viewer = el.querySelector<HTMLElement>(".turntable")!,
      canvas = viewer.querySelector("canvas")!;
    const photos = Array.from(viewer.querySelectorAll("img"));
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let model: ReturnType<typeof makeTurntable>,
      raf = 0,
      disposed = false;
    let current = 0,
      offset = 0,
      last = 0,
      drag: number | undefined,
      previous = 0;
    let selected = -1,
      free = false,
      dragProgress = 0,
      x = 0,
      y = 0,
      zoom = 1;
    function paint(time: number) {
      raf = 0;
      const rect = el.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > innerHeight) return;
      const travel = rect.height - stage.offsetHeight;
      const progress =
        travel > 1 ? Math.max(0, Math.min(1, -rect.top / travel)) : 0;
      const span = 0.5 / (steps - 1);
      if (free && Math.abs(progress - dragProgress) > 0.018) {
        free = false;
        offset = 0;
      }
      const step =
        travel > 1
          ? Math.max(
              0,
              Math.min(steps - 1, Math.round((progress - 0.4) / span)),
            )
          : Math.max(0, selected);
      setStep(step);
      const inspect =
        travel > 1 ? progress > 0.32 && progress < 0.97 : selected >= 0;
      const goal =
        (travel > 1 ? Math.min(1, progress / 0.32) * circle : 0) + offset;
      const [tx, ty, tz] =
        inspect && !free ? (targets ?? points[prefix])[step] : [0, 0, 1];
      const dt = Math.min(60, time - last);
      const ease = reduced.matches || !last ? 1 : 1 - Math.exp(-dt / 78);
      function approach(value: number, target: number) {
        return Math.abs(value - target) < 0.0003
          ? target
          : value + (target - value) * ease;
      }
      current = approach(current, goal);
      x = approach(x, tx);
      y = approach(y, ty);
      zoom = approach(zoom, tz);
      last = time;
      model?.draw(current, x, y, zoom);
      const settled =
        Math.abs(current - goal) < 0.01 &&
        Math.abs(x - tx) + Math.abs(y - ty) < 0.008 &&
        Math.abs(zoom - tz) < 0.05;
      viewer.classList.toggle("focusing", !!model && tz > 1);
      viewer.classList.toggle("inspecting", !!model && tz > 1 && settled);
      const turn = (((current / circle) % 1) + 1) % 1;
      const frame = Math.round(turn * photos.length) % photos.length;
      photos.forEach((img, i) => img.classList.toggle("active", frame === i));
      viewer.setAttribute("aria-valuenow", String(Math.round(turn * 360)));
      if (current !== goal || x !== tx || y !== ty || zoom !== tz) schedule();
    }
    function schedule() {
      if (!raf) raf = requestAnimationFrame(paint);
    }
    function init() {
      if (disposed) return;
      model = makeTurntable(canvas, prefix, [
        photos[0],
        photos[4] ?? photos[0],
      ]);
      viewer.classList.toggle("rendered", !!model);
      schedule();
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        observer.disconnect();
        Promise.all([photos[0].decode(), photos[4]?.decode()])
          .then(init)
          .catch(() => {
            /* Keep the photo viewer available. */
          });
      },
      { rootMargin: "600px" },
    );
    observer.observe(viewer);
    function lost(e: Event) {
      e.preventDefault();
      model = undefined;
      viewer.classList.remove("rendered", "inspecting", "focusing");
    }
    function rotate() {
      free = true;
      dragProgress = Math.max(
        0,
        Math.min(
          1,
          -el.getBoundingClientRect().top /
            Math.max(1, el.offsetHeight - stage.offsetHeight),
        ),
      );
    }
    function down(e: PointerEvent) {
      if (!e.isPrimary || e.button !== 0) return;
      viewer.setPointerCapture(e.pointerId);
      drag = e.pointerId;
      previous = e.clientX;
    }
    function move(e: PointerEvent) {
      if (drag !== e.pointerId) return;
      rotate();
      offset += ((e.clientX - previous) * circle) / viewer.clientWidth;
      previous = e.clientX;
      schedule();
    }
    function up() {
      drag = undefined;
    }
    function key(e: KeyboardEvent) {
      if (
        ![
          "ArrowLeft",
          "ArrowRight",
          "ArrowUp",
          "ArrowDown",
          "Home",
          "End",
        ].includes(e.key)
      )
        return;
      e.preventDefault();
      rotate();
      if (e.key === "Home" || e.key === "End")
        offset += (e.key === "End" ? circle : 0) - current;
      else
        offset +=
          ((e.key === "ArrowRight" || e.key === "ArrowUp" ? 1 : -1) * circle) /
          24;
      schedule();
    }
    manual.current = (i) => {
      free = false;
      offset = 0;
      selected = i;
      schedule();
    };
    const resize = new ResizeObserver(schedule);
    resize.observe(stage);
    window.addEventListener("scroll", schedule, { passive: true });
    viewer.addEventListener("pointerdown", down);
    viewer.addEventListener("pointermove", move);
    viewer.addEventListener("lostpointercapture", up);
    viewer.addEventListener("keydown", key);
    canvas.addEventListener("webglcontextlost", lost);
    canvas.addEventListener("webglcontextrestored", init);
    schedule();
    return () => {
      disposed = true;
      model?.dispose();
      cancelAnimationFrame(raf);
      observer.disconnect();
      resize.disconnect();
      window.removeEventListener("scroll", schedule);
      viewer.removeEventListener("pointerdown", down);
      viewer.removeEventListener("pointermove", move);
      viewer.removeEventListener("lostpointercapture", up);
      viewer.removeEventListener("keydown", key);
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", init);
    };
  }, [root, prefix, steps, setStep, targets]);
  return manual;
}
