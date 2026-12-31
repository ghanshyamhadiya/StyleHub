/* eslint-disable @next/next/no-img-element */
import { collection, photo, type Tone } from "./collection";
export default function Garment({
  index,
  tone,
}: {
  index: number;
  tone: Tone;
}) {
  const item = collection[index];
  return (
    <img
      className="garment"
      data-base={item.tones[0]}
      data-tone={
        item.id === "classic"
          ? "Original"
          : tone === item.tones[0]
            ? "Original"
            : tone
      }
      src={photo(
        item.id === "classic" && tone !== "Red" ? tone.toLowerCase() : item.id,
      )}
      alt={tone + " " + item.name}
      draggable={false}
    />
  );
}
