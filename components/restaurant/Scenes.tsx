"use client";

import { useEffect, useRef, useState } from "react";
import {
  m,
  useScroll,
  useTransform,
  type MotionValue,
} from "motion/react";
import { useReducedMotionSafe } from "@/hooks/use-reduced-motion-safe";
import { Check } from "lucide-react";
import { journey, products, startSteps } from "@/lib/restaurant-platform-content";
import {
  DashboardMock,
  HandoverMock,
  KitchenMock,
  PhoneMock,
  PosMock,
  WebsiteMock,
} from "@/components/restaurant/Mockups";

const clamp = (v: number) => Math.min(1, Math.max(0, v));

/* 1. Hero: three devices start apart and lock together as you scroll. */
export function HeroDevices() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotionSafe();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.9", "center 0.4"],
  });
  const apart = useTransform(scrollYProgress, (v) => (reduce ? 0 : 1 - clamp(v)));
  const leftX = useTransform(apart, (v) => `${-v * 30}%`);
  const leftR = useTransform(apart, (v) => -v * 10);
  const rightX = useTransform(apart, (v) => `${v * 16}%`);
  const rightR = useTransform(apart, (v) => v * 9);
  const mainScale = useTransform(apart, (v) => 1 - v * 0.08);

  return (
    <div ref={ref} className="relative mx-auto mt-14 max-w-4xl pb-6">
      <m.div style={{ scale: mainScale }} className="mx-auto w-[84%]">
        <DashboardMock />
      </m.div>
      <m.div style={{ x: leftX, rotate: leftR }} className="absolute bottom-0 left-0 w-[22%]">
        <PhoneMock />
      </m.div>
      <m.div style={{ x: rightX, rotate: rightR }} className="absolute -bottom-2 right-0 w-[40%]">
        <PosMock />
      </m.div>
    </div>
  );
}

/* 3. The three products as cards that stack on one another. */
function ProductVisual({ id }: { id: string }) {
  if (id === "website") return <WebsiteMock />;
  if (id === "pos") return <PosMock />;
  return (
    <div className="mx-auto flex max-w-sm gap-4">
      <div className="w-1/2 -rotate-3">
        <PhoneMock />
      </div>
      <div className="w-1/2 translate-y-6 rotate-3">
        <PhoneMock confirmed />
      </div>
    </div>
  );
}

export function StackedProducts() {
  return (
    <div className="mx-auto max-w-6xl">
      {products.map((product, i) => (
        <article
          key={product.id}
          id={product.id}
          style={{ top: `calc(7.5rem + ${i * 14}px)` }}
          className="mb-10 grid items-center gap-8 rounded-3xl border border-[#dfe7e5] bg-white p-6 shadow-[0_-12px_40px_-24px_rgba(21,30,29,0.25)] sm:p-10 lg:sticky lg:min-h-[34rem] lg:grid-cols-2"
        >
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-[#1f6f7a]">
              {product.kind}
            </p>
            <h3 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight text-[#151e1d] sm:text-4xl">
              {product.title}
            </h3>
            <p className="mt-4 text-base leading-relaxed text-[#566261]">{product.body}</p>
            <ul className="mt-6 space-y-2.5">
              {product.points.map((point) => (
                <li key={point} className="flex gap-3 text-sm text-[#151e1d]">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#1f6f7a]" aria-hidden="true" />
                  {point}
                </li>
              ))}
            </ul>
          </div>
          <div style={{ background: product.ground }} className="rounded-2xl p-5 sm:p-8">
            <ProductVisual id={product.id} />
            <p
              className={`mt-6 text-right text-xs ${product.id === "pos" ? "text-white/60" : "text-[#566261]"}`}
            >
              Illustrative product experience
            </p>
          </div>
        </article>
      ))}
    </div>
  );
}

/* 5 (peak). Follow order #1042 through six connected screens. */
const SCREENS: Record<string, React.ReactNode> = {
  discover: <WebsiteMock />,
  order: (
    <div className="mx-auto w-[19vh] max-w-[48%]">
      <PhoneMock />
    </div>
  ),
  pos: <PosMock />,
  kitchen: <KitchenMock />,
  handover: <HandoverMock />,
  insight: <DashboardMock />,
};

function Station({
  step,
  index,
  focus,
  animated,
}: {
  step: (typeof journey)[number];
  index: number;
  focus: MotionValue<number>;
  animated: boolean;
}) {
  const distance = useTransform(focus, (f) => Math.min(1, Math.abs(f - index)));
  const scale = useTransform(distance, (d) => 1 - d * 0.18);
  const opacity = useTransform(distance, (d) => 1 - d * 0.65);
  return (
    <li className={animated ? "w-screen shrink-0 px-5 lg:w-[62vw] lg:px-6" : ""}>
      <m.div style={animated ? { scale, opacity } : undefined} className="mx-auto max-w-2xl">
        <div className="mx-auto flex max-h-[44vh] min-h-0 w-full max-w-[min(100%,66vh)] items-center justify-center">
          <div className="w-full">{SCREENS[step.id]}</div>
        </div>
        <div className="mt-6 text-center">
          <h3 className="text-2xl font-extrabold tracking-tight text-[#151e1d] sm:text-3xl">
            {step.title}
          </h3>
          <p className="mt-2 text-base text-[#566261]">{step.body}</p>
        </div>
      </m.div>
    </li>
  );
}

export function OrderJourney() {
  const ref = useRef<HTMLDivElement>(null);
  const viewRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotionSafe();
  const [cardWidth, setCardWidth] = useState({ card: 0, view: 0 });
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  // Each station dwells for a moment before the camera travels to the next.
  const focus = useTransform(scrollYProgress, (v) => {
    const raw = clamp((v - 0.03) / 0.92) * (journey.length - 1);
    const whole = Math.floor(raw);
    const part = clamp((raw - whole - 0.2) / 0.6);
    return Math.min(journey.length - 1, whole + part * part * (3 - 2 * part));
  });
  const x = useTransform(
    focus,
    (f) => (cardWidth.view - cardWidth.card) / 2 - f * cardWidth.card,
  );
  const routeFill = useTransform(focus, (f) => f / (journey.length - 1));
  const tokenLeft = useTransform(routeFill, (v) => `${v * 100}%`);

  useEffect(() => {
    const measure = () => {
      const view = viewRef.current;
      const card = view?.querySelector("li");
      if (view && card) {
        setCardWidth({ card: card.offsetWidth, view: view.offsetWidth });
      }
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [reduce]);

  const heading = (
    <h2 className="text-center text-2xl font-extrabold leading-tight tracking-tight text-[#151e1d] sm:text-4xl">
      From first click to final order.
      <span className="block text-[#1f6f7a]">Follow order #1042.</span>
    </h2>
  );

  if (reduce) {
    return (
      <div ref={ref} className="px-5 py-20 lg:pl-20">
        {heading}
        <ol className="mx-auto mt-12 grid max-w-6xl gap-14 md:grid-cols-2">
          {journey.map((step, i) => (
            <Station key={step.id} step={step} index={i} focus={focus} animated={false} />
          ))}
        </ol>
      </div>
    );
  }

  return (
    <div ref={ref} style={{ height: `${journey.length * 55}vh` }} className="relative">
      <div className="sticky top-0 flex h-screen flex-col justify-center gap-6 overflow-hidden pb-4 pt-28 lg:pl-16 lg:pt-16">
        <div className="px-5">{heading}</div>

        {/* Route line with the order ticket riding along it */}
        <div aria-hidden="true" className="relative mx-auto h-8 w-[min(80%,52rem)]">
          <span className="absolute left-0 right-0 top-1/2 h-0.5 bg-[#151e1d]/10" />
          <m.span
            style={{ scaleX: routeFill, transformOrigin: "left" }}
            className="absolute left-0 right-0 top-1/2 h-0.5 bg-[#1f6f7a]"
          />
          {journey.map((step, i) => (
            <span
              key={step.id}
              style={{ left: `${(i / (journey.length - 1)) * 100}%` }}
              className="absolute top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#1f6f7a] bg-white"
            />
          ))}
          <m.span
            style={{ left: tokenLeft }}
            className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 whitespace-nowrap rounded-full bg-[#151e1d] px-3 py-1 text-xs font-extrabold text-white shadow-lg"
          >
            #1042
          </m.span>
        </div>

        <div ref={viewRef} className="overflow-hidden">
          <m.ol style={{ x }} className="flex w-max">
            {journey.map((step, i) => (
              <Station key={step.id} step={step} index={i} focus={focus} animated />
            ))}
          </m.ol>
        </div>
      </div>
    </div>
  );
}

/* 10. Getting started: a line draws across the four steps. */
export function StartLine() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotionSafe();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.55"] });
  const fill = useTransform(scrollYProgress, (v) => (reduce ? 1 : clamp(v)));

  return (
    <div ref={ref} className="relative mx-auto mt-14 max-w-6xl">
      <span className="absolute left-0 right-0 top-0 h-0.5 bg-[#151e1d]/10" />
      <m.span
        style={{ scaleX: fill, transformOrigin: "left" }}
        className="absolute left-0 right-0 top-0 h-0.5 bg-[#3bb3c2]"
      />
      <ol className="grid gap-8 pt-8 sm:grid-cols-2 lg:grid-cols-4">
        {startSteps.map((step, i) => (
          <li key={step.title}>
            <span className="text-4xl font-extrabold text-[#1f6f7a]">{i + 1}</span>
            <h3 className="mt-3 text-lg font-bold text-[#151e1d]">{step.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-[#566261]">{step.body}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

/* 7. A photo that wipes open and drifts inside its frame. */
export function WipePhoto({ src, alt }: { src: string; alt: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotionSafe();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "center center"] });
  const clip = useTransform(scrollYProgress, (v) =>
    reduce ? "inset(0% 0% 0% 0% round 24px)" : `inset(0% ${(1 - clamp(v)) * 100}% 0% 0% round 24px)`,
  );
  const scale = useTransform(scrollYProgress, (v) => (reduce ? 1 : 1.25 - clamp(v) * 0.25));

  return (
    <div ref={ref} className="aspect-4/3 w-full">
      <m.div style={{ clipPath: clip }} className="relative h-full w-full overflow-hidden">
        <m.img
          src={src}
          alt={alt}
          loading="lazy"
          style={{ scale }}
          className="h-full w-full object-cover"
        />
      </m.div>
    </div>
  );
}
