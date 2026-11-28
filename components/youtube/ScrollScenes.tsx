"use client";

import { useRef, useState, type ReactNode } from "react";
import {
  m,
  useMotionValueEvent,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useReducedMotionSafe } from "@/hooks/use-reduced-motion-safe";
import Image from "next/image";
import type { LucideIcon } from "lucide-react";

/**
 * Scroll-driven scenes for the YouTube page. Each one is a different device
 * on purpose (parallax, pin + crossfade, word scrub, offset reveal, line
 * draw) so no two neighbouring sections move alike.
 * Every scene falls back to a static layout under prefers-reduced-motion.
 */

const SECTION_X =
  "px-5 sm:px-8 md:px-12 lg:pl-20 lg:pr-10 xl:pl-25 xl:pr-12";
const EASE = [0.16, 1, 0.3, 1] as const;

/* ------------------------------------------------------------------ */
/* 1. Hero: layered parallax                                           */
/* ------------------------------------------------------------------ */

export function HeroScroll({
  background,
  children,
  className,
}: {
  background: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotionSafe();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });
  const bgY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 140]);
  const contentY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -60]);
  const contentOpacity = useTransform(
    scrollYProgress,
    [0, 0.75],
    [1, reduce ? 1 : 0.2],
  );

  return (
    <section ref={ref} className={className}>
      <m.div
        style={{ y: bgY }}
        className="pointer-events-none absolute inset-0"
      >
        {background}
      </m.div>
      <m.div
        style={{ y: contentY, opacity: contentOpacity }}
        className="relative mx-auto max-w-6xl"
      >
        {children}
      </m.div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 2. Pinned crossfade list                                            */
/* ------------------------------------------------------------------ */

type PinnedItem = {
  icon: LucideIcon;
  title: string;
  description: string;
  /** Background photo, served from /public. */
  image: string;
};

// Different drift origins so neighbouring photos don't all move the same way.
const ORIGINS = ["20% 30%", "80% 40%", "40% 80%", "70% 20%"];

export function PinnedList({
  items,
  children,
}: {
  items: PinnedItem[];
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotionSafe();
  const [active, setActive] = useState(0);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    setActive(Math.min(items.length - 1, Math.max(0, Math.floor(v * items.length))));
  });

  if (reduce) {
    return (
      <div ref={ref} className={`py-16 sm:py-20 ${SECTION_X}`}>
        <div className="mx-auto max-w-6xl">
          {children}
          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {items.map((item) => (
              <div
                key={item.title}
                className="overflow-hidden rounded-3xl border border-white/10 bg-white/5"
              >
                <div className="relative aspect-video">
                  <Image
                    src={item.image}
                    alt=""
                    fill
                    sizes="(min-width: 1024px) 25vw, 100vw"
                    className="object-cover"
                  />
                </div>
                <div className="p-5">
                  <h3 className="text-lg font-semibold text-brand-teal-light">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-white/60">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={ref}
      style={{ height: `${items.length * 22 + 60}vh` }}
      className="relative"
    >
      <div className="sticky top-0 h-screen overflow-hidden bg-brand-navy">
        {/* Photography: one full-bleed frame per service, crossfading while
            each drifts slowly so the stills read as footage. */}
        {items.map((item, i) => (
          <m.div
            key={item.image}
            aria-hidden="true"
            initial={false}
            animate={{ opacity: i === active ? 1 : 0 }}
            transition={{ duration: 1.1, ease: "easeInOut" }}
            className="absolute inset-0"
          >
            <div
              className="yt-kenburns absolute inset-0"
              style={{ transformOrigin: ORIGINS[i % ORIGINS.length] }}
            >
              <Image
                src={item.image}
                alt=""
                fill
                sizes="100vw"
                quality={70}
                priority={i === 0}
                className="object-cover"
              />
            </div>
          </m.div>
        ))}

        {/* Scrim only where the type sits: heavy on the left, clear on the
            right so the photograph stays the hero. */}
        <div className="pointer-events-none absolute inset-0 bg-linear-to-r from-brand-navy via-brand-navy/75 to-brand-navy/5 lg:via-brand-navy/55" />
        <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-brand-navy via-transparent to-brand-navy/70" />

        <div
          className={`relative flex h-full flex-col justify-between pb-24 pt-24 lg:pt-16 ${SECTION_X}`}
        >
          <div className="mx-auto w-full max-w-6xl">{children}</div>

          <div className="mx-auto w-full max-w-6xl">
            <div className="relative min-h-60 sm:min-h-64 lg:min-h-72">
              {items.map((item, i) => {
                const Icon = item.icon;
                const isActive = i === active;
                return (
                  <m.div
                    key={item.title}
                    aria-hidden={!isActive}
                    initial={false}
                    animate={{
                      opacity: isActive ? 1 : 0,
                      y: isActive ? 0 : i < active ? -24 : 24,
                      filter: isActive ? "blur(0px)" : "blur(6px)",
                    }}
                    transition={{ duration: 0.7, ease: EASE }}
                    className="absolute inset-x-0 bottom-0 max-w-2xl"
                  >
                    <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/10 backdrop-blur-md">
                      <Icon className="h-5 w-5 text-brand-gold" aria-hidden="true" />
                    </span>
                    <h3 className="mt-5 text-4xl font-semibold leading-[1.02] tracking-[-0.04em] text-white sm:text-6xl lg:text-7xl">
                      {item.title}
                    </h3>
                    <p className="mt-5 max-w-md text-base leading-relaxed text-white/75 sm:text-lg">
                      {item.description}
                    </p>
                  </m.div>
                );
              })}
            </div>

            {/* Progress rail: one tick per service; titles from lg up. */}
            <ul className="mt-8 grid grid-flow-col auto-cols-fr gap-2 sm:gap-3">
              {items.map((item, i) => (
                <li key={item.title}>
                  <span className="block h-px w-full bg-white/20">
                    <span
                      className={`block h-px origin-left bg-brand-gold transition-transform duration-700 ${
                        i <= active ? "scale-x-100" : "scale-x-0"
                      }`}
                    />
                  </span>
                  <span
                    className={`mt-3 hidden text-[0.7rem] font-medium uppercase tracking-wide transition-colors duration-500 lg:block ${
                      i === active ? "text-white" : "text-white/35"
                    }`}
                  >
                    {item.title}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 3. Word-by-word text scrub                                          */
/* ------------------------------------------------------------------ */

function Word({
  word,
  progress,
  range,
  reduce,
}: {
  word: string;
  progress: MotionValue<number>;
  range: [number, number];
  reduce: boolean;
}) {
  const opacity = useTransform(progress, range, [0.18, 1]);
  return (
    <>
      <m.span style={{ opacity: reduce ? 1 : opacity }} className="inline-block">
        {word}
      </m.span>{" "}
    </>
  );
}

export function ScrollWords({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduce = useReducedMotionSafe();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.85", "end 0.45"],
  });
  const words = text.split(" ");

  return (
    <p ref={ref} className={className}>
      {words.map((word, i) => (
        <Word
          key={`${word}-${i}`}
          word={word}
          progress={scrollYProgress}
          range={[i / words.length, (i + 1) / words.length]}
          reduce={reduce}
        />
      ))}
    </p>
  );
}

/* ------------------------------------------------------------------ */
/* 4. Offset reveal: managed column rises while DIY dims               */
/* ------------------------------------------------------------------ */

export function ScrollCompare({
  diy,
  managed,
}: {
  diy: ReactNode;
  managed: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotionSafe();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.9", "center 0.55"],
  });
  const diyOpacity = useTransform(scrollYProgress, [0, 1], [1, reduce ? 1 : 0.55]);
  const managedY = useTransform(scrollYProgress, [0, 1], [reduce ? 0 : 90, 0]);
  const managedScale = useTransform(scrollYProgress, [0, 1], [reduce ? 1 : 0.95, 1]);

  return (
    <div ref={ref} className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-2">
      <m.div
        style={{ opacity: diyOpacity }}
        className="rounded-3xl border border-white/10 bg-white/5 p-6 sm:p-8"
      >
        {diy}
      </m.div>
      <m.div
        style={{ y: managedY, scale: managedScale }}
        className="rounded-3xl border border-brand-teal/30 bg-white/5 p-6 sm:p-8"
      >
        {managed}
      </m.div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 6. Line-draw timeline                                               */
/* ------------------------------------------------------------------ */

type Step = { number: string; title: string; description: string };

function TimelineStep({
  step,
  index,
  total,
  progress,
  reduce,
}: {
  step: Step;
  index: number;
  total: number;
  progress: MotionValue<number>;
  reduce: boolean;
}) {
  const opacity = useTransform(
    progress,
    [index / total, (index + 0.7) / total],
    [0.25, 1],
  );
  return (
    <m.li
      style={{ opacity: reduce ? 1 : opacity }}
      className="relative pb-12 last:pb-0"
    >
      <span className="absolute -left-8.5 top-2 h-3 w-3 rounded-full border-2 border-brand-teal bg-brand-navy sm:-left-12.5" />
      <span className="text-3xl font-semibold text-brand-gold">{step.number}</span>
      <h3 className="mt-2 text-xl font-semibold text-brand-teal-light sm:text-2xl">
        {step.title}
      </h3>
      <p className="mt-3 max-w-xl text-sm leading-relaxed text-white/60 sm:text-base">
        {step.description}
      </p>
    </m.li>
  );
}

export function ProcessTimeline({ steps }: { steps: Step[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotionSafe();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.7", "end 0.55"],
  });

  return (
    <div ref={ref} className="relative ml-2 mt-12 pl-8 sm:ml-4 sm:pl-12">
      <div className="absolute bottom-0 left-0 top-0 w-px bg-white/10" />
      <m.div
        style={{
          scaleY: reduce ? 1 : scrollYProgress,
          transformOrigin: "top",
        }}
        className="absolute bottom-0 left-0 top-0 w-px bg-brand-teal"
      />
      <ol>
        {steps.map((step, i) => (
          <TimelineStep
            key={step.number}
            step={step}
            index={i}
            total={steps.length}
            progress={scrollYProgress}
            reduce={reduce}
          />
        ))}
      </ol>
    </div>
  );
}
