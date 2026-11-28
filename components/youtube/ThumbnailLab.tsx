"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { useMotionValueEvent, useScroll } from "motion/react";
import { ChevronsLeftRight } from "lucide-react";

/**
 * Drag between weak and strong packaging of the same frame. Scrolling moves
 * the divider until the visitor takes hold of it.
 */
export function ThumbnailLab() {
  const ref = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState(82);
  const [touched, setTouched] = useState(false);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.85", "center 0.4"],
  });

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    if (!touched) setPosition(82 - v * 56);
  });

  return (
    <div ref={ref}>
      <div className="relative aspect-video w-full select-none overflow-hidden rounded-2xl border border-white/10">
        {/* After (underneath): the strong version */}
        <Image
          src="/youtube/camera.jpg"
          alt="Strong thumbnail: bright, high contrast, three large words"
          fill
          sizes="(min-width: 1024px) 70vw, 100vw"
          className="scale-125 object-cover brightness-150 contrast-125 saturate-150"
        />
        <div className="absolute inset-0 bg-linear-to-r from-black/70 via-transparent to-transparent" />
        <p className="absolute bottom-[12%] right-[5%] max-w-[55%] text-right text-[clamp(1.5rem,5.5vw,4.5rem)] font-black uppercase leading-[0.9] tracking-tight text-white [text-shadow:0_6px_30px_rgba(0,0,0,0.9)]">
          This lens
          <span className="block text-[#ffd93d]">changed it</span>
        </p>

        {/* Before (clipped on top): the weak version */}
        <div
          className="absolute inset-0"
          style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
        >
          <Image
            src="/youtube/camera.jpg"
            alt="Weak thumbnail: dim, flat, small file-name style caption"
            fill
            sizes="(min-width: 1024px) 70vw, 100vw"
            className="object-cover brightness-90 contrast-75 grayscale"
          />
          <p className="absolute bottom-[8%] left-[5%] text-xs text-white/70 sm:text-base">
            new lens video part 2 (final)
          </p>
        </div>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 w-0.5 bg-white"
          style={{ left: `${position}%` }}
        >
          <span className="absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-black shadow-[0_8px_24px_rgba(0,0,0,0.5)]">
            <ChevronsLeftRight className="h-5 w-5" />
          </span>
        </div>

        <input
          type="range"
          min={0}
          max={100}
          value={Math.round(position)}
          onChange={(event) => {
            setTouched(true);
            setPosition(Number(event.target.value));
          }}
          aria-label="Compare weak and strong thumbnail"
          className="peer absolute inset-0 h-full w-full cursor-ew-resize touch-pan-y opacity-0"
        />
        <span className="pointer-events-none absolute inset-0 rounded-2xl ring-[#ff3b30] peer-focus-visible:ring-2 peer-focus-visible:ring-inset" />
      </div>
      <p className="mt-3 text-sm text-white/50">
        Drag to compare. An illustration of our approach to packaging, not a
        measured result.
      </p>
    </div>
  );
}
