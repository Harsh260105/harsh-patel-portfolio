import React, { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Outlines, RoundedBox } from "@react-three/drei";
import * as THREE from "three";

/*
  A chunky, toon-shaded "message queue machine". Plain boxes ride a conveyor
  into the broker and come out the other side acknowledged (lime). Everything
  is built from primitives in code: no downloaded models.
*/

const C = {
  ink: "#121212",
  lime: "#C6F24E",
  cobalt: "#3654FF",
  tangerine: "#FF6B2C",
  cream: "#FFFDF6",
  belt: "#2A2A2A",
  slat: "#4A4A4A",
};

const OUTLINE = 3.5; // pixels (drei Outlines, non-screenspace mode)

// Three hard light bands = cel shading.
const useToonGradient = () =>
  useMemo(() => {
    const data = new Uint8Array([140, 140, 140, 255, 205, 205, 205, 255, 255, 255, 255, 255]);
    const tex = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
    tex.minFilter = THREE.NearestFilter;
    tex.magFilter = THREE.NearestFilter;
    tex.generateMipmaps = false;
    tex.needsUpdate = true;
    return tex;
  }, []);

const Toon = ({ color, gradient, ...rest }) => (
  <meshToonMaterial color={color} gradientMap={gradient} {...rest} />
);

const Block = ({ args, radius = 0.12, color, gradient, outline = true, children, ...rest }) => (
  <RoundedBox args={args} radius={radius} smoothness={3} {...rest}>
    <Toon color={color} gradient={gradient} />
    {outline && <Outlines thickness={OUTLINE} color={C.ink} />}
    {children}
  </RoundedBox>
);

const BELT_LEN = 9.2;
const HALF = BELT_LEN / 2;

const Machine = ({ compact, pointer }) => {
  const gradient = useToonGradient();
  const group = useRef();
  const fan = useRef();
  const beacon = useRef();
  const slats = useRef([]);
  const packets = useRef([]);
  const screens = useRef([]);
  const { camera } = useThree();

  const packetCount = compact ? 5 : 7;
  const slatCount = 26;
  const lime = useMemo(() => new THREE.Color(C.lime), []);
  const cream = useMemo(() => new THREE.Color(C.cream), []);

  useEffect(() => {
    camera.lookAt(0, compact ? 1.1 : 0.9, 0);
  }, [camera, compact]);

  useFrame((state, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const g = group.current;
    if (!g) return;

    // Idle sway + pointer tilt, eased.
    const ry = Math.sin(t * 0.35) * 0.1 + pointer.current.x * 0.14;
    const rx = 0.02 + pointer.current.y * 0.05;
    g.rotation.y += (ry - g.rotation.y) * 0.05;
    g.rotation.x += (rx - g.rotation.x) * 0.05;

    // Conveyor slats.
    const speed = 0.95;
    slats.current.forEach((s, i) => {
      if (!s) return;
      const x = ((i / slatCount) * BELT_LEN + t * speed) % BELT_LEN;
      s.position.x = x - HALF;
    });

    // Packets: ride the belt, hidden inside the broker, exit acknowledged.
    packets.current.forEach((p, i) => {
      if (!p) return;
      const x = ((i / packetCount) * BELT_LEN + t * speed) % BELT_LEN - HALF;
      p.position.x = x;
      const edge = Math.min(1, (HALF - Math.abs(x)) / 0.45);
      const s = Math.max(0.001, edge);
      p.scale.setScalar(s);
      p.position.y = 0.5 + Math.abs(Math.sin(t * 3 + i)) * 0.04;
      p.rotation.y = x > 0 ? 0.35 : -0.2;
      p.material.color.copy(x > 0 ? lime : cream);
    });

    if (fan.current) fan.current.rotation.z -= dt * 2.4;
    if (beacon.current) {
      const on = Math.sin(t * 4) > 0;
      beacon.current.material.color.set(on ? C.lime : "#7c9a2c");
    }
    screens.current.forEach((s, i) => {
      if (s) s.position.y = s.userData.y + Math.sin(t * 1.2 + i * 1.7) * 0.12;
    });
  });

  return (
    <group ref={group} position={[0, compact ? -0.2 : -0.35, 0]}>
      {/* Hard offset "sticker" shadow */}
      <mesh position={[0.4, -0.72, 0.45]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[10.4, 3.4]} />
        <meshBasicMaterial color={C.ink} />
      </mesh>

      {/* Base */}
      <Block args={[10.4, 0.75, 3.4]} radius={0.22} color={C.cobalt} gradient={gradient} position={[0, -0.32, 0]} />
      {/* Base details: knobs and vents on the front face */}
      {[-4.3, -3.75].map((x) => (
        <mesh key={x} position={[x, -0.32, 1.72]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.17, 0.17, 0.08, 20]} />
          <Toon color={C.cream} gradient={gradient} />
          <Outlines thickness={2.5} color={C.ink} />
        </mesh>
      ))}
      {[3.2, 3.6, 4.0].map((x) => (
        <mesh key={x} position={[x, -0.32, 1.72]} rotation={[0, 0, 0.5]}>
          <boxGeometry args={[0.1, 0.42, 0.04]} />
          <meshBasicMaterial color={C.ink} />
        </mesh>
      ))}
      <mesh position={[0, -0.32, 1.72]}>
        <boxGeometry args={[1.2, 0.08, 0.04]} />
        <meshBasicMaterial color={C.ink} />
      </mesh>

      {/* Conveyor */}
      <Block args={[BELT_LEN + 0.4, 0.2, 1.5]} radius={0.08} color={C.belt} gradient={gradient} position={[0, 0.12, 0]} />
      {Array.from({ length: slatCount }).map((_, i) => (
        <mesh key={i} ref={(el) => (slats.current[i] = el)} position={[0, 0.225, 0]}>
          <boxGeometry args={[0.07, 0.015, 1.36]} />
          <meshBasicMaterial color={C.slat} />
        </mesh>
      ))}

      {/* Packets */}
      {Array.from({ length: packetCount }).map((_, i) => (
        <RoundedBox
          key={i}
          ref={(el) => (packets.current[i] = el)}
          args={[0.62, 0.55, 0.62]}
          radius={0.08}
          smoothness={2}
          position={[0, 0.5, 0]}
        >
          <Toon color={C.cream} gradient={gradient} />
          <Outlines thickness={3} color={C.ink} />
        </RoundedBox>
      ))}

      {/* Broker */}
      <Block args={[2.7, 2.6, 2.3]} radius={0.28} color={C.tangerine} gradient={gradient} position={[0, 1.45, 0]} />
      {/* intake / exit mouths */}
      {[-1.36, 1.36].map((x) => (
        <mesh key={x} position={[x, 0.68, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[1.5, 0.95]} />
          <meshBasicMaterial color={C.ink} side={THREE.DoubleSide} />
        </mesh>
      ))}
      {/* porthole */}
      <mesh position={[0, 1.7, 1.16]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.72, 0.72, 0.1, 40]} />
        <Toon color={C.cream} gradient={gradient} />
        <Outlines thickness={3.5} color={C.ink} />
      </mesh>
      <mesh position={[0, 1.7, 1.22]}>
        <circleGeometry args={[0.52, 40]} />
        <meshBasicMaterial color={C.lime} />
      </mesh>
      <group ref={fan} position={[0, 1.7, 1.24]}>
        {[0, Math.PI / 2].map((r) => (
          <mesh key={r} rotation={[0, 0, r]}>
            <boxGeometry args={[0.86, 0.13, 0.02]} />
            <meshBasicMaterial color={C.ink} />
          </mesh>
        ))}
        <mesh position={[0, 0, 0.01]}>
          <circleGeometry args={[0.12, 24]} />
          <meshBasicMaterial color={C.ink} />
        </mesh>
      </group>
      {/* status LEDs */}
      {[C.lime, C.cobalt, C.cream].map((c, i) => (
        <mesh key={c} position={[-0.4 + i * 0.4, 0.62, 1.17]}>
          <sphereGeometry args={[0.1, 16, 16]} />
          <Toon color={c} gradient={gradient} />
          <Outlines thickness={2.5} color={C.ink} />
        </mesh>
      ))}
      {/* antenna */}
      <mesh position={[0.75, 3.1, 0]}>
        <cylinderGeometry args={[0.045, 0.045, 0.8, 10]} />
        <meshBasicMaterial color={C.ink} />
      </mesh>
      <mesh ref={beacon} position={[0.75, 3.55, 0]}>
        <sphereGeometry args={[0.2, 20, 20]} />
        <meshBasicMaterial color={C.lime} />
        <Outlines thickness={3} color={C.ink} />
      </mesh>

      {/* Floating dashboards (desktop only) */}
      {!compact && (
        <>
          <group
            ref={(el) => {
              screens.current[0] = el;
              if (el) el.userData.y = 2.3;
            }}
            position={[-4, 2.3, -0.4]}
            rotation={[0, 0.4, -0.06]}
          >
            <Block args={[2, 1.4, 0.16]} radius={0.1} color={C.cream} gradient={gradient} />
            {[0.35, 0.6, 0.45, 0.85, 0.7].map((h, i) => (
              <mesh key={i} position={[-0.62 + i * 0.31, -0.48 + h / 2, 0.1]}>
                <boxGeometry args={[0.2, h, 0.02]} />
                <meshBasicMaterial color={i === 3 ? C.tangerine : C.cobalt} />
              </mesh>
            ))}
          </group>
          <group
            ref={(el) => {
              screens.current[1] = el;
              if (el) el.userData.y = 2.5;
            }}
            position={[4.05, 2.5, -0.4]}
            rotation={[0, -0.4, 0.06]}
          >
            <Block args={[1.8, 1.5, 0.16]} radius={0.1} color={C.ink} gradient={gradient} />
            {[0.38, 0, -0.38].map((y) => (
              <group key={y} position={[0, y, 0.1]}>
                <mesh position={[-0.55, 0, 0]}>
                  <boxGeometry args={[0.2, 0.2, 0.02]} />
                  <meshBasicMaterial color={C.lime} />
                </mesh>
                <mesh position={[0.15, 0, 0]}>
                  <boxGeometry args={[0.95, 0.08, 0.02]} />
                  <meshBasicMaterial color={C.cream} />
                </mesh>
              </group>
            ))}
          </group>
        </>
      )}
    </group>
  );
};

/** `active` false stops the render loop (off-screen or hidden tab). */
const QueueMachine = ({ active, compact, onReady }) => {
  const pointer = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const onMove = (e) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  return (
    <Canvas
      frameloop={active ? "always" : "never"}
      dpr={compact ? 1 : [1, 1.5]}
      gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
      camera={{ position: compact ? [0, 4.2, 15] : [0, 3.4, 12.5], fov: compact ? 32 : 30 }}
      onCreated={() => onReady?.()}
      aria-hidden="true"
    >
      <ambientLight intensity={0.95} />
      <directionalLight position={[4, 8, 7]} intensity={2.1} />
      <Machine compact={compact} pointer={pointer} />
    </Canvas>
  );
};

export default QueueMachine;
