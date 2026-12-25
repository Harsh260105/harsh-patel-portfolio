import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { C, bake } from "./toon";

/* Shape vocabulary for the machine. Everything is built here, in code. */

const box = (w, h, d, r = 0.1) =>
  r ? new RoundedBoxGeometry(w, h, d, 3, r) : new THREE.BoxGeometry(w, h, d);
const disc = (r, h, seg = 28) => new THREE.CylinderGeometry(r, r, h, seg);
const FACE = [Math.PI / 2, 0, 0]; // lay a disc against a +z face

const polygon = (points) => {
  const s = new THREE.Shape();
  points.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  s.closePath();
  return s;
};

const extrude = (shape, depth) => {
  const g = new THREE.ExtrudeGeometry(shape, { depth, curveSegments: 10, bevelEnabled: false });
  g.translate(0, 0, -depth / 2);
  return g;
};

const gearShape = (r, teeth, hole) => {
  const step = (Math.PI * 2) / teeth;
  const pts = [];
  for (let i = 0; i < teeth; i++) {
    [
      [0, r],
      [0.42, r],
      [0.54, r * 0.76],
      [0.88, r * 0.76],
    ].forEach(([f, rad]) => pts.push([Math.cos((i + f) * step) * rad, Math.sin((i + f) * step) * rad]));
  }
  const s = polygon(pts);
  const h = new THREE.Path();
  h.absarc(0, 0, hole, 0, Math.PI * 2, true);
  s.holes.push(h);
  return s;
};

// Tip at the origin, so positioning the group positions the tip.
const cursorShape = () =>
  polygon([
    [0, 0],
    [0, -1.0],
    [0.24, -0.78],
    [0.4, -1.16],
    [0.6, -1.07],
    [0.44, -0.7],
    [0.74, -0.68],
  ]);

const checkShape = () =>
  polygon([
    [-0.2, 0.02],
    [-0.11, 0.11],
    [-0.04, 0.03],
    [0.14, 0.21],
    [0.22, 0.12],
    [-0.04, -0.15],
  ]);

const hillShape = (w, h) => {
  const s = new THREE.Shape();
  s.moveTo(-w / 2, 0);
  s.lineTo(w / 2, 0);
  s.lineTo(w / 2, h * 0.45);
  s.quadraticCurveTo(w * 0.22, h * 1.25, -w * 0.05, h * 0.5);
  s.quadraticCurveTo(-w * 0.25, h * 0.1, -w / 2, h * 0.75);
  s.closePath();
  return s;
};

export const DIM = {
  plinthTop: 0.4,
  win: { w: 4.3, h: 3.1, y: 2.45, z: 0.3 },
  headTop: 3.65,
  db: { r: 1.4, h: 0.84, gap: 0 },
  track: 1.17, // centre height of the request capsule
};

/** Text lines on the page: [x of left edge, y, width]. Shared by placeholder and content. */
export const LINES = [
  [0.15, 0.62, 1.7],
  [0.15, 0.26, 1.45],
  [0.15, -0.1, 1.6],
];
export const PICTURE = [-1.02, 0.08];
export const BUTTON = [1.0, -0.85];

// Thin ink footprints: the hull is hidden where a solid sits on another, so draw the contact line.
const footBox = (w, d, at) => ({ geo: box(w + 0.09, 0.05, d + 0.09, 0), color: C.ink, at, line: 0, flat: true });
const footDisc = (r, at, h = 0.05) => ({ geo: disc(r + 0.05, h, 48), color: C.ink, at, line: 0, flat: true });

const plinth = (w) =>
  bake([
    { geo: box(w, 0.8, 3.2, 0.18), color: C.cobalt },
    // hard offset "sticker" shadow
    { geo: box(w, 0.02, 3.2, 0), color: C.ink, at: [0.32, -0.42, 0.36], line: 0, flat: true },
  ]);

const track = (len, x) =>
  bake([
    { geo: box(len, 0.44, 0.86, 0.06), color: C.cream, at: [x, 0.62, 0] },
    footBox(len, 0.86, [x, 0.42, 0]),
    { geo: box(len - 0.1, 0.02, 0.34, 0), color: C.ink, at: [x, 0.85, 0], line: 0, flat: true },
  ]);

// Unit bar with its pivot on the left edge, so scale.x is its length.
const bar = (h, color) => {
  const g = new THREE.BoxGeometry(1, h, 0.04);
  g.translate(0.5, 0, 0);
  return bake([{ geo: g, color, line: 0, flat: true }]);
};

export const buildParts = () => {
  const { w, h } = DIM.win;
  const { r, h: dh } = DIM.db;
  const check = { geo: null, color: C.ink, scale: [1.35, 1.35, 1], line: 0, flat: true };

  return {
    plinthUi: plinth(4.7),
    plinthApi: plinth(3.6),
    plinthDb: plinth(3.6),
    trackUi: track(0.6, 2.05),
    trackApi: track(3.5, 0),
    trackDb: track(0.7, -1.45),

    /* --- front: browser window --- */
    winStand: bake([
      { geo: box(1.3, 0.7, 0.7, 0.1), color: C.cream, at: [0, 0.62, -0.1] },
      { geo: box(2.3, 0.18, 1.5, 0.08), color: C.cream, at: [0, 0.48, 0] },
      footBox(2.3, 1.5, [0, 0.41, 0]),
      footBox(1.3, 0.7, [0, 0.57, -0.1]),
    ]),
    winShell: bake([{ geo: box(w, h, 0.3, 0.14), color: C.ink, at: [0, 0, -0.18] }]),
    winPanel: bake([
      { geo: box(w, h, 0.26, 0.12), color: C.cream },
      { geo: box(w, 0.56, 0.34, 0.12), color: C.lime, at: [0, h / 2 - 0.28, 0.02] },
      ...[C.tangerine, C.cream, C.cobalt].map((color, i) => ({
        geo: disc(0.105, 0.06, 20),
        color,
        at: [-w / 2 + 0.34 + i * 0.32, h / 2 - 0.28, 0.24],
        rot: FACE,
        line: 0.7,
        flat: true,
      })),
      { geo: box(2.35, 0.26, 0.06, 0.03), color: C.cream, at: [0.65, h / 2 - 0.28, 0.24], line: 0.7, flat: true },
    ]),
    // loading placeholders that the response replaces
    skeleton: bake([
      { geo: box(1.66, 1.5, 0.03, 0), color: C.skeleton, at: [...PICTURE, 0.16], line: 0, flat: true },
      ...LINES.map(([x, y, len]) => ({
        geo: box(len, 0.2, 0.03, 0),
        color: C.skeleton,
        at: [x + len / 2, y, 0.16],
        line: 0,
        flat: true,
      })),
    ]),
    picture: bake([
      { geo: box(1.66, 1.5, 0.08, 0.03), color: C.cobalt, line: 0.85, flat: true },
      { geo: disc(0.27, 0.05), color: C.tangerine, at: [0.34, 0.32, 0.11], rot: FACE, line: 0.7, flat: true },
      { geo: extrude(hillShape(1.58, 0.72), 0.04), color: C.lime, at: [0, -0.71, 0.12], line: 0.7, flat: true },
    ]),
    bar: bar(0.2, C.ink),
    progress: bar(0.1, C.tangerine),
    button: bake([{ geo: box(1.7, 0.54, 0.26, 0.12), color: C.cobalt, line: 0.9 }]),
    cursor: bake([{ geo: extrude(cursorShape(), 0.14), color: C.tangerine }]),
    ring: bake([{ geo: new THREE.RingGeometry(0.86, 1, 36), color: C.ink, line: 0, flat: true }]),

    /* --- middle: the API clerk --- */
    apiBack: bake([
      { geo: box(2.0, 2.1, 0.6, 0.12), color: C.tangerine, at: [0, 1.4, -0.86] },
      footBox(2.0, 0.6, [0, 0.42, -0.86]),
      ...[1.05, 1.4, 1.75].map((y) => ({
        geo: box(1.2, 0.09, 0.04, 0),
        color: C.ink,
        at: [0, y, -0.54],
        line: 0,
        flat: true,
      })),
    ]),
    apiHead: bake([
      { geo: box(2.5, 1.5, 2.0, 0.26), color: C.tangerine, at: [0, 2.9, -0.1] },
      { geo: box(1.96, 0.94, 0.12, 0.05), color: C.cream, at: [0, 2.94, 0.93], line: 0.9 },
      // collar the stamp slides through
      { geo: disc(0.42, 0.18), color: C.cream, at: [0, 2.12, 0] },
    ]),
    eye: bake([
      { geo: disc(0.17, 0.05, 24), color: C.ink, rot: FACE, scale: [1, 1.25, 1], line: 0, flat: true },
      { geo: disc(0.055, 0.03, 14), color: C.cream, at: [0.05, 0.08, 0.04], rot: FACE, line: 0, flat: true },
    ]),
    mouth: bake([
      {
        geo: new THREE.TorusGeometry(0.15, 0.036, 8, 18, Math.PI),
        color: C.ink,
        rot: [0, 0, Math.PI],
        line: 0,
        flat: true,
      },
    ]),
    gear: bake([
      { geo: extrude(gearShape(0.72, 9, 0.2), 0.26), color: C.lime },
      { geo: disc(0.13, 0.42, 18), color: C.ink, rot: FACE, line: 0, flat: true },
    ]),
    stamp: bake([
      { geo: disc(0.17, 1.2, 18), color: C.cream, at: [0, 0.8, 0] },
      { geo: box(0.95, 0.24, 0.8, 0.08), color: C.lime, at: [0, 0.12, 0] },
    ]),

    /* --- back: database --- */
    dbDisc: bake([
      { geo: disc(r, dh, 48), color: C.lime },
      { geo: disc(r + 0.012, 0.24, 48), color: C.ink, at: [0, -0.06, 0], line: 0, flat: true },
      footDisc(r, [0, -dh / 2, 0], 0.12),
    ]),
    dbLight: bake([{ geo: disc(r + 0.03, 0.18, 48), color: C.cream, at: [0, -0.06, 0], line: 0, flat: true }]),
    dbCap: bake([{ geo: disc(r * 0.68, 0.1, 40), color: C.cream, line: 0.8 }, footDisc(r * 0.68, [0, -0.03, 0])]),

    /* --- travellers --- */
    request: bake([
      { geo: new THREE.CapsuleGeometry(0.3, 0.46, 6, 20), color: C.cobalt, rot: [0, 0, Math.PI / 2] },
      { geo: disc(0.315, 0.3, 24), color: C.cream, rot: [0, 0, Math.PI / 2], line: 0.8 },
    ]),
    approved: bake([{ geo: disc(0.35, 0.16, 24), color: C.lime, rot: [0, 0, Math.PI / 2], line: 0.8 }]),
    response: bake([
      { geo: box(0.78, 0.78, 0.78, 0.13), color: C.lime },
      { ...check, geo: extrude(checkShape(), 0.03), at: [0, -0.03, 0.4] },
      { ...check, geo: extrude(checkShape(), 0.03), at: [0, -0.03, -0.4], rot: [0, Math.PI, 0] },
    ]),
  };
};

/** Flat text label on a transparent canvas texture, in the site's display font. */
export const makeLabel = (text, color) => {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 96;
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const draw = () => {
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, 256, 96);
    ctx.font = "76px Anton, Impact, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = color;
    ctx.fillText(text, 128, 52);
    tex.needsUpdate = true;
  };
  draw();
  document.fonts?.load("76px Anton").then(draw, () => {});
  return tex;
};
