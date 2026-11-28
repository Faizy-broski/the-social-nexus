"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { m, useMotionValue } from "motion/react";
import { useReducedMotionSafe } from "@/hooks/use-reduced-motion-safe";
import { Pause, Play } from "lucide-react";

export type Chapter = { id: string; label: string };

/** Pretend running time of the "video"; the timecode follows scroll. */
const DURATION = 252;
/** Auto-play speed in pixels per second. */
const SPEED = 190;

const timecode = (s: number) =>
  `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/**
 * The page's signature: a video player bar whose playhead is the scroll
 * position. Play auto-scrolls, chapter segments jump to sections.
 */
export function PlayerBar({
  chapters,
  containerRef,
}: {
  chapters: Chapter[];
  containerRef: RefObject<HTMLElement | null>;
}) {
  const reduce = useReducedMotionSafe();
  const progress = useMotionValue(0);
  const [seconds, setSeconds] = useState(0);
  const [active, setActive] = useState(0);
  const [starts, setStarts] = useState<number[]>([]);
  const [playing, setPlaying] = useState(false);
  const [visible, setVisible] = useState(false);
  const startsRef = useRef<number[]>([]);

  const bounds = useCallback(() => {
    const el = containerRef.current;
    if (!el) return null;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const length = Math.max(1, el.offsetHeight - window.innerHeight);
    return { top, length, end: top + el.offsetHeight };
  }, [containerRef]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const update = () => {
      const b = bounds();
      if (!b) return;
      const p = Math.min(1, Math.max(0, (window.scrollY - b.top) / b.length));
      progress.set(p);
      setSeconds(Math.round(p * DURATION));
      let index = 0;
      startsRef.current.forEach((start, i) => {
        if (p >= start - 0.005) index = i;
      });
      setActive(index);
      // Keep the hero clean, and step aside once the footer takes over.
      setVisible(
        window.scrollY > window.innerHeight * 0.35 &&
          window.scrollY + window.innerHeight * 0.6 < b.end,
      );
    };

    const measure = () => {
      const b = bounds();
      if (!b) return;
      const next = chapters.map((chapter) => {
        const node = document.getElementById(chapter.id);
        if (!node) return 0;
        const y = node.getBoundingClientRect().top + window.scrollY - b.top;
        return Math.min(1, Math.max(0, y / b.length));
      });
      startsRef.current = next;
      setStarts(next);
      update();
    };

    const observer = new ResizeObserver(measure);
    observer.observe(el);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", measure);
    };
  }, [bounds, chapters, containerRef, progress]);

  // Auto-play: scroll steadily until the end or until the visitor takes over.
  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    let last = performance.now();
    let y = window.scrollY;

    const step = (now: number) => {
      const b = bounds();
      if (!b) return;
      y += ((now - last) / 1000) * SPEED;
      last = now;
      window.scrollTo({ top: y, behavior: "instant" });
      if (y >= b.top + b.length) {
        setPlaying(false);
        return;
      }
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);

    const stop = () => setPlaying(false);
    window.addEventListener("wheel", stop, { passive: true });
    window.addEventListener("touchstart", stop, { passive: true });
    window.addEventListener("keydown", stop);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchstart", stop);
      window.removeEventListener("keydown", stop);
    };
  }, [playing, bounds]);

  const jump = (index: number) => {
    setPlaying(false);
    const node = document.getElementById(chapters[index].id);
    if (!node) return;
    window.scrollTo({
      top: node.getBoundingClientRect().top + window.scrollY + 2,
      behavior: reduce ? "instant" : "smooth",
    });
  };

  const togglePlay = () => {
    const b = bounds();
    if (!playing && b && window.scrollY >= b.top + b.length - 4) {
      window.scrollTo({ top: b.top, behavior: "instant" });
    }
    setPlaying((value) => !value);
  };

  return (
    <nav
      aria-label="Page chapters"
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#07090f]/90 backdrop-blur-md transition-[transform,opacity] duration-500 lg:left-16 ${
        visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-full opacity-0"
      }`}
    >
      {/* Segmented seek bar */}
      <div className="relative flex h-3 w-full items-center gap-[3px] pl-3 pr-20 sm:pl-5 sm:pr-24">
        {chapters.map((chapter, i) => {
          const start = starts[i] ?? i / chapters.length;
          const next = starts[i + 1] ?? 1;
          return (
            <button
              key={chapter.id}
              type="button"
              onClick={() => jump(i)}
              style={{ flexGrow: Math.max(0.02, next - start), flexBasis: 0 }}
              className="group relative h-3"
              aria-label={`Go to chapter: ${chapter.label}`}
              aria-current={i === active ? "step" : undefined}
            >
              <span
                className={`absolute inset-x-0 top-1/2 h-[3px] -translate-y-1/2 rounded-full transition-transform group-hover:scale-y-200 ${
                  i < active ? "bg-[#ff3b30]" : i === active ? "bg-white/45" : "bg-white/20"
                }`}
              />
              <span className="pointer-events-none absolute bottom-4 left-0 hidden whitespace-nowrap rounded bg-black/90 px-2 py-1 text-xs font-medium text-white group-hover:block group-focus-visible:block">
                {chapter.label}
              </span>
            </button>
          );
        })}
        <span className="pointer-events-none absolute bottom-0 left-3 right-20 h-px bg-white/10 sm:left-5 sm:right-24">
          <m.span
            style={{ scaleX: progress, transformOrigin: "left" }}
            className="block h-px bg-[#ff3b30]"
          />
        </span>
      </div>

      <div className="flex h-12 items-center gap-3 pl-3 pr-20 sm:gap-4 sm:pl-5">
        {!reduce && (
          <button
            type="button"
            onClick={togglePlay}
            aria-label={playing ? "Pause auto-scroll" : "Play the page"}
            className="press-scale flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-black"
          >
            {playing ? (
              <Pause className="h-4 w-4 fill-black" />
            ) : (
              <Play className="ml-0.5 h-4 w-4 fill-black" />
            )}
          </button>
        )}
        <span className="shrink-0 text-xs tabular-nums text-white/60">
          {timecode(seconds)} / {timecode(DURATION)}
        </span>
        <span className="truncate text-sm font-semibold text-white">
          {chapters[active]?.label}
        </span>
        <a
          href="#free-audit"
          className="ml-auto hidden shrink-0 rounded-full bg-[#ff3b30] px-4 py-1.5 text-xs font-semibold text-white sm:block"
        >
          Free channel audit
        </a>
      </div>
    </nav>
  );
}
