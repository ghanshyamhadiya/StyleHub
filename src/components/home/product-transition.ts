// The image lives outside the route tree while Next replaces the catalogue.
let pending:
  | { id: string; layer: HTMLElement; cleanup: () => void }
  | undefined;

export function beginProductTransition(
  id: string,
  source?: HTMLImageElement | null,
) {
  pending?.cleanup();
  if (
    !source?.naturalWidth ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    return;
  const rect = source.getBoundingClientRect();
  if (rect.bottom <= 0 || rect.top >= innerHeight || !rect.width) return;

  const layer = document.createElement("div");
  layer.setAttribute("aria-hidden", "true");
  layer.className = "productTransit";
  const image = source.cloneNode(false) as HTMLImageElement;
  image.removeAttribute("class");
  Object.assign(image.style, {
    position: "absolute",
    objectFit: "contain",
    maxWidth: "none",
    left: rect.left + "px",
    top: rect.top + "px",
    width: rect.width + "px",
    height: rect.height + "px",
    filter: getComputedStyle(source).filter,
  });
  layer.append(image);
  document.body.append(layer);
  const cleanup = () => {
    clearTimeout(timer);
    layer.remove();
    window.removeEventListener("pageshow", cleanup);
    window.removeEventListener("wheel", cleanup);
    window.removeEventListener("pointerdown", cleanup);
    if (pending?.layer === layer) pending = undefined;
  };
  const timer = window.setTimeout(cleanup, 2400);
  window.addEventListener("pageshow", cleanup);
  pending = { id, layer, cleanup };
}

export function finishProductTransition(id: string, target: HTMLImageElement) {
  const flight = pending;
  if (!flight || flight.id !== id) return;
  const image = flight.layer.firstElementChild as HTMLImageElement;
  target.closest(".colourOrbit")?.setAttribute("data-arrived", "");
  const from = image.getBoundingClientRect();
  const to = target.getBoundingClientRect();
  if (
    !image.naturalWidth ||
    !to.width ||
    !to.height ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    flight.cleanup();
    return;
  }
  const duration = 640;
  const transform =
    "translate(" +
    (to.left + to.width / 2 - from.left - from.width / 2) +
    "px," +
    (to.top + to.height / 2 - from.top - from.height / 2) +
    "px) scale(" +
    Math.min(to.width / image.naturalWidth, to.height / image.naturalHeight) /
      Math.min(
        from.width / image.naturalWidth,
        from.height / image.naturalHeight,
      ) +
    ")";
  const animation = image.animate([{ transform: "none" }, { transform }], {
    duration,
    easing: "cubic-bezier(.2,.75,.18,1)",
    fill: "forwards",
  });
  flight.layer.animate(
    [{ backgroundColor: "#f8f5ef" }, { backgroundColor: "transparent" }],
    { duration: 460, fill: "forwards" },
  );
  target.animate(
    [{ opacity: 0 }, { opacity: 0, offset: 0.82 }, { opacity: 1 }],
    { duration },
  );
  animation.onfinish = flight.cleanup;
  animation.oncancel = flight.cleanup;
  window.addEventListener("pointerdown", flight.cleanup, { once: true });
  window.addEventListener("wheel", flight.cleanup, {
    once: true,
    passive: true,
  });
}
