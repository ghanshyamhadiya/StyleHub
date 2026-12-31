"use client";

/* eslint-disable @next/next/no-img-element */
import Curtain from "./Curtain";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Heart,
  Search,
  ShoppingBag,
  X,
  Menu,
  Plus,
} from "lucide-react";
import "./drop.css";

import {
  collection,
  colors,
  price,
  photo,
  productUrl,
  type Tone,
} from "./collection";
import Catalog from "./Catalog";
import { useRouter } from "next/navigation";
type Line = { index: number; tone: Tone; size: string };
const campaigns = [
  ["hero", "NEW", "SEASON"],
  ["off", "OFF", "DUTY"],
  ["fabric", "THE", "DETAILS"],
];
const help = [
  [
    "How do I choose a fit?",
    "Our boxy tees are cut wide through the body. Compare the chest width of a tee you own with the size guide on the product page before ordering.",
  ],
  [
    "What will delivery cost?",
    "Enter your address at checkout to see the shipping charge and total before placing an order.",
  ],
  [
    "Where can I track or return an order?",
    "Open your order history and select an order to see its status. Eligible items have a return request option in the order details.",
  ],
];

import Garment from "./Garment";
export default function Drop({
  standalone = false,
  shop = false,
  product = -1,
  edit = "",
  initialTone = "",
  initialSearch = "",
}: {
  standalone?: boolean;
  shop?: boolean;
  product?: number;
  edit?: string;
  initialTone?: string;
  initialSearch?: string;
}) {
  const router = useRouter();
  const [slide, setSlide] = useState(0);
  const [active, setActive] = useState(0);
  const [tones, setTones] = useState(collection.map((p) => p.tones[0]));
  const [panel, setPanel] = useState("");
  const [chosen, choose] = useState(0);
  const [size, setSize] = useState("");
  const [query, search] = useState("");
  const [saved, save] = useState<number[]>([]);
  const [bag, setBag] = useState<Line[]>([]);
  const [progress, setProgress] = useState(0);
  const [revealed, reveal] = useState(shop);
  const [dismissed, dismiss] = useState(shop);

  useEffect(() => {
    if (shop) return;
    let stopped = false;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const files = [
      "hero",
      "men",
      "women",
      "off",
      "look",
      "fabric",
      ...collection.map((p) => p.id),
    ];
    let count = 0;
    const assets = files.map((name) => {
      const image = new Image();
      image.src = photo(name);
      return image
        .decode()
        .catch(() => undefined)
        .then(() => {
          if (!stopped) setProgress(++count / files.length);
        });
    });
    let timeout: number;
    const limit = new Promise<void>((resolve) => {
      timeout = window.setTimeout(resolve, 8000);
    });
    const minimum = new Promise<void>((resolve) =>
      window.setTimeout(resolve, reduced ? 0 : 600),
    );
    let finish: number;
    Promise.race([
      Promise.all([...assets, document.fonts.ready, minimum]),
      limit,
    ]).then(() => {
      if (stopped) return;
      stopped = true;
      setProgress(1);
      reveal(true);
      finish = window.setTimeout(() => dismiss(true), reduced ? 0 : 550);
    });
    return () => {
      stopped = true;
      clearTimeout(timeout);
      clearTimeout(finish);
    };
  }, [shop]);
  const [ready, setReady] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const hero = useRef<HTMLElement>(null);
  const touch = useRef(0);
  const current = collection[active];
  const selected = collection[chosen];
  const campaign = campaigns[slide];

  useEffect(() => {
    const load = requestAnimationFrame(() => {
      try {
        const data = JSON.parse(
          localStorage.getItem("stylehub-drop-v1") || "null",
        );
        if (data) {
          setBag(data.bag);
          save(data.saved);
          setTones(
            collection.map((item, i) =>
              item.tones.includes(data.tones?.[i])
                ? data.tones[i]
                : item.tones[0],
            ),
          );
        }
      } catch {
        /* Private browsing can disable storage. */
      }
      if (
        product >= 0 &&
        collection[product].tones.includes(initialTone as Tone)
      )
        setTones((old) =>
          old.map((t, i) => (i === product ? (initialTone as Tone) : t)),
        );
      setReady(true);
    });
    const node = hero.current;
    if (!node) return () => cancelAnimationFrame(load);
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const scroll = () =>
      node.style.setProperty(
        "--scroll",
        motion.matches ? "0px" : Math.min(scrollY, innerHeight) * 0.18 + "px",
      );
    scroll();
    window.addEventListener("scroll", scroll, { passive: true });
    return () => {
      cancelAnimationFrame(load);
      window.removeEventListener("scroll", scroll);
    };
  }, [initialTone, product]);
  useEffect(() => {
    if (ready)
      try {
        localStorage.setItem(
          "stylehub-drop-v1",
          JSON.stringify({ bag, saved, tones }),
        );
      } catch {}
  }, [bag, saved, tones, ready]);
  useEffect(() => {
    const d = dialog.current!;
    if (panel) {
      if (!d.open) d.showModal();
      d.scrollTop = 0;
    } else d.close();
  }, [panel]);

  function openProduct(i: number) {
    if (!standalone) {
      setPanel("");
      router.push(productUrl(i, tones[i]));
      return;
    }
    choose(i);
    setSize("");
    setPanel("Product");
  }
  function move(step: number) {
    setActive((a) => (a + step + 4) % 4);
  }
  function chooseTone(i: number, c: Tone) {
    setTones((prev) => prev.map((t, j) => (i === j ? c : t)));
    if (i === product)
      window.history.replaceState(window.history.state, "", productUrl(i, c));
  }
  function swatches(i: number) {
    return (
      <div
        className="tones"
        role="group"
        aria-label={collection[i].name + " colors"}
      >
        {collection[i].tones.map((c) => (
          <button
            type="button"
            key={c}
            title={c}
            aria-label={c}
            aria-pressed={tones[i] === c}
            onClick={() => chooseTone(i, c)}
          >
            <span style={{ backgroundColor: colors[c] }} />
          </button>
        ))}
      </div>
    );
  }
  const nav = (
    <>
      {standalone ? (
        <a href="#arrivals">Shop</a>
      ) : (
        <Link href="/products">Shop</Link>
      )}
      <a href={shop ? "/#collections" : "#collections"}>Collections</a>
      <a href={shop ? "/#about" : "#about"}>About</a>
    </>
  );
  const list =
    panel === "Saved"
      ? saved
      : panel === "Men"
        ? [1, 0, 2, 3]
        : panel === "Women"
          ? [1, 4, 3, 2]
          : panel === "Off Duty"
            ? [3, 1]
            : collection
                .map((_, i) => i)
                .filter((i) =>
                  collection[i].name
                    .toLowerCase()
                    .includes(query.trim().toLowerCase()),
                );
  const row = (i: number) => (
    <button key={i} className="dropRow" onClick={() => openProduct(i)}>
      <Garment index={i} tone={tones[i]} />
      <span>
        {collection[i].name}
        <br />
        {price(collection[i].price)}
      </span>
      <Plus />
    </button>
  );

  const header = (
    <header>
      <a className="logo" href={shop ? "/" : "#top"}>
        STYLEHUB
      </a>
      <nav>{nav}</nav>
      <div className="tools">
        <button
          aria-label="Search"
          onClick={() => {
            search("");
            setPanel("Search");
          }}
        >
          <Search />
        </button>
        <button aria-label="Saved" onClick={() => setPanel("Saved")}>
          <Heart fill={saved.length ? "currentColor" : "none"} />
        </button>
        <button aria-label="Bag" onClick={() => setPanel("Bag")}>
          <ShoppingBag />
          {bag.length || ""}
        </button>
        <button
          className="mobileMenu"
          aria-label="Menu"
          onClick={() => setPanel("Menu")}
        >
          <Menu />
        </button>
      </div>
    </header>
  );
  return (
    <>
      {!dismissed && <Curtain progress={progress} />}
      <main aria-busy={!revealed} className="drop" id="top">
        {shop ? (
          <>
            {header}
            <Catalog
              key={product + edit + initialSearch}
              product={product}
              edit={edit}
              initialSearch={initialSearch}
              tones={tones}
              previewColor={(tone) =>
                setTones((old) =>
                  old.map((value, i) =>
                    collection[i].tones.includes(tone) ? tone : value,
                  ),
                )
              }
              selectTone={(tone) => chooseTone(product, tone)}
              swatches={swatches}
              saved={saved}
              toggle={(i) =>
                save(
                  saved.includes(i)
                    ? saved.filter((j) => j !== i)
                    : [...saved, i],
                )
              }
              add={(index, size) => {
                setBag([...bag, { index, tone: tones[index], size }]);
                setPanel("Bag");
              }}
            />
          </>
        ) : (
          <>
            <section className={"campaign scene" + slide} ref={hero}>
              <div className="heroPhoto" key={slide}>
                <img
                  src={photo(campaign[0])}
                  alt="StyleHub streetwear campaign"
                  fetchPriority="high"
                />
                {!slide && (
                  <>
                    <h1>STYLEHUB</h1>
                    <img className="overlap" src={photo("hero")} alt="" />
                  </>
                )}
              </div>
              {header}
              <div className="headline" key={campaign[1]}>
                <h2>
                  {campaign[1]}
                  <br />
                  {campaign[2]}
                </h2>
                <a
                  className="blackBtn"
                  href={["#essentials", "#off", "#about"][slide]}
                >
                  {" "}
                  {
                    ["Shop the drop", "Explore collection", "What we do"][slide]
                  }{" "}
                  <ArrowUpRight />
                </a>
              </div>
              <button
                className="counter"
                aria-label="Next campaign"
                onClick={() => setSlide((slide + 1) % 3)}
              >
                0{slide + 1} / 03 <ArrowRight />
              </button>
            </section>

            <section className="showcase" id="essentials">
              <div>
                <b>0{active + 1} / 04</b>
                <h2>
                  The
                  <br />
                  Essentials
                </h2>
              </div>
              <div
                className="stage"
                onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
                onTouchEnd={(e) => {
                  const dx = e.changedTouches[0].clientX - touch.current;
                  if (Math.abs(dx) > 50) move(dx < 0 ? 1 : -1);
                }}
                onPointerMove={(e) => {
                  const el = e.currentTarget,
                    r = el.getBoundingClientRect();
                  el.style.setProperty(
                    "--yaw",
                    ((e.clientX - r.left) / r.width - 0.5) * 32 + "deg",
                  );
                  el.style.setProperty(
                    "--pitch",
                    (0.5 - (e.clientY - r.top) / r.height) * 20 + "deg",
                  );
                }}
                onPointerLeave={(e) => {
                  e.currentTarget.style.removeProperty("--yaw");
                  e.currentTarget.style.removeProperty("--pitch");
                }}
              >
                <button
                  className="tilt"
                  key={active}
                  onClick={() => openProduct(active)}
                >
                  <Garment index={active} tone={tones[active]} />
                </button>
              </div>
              <div className="description" aria-live="polite">
                <h3>{current.name}</h3>
                <p>{price(current.price)}</p>
                {swatches(active)}
                <button className="under" onClick={() => openProduct(active)}>
                  Shop now <ArrowUpRight />
                </button>
              </div>
              <div className="track">
                <button aria-label="Previous product" onClick={() => move(-1)}>
                  <ArrowLeft />
                </button>
                {[0, 1, 2, 3].map((i) => (
                  <button
                    key={i}
                    aria-label={collection[i].name}
                    aria-pressed={i === active}
                    onClick={() => setActive(i)}
                  />
                ))}
                <button aria-label="Next product" onClick={() => move(1)}>
                  <ArrowRight />
                </button>
              </div>
            </section>
            <section id="collections" className="split">
              {["Men", "Women"].map((g) => (
                <button
                  key={g}
                  onClick={() =>
                    standalone
                      ? setPanel(g)
                      : router.push("/products?gender=" + g.toLowerCase())
                  }
                >
                  <img loading="eager" src={photo(g.toLowerCase())} alt="" />
                  <span>
                    {g} <ArrowUpRight />
                  </span>
                </button>
              ))}
            </section>
            <section className="arrivals" id="arrivals">
              <div>
                <h2>New arrivals</h2>
                <button
                  className="under"
                  onClick={() => {
                    search("");
                    if (standalone) setPanel("All products");
                    else router.push("/products");
                  }}
                >
                  View all <ArrowUpRight />
                </button>
              </div>
              <div className="rack">
                {[1, 0, 2, 3].map((i) => (
                  <article key={i}>
                    <button onClick={() => openProduct(i)}>
                      <Garment index={i} tone={tones[i]} />
                    </button>
                    {swatches(i)}
                    <button onClick={() => openProduct(i)}>
                      {collection[i].name}
                      <br />
                      {price(collection[i].price)}
                    </button>
                  </article>
                ))}
              </div>
            </section>
            <section id="off" className="off">
              <img
                loading="eager"
                src={photo("off")}
                alt="Off Duty collection in black"
              />
              <div>
                <h2>
                  Off
                  <br />
                  Duty
                </h2>
                <button
                  className="under"
                  onClick={() =>
                    standalone
                      ? setPanel("Off Duty")
                      : router.push("/products?edit=off")
                  }
                >
                  Explore collection <ArrowUpRight />
                </button>
              </div>
            </section>
            <section className="split look">
              <div>
                <img
                  loading="eager"
                  src={photo("look")}
                  alt="Boxy tee styled with cargo pants"
                />
                {[1, 4].map((i) => (
                  <button
                    className="hotspot"
                    key={i}
                    aria-label={"Shop " + collection[i].name}
                    onClick={() => openProduct(i)}
                  />
                ))}
              </div>
              <div>
                <h2>Shop the look</h2>
                {row(1)}
                {row(4)}
                <button
                  className="blackBtn"
                  onClick={() => {
                    setSize("");
                    setPanel("Shop the look");
                  }}
                >
                  Add look to bag
                </button>
              </div>
            </section>
            <section className="split story" id="about">
              <div>
                <small>About StyleHub</small>
                <h2>What we do</h2>
                <p>
                  We put together streetwear for everyday life. A boxy tee,
                  roomy cargos and a jacket that works with both. Start with one
                  piece, try a different colour and see how the whole look comes
                  together.
                </p>
                {help.map(([q, a], i) => (
                  <details key={q}>
                    <summary>{q}</summary>
                    <p>
                      {a}{" "}
                      {i === 2 && !standalone && (
                        <Link className="under" href="/orders">
                          My orders
                        </Link>
                      )}
                    </p>
                  </details>
                ))}
              </div>
              <img
                loading="eager"
                src={photo("fabric")}
                alt="Close-up of the utility pocket and stitching"
              />
            </section>
          </>
        )}
        <footer>
          <a className="logo" href={shop ? "/" : "#top"}>
            STYLEHUB
          </a>
          <nav>{nav}</nav>
          <a href={shop ? "/#about" : "#about"}>Shopping help</a>
          <a href="#top">Back to top ↑</a>
        </footer>
        <dialog
          ref={dialog}
          aria-label={panel || "Shop"}
          onCancel={() => setPanel("")}
          onClick={(e) => {
            if (
              e.target === dialog.current &&
              e.clientX < dialog.current.getBoundingClientRect().left
            )
              setPanel("");
          }}
        >
          <div className="panelTitle">
            <h2>{panel === "Product" ? selected.name : panel}</h2>
            <button aria-label="Close" onClick={() => setPanel("")}>
              <X />
            </button>
          </div>
          {panel === "Menu" ? (
            <nav onClick={() => setPanel("")}>{nav}</nav>
          ) : panel === "Bag" ? (
            <>
              {!bag.length && <p>Your bag is empty.</p>}
              {bag.map(({ index: i, tone, size }, j) => (
                <div key={j} className="dropRow">
                  <Garment index={i} tone={tone} />
                  <span>
                    {collection[i].name}
                    <br />
                    {tone} · {size} · {price(collection[i].price)}
                  </span>
                  <button
                    aria-label="Remove"
                    onClick={() => setBag(bag.filter((_, k) => k !== j))}
                  >
                    <X />
                  </button>
                </div>
              ))}
              <p>
                Subtotal{" "}
                {price(bag.reduce((n, l) => n + collection[l.index].price, 0))}
              </p>
              <p>Preview bag · Sample items cannot be ordered.</p>
              <button className="blackBtn" onClick={() => setPanel("")}>
                Continue browsing
              </button>
            </>
          ) : panel === "Product" || panel === "Shop the look" ? (
            <>
              {panel === "Product" ? (
                <>
                  <Garment index={chosen} tone={tones[chosen]} />
                  <p>
                    {price(selected.price)} · {tones[chosen]}
                  </p>
                  {swatches(chosen)}
                </>
              ) : (
                <>
                  {row(1)}
                  {row(4)}
                </>
              )}
              <p>
                {panel === "Product"
                  ? "Select size"
                  : "Select a size for both pieces"}
              </p>
              <div className="sizes">
                {["S", "M", "L", "XL"].map((s) => (
                  <button
                    key={s}
                    aria-pressed={size === s}
                    onClick={() => setSize(s)}
                  >
                    {s}
                  </button>
                ))}
              </div>
              <button
                className="blackBtn"
                disabled={!size}
                onClick={() => {
                  setBag([
                    ...bag,
                    ...(panel === "Product" ? [chosen] : [1, 4]).map(
                      (index) => ({
                        index,
                        tone: tones[index],
                        size,
                      }),
                    ),
                  ]);
                  setPanel("Bag");
                }}
              >
                Add to preview bag
              </button>
              {panel === "Product" && (
                <button
                  className="under"
                  onClick={() =>
                    save(
                      saved.includes(chosen)
                        ? saved.filter((i) => i !== chosen)
                        : [...saved, chosen],
                    )
                  }
                >
                  {saved.includes(chosen)
                    ? "Remove from saved"
                    : "Save to wishlist"}
                </button>
              )}
            </>
          ) : (
            <>
              {panel === "Search" && (
                <input
                  type="search"
                  aria-label="Find a piece"
                  placeholder="Search the collection"
                  value={query}
                  onChange={(e) => search(e.target.value)}
                />
              )}
              {list.map(row)}
              {!list.length && (
                <p>
                  {panel === "Saved"
                    ? "No saved pieces yet."
                    : "No matches. Try cargo or tee."}
                </p>
              )}
              {!standalone && panel === "All products" && (
                <Link className="under" href="/products">
                  Browse store catalogue <ArrowUpRight />
                </Link>
              )}
            </>
          )}
        </dialog>
      </main>
    </>
  );
}
