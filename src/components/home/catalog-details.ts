import { collection, type Tone } from "./collection";
// Position in garment heights relative to centre, then camera magnification.
type Detail = [string, string, string, number, number, number];
const neck: Detail = [
  "Neck",
  "Crew neck",
  "A narrow band traces the round neckline.",
  0,
  0.42,
  2.5,
];
const hem: Detail = [
  "Hem",
  "Straight hem",
  "A straight lower edge keeps the silhouette boxy.",
  0.12,
  -0.412,
  2.3,
];
const zip: Detail = [
  "Zip",
  "Front zip",
  "The zip follows the centre line from collar to hem.",
  0,
  0.07,
  2.6,
];
const studies: Record<string, Detail[]> = {
  tee: [
    neck,
    [
      "Shoulder",
      "Dropped shoulder",
      "The shoulder seam sits low on the upper arm.",
      0.255,
      0.22,
      2,
    ],
    hem,
  ],
  classic: [
    neck,
    [
      "Sleeve",
      "Relaxed sleeve",
      "A wide sleeve opening leaves room through the upper arm.",
      0.32,
      0.02,
      2.3,
    ],
    hem,
  ],
  crew: [
    neck,
    [
      "Sleeve",
      "Full sleeve",
      "A generous sleeve tapers toward the wrist.",
      0.34,
      -0.1,
      2,
    ],
    [
      "Hem",
      "Ribbed band",
      "A ribbed band gathers the fabric at the waist.",
      0,
      -0.39,
      2.4,
    ],
  ],
  hoodie: [
    [
      "Hood",
      "Drawstring hood",
      "Two cords adjust the opening around the face.",
      0.09,
      0.356,
      2.2,
    ],
    zip,
    [
      "Pocket",
      "Split pocket",
      "Angled openings sit on either side of the zip.",
      0.14,
      -0.22,
      2.2,
    ],
  ],
  jacket: [
    [
      "Collar",
      "Point collar",
      "The collar points frame the top of the zip.",
      0.093,
      0.338,
      2.5,
    ],
    zip,
    [
      "Pocket",
      "Patch pocket",
      "A square pocket sits high on the chest.",
      0.15,
      0.078,
      2.5,
    ],
  ],
  shell: [
    [
      "Collar",
      "Stand collar",
      "A high collar rises above the shoulder line.",
      0.044,
      0.36,
      2.4,
    ],
    zip,
    [
      "Pocket",
      "Flap pocket",
      "A broad flap covers the pocket opening.",
      0.158,
      -0.1,
      2.4,
    ],
  ],
  pants: [
    [
      "Waist",
      "Mid rise",
      "The legs fall straight from the waistband.",
      0.06,
      0.42,
      2.3,
    ],
    [
      "Pocket",
      "Cargo pocket",
      "A flap lies flat against the outside of the leg.",
      0.21,
      0.135,
      2.8,
    ],
    [
      "Leg",
      "Wide leg",
      "The cut stays generous down to the hem.",
      0.115,
      -0.408,
      2.2,
    ],
  ],
  polo: [
    [
      "Collar",
      "Open collar",
      "A short open neckline sits between two soft collar points.",
      0,
      0.29,
      2.5,
    ],
    [
      "Knit",
      "Textured knit",
      "A fine knit gives the body a soft drape.",
      0.12,
      0,
      2.4,
    ],
    ["Hem", "Knit band", "A narrow band finishes the waist.", 0, -0.392, 2.5],
  ],
  cap: [
    [
      "Crown",
      "Low crown",
      "Shaped panels meet at the top of the crown.",
      0.02,
      0.21,
      2.1,
    ],
    [
      "Peak",
      "Curved peak",
      "A shallow curve frames the face.",
      -0.11,
      -0.18,
      2.4,
    ],
  ],
  dress: [
    [
      "Neck",
      "Draped neckline",
      "Soft folds curve across the front of the bodice.",
      0,
      0.32,
      2.7,
    ],
    [
      "Waist",
      "Fitted waist",
      "The bodice narrows where the skirt begins.",
      0.03,
      0.19,
      2.8,
    ],
    [
      "Skirt",
      "Full skirt",
      "Long folds open out towards the hem.",
      0.084,
      -0.33,
      2,
    ],
  ],
  skirt: [
    ["Waist", "High waist", "A smooth band defines the waist.", 0, 0.418, 2.6],
    [
      "Cut",
      "Bias cut",
      "The fabric follows the hip before flaring out.",
      0.082,
      0.053,
      2.4,
    ],
    [
      "Hem",
      "Fluid hem",
      "Soft folds fall to a midi length.",
      0.115,
      -0.35,
      2.1,
    ],
  ],
  shirt: [
    [
      "Fabric",
      "Linen",
      "Fine variations give the linen its texture.",
      0.12,
      0,
      1.8,
    ],
    [
      "Stitching",
      "Collar edge",
      "A narrow seam traces the point of the collar.",
      0.082,
      0.33,
      2.4,
    ],
    [
      "Button",
      "Front placket",
      "Tonal buttons run down the centre front.",
      0,
      0.12,
      2.7,
    ],
    [
      "Finish",
      "Curved hem",
      "A narrow edge follows the curve of the hem.",
      0.088,
      -0.409,
      2.4,
    ],
  ],
};
export function singleView(index: number, tone: Tone) {
  const { id, name } = collection[index];
  const asset = id === "classic" && tone !== "Red" ? tone.toLowerCase() : id;
  const notes = studies[id];
  return {
    index,
    label: name,
    prefix: "single:" + asset,
    frames: 1,
    details: notes.map((row) => row.slice(0, 3) as string[]),
    targets: notes.map((row) => row.slice(3) as number[]),
  };
}
