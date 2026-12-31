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
 vec3 color=mix(cloth(outsideBack,uvBack),cloth(outsideFront,uvFront),smoothstep(-.18,.18,facing));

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
      : prefix === "shirt-"
        ? [187 / 370, 125 / 406, 370 / 4, 406 / 4]
        : [0, 0, 0, 0],
  );
  const magnification = gl.getUniformLocation(program, "magnification");
  gl.enable(gl.DEPTH_TEST);
  const { vertices, indices } = garmentMesh(prefix);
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
        Math.min(h, w / (prefix === "trousers-" ? 0.37 : prefix ? 0.83 : 0.96));
      gl.uniform2f(scale, (zoom * size) / w, (zoom * size) / h);
      gl.uniform2f(pivot, x, y);
      gl.uniform1f(magnification, zoom);
      gl.uniform2f(rotation, Math.cos(angle), Math.sin(angle));
      gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
    },
  };
}
