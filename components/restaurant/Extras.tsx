"use client";

import { useRef } from "react";
import { m, useScroll, useTransform } from "motion/react";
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
