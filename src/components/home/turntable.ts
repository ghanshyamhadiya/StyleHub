import { catalogMesh } from "./catalog-model";
import { garmentMesh } from "./garment-model";

const vertex = `
attribute vec3 position;
attribute vec2 normal, front, back;
uniform vec2 rotation, scale, pivot;
varying vec2 uvFront,uvBack;
varying float facing, light;
void main(){
 vec2 side=vec2(rotation.x,rotation.y);
 vec2 depth=vec2(-rotation.y,rotation.x);
 float z=dot(position.xz,depth);
 gl_Position=vec4(vec2(dot(position.xz,side),position.y)-pivot, -z,1.); gl_Position.xy*=scale;
 uvFront=front;uvBack=back;
 facing=normal.y;
 light=.85+.17*max(0.,dot(normal,depth*.87-side*.5))+.08*max(0.,dot(normal,side));
}`;
const fragment = `
precision highp float;
uniform vec4 button;
uniform float magnification;
uniform bool singleView, striped;
uniform vec3 lens;
uniform bool detailPass;
uniform sampler2D outsideFront,outsideBack;
varying vec2 uvFront,uvBack;
varying float facing,light;
vec3 cloth(sampler2D tex, vec2 uv){
 vec4 c=texture2D(tex,uv);
 if(c.a<.65) c=texture2D(tex,uv+vec2(.027,0.));
 if(c.a<.65) c=texture2D(tex,uv-vec2(.036,0.));
 if(c.a<.65) c=texture2D(tex,vec2(.36,.45));
 return c.rgb;
}
void main(){
 if(detailPass != (distance(gl_FragCoord.xy,lens.xy)<lens.z))discard;
 vec3 color=mix(cloth(outsideBack,uvBack),cloth(outsideFront,uvFront),smoothstep(-.18,.18,facing));

 if(striped){
   if(texture2D(outsideFront,uvFront).a<.6)discard;
   color=mix(cloth(outsideBack,vec2(1.-uvFront.x,.04+.91*uvFront.y)),texture2D(outsideFront,uvFront).rgb,smoothstep(-.15,.15,facing));
 }
 if(singleView){
   vec4 sampleFront=texture2D(outsideFront,uvFront);
   if(sampleFront.a<.45)discard;
   // Use a plain panel on the unphotographed reverse, without copying front fastenings.
   vec3 panel=cloth(outsideFront,vec2(.41+.045*uvFront.x,.47+.16*uvFront.y));
   color=mix(panel,sampleFront.rgb,smoothstep(-.25,.12,facing));
 }
 // Preserve a woven grain and a raised, cross-stitched rim at close range.
 float closeup=smoothstep(1.4,3.,magnification);
 vec2 weave=uvFront*vec2(1800.,2700.);
 color*=1.+.035*closeup*(cos(weave.x)+sin(weave.y+weave.x*.3));
 vec2 p=(uvFront-button.xy)*button.zw;
 float r=length(p);
 if(facing>.65 && r<1.15 && button.z>0.){
   bool pearl=button.x<.512;
   vec3 base=pearl?vec3(.91,.87,.79):vec3(.255,.161,.105);
   vec3 thread=pearl?vec3(1.,.98,.93):vec3(.53,.38,.28);
   float bevel=smoothstep(.66,.76,r)-smoothstep(.83,1.,r);
   vec3 disc=base*(1.-.13*p.y)+bevel*(.08-.22*p.y)-.17*smoothstep(.88,1.,r);
   disc=mix(disc,base*.28,1.-smoothstep(.112,.16,length(abs(p)-.245)));
   float stitch=max(abs(abs(p.x)-abs(p.y)),max(abs(p.x),abs(p.y))-.2);
   disc=mix(disc,thread,1.-smoothstep(.036,.092,stitch));
   color=mix(color,disc,1.-smoothstep(.94,1.05,r));
 }
 gl_FragColor=vec4(color*light,1.);
}`;

export function makeTurntable(
  canvas: HTMLCanvasElement,
  prefix: string,
  images: HTMLImageElement[],
) {
  const gl = canvas.getContext("webgl", { alpha: true, antialias: true });
  if (!gl) return;
  const program = gl.createProgram()!;
  const buffers: WebGLBuffer[] = [],
    textures: WebGLTexture[] = [];
  function dispose() {
    buffers.forEach((b) => gl!.deleteBuffer(b));
    textures.forEach((t) => gl!.deleteTexture(t));
    gl!.deleteProgram(program);
  }
  for (const [type, src] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    dispose();
    return;
  }
  gl.useProgram(program);
  gl.uniform4fv(
    gl.getUniformLocation(program, "button"),
    prefix === "trousers-"
      ? [125 / 240, 38.7 / 570, 240 / 5, 570 / 5]
      : [0, 0, 0, 0],
  );
  const magnification = gl.getUniformLocation(program, "magnification");
  gl.enable(gl.DEPTH_TEST);
  const single = prefix.startsWith("single:");
  gl.uniform1i(gl.getUniformLocation(program, "singleView"), single ? 1 : 0);
  const striped = prefix === "shirt-";
  gl.uniform1i(gl.getUniformLocation(program, "striped"), striped ? 1 : 0);
  const lens = gl.getUniformLocation(program, "lens"),
    pass = gl.getUniformLocation(program, "detailPass");
  const viewer = canvas.parentElement!;
  const { vertices, indices } =
    single || striped
      ? catalogMesh(images[0], prefix.slice(7))
      : garmentMesh(prefix);
  for (const [target, data] of [
    [gl.ARRAY_BUFFER, vertices],
    [gl.ELEMENT_ARRAY_BUFFER, indices],
  ] as const) {
    const buffer = gl.createBuffer()!;
    buffers.push(buffer);
    gl.bindBuffer(target, buffer);
    gl.bufferData(target, data, gl.STATIC_DRAW);
  }
  let offset = 0;
  for (const name of ["position", "normal", "front", "back"]) {
    const attr = gl.getAttribLocation(program, name),
      size = name === "position" ? 3 : 2;
    gl.enableVertexAttribArray(attr);
    gl.vertexAttribPointer(attr, size, gl.FLOAT, false, 36, offset);
    offset += size * 4;
  }
  images.forEach((image, i) => {
    const texture = gl.createTexture()!;
    textures.push(texture);
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    for (const key of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D, key, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.uniform1i(
      gl.getUniformLocation(program, i ? "outsideBack" : "outsideFront"),
      i,
    );
  });
  const pivot = gl.getUniformLocation(program, "pivot");
  const scale = gl.getUniformLocation(program, "scale"),
    rotation = gl.getUniformLocation(program, "rotation");
  return {
    dispose,
    draw(angle: number, x: number, y: number, zoom: number) {
      const dpr = Math.min(2, window.devicePixelRatio);
      const w = Math.round(canvas.clientWidth * dpr),
        h = Math.round(canvas.clientHeight * dpr);
      if (!w || !h) return;
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, w, h);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const size =
        1.96 *
        Math.min(
          h,
          w /
            (single ? 1 : prefix === "trousers-" ? 0.37 : prefix ? 0.83 : 0.96),
        );

      // Draw the full silhouette and a second, circular viewport of the same mesh.
      const radius =
        Math.min(w * 0.22, h * 0.185, 136 * dpr) * Math.min(1, (zoom - 1) * 2);
      const half = size / 2;
      const limit = (value: number, dimension: number) =>
        Math.sign(value) *
        Math.min(
          Math.abs(value),
          Math.max(0, dimension / 2 - radius - 6 * dpr),
        );
      const dx = limit(x * half, w),
        dy = limit(y * half, h);
      gl.uniform3f(lens, w / 2 + dx, h / 2 + dy, radius);
      gl.uniform2f(rotation, Math.cos(angle), Math.sin(angle));
      for (const detail of radius > 0 ? [false, true] : [false]) {
        const mag = detail ? zoom : 1;
        gl.uniform1i(pass, detail ? 1 : 0);
        gl.uniform2f(scale, (mag * size) / w, (mag * size) / h);
        gl.uniform2f(
          pivot,
          detail ? x - dx / (half * mag) : 0,
          detail ? y - dy / (half * mag) : 0,
        );
        gl.uniform1f(magnification, mag);
        gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
      }
      if (radius > 0) {
        const cx = (w / 2 + dx) / dpr,
          cy = (h / 2 - dy) / dpr;
        const mobile = matchMedia("(max-width:850px)").matches;
        const ax = (mobile ? w / 2 : w * 1.05) / dpr - cx,
          ay = (mobile ? h : h / 2) / dpr - cy;
        const length = Math.hypot(ax, ay);
        const r = radius / dpr;
        const style = viewer.style;
        style.setProperty("--cx", cx + "px");
        style.setProperty("--cy", cy + "px");
        style.setProperty("--r", r + "px");
        style.setProperty("--line", Math.max(0, length - r) + "px");
        style.setProperty("--angle", Math.atan2(ay, ax) + "rad");
        style.setProperty("--lx", cx + (r * ax) / length + "px");
        style.setProperty("--ly", cy + (r * ay) / length + "px");
      }
    },
  };
}
