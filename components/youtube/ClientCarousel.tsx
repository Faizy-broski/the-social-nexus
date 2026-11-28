import type { CSSProperties } from "react";
import Image from "next/image";
import { ImagePlus } from "lucide-react";
import { Reveal } from "@/components/motion/Reveal";
import type { YoutubeClient } from "@/lib/youtube-clients";

// Same number as the site's floating WhatsApp button.
const WHATSAPP_CALL = `https://wa.me/447462254013?text=${encodeURIComponent(
  "Hi, I'd like to book a call about YouTube channel management.",
)}`;

// Our logo's two colours, used for any client without a colour of their own.
const BRAND = ["#3bb3c2", "#f8c300"];

function Card({ client, color }: { client: YoutubeClient; color: string }) {
  return (
    <div
      style={{ "--accent": color } as CSSProperties}
      className="group relative flex h-[clamp(15rem,44vh,22rem)] w-64 flex-col items-center justify-center overflow-hidden rounded-3xl border border-white/12 bg-brand-navy px-5 text-center transition-[transform,border-color] duration-300 hover:-translate-y-2 hover:border-(--accent) sm:w-72"
    >
      {/* Accent along the top edge, and a glow that rises on hover */}
      <span className="absolute inset-x-8 top-0 h-0.5 bg-linear-to-r from-transparent via-(--accent) to-transparent" />
      <span className="absolute inset-x-0 -bottom-24 h-56 bg-[radial-gradient(closest-side,var(--accent),transparent)] opacity-20 transition-opacity duration-500 group-hover:opacity-65" />

      {client.image ? (
        <span className="relative h-[clamp(5.5rem,16vh,8rem)] w-[clamp(5.5rem,16vh,8rem)] shrink-0 overflow-hidden rounded-full bg-white ring-2 ring-(--accent)">
          <Image src={client.image} alt={`${client.name} logo`} fill sizes="128px" className="object-cover" />
        </span>
      ) : (
        <span className="relative flex h-[clamp(5.5rem,16vh,8rem)] w-[clamp(5.5rem,16vh,8rem)] shrink-0 flex-col items-center justify-center gap-2 rounded-full border-2 border-dashed border-(--accent) text-white/65">
          <ImagePlus className="h-8 w-8" aria-hidden="true" />
          <span className="text-xs font-semibold">Add logo</span>
        </span>
      )}

      <p className="relative mt-[3vh] text-xl font-bold text-white">{client.name}</p>
      {client.subscribers && (
        <p className="relative mt-1 text-base text-white/80">
          <strong className="font-extrabold text-white">{client.subscribers}</strong> subscribers
        </p>
      )}
    </div>
  );
}

/** A slow endless row of client cards. Hovering pauses it. */
export function ClientCarousel({ clients }: { clients: YoutubeClient[] }) {
  // Repeat a short list so one pass is always wider than the screen.
  const copies = Math.max(1, Math.ceil(8 / clients.length));
  const row = Array.from({ length: copies }, () => clients).flat();

  return (
    <div className="relative overflow-hidden bg-brand-navy bg-[radial-gradient(ellipse_60%_55%_at_72%_0%,rgba(59,179,194,0.45),transparent_70%),radial-gradient(ellipse_45%_45%_at_12%_100%,rgba(248,195,0,0.22),transparent_70%)] py-[clamp(2.5rem,9vh,7rem)]">
      <Reveal variant="up">
        <h2 className="px-5 text-center text-4xl font-medium tracking-[-0.035em] text-white [font-family:inherit] sm:text-6xl">
          Clients We Have <strong className="font-extrabold text-brand-gold">Worked With</strong>
        </h2>
      </Reveal>

      <Reveal variant="up" delay={0.15}>
        <div className="mt-[5vh] py-3 [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)] motion-reduce:[mask-image:none]">
          <ul
            className="yt-marquee flex w-max motion-reduce:!w-auto motion-reduce:!animate-none motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:gap-y-4"
            style={{ animationDuration: `${row.length * 6}s` }}
          >
            {/* Two passes, so the loop has no seam */}
            {[...row, ...row].map((client, i) => {
              const repeat = i >= clients.length;
              return (
                <li
                  key={i}
                  aria-hidden={repeat || undefined}
                  className={`pr-4 ${repeat ? "motion-reduce:hidden" : ""}`}
                >
                  <Card client={client} color={client.color ?? BRAND[(i % clients.length) % BRAND.length]} />
                </li>
              );
            })}
          </ul>
        </div>
      </Reveal>

      <div className="mt-[4vh] flex justify-center">
        <a
          href={WHATSAPP_CALL}
          target="_blank"
          rel="noopener noreferrer"
          className="press-scale inline-flex h-14 items-center gap-3 rounded-full bg-brand-teal px-8 text-base font-bold text-brand-navy transition-colors hover:bg-brand-teal-light"
        >
          <svg viewBox="0 0 28 20" className="h-5 w-7 shrink-0" aria-hidden="true">
            <rect width="28" height="20" rx="5" fill="currentColor" />
            <path d="M11 5.5 19 10l-8 4.5z" className="fill-brand-teal" />
          </svg>
          Book A Call
        </a>
      </div>
    </div>
  );
}
