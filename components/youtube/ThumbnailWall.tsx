"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Image from "next/image";
import {
  m,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useReducedMotionSafe } from "@/hooks/use-reduced-motion-safe";

const PHOTOS = [
  "camera", "travel", "editing", "finance", "podcast",
  "design", "shorts", "publishing", "testing", "recording",
  "reporting", "strategy", "hero",
];

// Concept thumbnail titles. Illustrative only, no real channels.
const TITLES = [
  "The lens test", "Island at dusk", "Edit with me", "Money, explained", "Slow mornings",
  "Desk rebuild", "Night shoot", "Glow up", "Code that ships", "Mic check",
  "What changed", "Plan the month", "After dark",
];

const COLUMNS = 5;
const ROWS = 5;
const CENTRE = 2;
/** Index into PHOTOS shown in the middle tile, the one that starts full screen. */
const HERO_TILE = 1;

function Tile({ index, hero }: { index: number; hero?: boolean }) {
  const photo = hero ? HERO_TILE : index % PHOTOS.length;
  return (
    <div className="relative aspect-video overflow-hidden rounded-lg bg-white/5">
      <Image
        src={`/youtube/${PHOTOS[photo]}.jpg`}
        alt=""
        fill
        sizes={hero ? "100vw" : "(min-width: 1024px) 28vw, 52vw"}
        className="object-cover"
      />
      <div className="absolute inset-0 bg-linear-to-t from-black/70 via-transparent to-transparent" />
      {!hero && (
        <p className="absolute bottom-2 left-3 right-3 truncate text-sm font-bold text-white sm:text-base">
          {TITLES[photo]}
        </p>
      )}
    </div>
  );
}

function Column({
  column,
  drift,
}: {
  column: number;
  drift: MotionValue<number>;
}) {
  // Neighbouring columns travel opposite ways; the centre one stays put so
  // the opening tile never leaves the middle of the screen.
  const direction = column === CENTRE ? 0 : column % 2 === 0 ? 1 : -1;
  const y = useTransform(drift, (v) => `${v * direction * 14}%`);
  return (
    <m.div style={{ y }} className="flex flex-col gap-3">
      {Array.from({ length: ROWS }, (_, row) => (
        <Tile
          key={row}
          index={column * ROWS + row}
          hero={column === CENTRE && row === CENTRE}
        />
      ))}
    </m.div>
  );
}

/** The page's peak: one full-screen video pulls back into a wall of them. */
export function ThumbnailWall({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotionSafe();
  const [startScale, setStartScale] = useState(4.2);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });

  useEffect(() => {
    const measure = () => {
      const grid = gridRef.current;
      if (!grid) return;
      const width = (grid.offsetWidth - 12 * (COLUMNS - 1)) / COLUMNS;
      const height = (width * 9) / 16;
      setStartScale(
        Math.max(window.innerWidth / width, window.innerHeight / height) * 1.02,
      );
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [reduce]);

  // Exponential interpolation: a linear scale looks like it brakes at the end.
  const scale = useTransform(scrollYProgress, (v) => {
    const t = Math.min(1, Math.max(0, (v - 0.08) / 0.52));
    const eased = t * t * (3 - 2 * t);
    return Math.pow(startScale, 1 - eased);
  });
  const drift = useTransform(scrollYProgress, [0.55, 1], [0, 1]);
  // Function transforms on purpose: range-array opacity gets handed to a
  // native scroll timeline, which left the opening line on screen.
  const openOpacity = useTransform(scrollYProgress, (v) =>
    Math.min(1, Math.max(0, (0.16 - v) / 0.12)),
  );
  const closeOpacity = useTransform(scrollYProgress, (v) =>
    Math.min(1, Math.max(0, (v - 0.62) / 0.14)),
  );
  const closeY = useTransform(closeOpacity, (v) => (1 - v) * 40);

  if (reduce) {
    return (
      <div ref={ref} className="px-5 py-20 lg:pl-20">
        <div className="mx-auto max-w-4xl text-center">{children}</div>
        <div className="mx-auto mt-10 grid max-w-6xl grid-cols-2 gap-3 md:grid-cols-4">
          {PHOTOS.slice(0, 8).map((photo, i) => (
            <Tile key={photo} index={i} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div ref={ref} className="relative h-[320vh]">
      <div className="sticky top-0 h-screen overflow-hidden bg-[#07090f]">
        <div className="absolute inset-0 flex items-center justify-center">
          <m.div
            ref={gridRef}
            aria-hidden="true"
            style={{ scale }}
            className="grid w-[270vw] shrink-0 grid-cols-5 gap-3 will-change-transform lg:w-[142vw]"
          >
            {Array.from({ length: COLUMNS }, (_, column) => (
              <Column key={column} column={column} drift={drift} />
            ))}
          </m.div>
        </div>

        <m.p
          style={{ opacity: openOpacity }}
          className="pointer-events-none absolute bottom-28 left-5 max-w-xl text-3xl font-black uppercase leading-none tracking-tight text-white [text-shadow:0_4px_30px_rgba(0,0,0,0.8)] sm:left-8 sm:text-6xl lg:left-28"
        >
          You made one great video.
        </m.p>

        <m.div
          style={{ opacity: closeOpacity, y: closeY }}
          className="pointer-events-none absolute inset-0 flex items-center justify-center px-5 lg:pl-16"
        >
          <div className="rounded-3xl bg-[#07090f]/95 px-6 py-8 text-center backdrop-blur-md sm:px-12 sm:py-10">
            {children}
          </div>
        </m.div>
      </div>
    </div>
  );
}
