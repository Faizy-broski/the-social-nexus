"use client";

import { useState } from "react";
import { ArrowRight, Check, ChevronDown } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";
import { DemoForm } from "@/components/restaurant/DemoForm";
import { OfferBar, RealScenes, Ribbon } from "@/components/restaurant/Extras";
import {
  planChoices,
  plans,
  restaurantFaqs,
} from "@/lib/restaurant-platform-content";

/* Palette taken from the approved restaurant design. */
const INK = "text-[#0c1f33]";
const MUTED = "text-[#5a6b7c]";
const PAD = "px-5 sm:px-8 md:px-12 lg:pl-28 lg:pr-12";
const KICK = "text-sm font-extrabold uppercase tracking-[0.12em] text-[#238797]";
const H2 = `mt-2 text-3xl font-extrabold leading-[1.1] tracking-[-0.03em] sm:text-5xl ${INK}`;
const BTN =
  "press-scale inline-flex h-12 items-center justify-center gap-2 rounded-full px-6 text-[15px] font-extrabold transition-transform duration-200 hover:-translate-y-0.5";

const WHATSAPP_CALL = `https://wa.me/447462254013?text=${encodeURIComponent(
  "Hi, I'd like to book a call about your restaurant platform.",
)}`;

const NAV = [
  ["Products", "#products"],
  ["Touchpoints", "#touchpoints"],
  ["How it works", "#how"],
  ["Pricing", "#pricing"],
  ["FAQ", "#faq"],
];

const PRODUCTS = [
  {
    icon: "🌐",
    title: "Branded website",
    body: "A fast, SEO friendly ordering site on your own domain, so guests order direct and you keep the margin.",
    points: ["Custom domain and branding", "Pickup, delivery and scheduled orders", "Built in promo codes and upsells"],
    link: "See website plan",
  },
  {
    icon: "📱",
    title: "Mobile app",
    body: "Your own iOS and Android app with your logo, loyalty and push notifications to bring guests back.",
    points: ["Published under your name", "Points, rewards and offers", "Reorder in two taps"],
    link: "See web and app plan",
  },
  {
    icon: "🧾",
    title: "Restaurant POS",
    body: "Run the floor, counter and kitchen from one system, with every online order flowing straight in.",
    points: ["Dine in, takeaway and handheld", "Kitchen display and printers", "Inventory, staff and payments"],
    link: "See POS plan",
  },
];

const TOUCHPOINTS = [
  {
    tab: "Website",
    title: "Turn visitors into direct orders",
    body: "Your site loads fast on any phone, shows your best sellers first and suggests add ons at checkout. Direct orders skip marketplace commission.",
    rows: ["Pickup and delivery", "Best sellers first", "Add ons at checkout"],
  },
  {
    tab: "Mobile app",
    title: "Be on your guests’ home screen",
    body: "Launch a branded app with loyalty, saved favourites and push offers. Regulars reorder in seconds and you own the relationship.",
    rows: ["Points and rewards", "Push offers", "Reorder in two taps"],
  },
  {
    tab: "POS",
    title: "A POS your team learns quickly",
    body: "Take orders at the table, split bills, fire tickets to the kitchen and cash up in minutes. Online and in store orders land in one queue.",
    rows: ["Table and counter orders", "Kitchen tickets", "One queue for every channel"],
  },
];

const STEPS = [
  ["✍️", "Sign up", "Pick the Website, Web & App or POS plan that suits your restaurant."],
  ["🎨", "We build it", "We design your branded website and app and load your menu for you."],
  ["🧾", "Set up and train", "Your POS is connected and your team is trained on the system."],
  ["🚀", "Go live and grow", "Take orders everywhere and watch sales and loyalty grow in one dashboard."],
];

/* ---------------- hero mockups: plain markup, drawn once ---------------- */

function Dots() {
  return (
    <span className="flex gap-1.5">
      <i className="h-2 w-2 rounded-full bg-[#ff6b6b]" />
      <i className="h-2 w-2 rounded-full bg-[#f7c400]" />
      <i className="h-2 w-2 rounded-full bg-[#3bb3c3]" />
    </span>
  );
}

function HeroStage() {
  const menu = [
    ["Margherita", "£12"],
    ["Pepperoni", "£14"],
    ["Garlic Knots", "£6"],
  ];
  return (
    <div
      aria-hidden="true"
      className="relative grid gap-5 sm:grid-cols-[1.55fr_1fr] sm:grid-rows-[auto_auto]"
    >
      {/* Soft glow behind the devices */}
      <span className="pointer-events-none absolute left-[10%] top-[8%] -z-10 h-[84%] w-[80%] rounded-full bg-[radial-gradient(circle,rgba(59,179,195,0.35),transparent_68%)]" />

      <div className="rp-float relative rounded-2xl border border-[#dde7ee] bg-white shadow-[0_18px_40px_rgba(12,31,51,0.14)]">
        <span className="absolute -top-3 left-4 z-10 rounded-full bg-[#f7c400] px-3 py-1 text-[11px] font-extrabold tracking-wider text-[#0c1f33]">
          WEBSITE
        </span>
        <div className="flex items-center gap-2 border-b border-[#dde7ee] px-4 py-3">
          <Dots />
          <em className="ml-2 flex-1 rounded-full bg-[#f6fafc] px-3 py-1 text-[11px] not-italic text-[#5a6b7c]">
            fireandcrust.com
          </em>
        </div>
        <div className="p-3">
          <div className="mb-2.5 rounded-xl bg-[linear-gradient(120deg,#0c1f33,#17415a)] p-4 text-white">
            <b className="block text-lg tracking-tight">Hungry? Order direct.</b>
            <small className="mb-2.5 mt-0.5 block text-[11px] text-[#b9cbd9]">Pickup &amp; delivery</small>
            <span className="inline-block rounded-full bg-[#f7c400] px-3.5 py-1.5 text-[11px] font-extrabold text-[#0c1f33]">
              Order now
            </span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {menu.map(([name, price]) => (
              <div key={name} className="rounded-xl border border-[#dde7ee] bg-[#f6fafc] p-2 text-[11px] font-bold">
                <u className="mb-1 block h-8 rounded-lg bg-[linear-gradient(135deg,#3bb3c3,#f7c400)]" />
                {name}
                <b className="block text-[#1b8697]">{price}</b>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="rp-float relative row-span-2 flex rounded-[1.9rem] bg-[#0c1f33] p-2 shadow-[0_18px_40px_rgba(12,31,51,0.22)] [animation-delay:-2s] sm:col-start-2 sm:row-start-1">
        <span className="absolute -top-3 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-full bg-[#f7c400] px-3 py-1 text-[11px] font-extrabold tracking-wider text-[#0c1f33]">
          MOBILE APP
        </span>
        <div className="flex-1 rounded-[1.5rem] bg-white p-3">
          <div className="mb-2.5 h-20 rounded-xl bg-[linear-gradient(135deg,#3bb3c3,#f7c400)]" />
          <div className="text-sm font-extrabold">Fire &amp; Crust</div>
          {menu.map(([name, price]) => (
            <div key={name} className="flex justify-between border-b border-[#dde7ee] py-2 text-xs font-semibold">
              {name}
              <span>{price}</span>
            </div>
          ))}
          <div className="mt-3.5 rounded-xl bg-[#3bb3c3] py-2.5 text-center text-sm font-extrabold">
            View basket · 2
          </div>
        </div>
      </div>

      <div className="rp-float relative rounded-2xl bg-[#0c1f33] p-3.5 shadow-[0_18px_40px_rgba(12,31,51,0.22)] [animation-delay:-4s] sm:col-start-1 sm:row-start-2">
        <span className="absolute -top-3 left-4 z-10 rounded-full bg-[#f7c400] px-3 py-1 text-[11px] font-extrabold tracking-wider text-[#0c1f33]">
          POS
        </span>
        <div className="rounded-xl bg-white p-3.5">
          <div className="mb-1.5 text-sm font-extrabold">Table 12 · Dine in</div>
          {[
            ["2 × Margherita", "£24.00"],
            ["1 × Truffle Fries", "£9.50"],
            ["2 × Lemonade", "£7.00"],
          ].map(([item, cost]) => (
            <div key={item} className="flex justify-between border-b border-dashed border-[#dde7ee] py-1.5 text-[13px]">
              {item}
              <span>{cost}</span>
            </div>
          ))}
          <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs font-semibold">
            {["Mains", "Starters", "Drinks"].map((c, i) => (
              <span
                key={c}
                className={`rounded-lg border p-2 ${i === 0 ? "border-[#3bb3c3] bg-[#3bb3c3] text-[#06202a]" : "border-[#dde7ee] bg-[#f6fafc]"}`}
              >
                {c}
              </span>
            ))}
          </div>
          <div className="mt-3 rounded-lg bg-[#f7c400] py-2.5 text-center text-sm font-extrabold">Charge £40.50</div>
        </div>
      </div>
    </div>
  );
}

export function RestaurantPlatformPage() {
  const [tab, setTab] = useState(0);
  const [annual, setAnnual] = useState(true);
  const [plan, setPlan] = useState<(typeof planChoices)[number]>();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const active = TOUCHPOINTS[tab];

  return (
    <main className="relative overflow-x-clip bg-[#f6fafc] text-[#0c1f33]" data-header-theme="light">
      <OfferBar />

      {/* Hero */}
      <section className={`relative overflow-hidden pb-14 pt-24 lg:pt-16 ${PAD}`}>
        {/* Dotted backdrop, faded out toward the bottom */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[28rem] bg-[radial-gradient(#dde7ee_1.6px,transparent_1.7px)] [background-size:26px_26px] [mask-image:linear-gradient(180deg,#000_10%,transparent_85%)]"
        />
        <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-16 h-96 w-96 rounded-full bg-[#3bb3c3] opacity-15 blur-[70px]" />
        <div aria-hidden="true" className="pointer-events-none absolute -left-24 top-72 h-80 w-80 rounded-full bg-[#f7c400] opacity-15 blur-[70px]" />

        <div className="relative mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-[1.05fr_1fr] lg:gap-12">
          <Reveal variant="up">
            <span className="mb-5 inline-block rounded-full border border-[#dde7ee] bg-white px-3.5 py-1.5 text-[13px] font-bold text-[#238797]">
              One platform. Three ways to sell.
            </span>
            <h1 className="text-[clamp(2.3rem,5.2vw,3.75rem)] font-extrabold leading-[1.04] tracking-[-0.045em]">
              Your website, mobile app and POS,{" "}
              <em className="bg-[linear-gradient(90deg,#2a9fb1,#e0a800)] bg-clip-text not-italic text-transparent">
                working as one.
              </em>
            </h1>
            <p className={`mt-5 max-w-lg text-lg ${MUTED}`}>
              The Social Nexus gives restaurants a branded ordering website, a mobile app and a powerful POS that share
              one menu, one customer list and one set of reports. Plans from £49 a month.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href="#pricing" className={`${BTN} bg-[#f7c400] text-[#0c1f33]`}>
                Sign up now
              </a>
              <a
                href={WHATSAPP_CALL}
                target="_blank"
                rel="noopener noreferrer"
                className={`${BTN} border-[1.5px] border-[#0c1f33]`}
              >
                Book a call
              </a>
            </div>
          </Reveal>
          <Reveal variant="up" delay={0.15}>
            <HeroStage />
          </Reveal>
        </div>
      </section>

      <Ribbon />

      {/* In-page navigation */}
      <nav
        aria-label="On this page"
        className={`sticky top-16 z-30 flex h-14 items-center justify-between gap-4 border-b border-[#dde7ee] bg-white/95 backdrop-blur lg:top-0 ${PAD}`}
      >
        <div className="flex gap-6 overflow-x-auto whitespace-nowrap text-sm font-semibold text-[#5a6b7c] [scrollbar-width:none]">
          {NAV.map(([label, href]) => (
            <a key={href} href={href} className="hover:text-[#0c1f33]">
              {label}
            </a>
          ))}
        </div>
        <a
          href={WHATSAPP_CALL}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 rounded-full bg-[#0c1f33] px-4 py-2 text-xs font-bold text-white"
        >
          Book a call
        </a>
      </nav>

      {/* Products */}
      <section id="products" className={`scroll-mt-28 py-20 ${PAD}`}>
        <div className="mx-auto max-w-6xl">
          <Reveal variant="up">
            <span className={KICK}>The platform</span>
            <h2 className={H2}>Everything you need to sell, in three products</h2>
            <p className={`mt-3 max-w-xl text-lg ${MUTED}`}>
              Each product is strong alone. Together they remove double entry, menu mismatches and missing customer
              data.
            </p>
          </Reveal>
          <div className="mt-11 grid gap-5 lg:grid-cols-3">
            {PRODUCTS.map((item, i) => (
              <Reveal
                key={item.title}
                variant="up"
                delay={i * 0.1}
                className="group rounded-3xl border border-[#dde7ee] bg-white p-7 transition-[transform,box-shadow] duration-300 hover:-translate-y-2 hover:shadow-[0_22px_44px_rgba(12,31,51,0.14)]"
              >
                <span className="mb-4 grid h-12 w-12 place-items-center rounded-2xl bg-[#3bb3c3] text-2xl">
                  {item.icon}
                </span>
                <h3 className="text-[22px] font-extrabold tracking-tight">{item.title}</h3>
                <p className={`mt-2 ${MUTED}`}>{item.body}</p>
                <ul className="mt-4 space-y-1.5 text-[15px]">
                  {item.points.map((point) => (
                    <li key={point} className="flex gap-2.5">
                      <Check className="mt-1 h-4 w-4 shrink-0 text-[#238797]" aria-hidden="true" />
                      {point}
                    </li>
                  ))}
                </ul>
                <a href="#pricing" className="mt-4 inline-flex items-center gap-1 font-extrabold text-[#238797]">
                  {item.link}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </a>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Touchpoints */}
      <section id="touchpoints" className={`scroll-mt-28 pb-20 ${PAD}`}>
        <div className="mx-auto max-w-6xl">
          <Reveal variant="up">
            <span className={KICK}>Every touchpoint</span>
            <h2 className={H2}>One menu. One customer. Every channel.</h2>
          </Reveal>
          <div role="tablist" aria-label="Touchpoints" className="mb-5 mt-8 flex flex-wrap gap-2">
            {TOUCHPOINTS.map((item, i) => (
              <button
                key={item.tab}
                type="button"
                role="tab"
                aria-selected={i === tab}
                onClick={() => setTab(i)}
                className={`rounded-full border-[1.5px] px-5 py-2.5 text-[15px] font-semibold transition-colors ${
                  i === tab ? "border-[#0c1f33] bg-[#0c1f33] text-white" : "border-[#dde7ee] bg-white"
                }`}
              >
                {item.tab}
              </button>
            ))}
          </div>
          {/* key remounts the panel so its entrance replays on each tab */}
          <div
            key={tab}
            role="tabpanel"
            className="rp-pop relative grid items-center gap-8 overflow-hidden rounded-[1.75rem] bg-[#0c1f33] p-7 text-[#eef6fb] sm:p-11 md:grid-cols-2"
          >
            <span aria-hidden="true" className="rp-spin absolute -right-14 -top-14 h-60 w-60 rounded-full border-2 border-dashed border-[#3bb3c3]/40" />
            <div className="relative">
              <h3 className="text-3xl font-extrabold tracking-tight">{active.title}</h3>
              <p className="mb-5 mt-3 text-[#b9cbd9]">{active.body}</p>
              <a href="#pricing" className={`${BTN} bg-[#f7c400] text-[#0c1f33]`}>
                See plans
              </a>
            </div>
            <div className="relative grid gap-2.5 rounded-[1.25rem] bg-[linear-gradient(135deg,#3bb3c3,#f7c400)] p-5">
              {active.rows.map((row, i) => (
                <div
                  key={row}
                  style={{ animationDelay: `${i * 0.12}s` }}
                  className="rp-slide flex items-center gap-3 rounded-xl bg-white/95 px-4 py-3 text-sm font-semibold text-[#0c1f33]"
                >
                  <span className="h-2 w-2 rounded-full bg-[#1b8697]" />
                  {row}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="relative scroll-mt-28 bg-[#fff6e4]">
        <div aria-hidden="true" className="h-9 bg-[repeating-linear-gradient(90deg,#3bb3c3_0_40px,#fff_40px_80px)]" />
        <div className={`pb-28 pt-20 ${PAD}`}>
          <div className="mx-auto max-w-6xl">
            <Reveal variant="up" className="text-center">
              <span className={KICK}>How it works</span>
              <h2 className={H2}>From sign up to first order in four steps</h2>
              <p className={`mx-auto mt-3 max-w-xl text-lg ${MUTED}`}>
                We do the heavy lifting so you can stay focused on the food.
              </p>
            </Reveal>
            <ol className="relative mt-16 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
              <span aria-hidden="true" className="absolute left-[12%] right-[12%] top-0.5 hidden border-t-[3px] border-dashed border-[#3bb3c3]/55 lg:block" />
              {STEPS.map(([emoji, title, body], i) => (
                <Reveal
                  key={title}
                  variant="up"
                  delay={i * 0.1}
                  className="relative rounded-[1.4rem] border border-[#dde7ee] bg-white px-5 pb-6 pt-9 text-center"
                >
                  <b className="absolute -top-5 left-1/2 grid h-11 w-11 -translate-x-1/2 place-items-center rounded-full bg-[#f7c400] text-xl font-extrabold shadow-[0_0_0_6px_#fff6e4]">
                    {i + 1}
                  </b>
                  <div className="rp-float mb-1.5 text-4xl" style={{ animationDelay: `${i * -0.8}s` }}>
                    {emoji}
                  </div>
                  <h3 className="text-xl font-extrabold tracking-tight">{title}</h3>
                  <p className={`mt-1.5 text-[15px] ${MUTED}`}>{body}</p>
                </Reveal>
              ))}
            </ol>
            <div className="mt-11 flex flex-wrap justify-center gap-3">
              <a href="#pricing" className={`${BTN} bg-[#f7c400] text-[#0c1f33]`}>
                Get started
              </a>
              <a
                href={WHATSAPP_CALL}
                target="_blank"
                rel="noopener noreferrer"
                className={`${BTN} border-[1.5px] border-[#0c1f33]`}
              >
                Talk to our team
              </a>
            </div>
          </div>
        </div>
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-8 bg-white bg-[linear-gradient(90deg,rgba(247,196,0,0.5)_50%,transparent_50%),linear-gradient(0deg,rgba(247,196,0,0.5)_50%,transparent_50%)] [background-size:34px_34px]"
        />
      </section>

      {/* In real restaurants */}
      <section className={`py-20 ${PAD}`}>
        <Reveal variant="up" className="mx-auto max-w-6xl">
          <span className={KICK}>In real restaurants</span>
          <h2 className={H2}>On the floor, in the office and at the table</h2>
          <p className={`mt-3 max-w-xl text-lg ${MUTED}`}>
            One system for your team and your guests, on every device they already use.
          </p>
        </Reveal>
        <RealScenes />
      </section>

      {/* Pricing */}
      <section id="pricing" className={`scroll-mt-28 border-y border-[#dde7ee] bg-white py-20 ${PAD}`}>
        <div className="mx-auto max-w-6xl">
          <Reveal variant="up">
            <span className={KICK}>Pricing and support</span>
            <h2 className={H2}>Plans that fit your restaurant</h2>
            <p className={`mt-3 max-w-xl text-lg ${MUTED}`}>
              Choose the right package to manage operations, serve customers and grow your business.
            </p>
            <div role="group" aria-label="Billing" className="mt-6 inline-flex rounded-full border border-[#dde7ee] bg-white p-1">
              {(
                [
                  ["Billed annually", true],
                  ["Billed monthly", false],
                ] as const
              ).map(([label, value]) => (
                <button
                  key={label}
                  type="button"
                  aria-pressed={annual === value}
                  onClick={() => setAnnual(value)}
                  className={`rounded-full px-5 py-2.5 text-sm font-bold ${annual === value ? "bg-[#0c1f33] text-white" : ""}`}
                >
                  {label}
                </button>
              ))}
            </div>
          </Reveal>
          <div className="mt-8 grid items-stretch gap-5 lg:grid-cols-3">
            {plans.map((item, i) => (
              <Reveal
                key={item.name}
                variant="up"
                delay={i * 0.1}
                className={`relative flex flex-col rounded-[1.6rem] border bg-white p-7 transition-[transform,box-shadow] duration-300 hover:-translate-y-2 hover:shadow-[0_22px_44px_rgba(12,31,51,0.14)] ${
                  item.recommended
                    ? "border-2 border-[#f7c400] shadow-[0_20px_50px_rgba(247,196,0,0.2)]"
                    : "border-[#dde7ee]"
                }`}
              >
                {item.recommended && (
                  <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-[#f7c400] px-4 py-1.5 text-xs font-extrabold tracking-wider text-[#0c1f33]">
                    RECOMMENDED
                  </span>
                )}
                <span className="text-[13px] font-extrabold tracking-wider text-[#238797]">0{i + 1}</span>
                <h3 className="mt-1 text-[26px] font-extrabold tracking-tight">{item.name}</h3>
                <p className={`mb-4 mt-1.5 min-h-[4.2rem] text-[15px] ${MUTED}`}>{item.summary}</p>
                <p className="flex items-baseline gap-1.5">
                  <small className={`text-sm ${MUTED}`}>From £</small>
                  <b key={String(annual)} className="animate-scale-in text-6xl leading-none tracking-[-0.06em]">
                    {annual ? item.annual : item.monthly}
                  </b>
                  <small className={`text-sm ${MUTED}`}>/month</small>
                </p>
                <p className={`mb-5 mt-1 text-[13px] ${MUTED}`}>
                  {annual
                    ? `Billed annually, per site. £${item.monthly} if billed monthly.`
                    : `Billed monthly, per site. £${item.annual} if billed annually.`}
                </p>
                <ul className="mb-6 flex-1 space-y-1.5 border-t border-[#dde7ee] pt-4 text-[15px]">
                  {item.features.map((feature) => (
                    <li key={feature} className="flex gap-2.5">
                      <Check className="mt-1 h-4 w-4 shrink-0 text-[#238797]" aria-hidden="true" />
                      {feature}
                    </li>
                  ))}
                </ul>
                <a
                  href="#book-demo"
                  onClick={() => setPlan(item.name as (typeof planChoices)[number])}
                  className={`${BTN} w-full ${item.recommended ? "bg-[#f7c400]" : "bg-[#3bb3c3] text-[#06202a]"}`}
                >
                  Sign up
                </a>
              </Reveal>
            ))}
          </div>
          <p className={`mt-5 text-sm ${MUTED}`}>
            Not sure which plan fits?{" "}
            <a href={WHATSAPP_CALL} target="_blank" rel="noopener noreferrer" className="font-extrabold text-[#238797]">
              Book a free call with our team →
            </a>
          </p>
        </div>
      </section>

      {/* Book a call */}
      <section id="book-demo" className={`scroll-mt-28 py-20 ${PAD}`}>
        <div className="mx-auto grid max-w-6xl gap-5 lg:grid-cols-2">
          <Reveal variant="right" className="relative overflow-hidden rounded-[1.6rem] bg-[#0c1f33] p-8 text-white sm:p-9">
            <span className="text-sm font-extrabold uppercase tracking-[0.12em] text-[#f7c400]">Talk to our team</span>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight">Book a free call</h2>
            <p className="mt-2 text-[#b9cbd9]">
              Not ready to sign up yet? Talk through your restaurant with one of our specialists.
            </p>
            <ul className="my-5 space-y-2">
              {[
                "Find the right plan for your restaurant",
                "See the website, app and POS working together",
                "Plan your menu setup and go live date",
                "Ask anything, with no pressure",
              ].map((line) => (
                <li key={line} className="flex items-center gap-3 font-semibold">
                  <span className="grid h-5.5 w-5.5 shrink-0 place-items-center rounded-full bg-[#f7c400] text-[#0c1f33]">
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  {line}
                </li>
              ))}
            </ul>
            <div className="rounded-2xl bg-white/8 p-4">
              <b className="mb-2 block text-[#f7c400]">What happens next</b>
              <ol className="list-decimal space-y-0.5 pl-5 text-sm text-[#d6e3ee]">
                <li>Send us your details</li>
                <li>We confirm a time that suits you</li>
                <li>You chat with your specialist</li>
              </ol>
            </div>
          </Reveal>
          <Reveal variant="left" delay={0.1} className="rounded-[1.6rem] border border-[#dde7ee] bg-white p-7 sm:p-9">
            <h3 className="text-2xl font-extrabold tracking-tight">Book a call with our team</h3>
            <p className={`mb-5 mt-1 ${MUTED}`}>Prefer to talk first? Tell us about your restaurant and we will call you.</p>
            <DemoForm plan={plan} />
          </Reveal>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className={`scroll-mt-28 pb-24 ${PAD}`}>
        <div className="mx-auto max-w-3xl">
          <Reveal variant="up" className="text-center">
            <span className={KICK}>FAQ</span>
            <h2 className={H2}>Questions? We have answers</h2>
          </Reveal>
          <div className="mt-9 space-y-2.5">
            {restaurantFaqs.map((faq, i) => {
              const open = openFaq === i;
              return (
                <div
                  key={faq.question}
                  className={`rounded-2xl border bg-white px-5 transition-colors ${open ? "border-[#3bb3c3]" : "border-[#dde7ee] hover:border-[#3bb3c3]"}`}
                >
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() => setOpenFaq(open ? null : i)}
                    className="flex w-full items-center justify-between gap-4 py-4 text-left text-[17px] font-bold"
                  >
                    {faq.question}
                    <ChevronDown className={`h-4 w-4 shrink-0 transition-transform ${open ? "rotate-180" : ""}`} aria-hidden="true" />
                  </button>
                  <div className={`grid transition-[grid-template-rows] duration-300 ${open ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                    <div className="overflow-hidden">
                      <p className={`pb-4 ${MUTED}`}>{faq.answer}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}
