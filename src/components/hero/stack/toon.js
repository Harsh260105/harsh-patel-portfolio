import * as THREE from "three";

/*
  Tiny toon kit. Every moving piece of the machine is described as a list of
  solids and baked into two geometries: one filled (vertex colours) and one ink
  hull. So a whole module costs two draw calls, and the entire scene shares
  exactly two materials.
*/

export const C = {
  ink: "#121212",
  lime: "#C6F24E",
  cobalt: "#3654FF",
  tangerine: "#FF6B2C",
  cream: "#FFFDF6",
  skeleton: "#D9D7CE",
};

/* ---------- materials ---------- */

// Hard light bands. Colours are raw sRGB, so a lit face is the exact palette hex.
export const makeFillMaterial = () =>
  new THREE.ShaderMaterial({
    vertexShader: /* glsl */ `
      attribute vec4 tint;
      varying vec4 vTint;
      varying vec3 vN;
      void main() {
        vTint = tint;
        vN = mat3(modelMatrix) * normal;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      varying vec4 vTint;
      varying vec3 vN;
      void main() {
        float l = dot(normalize(vN), normalize(vec3(0.34, 0.8, 0.52)));
        vec3 c = vTint.rgb;
        if (vTint.a > 0.5) {
          if (l > 0.74) c = mix(c, vec3(1.0), 0.26);
          else if (l < 0.08) c *= 0.66;
          else if (l < 0.36) c *= 0.82;
        }
        gl_FragColor = vec4(c, 1.0);
      }`,
  });

// Inverted hull, pushed out in screen space so line weight is constant in pixels.
export const makeInkMaterial = () =>
  new THREE.ShaderMaterial({
    side: THREE.BackSide,
    uniforms: { uPx: { value: 0.01 } }, // line width as a fraction of half the canvas height
    vertexShader: /* glsl */ `
      attribute float weight;
      uniform float uPx;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vec2 n = (normalMatrix * normal).xy;
        n /= max(1.0, length(n) / 1.5);
        vec4 clip = projectionMatrix * mv;
        mv.xy += n * weight * uPx * clip.w / projectionMatrix[1][1];
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      void main() { gl_FragColor = vec4(0.0706, 0.0706, 0.0706, 1.0); }`,
  });

/* ---------- baking ---------- */

const m4 = new THREE.Matrix4();
const quat = new THREE.Quaternion();
const euler = new THREE.Euler();
const pos = new THREE.Vector3();
const scl = new THREE.Vector3();
const tmp = new THREE.Color();

// One mitred normal per corner, so hard-edged solids get an unbroken outline.
const hullNormals = (geo) => {
  const p = geo.attributes.position;
  const n = geo.attributes.normal;
  const corners = new Map();
  const keys = new Array(p.count);
  for (let i = 0; i < p.count; i++) {
    const key = `${Math.round(p.getX(i) * 2e3)},${Math.round(p.getY(i) * 2e3)},${Math.round(p.getZ(i) * 2e3)}`;
    keys[i] = key;
    const v = [n.getX(i), n.getY(i), n.getZ(i)];
    const list = corners.get(key);
    if (!list) corners.set(key, [v]);
    else if (!list.some((o) => o[0] * v[0] + o[1] * v[1] + o[2] * v[2] > 0.99)) list.push(v);
  }
  corners.forEach((list, key) => {
    const s = list.reduce((a, v) => [a[0] + v[0], a[1] + v[1], a[2] + v[2]], [0, 0, 0]);
    const avg = list.reduce((a, v) => a + s[0] * v[0] + s[1] * v[1] + s[2] * v[2], 0) / list.length;
    const k = 1 / Math.max(avg, 0.3);
    corners.set(key, [s[0] * k, s[1] * k, s[2] * k]);
  });
  const out = new Float32Array(p.count * 3);
  keys.forEach((key, i) => out.set(corners.get(key), i * 3));
  return out;
};

const join = (chunks, size) => {
  const out = new Float32Array(chunks.reduce((a, c) => a + c.length, 0));
  let o = 0;
  chunks.forEach((c) => {
    out.set(c, o);
    o += c.length;
  });
  return new THREE.BufferAttribute(out, size);
};

/**
 * solids: [{ geo, color, at, rot, scale, line = 1, flat = false }]
 * `line` is relative outline weight (0 = none); `flat` skips shading.
 */
export const bake = (solids) => {
  const fill = { p: [], n: [], c: [] };
  const ink = { p: [], n: [], w: [] };

  solids.forEach(({ geo, color, at = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1], line = 1, flat = false }) => {
    const g = geo.index ? geo.toNonIndexed() : geo.clone();
    m4.compose(pos.set(...at), quat.setFromEuler(euler.set(...rot)), scl.set(...scale));
    g.applyMatrix4(m4);
    const count = g.attributes.position.count;
    // Skip colour management: the shader writes these values straight out.
    tmp.setStyle(color, THREE.LinearSRGBColorSpace);
    const c = new Float32Array(count * 4);
    for (let i = 0; i < count; i++) c.set([tmp.r, tmp.g, tmp.b, flat ? 0 : 1], i * 4);
    fill.p.push(g.attributes.position.array);
    fill.n.push(g.attributes.normal.array);
    fill.c.push(c);
    if (line) {
      ink.p.push(g.attributes.position.array);
      ink.n.push(hullNormals(g));
      ink.w.push(new Float32Array(count).fill(line));
    }
    geo.dispose();
    g.dispose();
  });

  const f = new THREE.BufferGeometry();
  f.setAttribute("position", join(fill.p, 3));
  f.setAttribute("normal", join(fill.n, 3));
  f.setAttribute("tint", join(fill.c, 4));
  let k = null;
  if (ink.p.length) {
    k = new THREE.BufferGeometry();
    k.setAttribute("position", join(ink.p, 3));
    k.setAttribute("normal", join(ink.n, 3));
    k.setAttribute("weight", join(ink.w, 1));
  }
  return { fill: f, ink: k };
};
