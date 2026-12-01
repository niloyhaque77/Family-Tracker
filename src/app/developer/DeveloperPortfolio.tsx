"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type PointerEvent } from "react";

type Ripple = { id: number; x: number; y: number };

function ArrowIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1">
      <path d="M3.5 10h12m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function DownloadIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4 w-4 transition-transform duration-300 group-hover:translate-y-0.5">
      <path d="M10 2.75v9m0 0 3.25-3.25M10 11.75 6.75 8.5M3.5 13.5v2.75h13V13.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4">
      <path d="M4.2 6.8a1.55 1.55 0 1 0 0-3.1 1.55 1.55 0 0 0 0 3.1ZM2.9 8h2.6v8.8H2.9V8Zm4.3 0h2.5v1.2h.04c.35-.67 1.2-1.38 2.46-1.38 2.63 0 3.12 1.73 3.12 3.98v5h-2.6v-4.44c0-1.06-.02-2.42-1.47-2.42-1.47 0-1.7 1.15-1.7 2.34v4.52H7.2V8Z" />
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
  const revealObserver = useRef<IntersectionObserver | null>(null);
  const rippleId = useRef(0);
  const rippleTimers = useRef<number[]>([]);
  const animationFrame = useRef<number | null>(null);
  const latestPointer = useRef({ x: 0, y: 0 });
  const reducedMotion = useRef(false);
  const [ripples, setRipples] = useState<Ripple[]>([]);

  useEffect(() => {
    reducedMotion.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const page = pageRef.current;
    if (!page) return;

    if (reducedMotion.current) {
      page.querySelectorAll<HTMLElement>("[data-reveal]").forEach((element) => {
        element.classList.add("is-revealed");
      });
      return;
    }

    revealObserver.current = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-revealed");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -36px 0px" },
    );
    page.querySelectorAll("[data-reveal]").forEach((element) => {
      revealObserver.current?.observe(element);
    });

    return () => {
      revealObserver.current?.disconnect();
      rippleTimers.current.forEach(window.clearTimeout);
      if (animationFrame.current !== null) window.cancelAnimationFrame(animationFrame.current);
    };
  }, []);

  function handlePointerDown(event: PointerEvent<HTMLElement>) {
    if (reducedMotion.current) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const ripple = {
      id: ++rippleId.current,
      x: event.clientX - bounds.left,
      y: event.clientY - bounds.top,
    };
    setRipples((current) => [...current.slice(-3), ripple]);
    const timer = window.setTimeout(() => {
      setRipples((current) => current.filter((item) => item.id !== ripple.id));
      rippleTimers.current = rippleTimers.current.filter((id) => id !== timer);
    }, 850);
    rippleTimers.current.push(timer);
  }

  function handlePointerMove(event: PointerEvent<HTMLElement>) {
    if (event.pointerType !== "mouse" || reducedMotion.current) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    latestPointer.current = {
      x: (event.clientX - bounds.left) / bounds.width - 0.5,
      y: (event.clientY - bounds.top) / bounds.height - 0.5,
    };
    if (animationFrame.current !== null) return;
    animationFrame.current = window.requestAnimationFrame(() => {
      const page = pageRef.current;
      if (page) {
        const { x, y } = latestPointer.current;
        page.style.setProperty("--pointer-x", `${(x + 0.5) * 100}%`);
        page.style.setProperty("--pointer-y", `${(y + 0.5) * 100}%`);
        page.style.setProperty("--tilt-x", `${-y * 4}deg`);
        page.style.setProperty("--tilt-y", `${x * 6}deg`);
      }
      animationFrame.current = null;
    });
  }

  function resetParallax() {
    const page = pageRef.current;
    if (!page) return;
    page.style.setProperty("--pointer-x", "50%");
    page.style.setProperty("--pointer-y", "35%");
    page.style.setProperty("--tilt-x", "0deg");
    page.style.setProperty("--tilt-y", "0deg");
  }

  return (
    <main
      ref={pageRef}
      className="developer-page relative isolate min-h-screen overflow-hidden bg-[#070a10] px-4 py-8 text-white sm:px-6 lg:px-8 lg:py-12"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetParallax}
    >
      <div className="developer-atmosphere" aria-hidden="true" />
      <div className="developer-grid" aria-hidden="true" />
      <div className="developer-cursor-light" aria-hidden="true" />
      <div className="developer-ripple-layer" aria-hidden="true">
        {ripples.map((ripple) => (
          <span
            key={ripple.id}
            className="developer-ripple"
            style={{ left: ripple.x, top: ripple.y }}
          />
        ))}
      </div>

      <div className="relative z-10 mx-auto max-w-6xl">
        <header className="mb-8 flex flex-wrap items-end justify-between gap-4" data-reveal>
          <div>
            <p className="developer-eyebrow">Personal portfolio / 01</p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Meet the Developer</h1>
          </div>
          <span className="rounded-full border border-cyan-200/15 bg-cyan-100/[0.04] px-3 py-1.5 text-xs text-cyan-100/70">
            CSE · North South University (NSU)
          </span>
        </header>

        <section className="developer-glass-panel grid overflow-hidden rounded-[2rem] md:grid-cols-[minmax(280px,0.82fr)_1.18fr]" aria-labelledby="developer-name">
          <div className="developer-photo-stage p-4 sm:p-6" data-reveal>
            <div className="developer-photo-frame">
              <div className="developer-photo-inner">
                {hasPhoto ? (
                  <Image
                    src="/profile-photo.jpg"
                    alt="Hasibul Haque Niloy"
                    fill
                    priority
                    sizes="(max-width: 768px) 100vw, 42vw"
                    className="object-cover"
                  />
                ) : (
                  <div className="developer-photo-placeholder">
                    <span className="developer-orbit developer-orbit--one" />
                    <span className="developer-orbit developer-orbit--two" />
                    <span className="developer-initials">HHN</span>
                    <span className="developer-photo-caption">Portrait goes here</span>
                  </div>
                )}
              </div>
              <div className="developer-photo-label"><span /> PROFILE / 001</div>
            </div>
          </div>

          <div className="flex flex-col justify-center px-6 pb-8 pt-3 sm:px-9 sm:pb-10 md:px-10 lg:px-14" data-reveal>
            <p className="developer-eyebrow">Computer Science &amp; Engineering <span>/</span> North South University</p>
            <h2 id="developer-name" className="developer-name mt-4 text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
              Hasibul Haque <span>Niloy</span>
            </h2>
            <p className="mt-6 max-w-xl text-base leading-7 text-slate-300 sm:text-lg sm:leading-8">
              I study Computer Science and Engineering at North South University. I designed and developed this Family Portal to give our family a thoughtful, shared place for household updates, contributions, and memories.
            </p>
            <p className="mt-4 text-sm leading-6 text-slate-400">
              This Family Portal was designed and developed by me.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              {hasCv ? (
                <a href="/Niloy-CV.pdf" download className="developer-action developer-action--primary group">
                  <DownloadIcon />
                  <span>Download CV</span>
                  <span className="developer-action-shimmer" aria-hidden="true" />
                </a>
              ) : (
                <span className="developer-action developer-action--disabled" aria-disabled="true" title="Add public/Niloy-CV.pdf to enable this download">
                  <DownloadIcon />
                  <span>CV not uploaded</span>
                </span>
              )}
              {linkedinUrl ? (
                <a href={linkedinUrl} target="_blank" rel="noreferrer" className="developer-action developer-action--secondary group">
                  <LinkedInIcon /><span>LinkedIn</span><ArrowIcon />
                </a>
              ) : (
                <span className="developer-action developer-action--disabled" aria-disabled="true">
                  <span>LinkedIn URL not configured</span>
                </span>
              )}
            </div>

            <div className="mt-9 grid max-w-xl grid-cols-2 gap-3">
              <div className="developer-detail-tile">
                <span className="developer-detail-label">Department</span>
                <span className="developer-detail-value">ECE</span>
              </div>
              <div className="developer-detail-tile">
                <span className="developer-detail-label">University</span>
                <span className="developer-detail-value">North South University</span>
              </div>
            </div>
          </div>
        </section>

        <footer className="mt-5 flex flex-wrap items-center justify-between gap-2 px-2 text-[11px] tracking-wide text-slate-500" data-reveal>
          <span>FAMILY PORTAL · DESIGNED AND DEVELOPED BY HASIBUL HAQUE NILOY</span>
          <span>PORTFOLIO / 2026</span>
        </footer>
      </div>
    </main>
  );
}
