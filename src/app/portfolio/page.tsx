"use client";

import { Suspense, useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { Center, Environment, OrbitControls, useGLTF } from "@react-three/drei";

type Category = "model" | "scene";
type Status = "done" | "in-progress" | "coming-soon";
type Shape = "octahedron" | "box" | "torusKnot";

interface PortfolioItem {
  id: string;
  category: Category;
  title: string;
  year: number;
  tag: string;
  description: string;
  madeFor: string;
  type: string;
  status?: Status; // defaults to "done"
  modelUrl?: string; // .glb files live in `public/models/` -> "/models/name.glb"
  image?: string; // images live in `public/portfolio/` -> "/portfolio/name.jpg"
  shape?: Shape; // placeholder geometry when `modelUrl` is missing
}

// To add a project: append an object to ITEMS. Models go in "01 // Models",
// scenes in "02 // Scenes" (decided by `category`). Set `status` to
// "in-progress" or "coming-soon" to show progress; omit it for finished work.
const ITEMS: PortfolioItem[] = [
  {
    id: "m-01",
    category: "model",
    title: "T-BOB",
    year: 2026,
    tag: "T-BOB",
    description:
      "T-BOB or just a simple 3D model",
    madeFor: "Personal study",
    type: "3D Model",
    status: "done",
    shape: "box",
    image: "/portfolio/tbob.png",
    modelUrl: "/models/tbob-cube.glb",
  },
  {
    id: "m-02",
    category: "model",
    title: "-",
    year: 2026,
    tag: "-",
    description:
      "In progress...",
    madeFor: "Personal study",
    type: "3D Model",
    status: "in-progress",
    // modelUrl: "/models/core.glb",
  },
  {
    id: "s-01",
    category: "scene",
    title: "-",
    year: 2026,
    tag: "-",
    description:
      "In progress...",
    madeFor: "Personal project",
    type: "scene",
    status: "in-progress",
    // image: "/portfolio/workshop.jpg",
  },
];

const MODELS = ITEMS.filter((i) => i.category === "model");
const SCENES = ITEMS.filter((i) => i.category === "scene");

const LABEL = "font-mono uppercase tracking-[0.2em]";

const STATUS_LABEL: Record<Status, string> = {
  done: "Complete",
  "in-progress": "In Progress",
  "coming-soon": "Coming Soon",
};

const statusOf = (i: PortfolioItem): Status => i.status ?? "done";

function GridPlaceholder() {
  return (
    <svg
      className="absolute inset-0 h-full w-full text-zinc-700/40"
      viewBox="0 0 160 120"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <pattern id="tbob-grid" width="10" height="10" patternUnits="userSpaceOnUse">
          <path d="M 10 0 L 0 0 0 10" fill="none" stroke="currentColor" strokeWidth="0.4" />
        </pattern>
      </defs>
      <rect width="160" height="120" fill="url(#tbob-grid)" />
      <line x1="0" y1="60" x2="160" y2="60" stroke="#FF4D00" strokeOpacity="0.35" strokeWidth="0.5" />
      <line x1="80" y1="0" x2="80" y2="120" stroke="#3f3f46" strokeOpacity="0.6" strokeWidth="0.5" />
    </svg>
  );
}

function StatusBadge({ status }: { status: Status }) {
  if (status === "in-progress") {
    return (
      <span
        className={`${LABEL} absolute bottom-3 left-3 flex items-center gap-2 rounded-sm border border-[#FF4D00]/60 bg-[#0e0e10]/85 px-2 py-1 text-[10px] text-[#FF4D00]`}
      >
        <span className="h-1.5 w-1.5 animate-pulse bg-[#FF4D00]" />
        In Progress
      </span>
    );
  }
  if (status === "coming-soon") {
    return (
      <span
        className={`${LABEL} absolute bottom-3 left-3 rounded-sm border border-zinc-800 bg-[#0e0e10]/85 px-2 py-1 text-[10px] text-zinc-600`}
      >
        Coming Soon
      </span>
    );
  }
  return null;
}

function Preview({ item }: { item: PortfolioItem }) {
  const status = statusOf(item);
  const muted = status === "coming-soon";
  return (
    <div className="relative aspect-[4/3] overflow-hidden bg-[#1A1A1E]">
      <div className="absolute inset-0 transition-transform duration-500 ease-out group-hover:scale-105">
        {item.image && !muted ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={item.image} alt={item.title} className="h-full w-full object-cover" />
        ) : (
          <GridPlaceholder />
        )}
      </div>
      <span
        className={`${LABEL} absolute right-3 top-3 rounded-sm border bg-[#0e0e10]/80 px-2 py-1 text-[10px] ${
          muted ? "border-zinc-800 text-zinc-600" : "border-zinc-700 text-zinc-400"
        }`}
      >
        {item.category === "model" ? "3D" : "IMG"}
      </span>
      <StatusBadge status={status} />
    </div>
  );
}

function Card({
  item,
  onOpen,
}: {
  item: PortfolioItem;
  onOpen: (i: PortfolioItem) => void;
}) {
  const muted = statusOf(item) === "coming-soon";

  const body = (
    <>
      <Preview item={item} />
      <div className="p-4">
        <div className="flex items-baseline justify-between gap-4">
          <h3
            className={`truncate text-base font-semibold ${
              muted ? "text-zinc-600" : "text-zinc-100"
            }`}
          >
            {item.title}
          </h3>
          <span className={`${LABEL} shrink-0 text-[10px] text-zinc-500`}>{item.year}</span>
        </div>
        <p className={`${LABEL} mt-2 text-[10px] ${muted ? "text-zinc-700" : "text-zinc-500"}`}>
          {item.tag}
        </p>
      </div>
    </>
  );

  if (muted) {
    return (
      <div
        aria-disabled="true"
        className="block w-full cursor-default overflow-hidden rounded-sm border border-dashed border-zinc-800 bg-[#141418]/60 opacity-70"
      >
        {body}
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => onOpen(item)}
      className="group block w-full overflow-hidden rounded-sm border border-zinc-800/90 bg-[#141418] text-left transition-colors duration-200 hover:border-[#FF4D00] focus-visible:border-[#FF4D00] focus-visible:outline-none"
    >
      {body}
    </button>
  );
}

function Section({
  index,
  title,
  items,
  gridClass,
  onOpen,
}: {
  index: string;
  title: string;
  items: PortfolioItem[];
  gridClass: string;
  onOpen: (i: PortfolioItem) => void;
}) {
  return (
    <section className="mt-16">
      <h2 className={`${LABEL} mb-6 border-b border-zinc-800/90 pb-3 text-xs text-zinc-400`}>
        {index} // {title}
      </h2>
      <div className={`grid gap-6 ${gridClass}`}>
        {items.map((item) => (
          <Card key={item.id} item={item} onOpen={onOpen} />
        ))}
      </div>
    </section>
  );
}

function GLTFModel({ url }: { url: string }) {
  const { scene } = useGLTF(url);
  return (
    <Center>
      <primitive object={scene} />
    </Center>
  );
}

function PlaceholderMesh({ shape }: { shape: Shape }) {
  return (
    <Center>
      <mesh>
        {shape === "octahedron" && <octahedronGeometry args={[1.1, 0]} />}
        {shape === "box" && <boxGeometry args={[1.5, 1.5, 1.5]} />}
        {shape === "torusKnot" && <torusKnotGeometry args={[0.8, 0.28, 160, 24]} />}
        <meshStandardMaterial
          color="#1A1A1E"
          metalness={0.15}
          roughness={0.85}
          flatShading={shape === "octahedron"}
        />
      </mesh>
    </Center>
  );
}

function Viewer({ item }: { item: PortfolioItem }) {
  return (
    <div className="relative h-full w-full">
      <Canvas camera={{ position: [3, 2, 4], fov: 38 }} dpr={[1, 2]}>
        <color attach="background" args={["#0e0e10"]} />
        <ambientLight intensity={0.15} />
        <directionalLight position={[-3, 5, 4]} intensity={1.2} color="#d4d4d8" />
        <pointLight position={[3, 1, -3]} intensity={18} color="#FF4D00" distance={12} />
        <Suspense fallback={null}>
          <Environment preset="city" environmentIntensity={0.2} />
          {item.modelUrl ? (
            <GLTFModel url={item.modelUrl} />
          ) : (
            <PlaceholderMesh shape={item.shape ?? "box"} />
          )}
        </Suspense>
        <OrbitControls
          enablePan={false}
          enableDamping
          dampingFactor={0.05}
          minDistance={2}
          maxDistance={10}
        />
      </Canvas>
      <span
        className={`${LABEL} pointer-events-none absolute bottom-3 left-4 text-[10px] text-zinc-500`}
      >
        Drag to rotate • Scroll to zoom
      </span>
    </div>
  );
}

function SceneMedia({ item }: { item: PortfolioItem }) {
  if (item.image) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={item.image} alt={item.title} className="h-full w-full object-cover" />;
  }
  return (
    <div className="relative h-full w-full bg-[#1A1A1E]">
      <GridPlaceholder />
      <span
        className={`${LABEL} absolute bottom-3 left-4 text-[10px] text-zinc-600`}
      >
        Render pending
      </span>
    </div>
  );
}

function MetaRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-2">
      <dt className={`${LABEL} text-[10px] text-zinc-500`}>{label}</dt>
      <dd className="font-mono text-xs text-zinc-300">{value}</dd>
    </div>
  );
}

function Modal({ item, onClose }: { item: PortfolioItem; onClose: () => void }) {
  const status = statusOf(item);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 p-4 md:p-8"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
    >
      <div
        className="relative grid max-h-full w-full max-w-5xl grid-cols-1 overflow-y-auto rounded-sm border border-zinc-800 bg-[#0e0e10] md:grid-cols-[1.5fr_1fr] md:overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-sm border border-zinc-800 bg-[#0e0e10]/90 font-mono text-sm text-zinc-400 transition-colors hover:border-[#FF4D00] hover:text-zinc-100"
        >
          ✕
        </button>

        <div className="aspect-[4/3] w-full bg-[#1A1A1E] md:aspect-auto md:min-h-[520px]">
          {item.category === "model" ? <Viewer item={item} /> : <SceneMedia item={item} />}
        </div>

        <div className="flex flex-col border-t border-zinc-800 md:border-l md:border-t-0">
          <div className="flex-1 p-6 pr-14 md:p-8 md:pr-14">
            <div className="flex flex-wrap items-center gap-3">
              <p className={`${LABEL} text-[10px] text-zinc-500`}>{item.tag}</p>
              {status === "in-progress" && (
                <span
                  className={`${LABEL} flex items-center gap-2 rounded-sm border border-[#FF4D00]/60 px-2 py-0.5 text-[10px] text-[#FF4D00]`}
                >
                  <span className="h-1.5 w-1.5 animate-pulse bg-[#FF4D00]" />
                  In Progress
                </span>
              )}
            </div>
            <h3 className="mt-3 text-2xl font-semibold leading-tight tracking-tight text-zinc-100 md:text-3xl">
              {item.title}
            </h3>
            <p className="mt-4 text-sm leading-relaxed text-zinc-400">{item.description}</p>
          </div>
          <dl className="divide-y divide-zinc-800/90 border-t border-zinc-800 px-6 py-3 md:px-8">
            <MetaRow label="For" value={item.madeFor} />
            <MetaRow label="Year" value={String(item.year)} />
            <MetaRow label="Status" value={STATUS_LABEL[status]} />
            <MetaRow label="Type" value={item.type} />
          </dl>
        </div>
      </div>
    </div>
  );
}

export default function Portfolio() {
  const [active, setActive] = useState<PortfolioItem | null>(null);

  return (
    <main className="min-h-screen px-8 pb-24 pt-28 md:px-16">
      <header>
        <p className={`${LABEL} text-xs text-[#FF4D00]`}>Portfolio</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-zinc-100 md:text-5xl">
          Work
        </h1>
        <p className="mt-3 max-w-md text-sm text-zinc-500">
          Selected models and rendered scenes, updated as they ship.
        </p>
      </header>

      <Section
        index="01"
        title="Models"
        items={MODELS}
        gridClass="grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
        onOpen={setActive}
      />
      <Section
        index="02"
        title="Scenes"
        items={SCENES}
        gridClass="grid-cols-1 sm:grid-cols-2"
        onOpen={setActive}
      />

      {active && <Modal item={active} onClose={() => setActive(null)} />}
    </main>
  );
}