import Image from "next/image";

/**
 * Bold YouTube-style thumbnails built from our own photos. Titles are concept
 * copy only: no real channels, people or results are implied.
 * The wall rests dimmed; the tile under the pointer lights up.
 */
type Thumb = {
  photo: string;
  /** Solid colour block behind the words. */
  panel: string;
  /** Which side the words sit on. */
  side: "left" | "right";
  top: string;
  bottom: string;
  /** Colour of the second line's highlight box, and its text colour. */
  chip: string;
  chipText: string;
  arrow?: boolean;
};

const T = (
  photo: string,
  panel: string,
  side: Thumb["side"],
  top: string,
  bottom: string,
  chip: string,
  chipText: string,
  arrow = false,
): Thumb => ({ photo, panel, side, top, bottom, chip, chipText, arrow });

const ROWS: Thumb[][] = [
  [
    T("camera", "#e11d1d", "right", "STOP!", "DON'T BUY", "#ffe600", "#111111", true),
    T("finance", "#0f3d91", "left", "MONEY", "TRUTH", "#ffffff", "#0f3d91"),
    T("podcast", "#ff8a00", "right", "I QUIT", "MORNINGS", "#111111", "#ffffff"),
    T("travel", "#0e9f6e", "left", "SECRET", "ISLAND", "#ffe600", "#111111", true),
    T("editing", "#7c3aed", "right", "EDIT", "LIKE THIS", "#00e5ff", "#111111"),
  ],
  [
    T("design", "#111827", "left", "DESK", "MAKEOVER", "#ffe600", "#111111", true),
    T("shorts", "#db2777", "right", "100", "SHORTS", "#ffffff", "#db2777"),
    T("publishing", "#2563eb", "left", "IT GLOWS", "WHY?", "#ff2d2d", "#ffffff"),
    T("recording", "#b91c1c", "right", "SHUT UP", "& GRIND", "#111111", "#ffffff"),
    T("testing", "#065f46", "left", "WE TESTED", "IT ALL", "#a3ff12", "#111111", true),
  ],
  [
    T("reporting", "#dc2626", "left", "IT'S NOT", "WORKING", "#111111", "#ffffff", true),
    T("strategy", "#f59e0b", "right", "THE", "GAME PLAN", "#111111", "#ffe600"),
    T("travel", "#0369a1", "right", "30 DAYS", "ALONE", "#ffffff", "#0369a1"),
    T("camera", "#4c1d95", "left", "THE", "COMEBACK", "#ffe600", "#111111"),
    T("finance", "#be123c", "right", "AFTER", "DARK", "#ffffff", "#be123c", true),
  ],
];

function Tile({ thumb }: { thumb: Thumb }) {
  const left = thumb.side === "left";
  return (
    <div className="group/tile pointer-events-auto relative aspect-video h-full overflow-hidden rounded-xl brightness-[0.34] saturate-[0.8] transition-[filter,transform] duration-300 ease-out [container-type:inline-size] hover:z-10 hover:scale-[1.04] hover:brightness-100 hover:saturate-125">
      <Image
        src={`/youtube/${thumb.photo}.jpg`}
        alt=""
        fill
        sizes="(min-width: 1024px) 30vw, 80vw"
        className="object-cover brightness-125 contrast-110 saturate-150"
      />
      {/* Slanted colour block that carries the words */}
      <span
        className="absolute inset-y-0 w-[58%]"
        style={{
          [left ? "left" : "right"]: 0,
          background: `linear-gradient(${left ? 90 : 270}deg, ${thumb.panel} 55%, ${thumb.panel}cc)`,
          clipPath: left
            ? "polygon(0 0, 100% 0, 74% 100%, 0 100%)"
            : "polygon(26% 0, 100% 0, 100% 100%, 0 100%)",
        }}
      />
      <span
        className={`absolute bottom-[8%] flex flex-col gap-[1.5cqw] font-black uppercase leading-[0.95] tracking-tight ${
          left ? "left-[4%] items-start" : "right-[4%] items-end text-right"
        }`}
      >
        <span className="text-[9cqw] text-white [text-shadow:0_0.6cqw_1.6cqw_rgba(0,0,0,0.6)]">
          {thumb.top}
        </span>
        <span
          className="-rotate-2 whitespace-nowrap rounded-[1cqw] px-[2cqw] py-[1cqw] text-[8cqw]"
          style={{ background: thumb.chip, color: thumb.chipText }}
        >
          {thumb.bottom}
        </span>
      </span>
      {thumb.arrow && (
        <svg
          viewBox="0 0 100 60"
          className={`absolute top-[10%] w-[24%] drop-shadow-lg ${left ? "right-[26%]" : "left-[28%] -scale-x-100"}`}
        >
          <path
            d="M92 8C60 4 34 16 22 40"
            fill="none"
            stroke="#ff2d2d"
            strokeWidth="9"
            strokeLinecap="round"
          />
          <path d="M8 56 12 28 38 44Z" fill="#ff2d2d" />
        </svg>
      )}
      <span className="absolute inset-0 rounded-xl ring-1 ring-inset ring-white/10 group-hover/tile:ring-2 group-hover/tile:ring-white/80" />
    </div>
  );
}

/** Three drifting rows that fill the hero. A hovered row pauses. */
export function HeroWall() {
  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden bg-black">
      <div className="flex h-full flex-col justify-center gap-3">
        {ROWS.map((row, r) => (
          <div
            key={r}
            className="yt-marquee flex h-[32vh] min-h-36 w-max shrink-0 lg:h-[33vh]"
            style={{
              animationDirection: r % 2 ? "reverse" : "normal",
              animationDuration: `${70 + r * 14}s`,
            }}
          >
            {/* Two copies, so the loop has no seam */}
            {[...row, ...row].map((thumb, i) => (
              <div key={i} className="h-full pr-3">
                <Tile thumb={thumb} />
              </div>
            ))}
          </div>
        ))}
      </div>
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-linear-to-t from-[#07090f] to-transparent" />
    </div>
  );
}
