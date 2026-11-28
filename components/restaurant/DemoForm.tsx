"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Loader2 } from "lucide-react";
import {
  restaurantDemoSchema,
  type RestaurantDemoValues,
} from "@/lib/validations/restaurant-demo";
import { callTimes, planChoices } from "@/lib/restaurant-platform-content";

const FIELDS = [
  { name: "name", label: "Your name", type: "text", autoComplete: "name" },
  { name: "restaurant", label: "Restaurant name", type: "text", autoComplete: "organization" },
  { name: "email", label: "Email address", type: "email", autoComplete: "email" },
  { name: "phone", label: "Phone number", type: "tel", autoComplete: "tel" },
] as const;

const INPUT =
  "w-full rounded-lg border border-[#c9d4d2] bg-white px-3.5 py-3 text-base text-[#151e1d] outline-none focus-visible:border-[#1f6f7a] focus-visible:ring-2 focus-visible:ring-[#3bb3c2]/40";

export function DemoForm({ plan }: { plan?: RestaurantDemoValues["plan"] }) {
  const [sent, setSent] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    setError,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<RestaurantDemoValues>({
    // Same zod/@hookform/resolvers type mismatch as the other site forms.
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(restaurantDemoSchema as any),
    defaultValues: {
      name: "",
      restaurant: "",
      email: "",
      phone: "",
      plan: "Not sure yet",
      callTime: "Morning",
      message: "",
    },
  });

  // A "Sign up" button elsewhere on the page pre-selects its plan here.
  useEffect(() => {
    if (plan) setValue("plan", plan);
  }, [plan, setValue]);

  async function onSubmit(values: RestaurantDemoValues) {
    try {
      const response = await fetch("/api/restaurant-demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (!response.ok) {
        const body = await response.json().catch(() => null);
        throw new Error(body?.error ?? "Failed to send your request.");
      }
      setSent(true);
      reset();
    } catch (error) {
      setError("root", {
        message:
          error instanceof Error
            ? error.message
            : "Something went wrong. Please email connect@thesocialnexus.co.uk.",
      });
    }
  }

  if (sent) {
    return (
      <div role="status" className="py-12 text-center">
        <CheckCircle2 className="mx-auto h-10 w-10 text-[#1f6f7a]" aria-hidden="true" />
        <p className="mt-4 text-xl font-bold text-[#151e1d]">Call request received</p>
        <p className="mt-2 text-sm text-[#566261]">
          We&rsquo;ll be in touch to arrange a time.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        {FIELDS.map((field) => (
          <label key={field.name} className="block text-sm font-semibold text-[#151e1d]">
            {field.label}
            <input
              type={field.type}
              autoComplete={field.autoComplete}
              aria-invalid={!!errors[field.name]}
              className={`${INPUT} mt-1.5 font-normal`}
              {...register(field.name)}
            />
            {errors[field.name] && (
              <span className="mt-1 block font-normal text-red-700">
                {errors[field.name]?.message}
              </span>
            )}
          </label>
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-semibold text-[#151e1d]">
          I am interested in
          <select className={`${INPUT} mt-1.5 font-normal`} {...register("plan")}>
            {planChoices.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </label>
        <label className="block text-sm font-semibold text-[#151e1d]">
          Best time to call
          <select className={`${INPUT} mt-1.5 font-normal`} {...register("callTime")}>
            {callTimes.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </label>
      </div>
      <label className="block text-sm font-semibold text-[#151e1d]">
        Anything we should know? (optional)
        <textarea rows={3} className={`${INPUT} mt-1.5 resize-none font-normal`} {...register("message")} />
      </label>
      {errors.root && <p className="text-sm text-red-700">{errors.root.message}</p>}
      <button
        type="submit"
        disabled={isSubmitting}
        className="press-scale flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#151e1d] text-base font-bold text-white disabled:opacity-60"
      >
        {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
        {isSubmitting ? "Sending..." : "Request a call"}
      </button>
    </form>
  );
}
