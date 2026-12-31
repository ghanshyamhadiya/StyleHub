"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { ArrowUpRight, Heart, Minus, Plus, Search, X } from "lucide-react";
import {
  collection,
  colors,
  edits,
  productUrl,
  sizes,
  price,
  type Tone,
} from "./collection";
import Garment from "./Garment";
import "./catalog.css";

type Props = {
  product: number;
  edit: string;
  initialSearch: string;
  tones: Tone[];
  previewColor: (tone: Tone) => void;
  swatches: (i: number) => ReactNode;
  saved: number[];
  toggle: (i: number) => void;
  add: (i: number, size: string) => void;
};
const groups = ["All", "Tops", "Bottoms", "Layers", "Accessories"];
const all = [5, 0, 6, 1, 4, 2, 8, 3, 7];

export default function Catalog({
  product,
  edit,
  initialSearch,
  tones,
  swatches,
  previewColor,
  saved,
  toggle,
  add,
}: Props) {
  const [group, filter] = useState("All");
  const [sort, order] = useState("");
  const [color, tint] = useState("");
  const [term, search] = useState(initialSearch);
  const [size, pick] = useState("");
  const [zoom, magnify] = useState(false);
  const [guide, showGuide] = useState(false);
  const [range, limit] = useState(0);
  const item = collection[product];
  function heart(i: number) {
    const active = saved.includes(i);
    return (
      <button
        className="wish"
        aria-label={"Save " + collection[i].name}
        aria-pressed={active}
        onClick={() => toggle(i)}
      >
        <Heart fill={active ? "currentColor" : "none"} />
      </button>
    );
  }
  function grid(indices: number[]) {
    return (
      <div className="pieces">
        {indices.map((i) => {
          const piece = collection[i],
            href = productUrl(i, tones[i]);
          return (
            <article key={piece.id}>
              {heart(i)}
              <Link href={href} className="cutout">
                <Garment index={i} tone={tones[i]} />
              </Link>
              <div className="caption">
                <Link href={href}>{piece.name}</Link>
                <span>{price(piece.price)}</span>
              </div>
              {swatches(i)}
            </article>
          );
        })}
      </div>
    );
  }
  if (!item) {
    const selection = Object.hasOwn(edits, edit) ? edits[edit] : all;
    const shown = selection.filter((i) => {
      const p = collection[i];
      return (
        (group === "All" || group === p.group) &&
        (!range || p.price <= range) &&
        (!color || p.tones.includes(color as Tone)) &&
        p.name.toLowerCase().includes(term.trim().toLowerCase())
      );
    });
    if (sort)
      shown.sort(
        (a, b) =>
          (collection[a].price - collection[b].price) *
          (sort === "low" ? 1 : -1),
      );
    const reset = () => {
      filter("All");
      order("");
      tint("");
      limit(0);
      search("");
    };
    return (
      <section className="catalogue">
        <div className="collectionIntro">
          <small>StyleHub &nbsp; / &nbsp; Collection 01</small>
          <h1>
            {selection === all
              ? "Shop all"
              : edit === "off"
                ? "Off Duty"
                : edit}
          </h1>
          <span>
            {shown.length} {shown.length === 1 ? "piece" : "pieces"}
          </span>
        </div>
        <div className="browseBar">
          <div>
            {groups
              .filter(
                (g) =>
                  g === "All" ||
                  selection.some((i) => collection[i].group === g),
              )
              .map((g) => (
                <button
                  key={g}
                  aria-pressed={group === g}
                  onClick={() => filter(g)}
                >
                  {g}
                </button>
              ))}
          </div>
          <div>
            <label>
              <Search />
              <input
                value={term}
                type="search"
                placeholder="Search"
                aria-label="Search collection"
                onChange={(e) => search(e.target.value)}
              />
            </label>
            <select
              aria-label="Colour"
              value={color}
              onChange={(e) => {
                tint(e.target.value);
                if (e.target.value) previewColor(e.target.value as Tone);
              }}
            >
              <option value="">Colour</option>
              {Object.keys(colors).map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <select
              aria-label="Price"
              value={range}
              onChange={(e) => limit(Number(e.target.value))}
            >
              <option value={0}>Price</option>
              {[1500, 2000, 2500].map((n) => (
                <option key={n} value={n}>
                  Up to {price(n)}
                </option>
              ))}
            </select>
            <select
              aria-label="Sort"
              value={sort}
              onChange={(e) => order(e.target.value)}
            >
              <option value="">Featured</option>
              <option value="low">Price ↑</option>
              <option value="high">Price ↓</option>
            </select>
          </div>
        </div>
        {(term ||
          color ||
          range > 0 ||
          group !== "All" ||
          selection !== all) && (
          <div className="resetLine">
            <button onClick={reset}>
              Clear filters <X />
            </button>
            {selection !== all && (
              <Link href="/products">
                Shop all <ArrowUpRight />
              </Link>
            )}
          </div>
        )}
        {shown.length ? (
          grid(shown)
        ) : (
          <p className="empty">No pieces match those filters.</p>
        )}
      </section>
    );
  }
  const pants = item.group === "Bottoms",
    cap = item.id === "cap";
  const related = all
    .filter((i) => i !== product)
    .sort(
      (a, b) =>
        Number(collection[b].id === item.pairing) -
        Number(collection[a].id === item.pairing),
    )
    .slice(0, 3);
  return (
    <div className="catalogue">
      <div className="crumb">
        <Link href="/products">Shop all</Link> / {item.name}
      </div>
      <section className="detailSheet">
        <button
          className="focusPiece"
          aria-label={zoom ? "Zoom out" : "Zoom in"}
          aria-pressed={zoom}
          onClick={() => magnify(!zoom)}
          onPointerMove={(e) => {
            const el = e.currentTarget,
              r = el.getBoundingClientRect(),
              x = (e.clientX - r.left) / r.width,
              y = (e.clientY - r.top) / r.height;
            el.style.setProperty("--focus", x * 100 + "% " + y * 100 + "%");
            el.style.setProperty("--angle", (x - 0.5) * 20 + "deg");
          }}
          onPointerLeave={(e) => {
            e.currentTarget.style.removeProperty("--angle");
            e.currentTarget.style.removeProperty("--focus");
          }}
        >
          <Garment index={product} tone={tones[product]} />
          <span>
            {zoom ? <Minus /> : <Plus />} {zoom ? "Zoom out" : "Zoom in"}
          </span>
        </button>
        <div className="specs">
          <small>01 &nbsp; / &nbsp; {item.group}</small>
          <h1>{item.name}</h1>
          <p className="piecePrice">{price(item.price)}</p>
          <p>{item.description}</p>
          <strong aria-live="polite">Colour · {tones[product]}</strong>
          {swatches(product)}
          {!cap && (
            <>
              <div className="caption">
                <strong>Size</strong>
                <button
                  className="under"
                  aria-expanded={guide}
                  onClick={() => showGuide(!guide)}
                >
                  Size guide
                </button>
              </div>
              {guide && (
                <p className="guide">
                  Measure around your{" "}
                  {pants ? "natural waist" : "chest at its widest point"}.
                  Approximate body measurements in cm.
                  <br />
                  {pants
                    ? "S 71–76 · M 77–82 · L 83–88 · XL 89–94"
                    : "S 86–91 · M 92–97 · L 98–103 · XL 104–109"}
                </p>
              )}
              <div className="sizes">
                {sizes.map((s) => (
                  <button
                    key={s}
                    aria-pressed={s === size}
                    onClick={() => pick(s)}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </>
          )}
          <div className="buy">
            <button
              className="blackBtn"
              disabled={!size && !cap}
              onClick={() => add(product, cap ? "One size" : size)}
            >
              {size || cap ? "Add to preview bag" : "Select a size"}
              <ArrowUpRight />
            </button>
            {heart(product)}
          </div>
          <details>
            <summary>Fit & styling</summary>
            <p>
              {item.fit}. Pair with the {collection[related[0]].name}.
            </p>
          </details>
          <details>
            <summary>Delivery & returns</summary>
            <p>
              This preview collection is for trying colours and sizes. Checkout,
              shipping and returns are unavailable for these samples.
            </p>
          </details>
        </div>
      </section>
      <div className="pair">
        <h2>Wear it with</h2>
        <Link className="under" href="/products">
          View all <ArrowUpRight />
        </Link>
      </div>
      {grid(related)}
    </div>
  );
}
