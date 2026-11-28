"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { GrowButton } from "@/components/youtube/GrowButton";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  youtubeAuditSchema,
  type YoutubeAuditValues,
} from "@/lib/validations/youtube-audit";

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="text-sm text-red-300">{message}</p>;
}

// The hero version uses solid white fields so it stands out from the wall.
const SOLID =
  "rounded-xl border border-white bg-white text-base text-[#0b1020] placeholder:text-[#566273] md:text-base focus-visible:border-[#2186f0] focus-visible:ring-4 focus-visible:ring-[#2186f0]/45 dark:bg-white";

export function YoutubeAuditForm({
  idPrefix = "yt",
  compact = false,
}: {
  /** Keeps field ids unique when the form appears more than once. */
  idPrefix?: string;
  compact?: boolean;
}) {
  const [isSubmitted, setIsSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<YoutubeAuditValues>({
    // Same zod/@hookform/resolvers minor-version type mismatch as
    // components/contact/contact-form.tsx; runtime behaviour is unaffected.
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(youtubeAuditSchema as any),
    defaultValues: { name: "", email: "", channelUrl: "", challenge: "" },
  });

  async function onSubmit(values: YoutubeAuditValues) {
    try {
      const response = await fetch("/api/youtube-audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      if (!response.ok) {
        const body = await response.json().catch(() => null);
        throw new Error(body?.error ?? "Failed to send your request.");
      }

      setIsSubmitted(true);
      reset();
    } catch (error) {
      setError("root", {
        message:
          error instanceof Error
            ? error.message
            : "Something went wrong. Please try again or email us directly.",
      });
    }
  }

  if (isSubmitted) {
    return (
      <div
        role="status"
        className="animate-scale-in flex flex-col items-center justify-center gap-4 py-10 text-center"
      >
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-teal/15">
          <CheckCircle2 className="h-7 w-7 text-brand-teal" />
        </div>
        <p className="text-xl font-semibold text-white">Audit request received</p>
        <p className="max-w-sm text-sm text-white/70">
          Thanks. We&rsquo;ll review your channel and get back to you within
          one business day.
        </p>
        <Button
          type="button"
          variant="outline"
          className="press-scale mt-2 border-white/25 bg-transparent text-white hover:bg-white/10"
          onClick={() => setIsSubmitted(false)}
        >
          Submit another channel
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className={compact ? "space-y-3" : "space-y-4 sm:space-y-5"} noValidate>
      <div className="space-y-2">
        <Label htmlFor={`${idPrefix}-name`} className={compact ? "sr-only" : "text-white/80"}>
          Your name
        </Label>
        <Input
          id={`${idPrefix}-name`}
          autoComplete="name"
          placeholder={compact ? "Your name" : "John Doe"}
          className={compact ? `h-14 px-4 ${SOLID}` : "glass-input h-11 text-white placeholder:text-white/50"}
          {...register("name")}
        />
        <FieldError message={errors.name?.message} />
      </div>

      <div className="space-y-2">
        <Label htmlFor={`${idPrefix}-email`} className={compact ? "sr-only" : "text-white/80"}>
          Email address
        </Label>
        <Input
          id={`${idPrefix}-email`}
          type="email"
          autoComplete="email"
          placeholder={compact ? "Email address" : "you@example.com"}
          className={compact ? `h-14 px-4 ${SOLID}` : "glass-input h-11 text-white placeholder:text-white/50"}
          {...register("email")}
        />
        <FieldError message={errors.email?.message} />
      </div>

      <div className="space-y-2">
        <Label htmlFor={`${idPrefix}-channel`} className={compact ? "sr-only" : "text-white/80"}>
          YouTube channel link (optional)
        </Label>
        <Input
          id={`${idPrefix}-channel`}
          inputMode="url"
          placeholder={compact ? "Channel link (optional)" : "https://www.youtube.com/@yourchannel"}
          className={compact ? `h-14 px-4 ${SOLID}` : "glass-input h-11 text-white placeholder:text-white/50"}
          {...register("channelUrl")}
        />
        <FieldError message={errors.channelUrl?.message} />
      </div>

      <div className="space-y-2">
        <Label htmlFor={`${idPrefix}-challenge`} className={compact ? "sr-only" : "text-white/80"}>
          Your biggest challenge right now (optional)
        </Label>
        <Textarea
          id={`${idPrefix}-challenge`}
          rows={compact ? 2 : 4}
          placeholder={compact ? "Biggest challenge (optional)" : "e.g. views have plateaued, thumbnails aren't getting clicks…"}
          className={compact ? `min-h-20 resize-none px-4 py-3 ${SOLID}` : "glass-input resize-none text-white placeholder:text-white/50"}
          {...register("challenge")}
        />
        <FieldError message={errors.challenge?.message} />
      </div>

      <FieldError message={errors.root?.message} />

      <GrowButton type="submit" loading={isSubmitting} className={compact ? "h-16 w-full text-lg" : "w-full"} />
    </form>
  );
}
