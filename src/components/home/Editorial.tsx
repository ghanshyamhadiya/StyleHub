/* eslint-disable @next/next/no-img-element */
import {
  useState,
  useEffect,
  useRef,
  type RefObject,
  type ReactNode,
} from "react";
import Link from "next/link";
import { Pause, Play, ArrowRight } from "lucide-react";
import { collection, photo, price, type Tone } from "./collection";
import Garment from "./Garment";
import { ProductRotation } from "./Construction";

export const featured = [11, 12, 10, 21];
const categories = ["Women", "Men", "Accessories"];
const destinations = [
  "/products?gender=women",
  "/products?gender=men",
  "/products?q=Accessories",
];
const campaigns = [
  {
    id: "day",
    title: "The Art of",
    accent: "Living",
    alt: "Blue striped linen beside a passing red bus",
    story: "Beyond the Ordinary",
    images: ["coast0", "coast1"],
  },
  {
    id: "night",
    title: "After",
    accent: "Hours",
    alt: "A gold slip dress in the glow of passing headlights",
    story: "After Hours",
    images: ["evening0", "evening1"],
  },
];
type Props = {
  hero: RefObject<HTMLElement | null>;
  running: boolean;
  tones: Tone[];
  swatches: (i: number) => ReactNode;
  open: (i: number) => void;
  look: () => void;
  help: () => void;
};
export default function Editorial({
  hero,
  running,
  tones,
  swatches,
  open,
  look,
  help,
}: Props) {
  const [slide, select] = useState(0);
  const [paused, pause] = useState(false);
  const [visible, show] = useState(false);
  const [expanded, expand] = useState(false);
  const story = campaigns[slide];
  const rail = useRef<HTMLDivElement>(null);
  const [position, move] = useState(0);
  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => pause(motion.matches);
    update();
    motion.addEventListener("change", update);
    let onScreen = false;
    const visibility = () => show(onScreen && !document.hidden);
    const observer = new IntersectionObserver(
      ([entry]) => {
        onScreen = entry.isIntersecting;
        visibility();
      },
      { threshold: 0.25 },
    );
    if (hero.current) observer.observe(hero.current);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [hero]);
  useEffect(() => {
    if (paused || !running || !visible) return;
    const timer = setTimeout(
      () => select((slide + 1) % campaigns.length),
      7000,
    );
    return () => clearTimeout(timer);
  }, [paused, visible, running, slide]);
  return (
    <>
      <section
        ref={hero}
        className="living"
        aria-label="Featured collections"
        aria-roledescription="carousel"
      >
        {campaigns.map((c, i) => (
          <img
            key={c.id}
            data-active={i === slide}
            src={photo(c.id)}
            alt={c.alt}
            aria-hidden={i !== slide}
            fetchPriority={i ? "auto" : "high"}
          />
        ))}
        <div className="livingCopy">
          <h1 key={story.id}>
            {story.title}
            <br />
            <em>{story.accent}</em>
          </h1>
          <Link className="ink" href="/products">
            Shop the collection ↗
          </Link>
        </div>
        <div className="switcher">
          <button
            aria-label={paused ? "Play slideshow" : "Pause slideshow"}
            onClick={() => pause(!paused)}
          >
            {paused ? <Play /> : <Pause />}
          </button>
          {campaigns.map((c, i) => (
            <button
              key={i}
              aria-label={c.title + " " + c.accent}
              aria-pressed={i === slide}
              onClick={() => {
                select(i);
                pause(true);
              }}
            >
              <span />
            </button>
          ))}
        </div>
      </section>
      <section id="featured" className="editRail">
        <div>
          <h2>01 &nbsp;/&nbsp; THE EDIT</h2>
          <Link className="ink" href="/products">
            View all ↗
          </Link>
        </div>
        <div
          ref={rail}
          onScroll={(e) => {
            const r = e.currentTarget;
            move(Math.round((2 * r.scrollLeft) / r.clientWidth));
          }}
        >
          {featured.map((i) => (
            <article key={i} data-product={i} className="editItem">
              <button onClick={() => open(i)}>
                <Garment index={i} tone={tones[i]} />
                {collection[i].name}
                <br />
                {price(collection[i].price)}
              </button>
              {swatches(i)}
            </article>
          ))}
        </div>
        <div className="railDots">
          {[0, 1, 2].map((i) => (
            <button
              key={i}
              aria-label={"Show pieces " + (i + 1) + " and " + (i + 2)}
              aria-pressed={position === i}
              onClick={() => {
                const r = rail.current;
                if (r) r.scrollTo({ left: (r.clientWidth * i) / 2 });
              }}
            >
              <span />
            </button>
          ))}
        </div>
      </section>
      <section id="look" className="morning">
        <img
          loading="lazy"
          src={photo("cafe")}
          alt="Cream polo with dark pleated trousers at a café"
        />
        <div>
          <img
            loading="lazy"
            src={photo("editorial0")}
            alt="Morning tea and newspaper"
          />
          <h2>
            Everyday,
            <br />
            <em>Elevated</em>
          </h2>
          <button className="ink" onClick={look}>
            Shop the look ↗
          </button>
        </div>
      </section>
      <nav aria-label="Collections" className="departments">
        {categories.map((c, i) => (
          <Link key={c} href={destinations[i]}>
            {c}
          </Link>
        ))}
      </nav>
      <section className="tailoring" id="materials">
        <img
          loading="lazy"
          src={photo("craft")}
          alt="Button and seam of our striped linen shirt"
        />
        <div>
          <h2>
            Inside
            <br />
            the Craft
          </h2>
          <button
            className="ink"
            aria-expanded={expanded}
            onClick={() => {
              expand(!expanded);
              if (!expanded)
                requestAnimationFrame(() =>
                  document.getElementById("craft-shirt")?.scrollIntoView(),
                );
            }}
          >
            {expanded ? "Close 360° ×" : "Explore in 360° ↗"}
          </button>
          {["Fabric", "Stitching", "Buttons", "Finish"].map((v, i) => (
            <p key={v}>
              0{i + 1}
              <span>{v}</span>
            </p>
          ))}
        </div>
      </section>
      {expanded && <ProductRotation product={11} />}
      <section className="journal">
        <h2>
          <em>{story.story}</em>
        </h2>
        <div>
          {story.images.map((id, i) => (
            <Link key={id} href={destinations[i]}>
              <img loading="lazy" src={photo(id)} alt="" />
              <span className="ink">Shop {categories[i]} ↗</span>
            </Link>
          ))}
        </div>
        <div id="about">
          <img
            loading="lazy"
            src={photo("editorial1")}
            alt="Cutting striped fabric by hand"
          />
          <div>
            <h2>Our Philosophy</h2>
            <p>
              Clothes for the rhythm
              <br /> of everyday life.
            </p>
          </div>
        </div>
      </section>
      <div className="services">
        {["Delivery", "Returns", "Payments", "Shopping help"].map((s) => (
          <button key={s} onClick={help}>
            {s}
          </button>
        ))}
      </div>
      <footer className="espresso">
        <a href="#top" className="logo">
          StyleHub
        </a>
        <div>
          <div>
            <strong>Shop</strong>
            {categories.map((c, i) => (
              <Link key={c} href={destinations[i]}>
                {c}
              </Link>
            ))}
            <Link href="/products">All collections</Link>
          </div>
          <div>
            <strong>Help</strong>
            <button onClick={help}>Delivery</button>
            <button onClick={help}>Returns</button>
            <button onClick={help}>FAQs</button>
            <Link href="/orders">My orders</Link>
          </div>
          <div>
            <strong>About</strong>
            <a href="#about">Our philosophy</a>
            <a href="#featured">The Edit</a>
            <a href="#materials">Materials</a>
          </div>
        </div>
        <Newsletter />
      </footer>
    </>
  );
}
function Newsletter() {
  const [status, set] = useState("");
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        const form = e.currentTarget;
        set("Saving…");
        try {
          const res = await fetch("/api/newsletter", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: new FormData(form).get("email") }),
          });
          if (!res.ok) throw Error();
          form.reset();
          set("Thank you for signing up.");
        } catch {
          set("Couldn’t sign up. Please try again later.");
        }
      }}
    >
      <strong>Join our newsletter</strong>
      <p>Be the first to know about new collections and edits.</p>
      <div>
        <input
          name="email"
          type="email"
          autoComplete="email"
          required
          maxLength={254}
          placeholder="Enter your email"
          aria-label="Email address"
        />
        <button disabled={status === "Saving…"} aria-label="Subscribe">
          <ArrowRight />
        </button>
      </div>
      <p role="status">{status}</p>
    </form>
  );
}
