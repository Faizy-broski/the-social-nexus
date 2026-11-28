"use client";

import { useState } from "react";
import { ArrowRight, Check, ChevronDown } from "lucide-react";
import { m } from "motion/react";
import { Reveal } from "@/components/motion/Reveal";
import { DemoForm } from "@/components/restaurant/DemoForm";
import { MenuSync, OfferBar, RealScenes, Ribbon } from "@/components/restaurant/Extras";
import {
  HeroDevices,
  OrderJourney,
  StackedProducts,
  StartLine,
  WipePhoto,
} from "@/components/restaurant/Scenes";
import {
  audiences,
  benefits,
  planChoices,
  plans,
  restaurantFaqs,
  tools,
} from "@/lib/restaurant-platform-content";

const PAD = "px-5 sm:px-8 md:px-12 lg:pl-28 lg:pr-12";
const H2 = "text-3xl font-extrabold leading-[1.1] tracking-tight text-[#151e1d] sm:text-5xl";
const LEAD = "text-base leading-relaxed text-[#566261] sm:text-lg";

const NAV = [
  ["Platform", "#platform"],
  ["One menu", "#one-menu"],
  ["Who it’s for", "#restaurants"],
  ["Pricing", "#pricing"],
  ["Getting started", "#getting-started"],
];

// Same number as the site's floating WhatsApp button, with a ready-typed message.
const WHATSAPP_CALL = `https://wa.me/447462254013?text=${encodeURIComponent(
  "Hi, I'd like to book a call about your restaurant platform.",
)}`;

export function RestaurantPlatformPage() {
  const [tool, setTool] = useState(0);
  const [audience, setAudience] = useState(0);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [annual, setAnnual] = useState(true);
  const [plan, setPlan] = useState<(typeof planChoices)[number]>();

  return (
    <main className="relative overflow-x-clip bg-[#fcfefd] text-[#151e1d]" data-header-theme="light">
      <OfferBar />

      {/* 1. Hero */}
      <section className={`bg-[#e9f8f3] pb-10 pt-28 text-center lg:pt-20 ${PAD}`}>
        <Reveal variant="up">
          <p className="text-xs font-bold uppercase tracking-widest text-[#1f6f7a]">
            The Social Nexus · Restaurant management, connected
          </p>
          <h1 className="mt-5 text-[clamp(2.5rem,7vw,5.5rem)] font-extrabold leading-[1.02] tracking-[-0.04em] text-[#151e1d]">
            Your restaurant.
            <span className="block text-[#1f6f7a]">Everything connected.</span>
          </h1>
          <p className={`mx-auto mt-6 max-w-2xl ${LEAD}`}>
            From online ordering and branded apps to POS, kitchen operations, and
            delivery. One platform that brings it all together, so you can focus on
            the food.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-5">
            <a
              href={WHATSAPP_CALL}
              target="_blank"
              rel="noopener noreferrer"
              className="press-scale inline-flex h-12 items-center gap-2 rounded-lg bg-[#151e1d] px-6 text-sm font-bold text-white"
            >
              Book a call
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <a href="#platform" className="text-sm font-bold underline-offset-4 hover:underline">
              Explore the platform
            </a>
          </div>
        </Reveal>
        <HeroDevices />
      </section>

      <Ribbon />

      {/* In-page navigation */}
      <nav
        aria-label="On this page"
        className={`sticky top-16 z-30 flex h-14 items-center justify-between gap-4 border-b border-[#dfe7e5] bg-white/95 backdrop-blur lg:top-0 ${PAD}`}
      >
        <div className="flex gap-6 overflow-x-auto whitespace-nowrap text-sm font-semibold text-[#566261] [scrollbar-width:none]">
          {NAV.map(([label, href]) => (
            <a key={href} href={href} className="hover:text-[#151e1d]">
              {label}
            </a>
          ))}
        </div>
        <a
          href={WHATSAPP_CALL}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 rounded-lg bg-[#151e1d] px-4 py-2 text-xs font-bold text-white"
        >
          Book a call
        </a>
      </nav>

      {/* 2 + 3. Platform: stacked product cards */}
      <section id="platform" className={`scroll-mt-28 py-24 ${PAD}`}>
        <Reveal variant="up" className="mx-auto mb-14 max-w-3xl text-center">
          <h2 className={H2}>One platform. Every part of your restaurant.</h2>
          <p className={`mt-4 ${LEAD}`}>
            Your front of house. Your back of house. Your online presence. Not
            separate systems, but a connected way to run your business.
          </p>
        </Reveal>
        <StackedProducts />
      </section>

      {/* 4. One menu, every channel */}
      <section id="one-menu" data-header-theme="dark" className="scroll-mt-14">
        <MenuSync />
      </section>

      {/* 5. Peak */}
      <section id="journey" className="bg-[#e9f8f3]">
        <OrderJourney />
      </section>

      {/* 6. Tools: the visitor picks */}
      <section id="tools" data-header-theme="dark" className={`scroll-mt-28 bg-[#151e1d] py-24 text-white ${PAD}`}>
        <div className="mx-auto max-w-6xl">
          <Reveal variant="up">
            <h2 className="text-3xl font-extrabold leading-[1.1] tracking-tight text-white sm:text-5xl">
              More tools. One connected operation.
            </h2>
          </Reveal>
          <div className="mt-12 grid gap-10 lg:grid-cols-2">
            <div role="tablist" aria-label="Platform tools" aria-orientation="vertical">
              {tools.map((item, i) => (
                <button
                  key={item.name}
                  type="button"
                  role="tab"
                  aria-selected={i === tool}
                  aria-controls="tool-panel"
                  onClick={() => setTool(i)}
                  className={`flex w-full items-center justify-between border-b border-white/10 py-4 text-left text-base font-semibold transition-colors ${
                    i === tool ? "text-[#6fd0dc]" : "text-white/60 hover:text-white"
                  }`}
                >
                  {item.name}
                  <ArrowRight
                    className={`h-4 w-4 transition-transform ${i === tool ? "translate-x-1" : ""}`}
                    aria-hidden="true"
                  />
                </button>
              ))}
            </div>
            <m.div
              key={tool}
              id="tool-panel"
              role="tabpanel"
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="self-center rounded-3xl bg-white/5 p-6 sm:p-8"
            >
              <ul className="space-y-3">
                {tools[tool].rows.map((row) => (
                  <li key={row} className="flex items-center gap-3 rounded-xl bg-white px-4 py-4 text-sm font-bold text-[#151e1d]">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#3bb3c2]" />
                    {row}
                  </li>
                ))}
              </ul>
              <h3 className="mt-6 text-2xl font-bold text-white">{tools[tool].name}</h3>
              <p className="mt-2 text-base leading-relaxed text-white/70">{tools[tool].body}</p>
              <p className="mt-4 text-xs text-white/50">Illustrative platform view</p>
            </m.div>
          </div>
        </div>
      </section>

      {/* 7. Calm: photo wipe */}
      <section className={`py-24 ${PAD}`}>
        <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2">
          <WipePhoto
            src="/restaurant-platform/restaurant-service.webp"
            alt="A chef plating a burger during service in a busy restaurant"
          />
          <div>
            <h2 className={H2}>Less complexity. More control. Better service.</h2>
            <p className={`mt-4 ${LEAD}`}>
              Good food takes focus. TSN brings the moving parts together, so you
              spend less time managing systems and more time running your
              restaurant.
            </p>
            <ul className="mt-8 divide-y divide-[#dfe7e5] border-y border-[#dfe7e5]">
              {benefits.map((item, i) => (
                <Reveal key={item.title} variant="up" delay={i * 0.08}>
                  <li className="py-4">
                    <h3 className="text-lg font-bold text-[#151e1d]">{item.title}</h3>
                    <p className="mt-1 text-sm text-[#566261]">{item.body}</p>
                  </li>
                </Reveal>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* In real restaurants */}
      <section className={`pb-24 ${PAD}`}>
        <Reveal variant="up" className="mx-auto max-w-6xl">
          <h2 className={H2}>On the floor, in the office and at the table.</h2>
          <p className={`mt-4 max-w-2xl ${LEAD}`}>
            One system for your team and your guests, on every device they already use.
          </p>
        </Reveal>
        <RealScenes />
      </section>

      {/* 8. Pricing */}
      <section id="pricing" className={`scroll-mt-28 bg-[#f0f4f3] py-24 ${PAD}`}>
        <Reveal variant="up" className="mx-auto max-w-3xl text-center">
          <h2 className={H2}>Plans that fit your restaurant.</h2>
          <p className={`mt-4 ${LEAD}`}>
            Choose the package to manage operations, serve customers and grow your business.
          </p>
          <div role="group" aria-label="Billing" className="mt-8 inline-flex rounded-full border border-[#dfe7e5] bg-white p-1">
            {[
              ["Billed annually", true],
              ["Billed monthly", false],
            ].map(([label, value]) => (
              <button
                key={String(label)}
                type="button"
                aria-pressed={annual === value}
                onClick={() => setAnnual(Boolean(value))}
                className={`rounded-full px-5 py-2.5 text-sm font-bold ${
                  annual === value ? "bg-[#151e1d] text-white" : "text-[#151e1d]"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </Reveal>
        <div className="mx-auto mt-12 grid max-w-6xl gap-5 lg:grid-cols-3">
          {plans.map((item, i) => (
            <Reveal
              key={item.name}
              variant="up"
              delay={i * 0.12}
              className={`relative flex flex-col rounded-3xl border bg-white p-7 ${
                item.recommended
                  ? "border-2 border-[#f7c400] shadow-[0_24px_50px_-24px_rgba(247,196,0,0.8)]"
                  : "border-[#dfe7e5]"
              }`}
            >
              {item.recommended && (
                <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-[#f7c400] px-4 py-1 text-xs font-extrabold text-[#0c1f33]">
                  Recommended
                </span>
              )}
              <h3 className="text-2xl font-bold text-[#151e1d]">{item.name}</h3>
              <p className="mt-2 min-h-12 text-sm text-[#566261]">{item.summary}</p>
              <p className="mt-6 flex items-baseline gap-1.5">
                <span className="text-sm text-[#566261]">From £</span>
                <span
                  key={String(annual)}
                  className="animate-scale-in text-6xl font-extrabold tracking-tighter text-[#151e1d]"
                >
                  {annual ? item.annual : item.monthly}
                </span>
                <span className="text-sm text-[#566261]">/month</span>
              </p>
              <p className="mt-1 text-xs text-[#566261]">
                {annual
                  ? `Billed annually, per site. £${item.monthly} if billed monthly.`
                  : `Billed monthly, per site. £${item.annual} if billed annually.`}
              </p>
              <a
                href="#book-demo"
                onClick={() => setPlan(item.name as (typeof planChoices)[number])}
                className={`press-scale mt-5 flex h-12 items-center justify-center rounded-lg text-sm font-bold ${
                  item.recommended ? "bg-[#f7c400] text-[#0c1f33]" : "bg-[#3bb3c2] text-[#06202a]"
                }`}
              >
                Sign up
              </a>
              <ul className="mt-6 space-y-2.5 border-t border-[#dfe7e5] pt-6">
                {item.features.map((feature) => (
                  <li key={feature} className="flex gap-3 text-sm text-[#151e1d]">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#1f6f7a]" aria-hidden="true" />
                    {feature}
                  </li>
                ))}
              </ul>
            </Reveal>
          ))}
        </div>
      </section>

      {/* 9. Who it is for */}
      <section id="restaurants" className={`scroll-mt-28 py-24 ${PAD}`}>
        <div className="mx-auto max-w-4xl text-center">
          <h2 className={H2}>Built around your restaurant.</h2>
          <div className="mt-8 flex flex-wrap justify-center gap-2">
            {audiences.map((item, i) => (
              <button
                key={item.name}
                type="button"
                aria-pressed={i === audience}
                onClick={() => setAudience(i)}
                className={`press-scale rounded-full border px-5 py-2.5 text-sm font-bold ${
                  i === audience ? "border-[#151e1d] bg-[#151e1d] text-white" : "border-[#c9d4d2] text-[#151e1d]"
                }`}
              >
                {item.name}
              </button>
            ))}
          </div>
          <m.p
            key={audience}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="mx-auto mt-8 min-h-24 max-w-2xl text-xl leading-relaxed text-[#151e1d] sm:text-2xl"
          >
            {audiences[audience].body}
          </m.p>
        </div>
      </section>

      {/* 10. Getting started */}
      <section id="getting-started" className={`scroll-mt-28 pb-24 ${PAD}`}>
        <h2 className={`mx-auto max-w-6xl ${H2}`}>Getting started is simple.</h2>
        <StartLine />
      </section>

      {/* 12. Questions */}
      <section id="faq" className={`scroll-mt-28 py-24 ${PAD}`}>
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-[1fr_2fr]">
          <h2 className={H2}>Good questions. Straight answers.</h2>
          <div className="border-t border-[#dfe7e5]">
            {restaurantFaqs.map((faq, i) => {
              const open = openFaq === i;
              return (
                <div key={faq.question} className="border-b border-[#dfe7e5]">
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() => setOpenFaq(open ? null : i)}
                    className="flex w-full items-center justify-between gap-4 py-5 text-left text-base font-bold text-[#151e1d]"
                  >
                    {faq.question}
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 transition-transform ${open ? "rotate-180" : ""}`}
                      aria-hidden="true"
                    />
                  </button>
                  <div
                    className={`grid transition-[grid-template-rows,opacity] duration-300 ${
                      open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="pb-5 text-base leading-relaxed text-[#566261]">{faq.answer}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 13. Close: the demo form */}
      <section id="book-demo" data-header-theme="dark" className={`scroll-mt-28 bg-[#151e1d] py-24 ${PAD}`}>
        <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-2">
          <Reveal variant="right">
            <h2 className="text-4xl font-extrabold leading-[1.05] tracking-tight text-white sm:text-6xl">
              Book a call with our team.
            </h2>
            <p className="mt-5 max-w-md text-lg leading-relaxed text-white/70">
              Talk through your restaurant with one of our specialists, with no
              pressure.
            </p>
            <ul className="mt-6 space-y-2.5">
              {[
                "Find the right plan for your restaurant",
                "See the website, app and POS working together",
                "Plan your menu setup and go live date",
              ].map((item) => (
                <li key={item} className="flex gap-3 text-base text-white">
                  <Check className="mt-1 h-4 w-4 shrink-0 text-[#f7c400]" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
            <div className="mt-8 rounded-2xl bg-white/8 p-5">
              <p className="font-bold text-[#f7c400]">What happens next</p>
              <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm text-white/80">
                <li>Send us your details</li>
                <li>We confirm a time that suits you</li>
                <li>You chat with your specialist</li>
              </ol>
            </div>
          </Reveal>
          <div className="rounded-3xl bg-white p-6 sm:p-8">
            <DemoForm plan={plan} />
          </div>
        </div>
      </section>
    </main>
  );
}
