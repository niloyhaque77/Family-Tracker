"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

const roles = [
  "CSE Student · North South University",
  "Full-Stack Web & Product Builder",
  "Crafting Modern Mobile-First Interfaces",
];

const identityTiles = [
  { label: "Developer", value: "Hasibul Haque Niloy", accent: "text-violet-300" },
  { label: "Department", value: "Computer Science & Engineering (CSE)", accent: "text-cyan-300" },
  { label: "University", value: "North South University (NSU)", accent: "text-indigo-300" },
  { label: "Location", value: "Dhaka, Bangladesh", accent: "text-emerald-300" },
];

const skillGroups = [
  {
    title: "Frontend & UI",
    items: ["Next.js", "React 19", "TypeScript", "Tailwind CSS", "Responsive Mobile UX"],
  },
  {
    title: "Backend & Data",
    items: ["Supabase", "PostgreSQL", "Realtime Sync", "Row Level Security"],
  },
  {
    title: "CS Foundations",
    items: ["Data Structures", "Algorithms", "Problem Solving", "System Design"],
  },
];

function ArrowIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4 w-4 shrink-0 transition-transform duration-200 group-hover:translate-x-1">
      <path d="M3.5 10h12m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4 shrink-0">
      <path d="M4.2 6.8a1.55 1.55 0 1 0 0-3.1 1.55 1.55 0 0 0 0 3.1ZM2.9 8h2.6v8.8H2.9V8Zm4.3 0h2.5v1.2h.04c.35-.67 1.2-1.38 2.46-1.38 2.63 0 3.12 1.73 3.12 3.98v5h-2.6v-4.44c0-1.06-.02-2.42-1.47-2.42-1.47 0-1.7 1.15-1.7 2.34v4.52H7.2V8Z" />
    </svg>
  );
}

function DownloadIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4 w-4 shrink-0">
      <path d="M10 2.75v9m0 0 3.25-3.25M10 11.75 6.75 8.5M3.5 13.5v2.75h13V13.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CapIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4 w-4 shrink-0 text-cyan-300">
      <path d="m2.5 8 7.5-3.5L17.5 8 10 11.5 2.5 8Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M5.5 9.5v3.75c0 1.25 2 2.25 4.5 2.25s4.5-1 4.5-2.25V9.5M17.5 8v4.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export default function DeveloperPortfolio({
  hasPhoto,
  hasCv,
  linkedinUrl,
}: {
  hasPhoto: boolean;
  hasCv: boolean;
  linkedinUrl: string | null;
}) {
  const pageRef = useRef<HTMLElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const [roleIndex, setRoleIndex] = useState(0);
  const [typedLength, setTypedLength] = useState(roles[0].length);
  const [deleting, setDeleting] = useState(false);

  // Reveal animations on scroll
  useEffect(() => {
    const page = pageRef.current;
    if (!page) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      page.querySelectorAll<HTMLElement>("[data-reveal]").forEach((item) => item.classList.add("is-revealed"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries, activeObserver) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-revealed");
          activeObserver.unobserve(entry.target);
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -30px 0px" },
    );

    page.querySelectorAll("[data-reveal]").forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  // Typewriter cycling effect
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const currentText = roles[roleIndex];
    const delay = !deleting && typedLength === currentText.length
      ? 2200
      : deleting && typedLength === 0
        ? 300
        : deleting
          ? 28
          : 48;

    const timer = window.setTimeout(() => {
      if (!deleting) {
        if (typedLength < currentText.length) {
          setTypedLength((prev) => prev + 1);
        } else {
          setDeleting(true);
        }
      } else if (typedLength > 0) {
        setTypedLength((prev) => prev - 1);
      } else {
        setDeleting(false);
        setRoleIndex((prev) => (prev + 1) % roles.length);
      }
    }, delay);

    return () => window.clearTimeout(timer);
  }, [deleting, roleIndex, typedLength]);

  function handlePointerMove(event: React.PointerEvent<HTMLElement>) {
    if (event.pointerType === "touch") return;
    const page = pageRef.current;
    if (!page) return;
    const rect = page.getBoundingClientRect();
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    page.style.setProperty("--pointer-x", `${x}px`);
    page.style.setProperty("--pointer-y", `${y}px`);

    const frame = frameRef.current;
    if (frame) {
      const fRect = frame.getBoundingClientRect();
      const nx = (event.clientX - (fRect.left + fRect.width / 2)) / Math.max(fRect.width, 1);
      const ny = (event.clientY - (fRect.top + fRect.height / 2)) / Math.max(fRect.height, 1);
      const clampedX = Math.max(-1, Math.min(1, nx));
      const clampedY = Math.max(-1, Math.min(1, ny));
      page.style.setProperty("--tilt-y", `${(clampedX * 7).toFixed(2)}deg`);
      page.style.setProperty("--tilt-x", `${(-clampedY * 7).toFixed(2)}deg`);
    }
  }

  function handlePointerLeave() {
    const page = pageRef.current;
    if (!page) return;
    page.style.setProperty("--tilt-x", "0deg");
    page.style.setProperty("--tilt-y", "0deg");
  }

  const displayedRole = roles[roleIndex].slice(0, typedLength);

  return (
    <main
      id="top"
      ref={pageRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="developer-page"
    >
      <div className="developer-atmosphere" aria-hidden="true" />
      <div className="developer-grid-bg" aria-hidden="true" />
      <div className="developer-spotlight" aria-hidden="true" />
      <div className="dev-uni" aria-hidden="true"><div className="dev-scan" /></div>
      <div className="dev-floor" aria-hidden="true" />
      <div className="dev-stars" aria-hidden="true" />

      <div className="mx-auto w-full max-w-6xl px-4 pb-12 pt-5 sm:px-6 lg:px-8 lg:pt-8">
        {/* Internal Mini Topbar */}
        <header
          data-reveal
          className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4"
        >
          <div className="flex items-center gap-3">
            <Link
              href="/dashboard"
              aria-label="Back to FamilyPort"
              className="grid h-9 w-9 place-items-center rounded-xl border border-violet-300/30 bg-violet-500/10 text-violet-100 transition hover:border-violet-300/65 hover:bg-violet-500/20"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-4 w-4">
                <path d="M6 18V6l12 12V6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </Link>
            <div>
              <p className="text-xs font-semibold tracking-wide text-gray-200">Portfolio · 2026</p>
              <p className="text-[11px] text-gray-400">NSU · Computer Science &amp; Engineering</p>
            </div>
          </div>

          <nav aria-label="Developer sections" className="flex items-center gap-1.5 sm:gap-2">
            <a href="#about" className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs text-gray-300 transition hover:border-violet-400/40 hover:text-white">
              About
            </a>
            <a href="#project" className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs text-gray-300 transition hover:border-violet-400/40 hover:text-white">
              Work
            </a>
            <a href="#contact" className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs text-gray-300 transition hover:border-violet-400/40 hover:text-white">
              Contact
            </a>
          </nav>
        </header>

        {/* Hero Section */}
        <div aria-hidden="true" className="dev-spacer" />
        <section
          aria-labelledby="developer-heading"
          className="grid items-center gap-8 py-8 sm:py-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-12 lg:py-16"
        >
          <div data-reveal className="order-2 text-center lg:order-1 lg:text-left">
            <div className="inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-cyan-400/25 bg-gradient-to-r from-violet-500/15 via-indigo-500/10 to-cyan-500/15 px-3.5 py-1.5 text-xs font-medium text-cyan-100 lg:justify-start">
              <CapIcon />
              <span>CSE</span>
              <span className="text-white/30">·</span>
              <span className="font-semibold text-white">North South University</span>
            </div>

            <div className="mt-4 flex items-center justify-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-emerald-300/90 lg:justify-start">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
              </span>
              <span>Developer of FamilyPort</span>
            </div>

            <h1
              id="developer-heading"
              className="mt-4 text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl"
            >
              <span className="block text-white">Hasibul Haque</span>
              <span className="developer-name-gradient block">Niloy</span>
            </h1>

            <p className="mt-4 min-h-7 text-sm font-medium text-cyan-200 sm:text-base">
              <span className="developer-typewriter-caret">{displayedRole}</span>
            </p>

            <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-gray-400 sm:text-base lg:mx-0">
              Undergraduate in <strong className="font-semibold text-gray-200">Computer Science &amp; Engineering (CSE)</strong> at{" "}
              <strong className="font-semibold text-gray-200">North South University</strong>. Building thoughtful, clean, and reliable web applications tailored for real everyday use.
            </p>

            <div className="mt-7 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:flex-wrap sm:items-center lg:justify-start">
              {linkedinUrl && (
                <a
                  href={linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group relative inline-flex min-h-12 items-center justify-center gap-2.5 overflow-hidden rounded-2xl border border-cyan-300/35 bg-gradient-to-r from-violet-600/80 via-indigo-600/80 to-cyan-600/75 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-600/20 transition hover:-translate-y-0.5 hover:shadow-cyan-500/25 active:scale-[0.98]"
                >
                  <span className="developer-shimmer" aria-hidden="true" />
                  <LinkedInIcon />
                  <span>Connect on LinkedIn</span>
                  <ArrowIcon />
                </a>
              )}
              {hasCv ? (
                <a
                  href="/Niloy-CV.pdf"
                  download
                  className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/[0.05] px-5 py-3 text-sm font-semibold text-gray-100 backdrop-blur transition hover:-translate-y-0.5 hover:border-violet-300/40 hover:bg-white/10 active:scale-[0.98]"
                >
                  <DownloadIcon />
                  <span>Download CV</span>
                </a>
              ) : (
                <span className="inline-flex min-h-12 items-center justify-center rounded-2xl border border-dashed border-white/15 px-5 py-3 text-xs text-gray-400">
                  CV coming soon
                </span>
              )}
              <a
                href="#project"
                className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-white/10 bg-transparent px-4 py-3 text-sm font-medium text-gray-300 transition hover:border-white/25 hover:text-white"
              >
                <span>View Work</span>
                <ArrowIcon />
              </a>
            </div>
          </div>

          {/* Interactive Portrait Card */}
          <div data-reveal className="order-1 flex justify-center lg:order-2">
            <div ref={frameRef} className="developer-portrait-tilt relative w-full max-w-[330px] sm:max-w-[370px]">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-4 rounded-[2rem] bg-gradient-to-tr from-violet-600/25 via-transparent to-cyan-400/25 blur-2xl"
              />
              <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-gradient-to-b from-white/10 to-white/[0.02] p-1.5 shadow-2xl shadow-black/50">
                <div className="relative aspect-[4/5] w-full overflow-hidden rounded-[1.25rem] bg-[#0b101d]">
                  {hasPhoto ? (
                    <Image
                      src="/profile-photo.jpg"
                      alt="Hasibul Haque Niloy"
                      fill
                      priority
                      sizes="(max-width: 768px) 85vw, 370px"
                      className="object-cover object-top transition duration-700 hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="grid h-full w-full place-items-center bg-gradient-to-br from-[#131b2e] to-[#080b14]">
                      <span className="text-4xl font-light tracking-[0.2em] text-violet-200">HHN</span>
                    </div>
                  )}

                  {/* Frosted Identity HUD Overlay */}
                  <div className="absolute inset-x-2.5 bottom-2.5 rounded-2xl border border-white/15 bg-[#080b14]/80 p-3.5 backdrop-blur-xl">
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-white">Hasibul Haque Niloy</p>
                        <p className="truncate text-[11px] font-medium text-cyan-200">
                          CSE · North South University
                        </p>
                      </div>
                      <span className="shrink-0 rounded-lg border border-violet-400/30 bg-violet-500/20 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-violet-200">
                        NSU
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Academic & Identity Bento Strip */}
        <section data-reveal aria-label="Developer identity" className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
          {identityTiles.map((tile) => (
            <article key={tile.label} className="portal-card rounded-2xl p-4 sm:p-5">
              <p className={`text-[10px] font-semibold uppercase tracking-[0.18em] ${tile.accent}`}>
                {tile.label}
              </p>
              <p className="mt-2 text-sm font-semibold leading-snug text-white sm:text-base">{tile.value}</p>
            </article>
          ))}
        </section>

        {/* Section 01: About & Skills */}
        <section id="about" data-reveal aria-labelledby="about-heading" className="scroll-mt-24 py-12 sm:py-16">
          <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-gray-400">
            <span className="text-violet-300">01</span>
            <span>About &amp; Stack</span>
            <span className="h-px flex-1 bg-gradient-to-r from-white/15 to-transparent" />
          </div>

          <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.15fr] lg:items-start lg:gap-10">
            <div>
              <h2 id="about-heading" className="text-3xl font-bold tracking-tight sm:text-4xl">
                Curiosity turned into{" "}
                <span className="font-serif font-normal italic text-violet-300">usable software.</span>
              </h2>
              <p className="mt-4 text-sm leading-7 text-gray-300 sm:text-base">
                I&apos;m <strong className="font-semibold text-white">Hasibul Haque Niloy</strong>, a{" "}
                <strong className="font-semibold text-cyan-200">Computer Science &amp; Engineering (CSE)</strong> student at{" "}
                <strong className="font-semibold text-white">North South University</strong>. I love exploring software engineering, modern UI craft, and practical tools that solve real-world problems cleanly.
              </p>
              <p className="mt-3 text-sm leading-7 text-gray-400">
                Whether designing a shared family finance portal or experimenting with new architectures, I focus on clarity, speed, and mobile-first ergonomics.
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
              {skillGroups.map((group) => (
                <article key={group.title} className="portal-card rounded-2xl p-4 sm:p-5">
                  <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-violet-200">
                    {group.title}
                  </h3>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {group.items.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs font-medium text-gray-200"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Section 02: Selected Work */}
        <section id="project" data-reveal aria-labelledby="project-heading" className="scroll-mt-24 py-8 sm:py-12">
          <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-gray-400">
            <span className="text-cyan-300">02</span>
            <span>Featured Build</span>
            <span className="h-px flex-1 bg-gradient-to-r from-white/15 to-transparent" />
          </div>

          <article className="portal-card mt-6 grid items-center gap-6 overflow-hidden rounded-3xl p-5 sm:p-8 lg:grid-cols-[0.95fr_1.05fr] lg:gap-10">
            <div className="relative flex min-h-60 flex-col items-center justify-center overflow-hidden rounded-2xl border border-violet-300/15 bg-gradient-to-br from-[#13192e] via-[#0b101d] to-[#120e24] p-6 text-center">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute h-44 w-44 rounded-full border border-violet-400/20"
                style={{ transform: "scaleY(0.45) rotate(-25deg)" }}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute h-60 w-60 rounded-full border border-cyan-400/15"
                style={{ transform: "scaleY(0.45) rotate(25deg)" }}
              />
              <span className="relative text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Family<span className="text-violet-400">Port</span>
              </span>
              <p className="relative mt-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-gray-400">
                Family Shared Workspace
              </p>
              <div className="relative mt-5 flex flex-wrap justify-center gap-2">
                {["Realtime Sync", "7 Profiles", "Mobile Dock"].map((badge) => (
                  <span key={badge} className="rounded-full border border-white/10 bg-white/[0.05] px-2.5 py-1 text-[10px] font-medium text-gray-200">
                    {badge}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-violet-400/25 bg-violet-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-violet-200">
                Personal Project · 2026
              </span>
              <h2 id="project-heading" className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                FamilyPort
              </h2>
              <p className="mt-3 text-sm leading-7 text-gray-300">
                Designed and engineered from the ground up to help our family manage house rent, monthly bazar contributions, backup savings, landlord payment history, and shared memories in one unified mobile-first app.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {["Next.js App Router", "Supabase Realtime", "Mobile-First UI", "Tailwind CSS"].map((tag) => (
                  <span key={tag} className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-xs text-gray-300">
                    {tag}
                  </span>
                ))}
              </div>
              <Link
                href="/dashboard"
                className="group mt-6 inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-500/25"
              >
                <span>Explore FamilyPort</span>
                <ArrowIcon />
              </Link>
            </div>
          </article>
        </section>

        {/* Section 03: Contact */}
        <section id="contact" data-reveal aria-labelledby="contact-heading" className="scroll-mt-24 py-8 sm:py-12">
          <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-gray-400">
            <span className="text-emerald-300">03</span>
            <span>Get In Touch</span>
            <span className="h-px flex-1 bg-gradient-to-r from-white/15 to-transparent" />
          </div>

          <div className="portal-card mt-6 flex flex-col justify-between gap-6 rounded-3xl p-6 sm:p-8 lg:flex-row lg:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-violet-300">
                Have a good idea?
              </p>
              <h2 id="contact-heading" className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl lg:text-5xl">
                Let&apos;s make it{" "}
                <span className="font-serif font-normal italic text-cyan-200">meaningful.</span>
              </h2>
              <p className="mt-3 text-sm text-gray-400">
                Hasibul Haque Niloy · CSE · North South University
              </p>
            </div>

            <div className="grid w-full gap-3 sm:max-w-sm">
              {linkedinUrl && (
                <a
                  href={linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex min-h-13 items-center gap-3 rounded-2xl border border-white/12 bg-white/[0.04] px-4 py-3 text-sm font-medium text-gray-100 transition hover:border-cyan-400/40 hover:bg-white/[0.08]"
                >
                  <LinkedInIcon />
                  <span>Connect on LinkedIn</span>
                  <span className="ml-auto">
                    <ArrowIcon />
                  </span>
                </a>
              )}
              {hasCv && (
                <a
                  href="/Niloy-CV.pdf"
                  download
                  className="group flex min-h-13 items-center gap-3 rounded-2xl border border-white/12 bg-white/[0.04] px-4 py-3 text-sm font-medium text-gray-100 transition hover:border-violet-400/40 hover:bg-white/[0.08]"
                >
                  <DownloadIcon />
                  <span>Download my CV</span>
                  <span className="ml-auto">
                    <ArrowIcon />
                  </span>
                </a>
              )}
            </div>
          </div>
        </section>

        {/* Portfolio Footer */}
        <footer className="mt-4 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-center text-[11px] uppercase tracking-[0.16em] text-gray-400 sm:flex-row sm:text-left">
          <span>Hasibul Haque Niloy</span>
          <span className="text-cyan-200/80">Computer Science &amp; Engineering (CSE) · North South University</span>
          <a
            href="#top"
            onClick={(event) => {
              event.preventDefault();
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
            className="font-semibold text-violet-300 transition hover:text-white"
          >
            Back to top ↑
          </a>
        </footer>
      </div>
    </main>
  );
}
