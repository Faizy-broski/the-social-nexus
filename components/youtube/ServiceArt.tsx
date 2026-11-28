import type { CSSProperties, ReactNode } from "react";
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

function Strategy() {
  const topics = [
    ["how to start", "#ffd93d", "6%", "30%"],
    ["best setup 2026", "#00e5ff", "46%", "42%"],
    ["mistakes to avoid", "#ffffff", "12%", "58%"],
    ["day in the life", "#a3ff12", "52%", "70%"],
  ];
  return (
    <>
      <div className={`absolute left-[8%] right-[8%] top-[8%] flex items-center gap-[2cqw] bg-white px-[3cqw] py-[2.6cqw] text-[#0b1020] ${CARD}`}>
        <Search className="h-[5cqw] w-[5cqw]" />
        <span className="text-[4.4cqw] font-bold">what your audience searches</span>
        <span className="h-[5cqw] w-[0.5cqw] animate-pulse bg-[#7c3aed]" />
      </div>
      {topics.map(([label, color, left, top], i) => (
        <span
          key={label}
          style={{ left, top, background: color, ...delay(i * 0.5) }}
          className={`yt-float absolute flex items-center gap-[1.6cqw] px-[3cqw] py-[2cqw] text-[4cqw] font-black text-[#0b1020] ${CARD}`}
        >
          <TrendingUp className="h-[4.5cqw] w-[4.5cqw]" />
          {label}
        </span>
      ))}
    </>
  );
}

function Thumbnails() {
  const cards = [
    ["STOP!", "#ffd93d", "#111", "0%", "2%", -7],
    ["TOP 5", "#00e5ff", "#111", "47%", "22%", 6],
    ["WOW", "#ffffff", "#e11d48", "14%", "59%", -3],
  ] as const;
  return (
    <>
      {cards.map(([word, bg, fg, left, top, tilt], i) => (
        <div key={word} style={{ left, top, rotate: `${tilt}deg` }} className="absolute w-[52%]">
          <div
            style={{ background: `linear-gradient(135deg, ${bg}, ${bg} 55%, #ff2d55)`, ...delay(i * 0.7) }}
            className={`yt-float relative aspect-video overflow-hidden border-[0.8cqw] border-white ${CARD}`}
          >
            <span style={{ color: fg }} className="absolute bottom-[4%] left-[6%] -rotate-3 text-[12cqw] font-black leading-none tracking-tight">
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
      <div className={`absolute left-[10%] right-[10%] top-[4%] flex aspect-video items-center justify-center bg-[linear-gradient(120deg,#ff7a00,#e11dca_50%,#0891ff)] ${CARD}`}>
        <span className="yt-beat flex h-[16cqw] w-[16cqw] items-center justify-center rounded-full bg-white">
          <Play className="ml-[1cqw] h-[8cqw] w-[8cqw] fill-[#0b1020] text-[#0b1020]" />
        </span>
      </div>
      <div className={`absolute inset-x-[2%] bottom-[5%] space-y-[1.8cqw] bg-[#0b1020] p-[3cqw] ${CARD}`}>
        {tracks.map((track, i) => (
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
  const filled: Record<number, string> = { 1: "#ffd93d", 3: "#ff2d55", 5: "#00e5ff", 8: "#a3ff12", 10: "#ffd93d", 12: "#e11dca", 15: "#00e5ff", 17: "#ff7a00", 19: "#a3ff12" };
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
            style={filled[i] ? { background: filled[i], ...delay((i % 9) * 0.18) } : undefined}
            className={`flex items-center justify-center rounded-[1.6cqw] ${filled[i] ? "yt-beat" : "bg-[#eef1f6]"}`}
          >
            {filled[i] && <Play className="h-[4.4cqw] w-[4.4cqw] fill-[#0b1020] text-[#0b1020]" />}
          </span>
        ))}
      </div>
    </div>
  );
}

function Variant({ name, color, height, winner }: { name: string; color: string; height: number; winner?: boolean }) {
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
      <div style={{ background: color }} className={`flex aspect-video w-full items-center justify-center text-[13cqw] font-black text-[#0b1020] ${CARD}`}>
        {name}
      </div>
    </div>
  );
}

function Testing() {
  return (
    <div className="absolute inset-[3%] flex items-stretch justify-between">
      <Variant name="A" color="#7dd3fc" height={42} />
      <Variant name="B" color="#ffd93d" height={80} winner />
    </div>
  );
}

function Shorts() {
  const phones = [
    ["linear-gradient(160deg,#00e5ff,#3b82f6)", "3%", "16%", -10],
    ["linear-gradient(160deg,#ffd93d,#ff2d55 55%,#a855f7)", "33%", "2%", 0],
    ["linear-gradient(160deg,#a3ff12,#00c2a8)", "63%", "16%", 10],
  ] as const;
  return (
    <>
      {phones.map(([background, left, top, tilt], i) => (
        <div key={left} style={{ left, top, rotate: `${tilt}deg`, zIndex: i === 1 ? 2 : 1 }} className="absolute h-[84%] w-[34%]">
          <div style={{ background, ...delay(i * 0.6) }} className="yt-float relative h-full overflow-hidden rounded-[5cqw] border-[1.4cqw] border-[#0b1020] shadow-[0_4cqw_7cqw_-2cqw_rgba(0,0,0,0.7)]">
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
