import type { ButtonHTMLAttributes } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

/** The page's one call-to-action button, used by the hero and both forms. */
export function GrowButton({
  loading = false,
  className,
  children = "Yes, Grow My Channel",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { loading?: boolean }) {
  return (
    <button
      type="button"
      disabled={loading}
      className={cn(
        "press-scale inline-flex h-14 items-center justify-center gap-3 rounded-full bg-[#064e9e] px-8 text-base font-bold text-white transition-colors hover:bg-[#0a62c4] disabled:opacity-70",
        className,
      )}
      {...props}
    >
      {loading ? (
        <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
      ) : (
        <svg viewBox="0 0 28 20" className="h-5 w-7 shrink-0" aria-hidden="true">
          <rect width="28" height="20" rx="5" fill="currentColor" />
          <path d="M11 5.5 19 10l-8 4.5z" fill="#064e9e" />
        </svg>
      )}
      {loading ? "Sending..." : children}
    </button>
  );
}
