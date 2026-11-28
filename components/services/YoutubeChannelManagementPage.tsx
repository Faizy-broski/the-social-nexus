"use client";

import { useRef, useState } from "react";
import {
  BarChart3,
  CalendarClock,
  CheckCircle2,
  Clapperboard,
  FlaskConical,
  ImageIcon,
  Lightbulb,
  Minus,
  Plus,
  Smartphone,
  Video,
  XCircle,
} from "lucide-react";
import { Montserrat } from "next/font/google";
import { Reveal } from "@/components/motion/Reveal";
import { YoutubeAuditForm } from "@/components/youtube/YoutubeAuditForm";
import { PlayerBar } from "@/components/youtube/PlayerBar";
import { ThumbnailWall } from "@/components/youtube/ThumbnailWall";
import { ThumbnailLab } from "@/components/youtube/ThumbnailLab";
import { HeroWall } from "@/components/youtube/HeroWall";
import { ClientCarousel } from "@/components/youtube/ClientCarousel";
import { youtubeClients } from "@/lib/youtube-clients";
import { GrowButton } from "@/components/youtube/GrowButton";
import {
  youtubeFaqs,
} from "@/lib/youtube-management-content";
import {
  HeroScroll,
  PinnedList,
  ProcessTimeline,
  ScrollCompare,
} from "@/components/youtube/ScrollScenes";

const montserrat = Montserrat({ subsets: ["latin"] });

const SECTION =
  "relative px-5 py-16 sm:px-8 sm:py-20 md:px-12 lg:pl-20 lg:pr-10 xl:pl-25 xl:pr-12";

const deliverables = [
  {
    icon: Lightbulb,
    title: "Strategy & Topic Research",
    image: "/youtube/strategy.jpg",
    description:
      "We research what your audience already searches for and watches, then build a content plan around real demand instead of guesswork.",
  },
  {
    icon: ImageIcon,
    title: "Titles & Thumbnails",
    image: "/youtube/thumbnails.jpg",
    description:
      "Packaging decides whether a video gets clicked. We design thumbnails and write titles built to earn the click without misleading viewers.",
  },
  {
    icon: Clapperboard,
    title: "Editing & Motion Graphics",
    image: "/youtube/editing.jpg",
    description:
      "Tight pacing, clear visuals, B-roll and animation that keep viewers watching and make complex ideas easier to follow.",
  },
  {
    icon: Video,
    title: "Recording Guidance",
    image: "/youtube/recording.jpg",
    description:
      "Scripting support and live recording sessions so your delivery is sharp and every take gives the editor strong material.",
  },
  {
    icon: CalendarClock,
    title: "Publishing & Scheduling",
    image: "/youtube/publishing.jpg",
    description:
      "Uploads, descriptions, tags, end screens and a consistent schedule, handled for you so the channel never goes quiet.",
  },
  {
    icon: FlaskConical,
    title: "A/B Packaging Tests",
    image: "/youtube/testing.jpg",
    description:
      "We test titles and thumbnails against each other and keep a log of what works for your audience, so every upload learns from the last.",
  },
  {
    icon: Smartphone,
    title: "Shorts Distribution",
    image: "/youtube/shorts.jpg",
    description:
      "We cut your long-form videos into Shorts and publish them, so each video reaches viewers who don't watch long-form yet.",
  },
  {
    icon: BarChart3,
    title: "Performance Reporting",
    image: "/youtube/reporting.jpg",
    description:
      "Plain-English reports on retention, click-through and watch time, with clear next steps, not a wall of charts.",
  },
];

const diyPoints = [
  "You research, script, record, edit and publish alone",
  "Thumbnails and titles are decided by instinct",
  "Uploads slip when life gets busy",
  "Little time to analyse what the data is saying",
  "Growth depends entirely on your free hours",
];

const managedPoints = [
  "A team owns strategy, production and publishing",
  "Packaging is tested and the results are logged",
  "A consistent schedule your audience can rely on",
  "Every upload is reviewed and the plan adjusted",
  "You record; we handle everything else",
];

const processSteps = [
  {
    number: "01",
    title: "The Strategy Call",
    description:
      "A short call to understand your channel, audience and goals, and to see where it is held back.",
  },
  {
    number: "02",
    title: "The Audit & The Plan",
    description:
      "We audit your channel and send a clear plan. You approve it before any work starts.",
  },
  {
    number: "03",
    title: "We Run It, Every Video",
    description:
      "Research, packaging, editing and publishing are handled for every upload while you focus on recording.",
  },
  {
    number: "04",
    title: "We Test & Compound",
    description:
      "We review performance, test new packaging and feed what we learn into the next video.",
  },
];

const fitPoints = [
  "You already publish (or are ready to publish) on a regular basis",
  "Your growth has stalled, or you want to grow faster",
  "You want to hand over production and packaging",
  "You're open to testing and data-led decisions",
];

const chapters = [
  { id: "intro", label: "Intro" },
  { id: "wall", label: "One of thousands" },
  { id: "crew", label: "What we take over" },
  { id: "lab", label: "The thumbnail lab" },
  { id: "work", label: "Our clients" },
  { id: "difference", label: "Solo or team" },
  { id: "how-it-works", label: "How it works" },
  { id: "faq", label: "Questions" },
  { id: "free-audit", label: "Free audit" },
];

const DISPLAY =
  "font-black uppercase leading-[0.9] tracking-[-0.045em] text-white";
const H2 = `${DISPLAY} text-4xl sm:text-6xl lg:text-7xl`;

export function YoutubeChannelManagementPage() {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const mainRef = useRef<HTMLElement>(null);

  return (
    <main ref={mainRef} className="relative overflow-x-clip bg-[#07090f] text-white">
      <PlayerBar chapters={chapters} containerRef={mainRef} />

      {/* 1. Intro: thumbnail wall, headline, and the audit form on the right.
          Empty areas let the pointer through so tiles can light up. */}
      <div id="intro" className={montserrat.className}>
        <HeroScroll
          className="relative flex min-h-screen items-center overflow-hidden px-5 py-24 sm:px-8 md:px-12 lg:pl-24 lg:pr-10 lg:py-12 [&>div:last-child]:pointer-events-none [&>div:last-child]:w-full [&>div:last-child]:max-w-[104rem]"
          background={<HeroWall />}
        >
          <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_22rem] xl:grid-cols-[minmax(0,1fr)_28rem]">
            <div className="relative text-center">
              {/* Soft shade only behind the words, so the wall stays visible */}
              <span className="absolute -inset-x-6 -inset-y-14 -z-10 bg-[radial-gradient(closest-side,rgba(0,0,0,0.82),rgba(0,0,0,0.55)_60%,transparent)]" />
              <h1 className="text-[7.2vw] font-medium leading-[1.12] tracking-[-0.035em] text-white [font-family:inherit] sm:text-5xl lg:text-[clamp(2.2rem,3.8vw,5.75rem)] xl:text-[clamp(2.6rem,4.4vw,5.75rem)]">
                <span className="mx-auto mb-6 block w-fit rounded-full border border-white/25 bg-black/60 px-4 py-1.5 text-sm font-semibold tracking-normal text-white">
                  YouTube Channel Management
                </span>
                <span className="block whitespace-nowrap">
                  You Create the <strong className="font-extrabold">Content</strong>
                </span>
                <span className="block whitespace-nowrap">
                  We Make it{" "}
                  <strong className="font-extrabold text-[#2186f0]">Perform</strong>
                </span>
              </h1>
              <p className="mx-auto mt-6 max-w-3xl text-balance text-lg italic leading-snug text-white/90 sm:text-xl xl:text-2xl">
                Strategy, thumbnails, editing, publishing. One team behind it all.
              </p>
              <GrowButton
                className="pointer-events-auto mt-9 h-16 px-10 text-lg shadow-[0_16px_40px_-12px_rgba(6,78,158,0.9)]"
                onClick={() => document.getElementById("hero-name")?.focus()}
              />
            </div>

            <div className="pointer-events-auto mx-auto w-full max-w-lg rounded-3xl border-2 border-[#2186f0] bg-[#0f1521] p-6 shadow-[0_40px_90px_-20px_rgba(0,0,0,0.95)] sm:p-8">
              <p className="text-2xl font-extrabold leading-tight text-white">
                Book your free channel audit
              </p>
              <p className="mb-6 mt-2 text-base leading-snug text-white/80">
                We reply within one business day.
              </p>
              <YoutubeAuditForm idPrefix="hero" compact />
            </div>
          </div>
        </HeroScroll>
      </div>

      {/* 3. Wall: the peak */}
      <div id="wall">
        <ThumbnailWall>
          <h2 className={H2}>
            Your video is
            <span className="block text-[#ff3b30]">one of thousands</span>
          </h2>
          <p className="mx-auto mt-5 max-w-md text-base text-white/75 sm:text-lg">
            We make it the one people click, then the one they finish.
          </p>
        </ThumbnailWall>
      </div>

      {/* 4. Crew: pinned full-screen photography */}
      <div id="crew">
        <PinnedList items={deliverables}>
          <h2 className={`${DISPLAY} max-w-3xl text-3xl sm:text-5xl`}>
            Everything behind the camera
          </h2>
        </PinnedList>
      </div>

      {/* 5. Lab: the visitor takes the controls */}
      <section id="lab" className={`${SECTION} py-20`}>
        <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[1fr_2fr]">
          <Reveal variant="right">
            <h2 className={`${DISPLAY} text-4xl sm:text-5xl`}>
              Same footage.
              <span className="block text-brand-gold">Different click.</span>
            </h2>
            <p className="mt-5 max-w-md text-lg leading-relaxed text-white/65">
              Packaging decides whether anyone sees the work. We design the
              thumbnail and title together, then test them.
            </p>
          </Reveal>
          <Reveal variant="up" delay={0.1}>
            <ThumbnailLab />
          </Reveal>
        </div>
      </section>

      {/* 6. Clients */}
      {youtubeClients.length > 0 && (
        <section id="work" className={montserrat.className}>
          <ClientCarousel clients={youtubeClients} />
        </section>
      )}

      {/* 7. Difference: the managed card rises */}
      <section id="difference" className={`${SECTION} py-20`}>
        <div className="mx-auto max-w-6xl">
          <Reveal variant="up">
            <h2 className={H2}>
              Solo, or
              <span className="block text-brand-teal-light">with a crew</span>
            </h2>
          </Reveal>

          <ScrollCompare
            diy={
              <>
                <h3 className="text-2xl font-bold text-white">Doing it yourself</h3>
                <ul className="mt-6 space-y-4">
                  {diyPoints.map((point) => (
                    <li key={point} className="flex gap-3 text-base text-white/60">
                      <XCircle
                        className="mt-0.5 h-5 w-5 shrink-0 text-[#ff6b61]"
                        aria-hidden="true"
                      />
                      {point}
                    </li>
                  ))}
                </ul>
              </>
            }
            managed={
              <>
                <h3 className="text-2xl font-bold text-brand-teal-light">
                  A team running it as a system
                </h3>
                <ul className="mt-6 space-y-4">
                  {managedPoints.map((point) => (
                    <li key={point} className="flex gap-3 text-base text-white/85">
                      <CheckCircle2
                        className="mt-0.5 h-5 w-5 shrink-0 text-brand-teal"
                        aria-hidden="true"
                      />
                      {point}
                    </li>
                  ))}
                </ul>
              </>
            }
          />
        </div>
      </section>

      {/* 8. Process: line draw */}
      <section id="how-it-works" className={`${SECTION} py-24`}>
        <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-2">
          <div>
            <h2 className={`${DISPLAY} text-4xl sm:text-6xl lg:sticky lg:top-32`}>
              How the partnership works
            </h2>
          </div>
          <ProcessTimeline steps={processSteps} />
        </div>
      </section>

      {/* 9. Questions: compact and calm */}
      <section id="faq" className={`${SECTION} py-24`}>
        <div className="mx-auto max-w-4xl">
          <h2 className="text-3xl font-bold tracking-[-0.03em] sm:text-4xl">
            Questions creators ask
          </h2>
          <div className="mt-8 border-t border-white/15">
            {youtubeFaqs.map((faq, index) => {
              const isOpen = openFaq === index;
              return (
                <div key={faq.question} className="border-b border-white/15">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : index)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-6 py-5 text-left"
                  >
                    <span className="text-base font-semibold text-white sm:text-lg">
                      {faq.question}
                    </span>
                    {isOpen ? (
                      <Minus className="h-4 w-4 shrink-0 text-[#ff6b61]" />
                    ) : (
                      <Plus className="h-4 w-4 shrink-0 text-white/70" />
                    )}
                  </button>
                  <div
                    className={`grid transition-[grid-template-rows,opacity] duration-300 ease-in-out ${
                      isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                    }`}
                  >
                    <div className="overflow-hidden">
                      <p className="max-w-2xl pb-5 text-base leading-relaxed text-white/60">
                        {faq.answer}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 10. End screen: the form, then "up next" */}
      <section id="free-audit" className={`${SECTION} pb-32 pt-24`}>
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-2 lg:gap-16">
          <Reveal variant="right">
            <h2 className={H2}>
              Your channel,
              <span className="block text-[#ff3b30]">next episode</span>
            </h2>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-white/65">
              We take on a limited number of channels at a time. This is a good
              fit if:
            </p>
            <ul className="mt-6 space-y-3">
              {fitPoints.map((point) => (
                <li key={point} className="flex gap-3 text-base text-white/80">
                  <CheckCircle2
                    className="mt-0.5 h-5 w-5 shrink-0 text-brand-teal"
                    aria-hidden="true"
                  />
                  {point}
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal
            variant="left"
            delay={0.1}
            className="rounded-3xl border border-white/15 bg-white/5 p-6 sm:p-8"
          >
            <p className="mb-6 text-xl font-bold text-white">Book your free channel audit</p>
            <YoutubeAuditForm idPrefix="end" />
          </Reveal>
        </div>
      </section>
    </main>
  );
}

export default YoutubeChannelManagementPage;
