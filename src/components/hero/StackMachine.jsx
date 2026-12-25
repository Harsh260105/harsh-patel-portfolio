import React, { forwardRef, useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

import { C, makeFillMaterial, makeInkMaterial } from "./stack/toon";
import { BUTTON, DIM, LINES, PICTURE, buildParts, makeLabel } from "./stack/parts";

/*
  "Front to back": one request, told in a loop.
    browser button pressed -> capsule rides to the API clerk -> gets stamped ->
    database opens, swallows it, reads -> response bounces off the clerk's head
    -> lands on the screen, which fills in.
  Click the browser (or call ref.send()) to fire one yourself. Scrolling pulls
  the layers apart. All motion is written to refs: no React state per frame.
*/

const X = { ui: -4.3, api: 0, db: 3.75 };

// Beats, in seconds.
const T = {
  glide: 0.15,
  press: 0.95,
  out: 1.12,
  atApi: 1.95,
  slam: 2.36,
  leave: 2.68,
  open: 2.85,
  atDb: 3.45,
  close: 3.55,
  read: 3.72,
  pop: 4.72,
  head: 5.42,
  land: 6.16,
  end: 10.4,
};

const { clamp, damp, lerp } = THREE.MathUtils;
const span = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
const inOut = (k) => (k < 0.5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2);
const outBack = (k) => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;

// Small spring for squash, wobble and overshoot.
const spring = (k, c) => ({ x: 0, v: 0, k, c });
const step = (s, to, dt) => {
  s.v += ((to - s.x) * s.k - s.v * s.c) * dt;
  s.x += s.v * dt;
  return s.x;
};
// Volume-preserving squash: positive = flattened.
const squash = (obj, s) => obj.scale.set(1 + s * 0.5, 1 - s, 1 + s * 0.5);

const DB_STEP = DIM.db.h + DIM.db.gap;

const Machine = ({ compact, pointer, scroll, control, onFail }) => {
  const parts = useMemo(buildParts, []);
  const fillMat = useMemo(makeFillMaterial, []);
  const inkMat = useMemo(makeInkMaterial, []);
  const labels = useMemo(
    () => ({
      ui: makeLabel("UI", C.cream),
      api: makeLabel("API", C.cream),
      db: makeLabel("DATA", C.cream),
      send: makeLabel("SEND", C.cream),
    }),
    []
  );

  useEffect(
    () => () => {
      Object.values(parts).forEach((p) => {
        p.fill.dispose();
        p.ink?.dispose();
      });
      Object.values(labels).forEach((tex) => tex.dispose());
      fillMat.dispose();
      inkMat.dispose();
    },
    [parts, labels, fillMat, inkMat]
  );

  // Refs to every moving piece, filled by the JSX below.
  const o = useRef({ bars: [], discs: [], lights: [], eyes: [], gears: [] }).current;
  const set = (name, i) => (el) => {
    if (i === undefined) o[name] = el;
    else o[name][i] = el;
  };

  const sim = useRef(null);
  if (!sim.current) {
    sim.current = {
      t: 0,
      time: 0,
      rate: 1,
      queued: false,
      dead: false,
      explode: 0,
      filled: 1,
      gear: 0.5,
      hover: null,
      cursorHover: new THREE.Vector2(),
      cursor: new THREE.Vector2(1.62, -0.2),
      look: new THREE.Vector2(),
      v: new THREE.Vector3(),
      win: spring(200, 12),
      head: spring(260, 12),
      db: spring(240, 11),
      button: spring(420, 20),
      picture: { ...spring(190, 13), x: 1 },
      hoverUi: spring(120, 13),
      hoverApi: spring(200, 11),
      hoverDb: spring(130, 12),
    };
  }

  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);
  const gl = useThree((s) => s.gl);

  // Fit the machine to whatever box the page gives us.
  useLayoutEffect(() => {
    const W = compact ? 13 : 14.2;
    const H = 7.1;
    const aimY = compact ? 1.25 : 1.3;
    camera.fov = compact ? 15 : 24; // longer lens on phones: less perspective blow-up
    const tan = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    const dist = Math.max(H / 2 / tan, W / 2 / (tan * (size.width / size.height)));
    const elev = compact ? 0.4 : 0.3;
    camera.position.set(0, aimY + Math.sin(elev) * dist, Math.cos(elev) * dist);
    camera.lookAt(0, aimY, 0);
    camera.updateProjectionMatrix();
    inkMat.uniforms.uPx.value = ((compact ? 2.4 : clamp(size.width / 380, 2.6, 3.6)) * 2) / size.height;
  }, [camera, size, compact, inkMat]);

  useEffect(() => {
    const s = sim.current;
    control.current = () => {
      if (s.t >= T.press && s.t < T.land + 0.5) {
        // Hurry the one in flight home, then go again.
        s.button.v += 14;
        s.queued = true;
        s.rate = 2.6;
      } else {
        s.t = T.press - 0.001;
      }
    };
    return () => {
      control.current = null;
    };
  }, [control]);

  const tick = (rawDelta) => {
    const s = sim.current;
    const p = pointer.current;
    const dt = Math.min(rawDelta, 0.034);
    const before = s.t;
    s.time += dt;
    // Wait politely while the visitor is aiming at the button themselves.
    const holding = s.hover === "ui" && !s.queued && (s.t < T.press - 0.01 || s.t > T.land + 0.6);
    if (!holding) s.t += dt * s.rate;
    if (s.t > T.end) s.t = 0;
    if (s.queued && s.t > T.land + 0.35) {
      s.queued = false;
      s.rate = 1;
      s.t = T.press - 0.001;
    }
    const t = s.t;
    const time = s.time;
    const hit = (beat) => before < beat && t >= beat;

    /* scroll: 0 = assembled, 1 = pulled apart */
    const e = (s.explode = damp(s.explode, scroll.current, 6, dt));
    const spread = compact ? 0.9 : 1.6; // phones have no spare width
    const ux = X.ui - e * spread;
    const dx = X.db + e * spread;
    o.ui.position.x = ux;
    o.db.position.x = dx;
    o.root.scale.setScalar(1 - e * (compact ? 0.18 : 0.2));
    o.root.position.y = e * 0.45;

    /* idle sway + pointer parallax */
    const yaw = (compact ? 0.5 : 0.3) + Math.sin(time * 0.4) * 0.03 + p.x * 0.1;
    o.root.rotation.y = damp(o.root.rotation.y, yaw, 4, dt);
    o.root.rotation.x = damp(o.root.rotation.x, p.y * 0.04 + e * 0.04, 4, dt);

    /* one-off beats */
    if (hit(T.press)) {
      s.button.v += 14;
      s.filled = 0;
    }
    if (hit(T.out)) s.win.v -= 1.6;
    if (hit(T.slam)) s.head.v += 2.6;
    if (hit(T.close)) s.db.v += 3.4;
    if (hit(T.pop)) s.db.v -= 4.2;
    if (hit(T.head)) s.head.v += 4.4;
    if (hit(T.land)) {
      s.win.v += 2.2;
      s.filled = 1;
    }

    /* ---- front ---- */
    const hu = step(s.hoverUi, s.hover === "ui" ? 1 : 0, dt);
    const ws = step(s.win, 0, dt);
    squash(o.win, ws);
    o.win.rotation.x = -0.06 - ws * 0.5 + hu * 0.05;
    o.win.position.y = DIM.win.y + hu * 0.12;
    o.shell.position.z = -e * 0.7;
    o.content.position.z = e * 0.55;

    const bs = clamp(step(s.button, 0, dt), -0.4, 1);
    o.button.position.z = 0.24 - bs * 0.16;
    o.button.scale.set(1 + bs * 0.06, 1 - bs * 0.12, 1);

    const pic = Math.max(0, step(s.picture, s.filled, dt));
    o.picture.visible = pic > 0.02;
    o.picture.scale.set(pic, pic, 1);
    for (let i = 0; i < LINES.length; i++) {
      const at = T.land + 0.12 + i * 0.13;
      const k = s.filled && t > at ? outBack(span(t, at, at + 0.4)) : s.filled && t < T.press ? 1 : 0;
      o.bars[i].visible = k > 0.01;
      o.bars[i].scale.x = Math.max(0.001, k * LINES[i][2]);
    }
    // progress line under the title bar follows the round trip
    const prog = span(t, T.press, T.land);
    o.progress.visible = prog > 0 && t < T.land + 0.25;
    o.progress.scale.x = Math.max(0.001, prog * (DIM.win.w - 0.12));

    // cursor: glides in and clicks; follows the visitor's pointer when they hover
    if (s.hover === "ui") {
      s.cursor.x = damp(s.cursor.x, s.cursorHover.x, 16, dt);
      s.cursor.y = damp(s.cursor.y, s.cursorHover.y, 16, dt);
    } else {
      const go = inOut(span(t, T.glide, T.press - 0.1)) * (1 - inOut(span(t, T.press + 0.35, T.press + 1.2)));
      s.cursor.x = damp(s.cursor.x, lerp(1.62, BUTTON[0] + 0.25, go), 14, dt);
      s.cursor.y = damp(s.cursor.y, lerp(-0.2, BUTTON[1] - 0.02, go) + Math.sin(time * 1.6) * 0.03, 14, dt);
    }
    const tap = Math.max(0, bs);
    o.cursor.position.set(s.cursor.x, s.cursor.y, 0.62 - tap * 0.18 + e * 0.6);
    o.cursor.scale.setScalar(0.86 - tap * 0.1);
    const rk = span(t, T.press, T.press + 0.45);
    o.ring.visible = rk > 0 && rk < 1;
    o.ring.scale.setScalar(0.2 + rk * 0.55);

    /* ---- middle ---- */
    const ha = step(s.hoverApi, s.hover === "api" ? 1 : 0, dt);
    const hs = step(s.head, 0, dt);
    squash(o.head, hs * 0.8);
    const headUp = e * 0.75 + ha * 0.2;
    o.head.position.y = headUp;
    o.head.rotation.z = Math.sin(time * 9) * 0.03 * clamp(ha, 0, 1);
    const busyApi = t > T.out && t < T.leave ? 1 : 0;
    s.gear = damp(s.gear, 0.5 + busyApi * 3.5 + ha * 4, 5, dt);
    o.gears[0].rotation.z -= dt * s.gear;
    o.gears[1].rotation.z += dt * s.gear;
    o.gears[0].position.x = -1.3 - e * 0.4;
    o.gears[1].position.x = 1.3 + e * 0.4;

    // stamp: wind up, slam, hold a frame, recover
    const rest = 1.92;
    const contact = DIM.track + 0.3;
    let sy = rest;
    if (t > T.atApi && t < T.slam) {
      const wind = inOut(span(t, T.atApi, T.slam - 0.09)) * 0.2;
      sy = lerp(rest + wind, contact, span(t, T.slam - 0.09, T.slam));
    } else if (t >= T.slam && t < T.leave + 0.1) {
      sy = lerp(contact, rest, inOut(span(t, T.slam + 0.08, T.leave + 0.02)));
    }
    o.stamp.position.y = sy + ha * 0.1;

    /* ---- back ---- */
    const hd = step(s.hoverDb, s.hover === "db" ? 1 : 0, dt);
    const ds = step(s.db, 0, dt);
    // crouch before throwing the response out
    const crouch = Math.sin(Math.PI * span(t, T.pop - 0.28, T.pop + 0.02)) * 0.12;
    squash(o.stack, ds * 0.8 + crouch);
    const gate = t < T.close ? inOut(span(t, T.open, T.atDb - 0.2)) : 1 - span(t, T.close, T.close + 0.1) ** 2;
    const reading = t > T.read && t < T.pop;
    const scan = Math.floor((t - T.read) / 0.11) % 3;
    for (let i = 0; i < 3; i++) {
      o.discs[i].position.y = DB_STEP * (i + 0.5) + (i > 0 ? gate * 0.62 : 0) + i * (e * 0.5 + hd * 0.16);
      o.lights[i].visible = (reading && scan === i) || (t >= T.pop && t < T.pop + 0.5) || hd > 0.5;
    }
    const dbTop = DIM.plinthTop + DB_STEP * 3 + e;

    /* ---- request capsule ---- */
    const req = o.request;
    req.visible = t > T.out && t < T.close + 0.08;
    if (req.visible) {
      const a = inOut(span(t, T.out, T.atApi));
      const b = inOut(span(t, T.leave, T.atDb));
      const speed = Math.sin(Math.PI * (b > 0 ? b : a));
      const pressed = t > T.slam ? 0.38 * (1 - span(t, T.slam, T.slam + 0.24)) : 0;
      req.position.set(b > 0 ? lerp(X.api, dx, b) : lerp(ux + 1.7, X.api, a), DIM.track - pressed * 0.12, 0);
      req.scale.set(1 + speed * 0.3 + pressed * 0.5, 1 - speed * 0.14 - pressed, 1 - speed * 0.14 + pressed * 0.3);
      o.approved.visible = t > T.slam;
    }

    /* ---- response block ---- */
    const res = o.response;
    res.visible = t > T.pop && t < T.land + 0.05;
    if (res.visible) {
      const headTop = DIM.headTop + headUp + 0.38;
      if (t < T.head) {
        const k = span(t, T.pop, T.head);
        const arc = 4 * k * (1 - k);
        res.position.set(lerp(dx, X.api, k), lerp(dbTop, headTop, k) + arc * 0.75, 0);
        res.rotation.set(0, 0, k * Math.PI);
        res.scale.set(1 - arc * 0.08, Math.min(1, 0.3 + k * 5) + arc * 0.08, 1);
      } else {
        // aim at the empty picture slot and flatten onto it
        const k = span(t, T.head, T.land);
        const arc = 4 * k * (1 - k);
        const land = span(k, 0.72, 1);
        s.v.set(PICTURE[0], PICTURE[1], 0.5 + e * 0.6);
        o.root.worldToLocal(o.win.localToWorld(s.v));
        res.position.set(lerp(X.api, s.v.x, k), lerp(headTop, s.v.y, k) + arc * 1.0, lerp(0, s.v.z + 0.3, k));
        res.rotation.set(0, 0, Math.PI * (1 + k));
        const bounce = 1 - span(k, 0, 0.14);
        res.scale.set(1 + bounce * 0.3 + land * 0.9, 1 - bounce * 0.4 + land * 0.7, 1 - land * 0.85);
      }
    }

    /* ---- clerk's eyes: watch the traffic, else watch the visitor ---- */
    let lx = p.x;
    let ly = -p.y * 0.7;
    if (res.visible) {
      lx = clamp((res.position.x - X.api) / 2.5, -1, 1);
      ly = 1;
    } else if (req.visible) {
      lx = clamp((req.position.x - X.api) / 2.2, -1, 1);
      ly = -1;
    }
    s.look.x = damp(s.look.x, lx, 12, dt);
    s.look.y = damp(s.look.y, ly, 12, dt);
    const shut = time % 3.7 < 0.13 || Math.abs(t - T.slam) < 0.1 || (t > T.head && t < T.head + 0.16);
    for (let i = 0; i < 2; i++) {
      const eye = o.eyes[i];
      eye.position.set((i ? 0.42 : -0.42) + s.look.x * 0.13, 3.03 + s.look.y * 0.11, 1.02);
      eye.scale.y = damp(eye.scale.y, shut ? 0.12 : 1, 40, dt);
    }
    o.mouth.position.set(s.look.x * 0.09, 2.73 + s.look.y * 0.05, 1.01);
  };

  // React error boundaries can't see errors thrown from the frame loop.
  useFrame((_, delta) => {
    if (sim.current.dead) return;
    try {
      tick(delta);
    } catch (err) {
      sim.current.dead = true;
      console.error(err);
      onFail?.();
    }
  });

  const over = (name) => (ev) => {
    ev.stopPropagation();
    if (ev.pointerType === "touch") return;
    sim.current.hover = name;
    gl.domElement.style.cursor = name === "ui" ? "pointer" : "";
  };
  const out = (name) => () => {
    if (sim.current.hover === name) sim.current.hover = null;
    gl.domElement.style.cursor = "";
  };
  const aim = (ev) => {
    const s = sim.current;
    o.win.worldToLocal(s.v.copy(ev.point));
    s.cursorHover.set(clamp(s.v.x, -1.9, 1.7), clamp(s.v.y, -1.2, 1.4));
  };

  // One baked part = fill + ink hull, sharing the two materials.
  const part = (p) => (
    <>
      <mesh geometry={p.fill} material={fillMat} />
      {p.ink && <mesh geometry={p.ink} material={inkMat} />}
    </>
  );
  const label = (tex, w, position) => (
    <mesh position={position}>
      <planeGeometry args={[w, (w * 96) / 256]} />
      <meshBasicMaterial map={tex} transparent toneMapped={false} depthWrite={false} />
    </mesh>
  );

  return (
    <group position={[compact ? 0.45 : 0.35, 0, 0]}>
      <group ref={set("root")} rotation={[0, compact ? 0.5 : 0.3, 0]}>
        {/* FRONT: browser */}
        <group ref={set("ui")} position={[X.ui, 0, 0]}>
          {part(parts.plinthUi)}
          {part(parts.trackUi)}
          {part(parts.winStand)}
          {label(labels.ui, 1.3, [-1.6, 0, 1.62])}
          <group ref={set("win")} position={[0, DIM.win.y, DIM.win.z]}>
            <group ref={set("shell")}>{part(parts.winShell)}</group>
            {part(parts.winPanel)}
            <group ref={set("content")}>
              {part(parts.skeleton)}
              <group ref={set("progress")} position={[-DIM.win.w / 2 + 0.06, 0.94, 0.17]} visible={false}>
                {part(parts.progress)}
              </group>
              <group ref={set("picture")} position={[PICTURE[0], PICTURE[1], 0.23]} visible={false}>
                {part(parts.picture)}
              </group>
              {LINES.map(([x, y], i) => (
                <group key={y} ref={set("bars", i)} position={[x, y, 0.19]} visible={false}>
                  {part(parts.bar)}
                </group>
              ))}
              <group ref={set("button")} position={[BUTTON[0], BUTTON[1], 0.24]}>
                {part(parts.button)}
                {label(labels.send, 1.05, [0, 0, 0.14])}
              </group>
              <group ref={set("ring")} position={[BUTTON[0] + 0.25, BUTTON[1], 0.42]} visible={false}>
                {part(parts.ring)}
              </group>
            </group>
            <group ref={set("cursor")}>{part(parts.cursor)}</group>
            {/* invisible hit box: cheaper than raycasting the real meshes */}
            <mesh
              visible={false}
              position={[0, -0.2, 0.1]}
              onPointerOver={over("ui")}
              onPointerOut={out("ui")}
              onPointerMove={aim}
              onClick={(ev) => {
                ev.stopPropagation();
                control.current?.();
              }}
            >
              <boxGeometry args={[4.5, 3.6, 0.7]} />
            </mesh>
          </group>
        </group>

        {/* MIDDLE: API clerk */}
        <group position={[X.api, 0, 0]}>
          {part(parts.plinthApi)}
          {part(parts.trackApi)}
          {part(parts.apiBack)}
          {label(labels.api, 1.3, [-1.05, 0, 1.62])}
          <group ref={set("stamp")} position={[0, 1.92, 0]}>
            {part(parts.stamp)}
          </group>
          <group ref={set("head")}>
            {[-1.3, 1.3].map((x, i) => (
              <group key={x} ref={set("gears", i)} position={[x, 3.05, -0.35]}>
                {part(parts.gear)}
              </group>
            ))}
            {part(parts.apiHead)}
            {[-0.42, 0.42].map((x, i) => (
              <group key={x} ref={set("eyes", i)} position={[x, 3.03, 1.02]}>
                {part(parts.eye)}
              </group>
            ))}
            <group ref={set("mouth")} position={[0, 2.73, 1.01]}>
              {part(parts.mouth)}
            </group>
          </group>
          <mesh visible={false} position={[0, 2.1, 0]} onPointerOver={over("api")} onPointerOut={out("api")}>
            <boxGeometry args={[3, 3.4, 2.2]} />
          </mesh>
        </group>

        {/* BACK: database */}
        <group ref={set("db")} position={[X.db, 0, 0]}>
          {part(parts.plinthDb)}
          {part(parts.trackDb)}
          {label(labels.db, 1.3, [-0.95, 0, 1.62])}
          <group ref={set("stack")} position={[0, DIM.plinthTop, 0]}>
            {[0, 1, 2].map((i) => (
              <group key={i} ref={set("discs", i)} position={[0, DB_STEP * (i + 0.5), 0]}>
                {part(parts.dbDisc)}
                <group ref={set("lights", i)} visible={false}>
                  {part(parts.dbLight)}
                </group>
                {i === 2 && <group position={[0, DIM.db.h / 2 + 0.03, 0]}>{part(parts.dbCap)}</group>}
              </group>
            ))}
          </group>
          <mesh visible={false} position={[0, 1.8, 0]} onPointerOver={over("db")} onPointerOut={out("db")}>
            <boxGeometry args={[2.8, 2.9, 2.4]} />
          </mesh>
        </group>

        {/* Travellers */}
        <group ref={set("request")} visible={false}>
          {part(parts.request)}
          <group ref={set("approved")}>{part(parts.approved)}</group>
        </group>
        <group ref={set("response")} visible={false}>
          {part(parts.response)}
        </group>
      </group>
    </group>
  );
};

/** Reports a lost GPU context; cleaned up first, because R3F forces a loss when it unmounts. */
const ContextGuard = ({ onFail }) => {
  const gl = useThree((s) => s.gl);
  useEffect(() => {
    const el = gl.domElement;
    const onLost = () => onFail?.();
    el.addEventListener("webglcontextlost", onLost);
    return () => el.removeEventListener("webglcontextlost", onLost);
  }, [gl, onFail]);
  return null;
};

/** `active` false stops the render loop (off-screen or hidden tab). */
const StackMachine = forwardRef(({ active, compact, onReady, onFail }, ref) => {
  const pointer = useRef({ x: 0, y: 0 });
  const scroll = useRef(0);
  const control = useRef(null);

  useImperativeHandle(ref, () => ({ send: () => control.current?.() }), []);

  useEffect(() => {
    const onMove = (e) => {
      if (e.pointerType === "touch") return;
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    const onScroll = () => {
      scroll.current = clamp((window.scrollY - 20) / (window.innerHeight * 0.32), 0, 1);
    };
    onScroll();
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <Canvas
      flat
      frameloop={active ? "always" : "never"}
      dpr={compact ? [1, 1.5] : [1, 1.75]}
      gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
      camera={{ position: [0, 5, 24], fov: 24, near: 1, far: 120 }}
      onCreated={() => onReady?.()}
      aria-hidden="true"
    >
      <ContextGuard onFail={onFail} />
      <Machine compact={compact} pointer={pointer} scroll={scroll} control={control} onFail={onFail} />
    </Canvas>
  );
});
StackMachine.displayName = "StackMachine";

export default StackMachine;
