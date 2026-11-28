"use client";

import { useRef, useState } from "react";
import {
  m,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from "motion/react";
import { useReducedMotionSafe } from "@/hooks/use-reduced-motion-safe";

const clamp = (v: number) => Math.min(1, Math.max(0, v));

/* ------------------------------------------------------------------ */
/* Offer bar and feature ticker                                        */
/* ------------------------------------------------------------------ */

export function OfferBar() {
  return (
    <a
      href="#pricing"
      className="block bg-[#f7c400] px-4 py-2.5 text-center text-sm font-bold text-[#0c1f33]"
    >
      Launch offer: 50% off POS starter kits this month
    </a>
  );
}

const FEATURES = [
  "Branded website",
  "Mobile app",
  "Restaurant POS",
  "Online ordering",
  "Kitchen display",
  "Loyalty and rewards",
  "Delivery integration",
  "Live reporting",
  "Integrated payments",
];

export function Ribbon() {
  return (
    <div aria-hidden="true" className="overflow-hidden border-t-4 border-[#f7c400] bg-[#0c1f33] py-4">
      <div className="yt-marquee flex w-max" style={{ animationDuration: "38s" }}>
        {[...FEATURES, ...FEATURES].map((feature, i) => (
          <span key={i} className="flex items-center gap-10 whitespace-nowrap px-5 text-base font-bold text-white">
            {feature}
            <span className="h-2 w-2 rotate-45 rounded-[2px] bg-[#3bb3c2]" />
          </span>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* One menu, every channel                                             */
/* ------------------------------------------------------------------ */

const STAGES = [
  { title: "Three products", body: "A branded website, a mobile app and a point of sale." },
  { title: "One system", body: "They share one menu, one customer list and one set of reports." },
  { title: "Change a price once", body: "Update the Margherita and every channel follows instantly." },
  { title: "Sell out once", body: "Mark Garlic Knots sold out and nobody can order them anywhere." },
];

type MenuState = { newPrice: boolean; soldOut: boolean };

function Menu({ newPrice, soldOut }: MenuState) {
  const rows = [
    { name: "Margherita", price: newPrice ? "£13" : "£12", changed: newPrice, out: false },
    { name: "Pepperoni", price: "£14", changed: false, out: false },
    { name: "Garlic Knots", price: soldOut ? "Sold out" : "£6", changed: soldOut, out: soldOut },
  ];
  return (
    <ul className="space-y-[1.6cqw]">
      {rows.map((row) => (
        <li
          key={row.name}
          className={`flex items-center justify-between gap-[2cqw] rounded-[2.4cqw] border px-[3.5cqw] py-[3cqw] text-[5cqw] font-bold transition-colors duration-500 ${
            row.out
              ? "border-[#f3b9a2] bg-[#fdece4] text-[#9a3412]"
              : row.changed
                ? "border-[#f7c400] bg-[#fff6cc] text-[#0c1f33]"
                : "border-[#dde7ee] bg-white text-[#0c1f33]"
          }`}
        >
          <span className={row.out ? "line-through" : ""}>{row.name}</span>
          <span key={row.price} className="animate-scale-in whitespace-nowrap">
            {row.price}
          </span>
        </li>
      ))}
    </ul>
  );
}

function Channel({ label, state, frame }: { label: string; state: MenuState; frame: "web" | "pos" | "app" }) {
  return (
    <div className="[container-type:inline-size]">
      <div
        className={`overflow-hidden bg-[#f6fafc] shadow-[0_30px_60px_-20px_rgba(0,0,0,0.6)] ${
          frame === "app"
            ? "rounded-[9cqw] border-[2.4cqw] border-[#0c1f33]"
            : frame === "pos"
              ? "rounded-[5cqw] border-[2.4cqw] border-[#2b3736]"
              : "rounded-[4cqw] border border-white/20"
        }`}
      >
        {frame === "web" && (
          <div className="flex gap-[1.6cqw] border-b border-[#dde7ee] bg-white px-[3cqw] py-[2.4cqw]">
            <span className="h-[2.4cqw] w-[2.4cqw] rounded-full bg-[#ff6b6b]" />
            <span className="h-[2.4cqw] w-[2.4cqw] rounded-full bg-[#f7c400]" />
            <span className="h-[2.4cqw] w-[2.4cqw] rounded-full bg-[#3bb3c2]" />
          </div>
        )}
        <div className="p-[4cqw]">
          <p className="mb-[3cqw] text-[6cqw] font-extrabold leading-none text-[#0c1f33]">
            Fire &amp; Crust
          </p>
          <Menu {...state} />
          <div
            className={`mt-[3cqw] rounded-[2.4cqw] py-[3cqw] text-center text-[5cqw] font-extrabold ${
              frame === "pos" ? "bg-[#f7c400] text-[#0c1f33]" : "bg-[#3bb3c2] text-[#06202a]"
            }`}
          >
            {frame === "pos" ? "Take payment" : frame === "app" ? "View basket" : "Order now"}
          </div>
        </div>
      </div>
      <p className="mt-3 text-center text-xs font-extrabold uppercase tracking-widest text-[#f7c400]">
        {label}
      </p>
    </div>
  );
}

/** Pinned scene: three separate screens come together and stay in step. */
export function MenuSync() {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotionSafe();
  const [scrolled, setStage] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    setStage(v < 0.2 ? 0 : v < 0.48 ? 1 : v < 0.74 ? 2 : 3);
  });

  // 0 = scattered, 1 = locked together.
  const together = useTransform(scrollYProgress, (v) => {
    const t = clamp(v / 0.34);
    return reduce ? 1 : t * t * (3 - 2 * t);
  });
  const leftX = useTransform(together, (t) => `${(t - 1) * 45}%`);
  const leftR = useTransform(together, (t) => (t - 1) * 14);
  const rightX = useTransform(together, (t) => `${(1 - t) * 45}%`);
  const rightR = useTransform(together, (t) => (1 - t) * 14);
  const midY = useTransform(together, (t) => (1 - t) * 44);
  const lineScale = useTransform(together, (t) => clamp((t - 0.7) / 0.3));

  const stage = reduce ? 3 : scrolled;
  const state = { newPrice: stage >= 2, soldOut: stage >= 3 };

  return (
    <div ref={ref} style={reduce ? undefined : { height: "280vh" }} className="relative bg-[#0c1f33]">
      <div
        className={`flex flex-col items-center justify-center gap-6 overflow-hidden px-4 lg:pl-24 lg:pr-8 ${
          reduce ? "py-20" : "sticky top-0 h-screen pb-6 pt-28 lg:pt-16"
        }`}
      >
        <div className="relative min-h-28 w-full max-w-2xl text-center">
          <h2 className="sr-only">One menu. One customer. Every channel.</h2>
          {STAGES.map((item, i) => (
            <m.div
              key={item.title}
              aria-hidden={i !== stage}
              initial={false}
              animate={{ opacity: i === stage ? 1 : 0, y: i === stage ? 0 : i < stage ? -18 : 18 }}
              transition={{ duration: 0.4 }}
              className="absolute inset-0"
            >
              <p className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl">{item.title}</p>
              <p className="mt-3 text-base text-white/70 sm:text-lg">{item.body}</p>
            </m.div>
          ))}
        </div>

        <div className="relative w-full max-w-4xl">
          {/* The shared line that joins the three once they meet */}
          <m.span
            style={{ scaleX: lineScale }}
            aria-hidden="true"
            className="absolute left-[16%] right-[16%] top-[38%] hidden h-1 rounded-full bg-[#3bb3c2] sm:block"
          />
          <div className="relative grid grid-cols-2 items-center gap-x-3 gap-y-4 sm:grid-cols-3 sm:gap-8">
            <m.div style={{ x: leftX, rotate: leftR }}>
              <Channel label="Website" frame="web" state={state} />
            </m.div>
            <m.div
              style={{ y: midY }}
              className="order-3 col-span-2 mx-auto w-1/2 sm:order-none sm:col-span-1 sm:w-auto"
            >
              <Channel label="Point of sale" frame="pos" state={state} />
            </m.div>
            <m.div style={{ x: rightX, rotate: rightR }} className="order-2 sm:order-none">
              <Channel label="Mobile app" frame="app" state={state} />
            </m.div>
          </div>
        </div>

        <p className="text-xs text-white/50">Illustrative menu</p>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* In real restaurants                                                 */
/* ------------------------------------------------------------------ */

const SCENES = [
  {
    src: "/restaurant-platform/scene-floor.svg",
    alt: "Illustration of a staff member taking an order on the point of sale",
    title: "Front of house",
    body: "Staff take dine in and takeaway orders on the POS in seconds.",
  },
  {
    src: "/restaurant-platform/scene-office.svg",
    alt: "Illustration of an owner checking sales on a phone",
    title: "In the office",
    body: "Owners watch sales, stock and staff from their phone, anywhere.",
  },
  {
    src: "/restaurant-platform/scene-table.svg",
    alt: "Illustration of a guest ordering from a restaurant website on a laptop",
    title: "At the table",
    body: "Guests browse and order direct from your branded website, no app store needed.",
  },
];

export function RealScenes() {
  const ref = useRef<HTMLUListElement>(null);
  const reduce = useReducedMotionSafe();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.95", "start 0.3"] });
  // The outer two fan in from the sides while the middle one rises.
  const spread = useTransform(scrollYProgress, (v) => (reduce ? 0 : 1 - clamp(v)));
  const first = useTransform(spread, (s) => `translate3d(${-s * 12}%, ${s * 40}px, 0) rotate(${-s * 7}deg)`);
  const second = useTransform(spread, (s) => `translate3d(0, ${s * 120}px, 0)`);
  const third = useTransform(spread, (s) => `translate3d(${s * 12}%, ${s * 40}px, 0) rotate(${s * 7}deg)`);
  const moves = [first, second, third];

  return (
    <ul ref={ref} className="mx-auto mt-12 grid max-w-6xl gap-6 lg:grid-cols-3">
      {SCENES.map((scene, i) => (
        <m.li key={scene.title} style={{ transform: moves[i] }}>
          <figure className="group h-full overflow-hidden rounded-3xl border border-[#dfe7e5] bg-white">
            <div className="overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={scene.src}
                alt={scene.alt}
                width={400}
                height={300}
                loading="lazy"
                className="h-auto w-full transition-transform duration-700 group-hover:scale-105"
              />
            </div>
            <figcaption className="p-6">
              <h3 className="text-xl font-bold text-[#151e1d]">{scene.title}</h3>
              <p className="mt-2 text-base leading-relaxed text-[#566261]">{scene.body}</p>
            </figcaption>
          </figure>
        </m.li>
      ))}
    </ul>
  );
}
