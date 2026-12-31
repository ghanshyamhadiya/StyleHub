// The single-view previews use the cutout's alpha to find the body, sleeves
// and legs at each height. Depth is estimated, not a measurement of fit.
export function catalogMesh(image: HTMLImageElement, id: string) {
  const rows = 144,
    cols = 128;
  const canvas = document.createElement("canvas");
  canvas.width = cols + 1;
  canvas.height = rows + 1;
  const ctx = canvas.getContext("2d")!;
  ctx.drawImage(image, 0, 0, cols + 1, rows + 1);
  const pixels = ctx.getImageData(0, 0, cols + 1, rows + 1).data;
  const aspect = image.naturalWidth / image.naturalHeight;
  const vertices: number[] = [],
    indices: number[] = [];
  const depth =
    id === "cap" ? 0.31 : id === "dress" || id === "skirt" ? 0.18 : 0.21;
  for (const side of [1, -1]) {
    for (let j = 0; j <= rows; j++) {
      const v = j / rows;
      const solid = (k: number) => pixels[4 * (j * (cols + 1) + k) + 3] > 100;
      let left = 0,
        right = -1;
      for (let k = 0; k <= cols; k++) {
        if (k > right) {
          left = k;
          right = k;
          while (right < cols && solid(right + 1)) right++;
        }
        const u = k / cols;
        const radius = ((right - left) * aspect) / (2 * cols);
        const nx = radius ? (2 * (k - left)) / (right - left) - 1 : 0;
        const nz = Math.sqrt(Math.max(0, 1 - nx * nx));
        const z =
          nz * Math.min(radius, depth) * (1 + 0.045 * Math.sin(u * 42 + v * 3));
        const index = vertices.length / 9;
        vertices.push(
          (u - 0.5) * aspect,
          0.5 - v,
          z * side,
          nx,
          nz * side,
          u,
          v,
          u,
          v,
        );
        if (k && j) {
          const b = index - cols - 1;
          indices.push(b - 1, b, index, index, index - 1, b - 1);
        }
      }
    }
  }
  return {
    vertices: new Float32Array(vertices),
    indices: new Uint16Array(indices),
  };
}
