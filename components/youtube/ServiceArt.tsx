import type { CSSProperties, ReactNode } from "react";
import Image from "next/image";
import { Check, Heart, MessageCircle, Mic, Play, Search, TrendingUp } from "lucide-react";

/**
 * Bright animated artwork for each service, drawn in markup: no photos, so it
 * stays sharp at any size and costs nothing to load. Sizes are in container
 * units, so each scene scales as one picture. Illustrative only.
 */
export type ArtKind =
  | "strategy"
  | "thumbnails"
  | "editing"
  | "recording"
  | "publishing"
  | "testing"
  | "shorts"
  | "reporting";

/** Full-screen colour behind each scene. */
export const ART_BACKDROP: Record<ArtKind, string> = {
  strategy: "radial-gradient(circle at 75% 40%, #7c3aed, #2e1065 45%, #07090f 80%)",
  thumbnails: "radial-gradient(circle at 75% 40%, #ff2d55, #7f0d2a 45%, #07090f 80%)",
  editing: "radial-gradient(circle at 75% 40%, #0891ff, #0a2a66 45%, #07090f 80%)",
  recording: "radial-gradient(circle at 75% 40%, #ff7a00, #7a2a00 45%, #07090f 80%)",
  publishing: "radial-gradient(circle at 75% 40%, #00c2a8, #05514a 45%, #07090f 80%)",
  testing: "radial-gradient(circle at 75% 40%, #e11dca, #55085a 45%, #07090f 80%)",
  shorts: "radial-gradient(circle at 75% 40%, #ff3b30, #6d1030 45%, #07090f 80%)",
  reporting: "radial-gradient(circle at 75% 40%, #22c55e, #0a4a2a 45%, #07090f 80%)",
};

const delay = (seconds: number): CSSProperties => ({ animationDelay: `${seconds}s` });

const CARD = "rounded-[2.6cqw] shadow-[0_3cqw_6cqw_-2cqw_rgba(0,0,0,0.65)]";

/** A photo from /public/youtube filling its (relative) parent. */
function Pic({ name, className = "" }: { name: string; className?: string }) {
  return (
    <Image
      src={`/youtube/${name}.jpg`}
      alt=""
      fill
      sizes="(min-width: 1024px) 42vw, 72vw"
      className={`object-cover brightness-110 contrast-110 saturate-150 ${className}`}
    />
  );
}

function Strategy() {
  const topics = [
    ["how to start", "#ffd93d", "2%", "26%"],
    ["best setup 2026", "#00e5ff", "50%", "34%"],
  ];
  const results = [
    ["camera", "#ffd93d"],
    ["travel", "#00e5ff"],
    ["design", "#a3ff12"],
  ];
  return (
    <>
      <div className={`absolute left-[8%] right-[8%] top-[5%] flex items-center gap-[2cqw] bg-white px-[3cqw] py-[2.6cqw] text-[#0b1020] ${CARD}`}>
        <Search className="h-[5cqw] w-[5cqw]" />
        <span className="text-[4.4cqw] font-bold">what your audience searches</span>
        <span className="h-[5cqw] w-[0.5cqw] animate-pulse bg-[#7c3aed]" />
      </div>
      {topics.map(([label, color, left, top], i) => (
        <span
          key={label}
          style={{ left, top, background: color, ...delay(i * 0.5) }}
          className={`yt-float absolute z-10 flex items-center gap-[1.6cqw] px-[3cqw] py-[2cqw] text-[4cqw] font-black text-[#0b1020] ${CARD}`}
        >
          <TrendingUp className="h-[4.5cqw] w-[4.5cqw]" />
          {label}
        </span>
      ))}
      <div className="absolute inset-x-0 bottom-[8%] flex justify-between">
        {results.map(([photo, color], i) => (
          <div key={photo} style={delay(i * 0.35)} className="yt-float w-[31.5%]">
            <div style={{ borderColor: color }} className={`relative aspect-3/4 overflow-hidden border-[0.9cqw] ${CARD}`}>
              <Pic name={photo} />
              <span className="absolute inset-0 flex items-center justify-center">
                <span style={{ background: color }} className="flex h-[8cqw] w-[8cqw] items-center justify-center rounded-full">
                  <Play className="ml-[0.4cqw] h-[4cqw] w-[4cqw] fill-[#0b1020] text-[#0b1020]" />
                </span>
              </span>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

function Thumbnails() {
  const cards = [
    ["STOP!", "#ffd93d", "#111", "0%", "2%", -7, "camera"],
    ["TOP 5", "#00e5ff", "#111", "47%", "22%", 6, "travel"],
    ["WOW", "#ffffff", "#e11d48", "14%", "59%", -3, "podcast"],
  ] as const;
  return (
    <>
      {cards.map(([word, bg, fg, left, top, tilt, photo], i) => (
        <div key={word} style={{ left, top, rotate: `${tilt}deg` }} className="absolute w-[52%]">
          <div
            style={delay(i * 0.7)}
            className={`yt-float relative aspect-video overflow-hidden border-[0.8cqw] border-white ${CARD}`}
          >
            <Pic name={photo} />
            <span
              className="absolute inset-y-0 left-0 w-[84%] [clip-path:polygon(0_0,100%_0,82%_100%,0_100%)]"
              style={{ background: bg }}
            />
            <span style={{ color: fg }} className="absolute bottom-[4%] left-[6%] -rotate-3 text-[9.5cqw] font-black leading-none tracking-tight">
              {word}
            </span>
            <span className="absolute right-[7%] top-[12%] flex h-[11cqw] w-[11cqw] items-center justify-center rounded-full bg-[#0b1020]">
              <Play className="h-[5cqw] w-[5cqw] fill-white text-white" />
            </span>
          </div>
        </div>
      ))}
    </>
  );
}

function Editing() {
  const tracks = [
    [["#ff2d55", 26], ["#ffd93d", 18], ["#00e5ff", 34], ["#a855f7", 18]],
    [["#a3ff12", 40], ["#ff7a00", 22], ["#3b82f6", 34]],
    [["#e11dca", 18], ["#22c55e", 46], ["#ffd93d", 32]],
  ] as const;
  return (
    <>
      <div className={`absolute left-[10%] right-[10%] top-[4%] flex aspect-video items-center justify-center overflow-hidden border-[0.9cqw] border-white ${CARD}`}>
        <Pic name="travel" className="yt-kenburns" />
        <span className="yt-beat relative flex h-[16cqw] w-[16cqw] items-center justify-center rounded-full bg-white">
          <Play className="ml-[1cqw] h-[8cqw] w-[8cqw] fill-[#0b1020] text-[#0b1020]" />
        </span>
      </div>
      <div className={`absolute inset-x-[2%] bottom-[5%] space-y-[1.8cqw] bg-[#0b1020] p-[3cqw] ${CARD}`}>
        <div className="flex gap-[1cqw]">
          {["travel", "camera", "shorts", "design", "finance"].map((photo) => (
            <span key={photo} className="relative h-[7cqw] flex-1 overflow-hidden rounded-[1cqw]">
              <Pic name={photo} />
            </span>
          ))}
        </div>
        {tracks.slice(0, 2).map((track, i) => (
          <div key={i} className="flex gap-[1cqw]">
            {track.map(([color, width], j) => (
              <span key={j} style={{ background: color, width: `${width}%` }} className="h-[5.5cqw] rounded-[1cqw]" />
            ))}
          </div>
        ))}
        <span className="yt-playhead absolute bottom-[1cqw] top-[1cqw] w-[0.8cqw] rounded-full bg-white shadow-[0_0_2cqw_white]" />
      </div>
    </>
  );
}

function Recording() {
  return (
    <>
      <div className={`absolute left-[2%] top-[5%] h-[46%] w-[36%] -rotate-6 overflow-hidden border-[0.9cqw] border-white ${CARD}`}>
        <Pic name="recording" />
      </div>
      <div className={`yt-float absolute bottom-[34%] right-[2%] h-[34%] w-[30%] rotate-6 overflow-hidden border-[0.9cqw] border-[#ffd93d] ${CARD}`}>
        <Pic name="podcast" />
      </div>
      <span className={`absolute right-[8%] top-[6%] flex items-center gap-[1.8cqw] bg-white px-[3cqw] py-[1.8cqw] text-[4.6cqw] font-black text-[#0b1020] ${CARD}`}>
        <span className="h-[3.4cqw] w-[3.4cqw] animate-pulse rounded-full bg-[#ff2d2d]" />
        REC
      </span>
      <div className="absolute left-1/2 top-[34%] -translate-x-1/2 -translate-y-1/2">
        <span className="yt-ring absolute inset-0 rounded-full border-[1cqw] border-white" />
        <span className="yt-ring absolute inset-0 rounded-full border-[1cqw] border-[#ffd93d]" style={delay(1)} />
        <span className="relative flex h-[34cqw] w-[34cqw] items-center justify-center rounded-full bg-[linear-gradient(150deg,#ffd93d,#ff7a00_55%,#ff2d55)] shadow-[0_3cqw_7cqw_-2cqw_rgba(0,0,0,0.7)]">
          <Mic className="h-[17cqw] w-[17cqw] text-white" />
        </span>
      </div>
      <div className="absolute inset-x-[4%] bottom-[6%] flex h-[26%] items-center justify-between">
        {Array.from({ length: 28 }, (_, i) => (
          <span
            key={i}
            style={{ height: `${35 + ((i * 37) % 65)}%`, ...delay((i % 7) * 0.13) }}
            className={`yt-wave w-[1.9cqw] rounded-full ${i % 3 === 0 ? "bg-[#ffd93d]" : "bg-white"}`}
          />
        ))}
      </div>
    </>
  );
}

function Publishing() {
  const filled: Record<number, string> = { 1: "camera", 3: "travel", 5: "podcast", 8: "design", 10: "shorts", 12: "finance", 15: "editing", 17: "publishing", 19: "recording" };
  return (
    <div className={`absolute inset-x-[4%] inset-y-[4%] flex flex-col bg-white p-[4cqw] ${CARD}`}>
      <div className="flex items-center justify-between text-[#0b1020]">
        <span className="text-[6cqw] font-black">Upload plan</span>
        <span className="flex items-center gap-[1cqw] rounded-full bg-[#0b1020] px-[2.6cqw] py-[1cqw] text-[3.4cqw] font-bold text-white">
          <Check className="h-[3.6cqw] w-[3.6cqw]" /> Scheduled
        </span>
      </div>
      <div className="mt-[3cqw] grid flex-1 grid-cols-7 gap-[1.2cqw]">
        {Array.from({ length: 21 }, (_, i) => (
          <span
            key={i}
            style={filled[i] ? delay((i % 9) * 0.18) : undefined}
            className={`relative flex items-center justify-center overflow-hidden rounded-[1.6cqw] ${filled[i] ? "yt-beat" : "bg-[#eef1f6]"}`}
          >
            {filled[i] && (
              <>
                <Pic name={filled[i]} />
                <Play className="relative h-[4.4cqw] w-[4.4cqw] fill-white text-white drop-shadow-lg" />
              </>
            )}
          </span>
        ))}
      </div>
    </div>
  );
}

function Variant({ name, color, height, photo, winner }: { name: string; color: string; height: number; photo: string; winner?: boolean }) {
  return (
    <div className="flex w-[46%] flex-col items-center justify-end gap-[3cqw]">
      <div className="relative flex w-full flex-1 items-end justify-center">
        <span
          style={{ height: `${height}%`, background: color }}
          className={`yt-grow w-[52%] origin-bottom rounded-t-[2.4cqw] ${winner ? "shadow-[0_0_6cqw_rgba(255,217,61,0.8)]" : ""}`}
        />
        {winner && (
          <span className="yt-float absolute top-0 flex items-center gap-[1cqw] rounded-full bg-white px-[3cqw] py-[1.4cqw] text-[4cqw] font-black text-[#0b1020]">
            <Check className="h-[4cqw] w-[4cqw]" /> Keep
          </span>
        )}
      </div>
      <div style={{ borderColor: color }} className={`relative aspect-video w-full overflow-hidden border-[1.1cqw] ${CARD}`}>
        <Pic name={photo} className={winner ? "" : "!saturate-50"} />
        <span style={{ background: color }} className="absolute bottom-0 left-0 rounded-tr-[2.4cqw] px-[3.4cqw] text-[9cqw] font-black text-[#0b1020]">
          {name}
        </span>
      </div>
    </div>
  );
}

function Testing() {
  return (
    <div className="absolute inset-[3%] flex items-stretch justify-between">
      <Variant name="A" color="#7dd3fc" height={42} photo="reporting" />
      <Variant name="B" color="#ffd93d" height={80} photo="travel" winner />
    </div>
  );
}

function Shorts() {
  const phones = [
    ["travel", "3%", "16%", -10],
    ["podcast", "33%", "2%", 0],
    ["shorts", "63%", "16%", 10],
  ] as const;
  return (
    <>
      {phones.map(([photo, left, top, tilt], i) => (
        <div key={left} style={{ left, top, rotate: `${tilt}deg`, zIndex: i === 1 ? 2 : 1 }} className="absolute h-[84%] w-[34%]">
          <div style={delay(i * 0.6)} className="yt-float relative h-full overflow-hidden rounded-[5cqw] border-[1.4cqw] border-[#0b1020] shadow-[0_4cqw_7cqw_-2cqw_rgba(0,0,0,0.7)]">
            <Pic name={photo} />
            <span className="absolute inset-0 bg-linear-to-t from-black/60 via-transparent to-transparent" />
            <span className="yt-beat absolute left-1/2 top-[38%] flex h-[12cqw] w-[12cqw] -translate-x-1/2 items-center justify-center rounded-full bg-white/95">
              <Play className="ml-[0.6cqw] h-[6cqw] w-[6cqw] fill-[#0b1020] text-[#0b1020]" />
            </span>
            <span className="absolute bottom-[14%] right-[7%] flex flex-col items-center gap-[2.4cqw] text-white">
              <Heart className="h-[6cqw] w-[6cqw] fill-white" />
              <MessageCircle className="h-[6cqw] w-[6cqw] fill-white" />
            </span>
            <span className="absolute bottom-[4%] left-[8%] right-[8%] h-[1.2cqw] rounded-full bg-white/50">
              <span className="yt-playhead-fill block h-full rounded-full bg-white" />
            </span>
          </div>
        </div>
      ))}
    </>
  );
}

function Reporting() {
  const bars = [30, 44, 38, 56, 50, 68, 63, 82, 96];
  return (
    <div className={`absolute inset-x-[3%] inset-y-[4%] flex flex-col bg-[#0b1020] p-[4cqw] ${CARD}`}>
      <div className="flex items-center justify-between text-white">
        <span className="text-[5.6cqw] font-black">Channel report</span>
        <TrendingUp className="h-[8cqw] w-[8cqw] text-[#a3ff12]" />
      </div>
      <div className="mt-[2.4cqw] flex gap-[2cqw]">
        {["travel", "camera", "design", "podcast"].map((photo, i) => (
          <span key={photo} style={delay(i * 0.3)} className="yt-float relative aspect-video flex-1 overflow-hidden rounded-[1.6cqw]">
            <Pic name={photo} />
          </span>
        ))}
      </div>
      <div className="relative mt-[3cqw] flex flex-1 items-end gap-[2cqw]">
        {bars.map((height, i) => (
          <span
            key={i}
            style={{ height: `${height}%`, ...delay(i * 0.09) }}
            className="yt-grow flex-1 origin-bottom rounded-t-[1.4cqw] bg-[linear-gradient(180deg,#a3ff12,#00c2a8)]"
          />
        ))}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full overflow-visible">
          <polyline
            className="yt-draw"
            points="2,72 14,58 25,64 37,45 49,50 61,32 72,37 85,18 98,3"
            fill="none"
            stroke="#ffd93d"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
            pathLength={1}
          />
        </svg>
      </div>
    </div>
  );
}

const SCENES: Record<ArtKind, () => ReactNode> = {
  strategy: Strategy,
  thumbnails: Thumbnails,
  editing: Editing,
  recording: Recording,
  publishing: Publishing,
  testing: Testing,
  shorts: Shorts,
  reporting: Reporting,
};

export function ServiceArt({ kind }: { kind: ArtKind }) {
  const Scene = SCENES[kind];
  return (
    <div aria-hidden="true" className="w-full [container-type:inline-size]">
      <div className="relative aspect-4/3 w-full">
        <Scene />
      </div>
    </div>
  );
}
