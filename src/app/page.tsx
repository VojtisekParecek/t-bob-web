"use client";

import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  Environment,
  OrbitControls,
  PerspectiveCamera,
  RoundedBox,
} from "@react-three/drei";
import * as THREE from "three";
import gsap from "gsap";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";

type Vec3 = [number, number, number];

interface Control {
  hover: number;
  target: number;
}

interface FaceDef {
  key: string;
  normal: Vec3;
  size: Vec3;
}

const ACCENT = new THREE.Color("#FF4D00");
const T = 0.26;
const OUTER = 0.6;
const INNER = 0.26;
const MAX_EXPLODE = 0.66;

const FACES: FaceDef[] = [
  { key: "px", normal: [1, 0, 0], size: [T, 2, 2 - 2 * T] },
  { key: "nx", normal: [-1, 0, 0], size: [T, 2, 2 - 2 * T] },
  { key: "py", normal: [0, 1, 0], size: [2 - 2 * T, T, 2 - 2 * T] },
  { key: "ny", normal: [0, -1, 0], size: [2 - 2 * T, T, 2 - 2 * T] },
  { key: "pz", normal: [0, 0, 1], size: [2, 2, T] },
  { key: "nz", normal: [0, 0, -1], size: [2, 2, T] },
];

const CORNERS: Vec3[] = [];
for (const x of [-1, 1])
  for (const y of [-1, 1]) for (const z of [-1, 1]) CORNERS.push([x, y, z]);

function makeBrushedTexture(): THREE.CanvasTexture {
  const s = 512;
  const c = document.createElement("canvas");
  c.width = s;
  c.height = s;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#e6e6e6";
  ctx.fillRect(0, 0, s, s);

  for (let i = 0; i < 3200; i++) {
    const v = Math.floor(150 + Math.random() * 105);
    ctx.strokeStyle = `rgba(${v},${v},${v},${0.05 + Math.random() * 0.2})`;
    ctx.lineWidth = 0.2 + Math.random() * 1.2;
    const x = Math.random() * s;
    const y = Math.random() * s;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 40 + Math.random() * 280, y + (Math.random() - 0.5) * 1.5);
    ctx.stroke();
  }

  for (let i = 0; i < 9000; i++) {
    const dark = Math.random() > 0.5;
    ctx.fillStyle = dark
      ? `rgba(60,60,60,${Math.random() * 0.25})`
      : `rgba(255,255,255,${Math.random() * 0.2})`;
    ctx.fillRect(Math.random() * s, Math.random() * s, 1, 1);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 8;
  return tex;
}

function buildStructure(): THREE.BufferGeometry {
  const pts: THREE.Vector3[] = [];
  const v = (c: Vec3, s: number) =>
    new THREE.Vector3(c[0] * s, c[1] * s, c[2] * s);

  for (let i = 0; i < CORNERS.length; i++) {
    pts.push(v(CORNERS[i], OUTER), v(CORNERS[i], INNER));
    for (let j = i + 1; j < CORNERS.length; j++) {
      let d = 0;
      for (let k = 0; k < 3; k++) if (CORNERS[i][k] !== CORNERS[j][k]) d++;
      if (d === 1) {
        pts.push(v(CORNERS[i], OUTER), v(CORNERS[j], OUTER));
        pts.push(v(CORNERS[i], INNER), v(CORNERS[j], INNER));
      }
    }
  }

  pts.push(new THREE.Vector3(-OUTER, 0, 0), new THREE.Vector3(OUTER, 0, 0));
  pts.push(new THREE.Vector3(0, -OUTER, 0), new THREE.Vector3(0, OUTER, 0));
  pts.push(new THREE.Vector3(0, 0, -OUTER), new THREE.Vector3(0, 0, OUTER));

  return new THREE.BufferGeometry().setFromPoints(pts);
}

function TechCube({
  control,
  glow,
}: {
  control: React.RefObject<Control>;
  glow: number;
}) {
  const group = useRef<THREE.Group>(null);
  const faces = useRef<(THREE.Group | null)[]>([]);
  const core = useRef<THREE.PointLight>(null);
  const smooth = useRef({ ex: 0 });

  const texture = useMemo(() => makeBrushedTexture(), []);
  const structure = useMemo(() => buildStructure(), []);
  const lineMaterial = useMemo(
    () => new THREE.LineBasicMaterial({ color: ACCENT.clone(), toneMapped: false }),
    []
  );
  const dotMaterial = useMemo(
    () => new THREE.MeshBasicMaterial({ color: ACCENT.clone(), toneMapped: false }),
    []
  );
  const dotGeometry = useMemo(() => new THREE.SphereGeometry(0.05, 16, 16), []);

  useEffect(() => {
    return () => {
      texture.dispose();
      structure.dispose();
      lineMaterial.dispose();
      dotMaterial.dispose();
      dotGeometry.dispose();
    };
  }, [texture, structure, lineMaterial, dotMaterial, dotGeometry]);

  useFrame(({ pointer, clock }, dt) => {
    const g = group.current;
    if (!g) return;

    const h = control.current.hover;
    const t = clock.elapsedTime;
    const len = Math.min(1, Math.hypot(pointer.x, pointer.y));

    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, pointer.x * 0.5 + t * 0.1, 2.5, dt);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, -pointer.y * 0.4, 2.5, dt);
    g.position.y = Math.sin(t * 0.7) * 0.05;

    smooth.current.ex = THREE.MathUtils.damp(
      smooth.current.ex,
      h * (0.26 + 0.4 * len),
      6,
      dt
    );
    const ex = smooth.current.ex;
    const breathe = 0.012 + Math.sin(t * 1.2) * 0.004;

    for (let i = 0; i < FACES.length; i++) {
      const f = FACES[i];
      const m = faces.current[i];
      if (!m) continue;
      const boost = Math.max(
        0.45,
        1 + 0.4 * (f.normal[0] * pointer.x + f.normal[1] * pointer.y)
      );
      const d = 1 - T / 2 + breathe + ex * boost;
      m.position.set(f.normal[0] * d, f.normal[1] * d, f.normal[2] * d);
    }

    const n = ex / MAX_EXPLODE;
    const k = (0.6 + 2.0 * n) * glow;
    lineMaterial.color.copy(ACCENT).multiplyScalar(k);
    dotMaterial.color.copy(ACCENT).multiplyScalar(k * 1.2);
    if (core.current) core.current.intensity = 30 * n * glow;
  });

  return (
    <group ref={group}>
      {FACES.map((f, i) => (
        <group
          key={f.key}
          ref={(el) => {
            faces.current[i] = el;
          }}
        >
          <RoundedBox
            args={f.size}
            radius={0.045}
            smoothness={4}
            castShadow
            receiveShadow
          >
            <meshStandardMaterial
              color="#1A1A1E"
              metalness={0.1}
              roughness={0.9}
              roughnessMap={texture}
              bumpMap={texture}
              bumpScale={0.6}
            />
          </RoundedBox>
        </group>
      ))}

      <lineSegments geometry={structure} material={lineMaterial} />

      {CORNERS.map((c) => (
        <mesh
          key={c.join(",")}
          geometry={dotGeometry}
          material={dotMaterial}
          position={[c[0] * OUTER, c[1] * OUTER, c[2] * OUTER]}
        />
      ))}

      <pointLight ref={core} color="#FF4D00" intensity={0} distance={3} decay={2} />
    </group>
  );
}

function Effects() {
  const { gl, scene, camera, size } = useThree();

  const composer = useMemo(() => {
    const target = new THREE.WebGLRenderTarget(size.width, size.height, {
      type: THREE.HalfFloatType,
      samples: 4,
    });
    const c = new EffectComposer(gl, target);
    c.addPass(new RenderPass(scene, camera));
    c.addPass(
      new UnrealBloomPass(new THREE.Vector2(size.width, size.height), 0.5, 0.4, 0)
    );
    c.addPass(new OutputPass());
    return c;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gl, scene, camera]);

  useEffect(() => {
    composer.setPixelRatio(gl.getPixelRatio());
    composer.setSize(size.width, size.height);
  }, [composer, gl, size]);

  useEffect(() => () => composer.dispose(), [composer]);

  useFrame(() => {
    composer.render();
  }, 1);

  return null;
}

export default function Home() {
  const control = useRef<Control>({ hover: 0, target: 0 });
  const [glow, setGlow] = useState(1);

  const setHover = useCallback((v: number) => {
    const c = control.current;
    if (c.target === v) return;
    c.target = v;
    gsap.to(c, {
      hover: v,
      duration: v ? 1.1 : 1.6,
      ease: v ? "power3.out" : "power2.inOut",
      overwrite: true,
    });
  }, []);

  useEffect(() => {
    const c = control.current;
    return () => {
      gsap.killTweensOf(c);
    };
  }, []);

  return (
    <main
      className="h-screen w-full cursor-grab overflow-hidden active:cursor-grabbing"
      onPointerMove={() => setHover(1)}
      onPointerLeave={() => setHover(0)}
    >
      <Canvas
        shadows
        flat
        dpr={[1, 2]}
        gl={{ antialias: false, powerPreference: "high-performance" }}
      >
        <color attach="background" args={["#0e0e10"]} />
        <PerspectiveCamera
          makeDefault
          position={[4.4, 2.4, 5.8]}
          fov={36}
          near={0.1}
          far={50}
        />
        <OrbitControls
          enableZoom={false}
          enablePan={false}
          enableDamping
          dampingFactor={0.035}
          rotateSpeed={0.45}
          minPolarAngle={Math.PI * 0.25}
          maxPolarAngle={Math.PI * 0.65}
        />

        <ambientLight intensity={0.06} />
        <spotLight
          position={[-5, 6.5, 5]}
          angle={0.36}
          penumbra={0.2}
          intensity={450}
          decay={2}
          castShadow
          shadow-mapSize={[2048, 2048]}
          shadow-bias={-0.0004}
          shadow-normalBias={0.02}
        />
        <Suspense fallback={null}>
          <Environment preset="warehouse" environmentIntensity={0.1} />
        </Suspense>

        <TechCube control={control} glow={glow} />

        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.9, 0]} receiveShadow>
          <planeGeometry args={[24, 24]} />
          <shadowMaterial transparent opacity={0.5} color="#000000" />
        </mesh>

        <Effects />
      </Canvas>

      <div className="fixed bottom-6 left-6 z-40 flex items-center gap-3 font-mono text-[11px] uppercase tracking-widest text-zinc-400">
        <label htmlFor="glow-slider">Glow</label>
        <input
          id="glow-slider"
          type="range"
          min="0"
          max="2.5"
          step="0.05"
          value={glow}
          onChange={(e) => setGlow(parseFloat(e.target.value))}
          className="h-[2px] w-24 cursor-pointer appearance-none rounded-full bg-zinc-700 accent-[#FF4D00]"
        />
        <span className="w-8 tabular-nums text-zinc-300">
          {Math.round(glow * 100)}%
        </span>
      </div>
    </main>
  );
}