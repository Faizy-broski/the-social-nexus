"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { cn } from "@/lib/utils";
import { useReveal } from "@/hooks/use-reveal";

const socialLinks = [
  // {
  //   label: "Facebook",
  //   href: "#",
  //   icon: (
  //     <svg viewBox="0 0 320 512" className="h-4 w-4 fill-current">
  //       <path d="M279.14 288l14.22-92.66h-88.91v-60.13c0-25.35 12.42-50.06 52.24-50.06h40.42V6.26S260.43 0 225.36 0c-73.22 0-121.08 44.38-121.08 124.72v70.62H22.89V288h81.39v224h100.17V288z" />
  //     </svg>
  //   ),
  // },
  {
    label: "Instagram",
    href: "https://www.instagram.com/the.socialnexus/",
    icon: (
      <svg viewBox="0 0 448 512" className="h-4 w-4 fill-current">
        <path d="M224.1 141c-63.6 0-114.9 51.3-114.9 114.9s51.3 114.9 114.9 114.9S339 319.5 339 255.9 287.7 141 224.1 141zm0 189.6c-41.1 0-74.7-33.5-74.7-74.7s33.5-74.7 74.7-74.7 74.7 33.5 74.7 74.7-33.6 74.7-74.7 74.7zm146.4-194.3c0 14.9-12 26.8-26.8 26.8-14.9 0-26.8-12-26.8-26.8s12-26.8 26.8-26.8 26.8 12 26.8 26.8zm76.1 27.2c-1.7-35.9-9.9-67.7-36.2-93.9-26.2-26.2-58-34.4-93.9-36.2-37-2.1-147.9-2.1-184.9 0-35.8 1.7-67.6 9.9-93.9 36.1s-34.4 58-36.2 93.9c-2.1 37-2.1 147.9 0 184.9 1.7 35.9 9.9 67.7 36.2 93.9s58 34.4 93.9 36.2c37 2.1 147.9 2.1 184.9 0 35.9-1.7 67.7-9.9 93.9-36.2 26.2-26.2 34.4-58 36.2-93.9 2.1-37 2.1-147.8 0-184.8zM398.8 388c-7.8 19.6-22.9 34.7-42.6 42.6-29.5 11.7-99.5 9-132.1 9s-102.7 2.6-132.1-9c-19.6-7.8-34.7-22.9-42.6-42.6-11.7-29.5-9-99.5-9-132.1s-2.6-102.7 9-132.1c7.8-19.6 22.9-34.7 42.6-42.6 29.5-11.7 99.5-9 132.1-9s102.7-2.6 132.1 9c19.6 7.8 34.7 22.9 42.6 42.6 11.7 29.5 9 99.5 9 132.1s2.7 102.7-9 132.1z" />
      </svg>
    ),
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/company/the-social-nexus/",
    icon: (
      <svg viewBox="0 0 448 512" className="h-4 w-4 fill-current">
        <path d="M416 32H31.9C14.3 32 0 46.5 0 64.3v383.4C0 465.5 14.3 480 31.9 480H416c17.6 0 32-14.5 32-32.3V64.3c0-17.8-14.4-32.3-32-32.3zM135.4 416H69V202.2h66.5V416zm-33.2-243c-21.3 0-38.5-17.3-38.5-38.5S80.9 96 102.2 96c21.2 0 38.5 17.3 38.5 38.5 0 21.3-17.2 38.5-38.5 38.5zm282.1 243h-66.4V312c0-24.8-.5-56.7-34.5-56.7-34.6 0-39.9 27-39.9 54.9V416h-66.4V202.2h63.7v29.2h.9c8.9-16.8 30.6-34.5 62.9-34.5 67.2 0 79.7 44.3 79.7 101.9V416z" />
      </svg>
    ),
  },
];

const infoLinks = [
  { label: "About Us", href: "/about-us" },
  { label: "Services", href: "/services" },
  { label: "Web Brief", href: "/web-brief" },
  { label: "Logo Brief", href: "/logo-brief" },
  { label: "Portfolio", href: "/portfolio" },
  { label: "Pricing", href: "/pricing" },
  { label: "FAQs", href: "/faqs" },
  { label: "Contact Us", href: "/contact-us" },
];

const offices = [
  { label: "Pakistan", flag: "/flags/pak.webp" },
  { label: "USA", flag: "/flags/usa.webp" },
  { label: "United Kingdom", flag: "/flags/uk.webp" },
];

const EMAIL = "connect@thesocialnexus.co.uk";
const PHONE = "+44 7462 254013";

const HEADING = "text-sm font-semibold text-white";
const LINK = "text-sm text-white/55 transition-colors hover:text-brand-teal-light";

export function SiteFooter() {
  const gridRef = useReveal<HTMLDivElement>();

  return (
    <footer
      data-header-theme="dark"
      className="relative w-full overflow-hidden bg-[#0B0E13] text-white"
    >
      {/* Brand hairline and a soft glow, in place of a photograph */}
      <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-brand-teal to-brand-gold" />
      <div className="pointer-events-none absolute inset-0">
        <div className="animate-float absolute -left-32 -top-24 h-96 w-96 rounded-full bg-brand-teal/12 blur-[130px]" />
        <div
          className="animate-float absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-brand-gold/10 blur-[130px]"
          style={{ animationDelay: "1s", animationDuration: "5.5s" }}
        />
      </div>

      <div className="container-rail relative max-w-7xl pb-24 pt-16 sm:pb-12 sm:pt-24">
        {/* The email is the footer's headline */}
        <p className="text-base text-white/55">Write to us</p>
        <a
          href={`mailto:${EMAIL}`}
          className="group mt-3 inline-flex max-w-full items-center gap-3 text-[clamp(1.15rem,4.4vw,3.5rem)] font-extrabold leading-tight tracking-[-0.03em] text-white transition-colors hover:text-brand-teal-light"
        >
          <span className="break-all">{EMAIL}</span>
          <ArrowUpRight
            aria-hidden="true"
            className="h-[0.8em] w-[0.8em] shrink-0 text-brand-gold transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1"
          />
        </a>

        <div
          ref={gridRef}
          className="reveal stagger-children mt-14 grid gap-10 border-t border-white/10 pt-12 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8"
        >
          {/* Brand, tagline, socials */}
          <div className="lg:col-span-4">
            <Link href="/" className="inline-block">
              <Image
                src="/TSN-White-Logo.webp"
                alt="The Social Nexus"
                width={160}
                height={54}
                className="h-10 w-auto"
              />
            </Link>
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-white/55">
              Crafting premium digital experiences that define the future. Where
              creativity meets cutting-edge technology.
            </p>
            <ul className="mt-6 flex items-center gap-3">
              {socialLinks.map((social) => (
                <li key={social.label}>
                  <a
                    href={social.href}
                    aria-label={social.label}
                    target="_blank"
                    rel="noreferrer"
                    className={cn(
                      "flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white/70",
                      "transition-all duration-300 ease-out hover:-translate-y-1 hover:border-brand-teal-light hover:text-brand-teal-light",
                    )}
                  >
                    {social.icon}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <nav aria-label="Footer" className="lg:col-span-3">
            <h3 className={HEADING}>Information</h3>
            <ul className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3">
              {infoLinks.map((link) => (
                <li key={link.label}>
                  <Link href={link.href} className={LINK}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="lg:col-span-2">
            <h3 className={HEADING}>Offices</h3>
            <ul className="mt-5 space-y-3">
              {offices.map((office) => (
                <li key={office.label} className="flex items-center gap-3">
                  <span className="relative h-4 w-6 overflow-hidden rounded-xs ring-1 ring-white/10">
                    <Image src={office.flag} alt="" fill sizes="24px" className="object-cover" />
                  </span>
                  <span className="text-sm text-white/70">{office.label}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className={HEADING}>Get in touch</h3>
            <ul className="mt-5 space-y-4">
              <li>
                <a href={`tel:${PHONE.replace(/\s/g, "")}`} className={cn("flex items-center gap-3", LINK)}>
                  <Phone className="h-4 w-4 shrink-0 text-brand-teal-light" />
                  {PHONE}
                </a>
              </li>
              <li>
                <a href={`mailto:${EMAIL}`} className={cn("flex items-center gap-3 break-all", LINK)}>
                  <Mail className="h-4 w-4 shrink-0 text-brand-teal-light" />
                  {EMAIL}
                </a>
              </li>
              <li>
                <address className="flex items-start gap-3 text-sm not-italic leading-relaxed text-white/55">
                  <MapPin className="mt-1 h-4 w-4 shrink-0 text-brand-teal-light" />
                  <span>
                    Suite C299, 4-6 Greatorex Street
                    <br />
                    London, E1 5NF, United Kingdom
                  </span>
                </address>
              </li>
            </ul>
          </div>
        </div>

        <p className="mt-14 border-t border-white/10 pt-6 text-xs text-white/40">
          &copy; <span className="font-semibold text-white/60">TSN</span>{" "}
          {new Date().getFullYear()}. All rights reserved. Company No. 17502660
        </p>
      </div>
    </footer>
  );
}

export default SiteFooter;
