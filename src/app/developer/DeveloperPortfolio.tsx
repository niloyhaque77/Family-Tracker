"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type PointerEvent } from "react";

type Ripple = { id: number; x: number; y: number };
const subtitles = ["Computer Science Engineering", "North South University", "Aspiring Developer"];

function ArrowIcon() {
  return <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"><path d="M3.5 10h12m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

function DownloadIcon() {
  return <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4 w-4"><path d="M10 2.75v9m0 0 3.25-3.25M10 11.75 6.75 8.5M3.5 13.5v2.75h13V13.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

function LinkedInIcon() {
  return <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4"><path d="M4.2 6.8a1.55 1.55 0 1 0 0-3.1 1.55 1.55 0 0 0 0 3.1ZM2.9 8h2.6v8.8H2.9V8Zm4.3 0h2.5v1.2h.04c.35-.67 1.2-1.38 2.46-1.38 2.63 0 3.12 1.73 3.12 3.98v5h-2.6v-4.44c0-1.06-.02-2.42-1.47-2.42-1.47 0-1.7 1.15-1.7 2.34v4.52H7.2V8Z" /></svg>;
}

export default function DeveloperPortfolio({ hasPhoto, hasCv, linkedinUrl }: { hasPhoto: boolean; hasCv: boolean; linkedinUrl: string | null }) {
  const pageRef = useRef<HTMLElement>(null);
  const rippleId = useRef(0);
  const rippleTimers = useRef<number[]>([]);
  const animationFrame = useRef<number | null>(null);
  const latestPointer = useRef({ x: 0, y: 0 });
  const reducedMotion = useRef(false);
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const [subtitle, setSubtitle] = useState(subtitles[0]);

  useEffect(() => {
    reducedMotion.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const page = pageRef.current;
    if (!page) return;

    if (!reducedMotion.current) {
      const observer = new IntersectionObserver((entries, currentObserver) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-revealed");
          currentObserver.unobserve(entry.target);
        });
      }, { threshold: 0.12, rootMargin: "0px 0px -36px 0px" });
      page.querySelectorAll("[data-reveal]").forEach((element) => observer.observe(element));

      let phraseIndex = 0;
      let characterIndex = subtitles[0].length;
      let deleting = true;
      let timeout = 0;
      const tick = () => {
        const phrase = subtitles[phraseIndex];
        if (deleting) {
          characterIndex = Math.max(0, characterIndex - 1);
          setSubtitle(phrase.slice(0, characterIndex));
          if (characterIndex === 0) {
            deleting = false;
            phraseIndex = (phraseIndex + 1) % subtitles.length;
            timeout = window.setTimeout(tick, 280);
            return;
          }
          timeout = window.setTimeout(tick, 42);
          return;
        }
        const nextPhrase = subtitles[phraseIndex];
        characterIndex = Math.min(nextPhrase.length, characterIndex + 1);
        setSubtitle(nextPhrase.slice(0, characterIndex));
        if (characterIndex === nextPhrase.length) {
          deleting = true;
          timeout = window.setTimeout(tick, 1750);
          return;
        }
        timeout = window.setTimeout(tick, 78);
      };
      timeout = window.setTimeout(tick, 1750);

      return () => {
        observer.disconnect();
        window.clearTimeout(timeout);
        rippleTimers.current.forEach(window.clearTimeout);
        if (animationFrame.current !== null) window.cancelAnimationFrame(animationFrame.current);
      };
    }

    page.querySelectorAll<HTMLElement>("[data-reveal]").forEach((element) => element.classList.add("is-revealed"));
    return () => {
      rippleTimers.current.forEach(window.clearTimeout);
      if (animationFrame.current !== null) window.cancelAnimationFrame(animationFrame.current);
    };
  }, []);

  function handlePointerDown(event: PointerEvent<HTMLElement>) {
    if (reducedMotion.current) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const ripple = { id: ++rippleId.current, x: event.clientX - bounds.left, y: event.clientY - bounds.top };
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
    latestPointer.current = { x: (event.clientX - bounds.left) / bounds.width - 0.5, y: (event.clientY - bounds.top) / bounds.height - 0.5 };
    if (animationFrame.current !== null) return;
    animationFrame.current = window.requestAnimationFrame(() => {
      const page = pageRef.current;
      if (page) {
        const { x, y } = latestPointer.current;
        page.style.setProperty("--pointer-x", `${(x + 0.5) * 100}%`);
        page.style.setProperty("--pointer-y", `${(y + 0.5) * 100}%`);
        page.style.setProperty("--tilt-x", `${-y * 3}deg`);
        page.style.setProperty("--tilt-y", `${x * 4}deg`);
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
    <main ref={pageRef} className="developer-page relative isolate min-h-screen overflow-hidden bg-[#070a10] px-4 py-8 text-white sm:px-6 lg:px-8 lg:py-12" onPointerDown={handlePointerDown} onPointerMove={handlePointerMove} onPointerLeave={resetParallax}>
      <div className="developer-atmosphere" aria-hidden="true" />
      <div className="developer-grid" aria-hidden="true" />
      <div className="developer-cursor-light" aria-hidden="true" />
      <div className="developer-ripple-layer" aria-hidden="true">{ripples.map((ripple) => <span key={ripple.id} className="developer-ripple" style={{ left: ripple.x, top: ripple.y }} />)}</div>

      <div className="relative z-10 mx-auto max-w-6xl">
        <header className="mb-8 flex flex-wrap items-end justify-between gap-4" data-reveal>
          <div><p className="developer-eyebrow">Personal portfolio / 01</p><h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Meet the Developer</h1></div>
          <span className="rounded-full border border-cyan-200/15 bg-cyan-100/[0.04] px-3 py-1.5 text-xs text-cyan-100/70">CSE · North South University (NSU)</span>
        </header>

        <section className="developer-glass-panel grid overflow-hidden rounded-[2rem] md:grid-cols-[minmax(280px,0.8fr)_1.2fr]" aria-labelledby="developer-name">
          <div className="developer-photo-stage p-4 sm:p-6" data-reveal>
            <div className="developer-photo-frame">
              <div className="developer-photo-inner">
                {hasPhoto ? <Image src="/profile-photo.jpg" alt="Hasibul Haque Niloy" fill priority sizes="(max-width: 768px) 100vw, 42vw" className="object-cover" /> : <div className="developer-photo-placeholder"><span className="developer-orbit developer-orbit--one" /><span className="developer-orbit developer-orbit--two" /><span className="developer-initials">HHN</span><span className="developer-photo-caption">Portrait goes here</span></div>}
              </div>
              <div className="developer-photo-label"><span /> PROFILE / 001</div>
            </div>
          </div>

          <div className="flex flex-col justify-center px-6 pb-8 pt-3 sm:px-9 sm:pb-10 md:px-10 lg:px-14" data-reveal>
            <p className="developer-eyebrow">Curiosity, creativity, and useful ideas</p>
            <h2 id="developer-name" className="developer-name mt-4 text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl xl:text-7xl">Hasibul Haque <span>Niloy</span></h2>
            <p className="developer-typewriter mt-5" aria-live="polite">{subtitle}</p>
            <p className="mt-5 max-w-xl text-base leading-7 text-slate-300 sm:text-lg sm:leading-8">I&apos;m a Computer Science &amp; Engineering student at North South University, passionate about technology, creativity, and building useful digital experiences.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              {hasCv ? <a href="/Niloy-CV.pdf" download className="developer-action developer-action--primary group"><DownloadIcon /><span>Download CV</span><span className="developer-action-shimmer" aria-hidden="true" /></a> : <span className="developer-action developer-action--disabled" aria-disabled="true" title="Add public/Niloy-CV.pdf to enable this download"><DownloadIcon /><span>CV not uploaded</span></span>}
              {linkedinUrl && <a href={linkedinUrl} target="_blank" rel="noopener noreferrer" className="developer-action developer-action--secondary group"><LinkedInIcon /><span>LinkedIn</span><ArrowIcon /></a>}
              <a href="#developer-about" className="developer-action developer-action--secondary group">Explore portfolio <ArrowIcon /></a>
            </div>
          </div>
        </section>

        <div className="my-7 flex justify-center sm:my-9" aria-hidden="true"><a href="#developer-about" className="developer-scroll-indicator"><span>Scroll to explore</span><span /></a></div>

        <section id="developer-about" className="developer-glass-panel scroll-mt-8 rounded-[1.75rem] p-6 sm:p-9" data-reveal aria-labelledby="about-heading">
          <p className="developer-eyebrow">About me / 02</p>
          <h2 id="about-heading" className="developer-section-heading mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">A little about me</h2>
          <p className="mt-5 max-w-3xl text-sm leading-7 text-slate-300 sm:text-base sm:leading-8">I&apos;m Hasibul Haque Niloy, a Computer Science &amp; Engineering student at North South University. I enjoy exploring technology, creative ideas, and ways to turn useful concepts into thoughtful digital experiences.</p>
          <div className="mt-7 grid gap-3 sm:grid-cols-3">
            <DetailTile label="Name" value="Hasibul Haque Niloy" />
            <DetailTile label="Department" value="Computer Science & Engineering (CSE)" />
            <DetailTile label="University" value="North South University (NSU)" />
          </div>
        </section>

        <section className="mt-6 rounded-[1.75rem] border border-white/8 bg-[#0b111b]/80 p-6 sm:mt-8 sm:p-9" data-reveal aria-labelledby="interests-heading">
          <p className="developer-eyebrow">Learning &amp; interests / 03</p>
          <h2 id="interests-heading" className="developer-section-heading mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Things I enjoy exploring</h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-400">These are interests and learning areas, not claims of professional experience.</p>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <InterestCard number="01" title="Programming" detail="Learning how code can express ideas and solve everyday problems." />
            <InterestCard number="02" title="Web Development" detail="Exploring how useful, responsive websites are designed and built." />
            <InterestCard number="03" title="Problem Solving" detail="Enjoying the process of breaking questions into clear steps." />
            <InterestCard number="04" title="Technology & Innovation" detail="Following new ideas and imagining thoughtful ways to use them." />
          </div>
        </section>

        <section className="mt-6 grid gap-5 md:mt-8 md:grid-cols-[0.72fr_1.28fr]" data-reveal aria-labelledby="featured-project-heading">
          <div className="flex flex-col justify-center rounded-[1.75rem] border border-cyan-200/10 bg-[radial-gradient(ellipse_at_25%_0%,rgba(30,120,165,0.16),transparent_55%),#0b111b] p-6 sm:p-8">
            <p className="developer-eyebrow">Featured project / 04</p>
            <span className="mt-5 text-5xl font-light tracking-tight text-cyan-100/80">FP<span className="text-violet-300">.</span></span>
            <p className="mt-3 text-sm text-slate-400">A personal project for my family</p>
          </div>
          <article className="developer-glass-panel rounded-[1.75rem] p-6 sm:p-8">
            <h2 id="featured-project-heading" className="developer-section-heading text-2xl font-semibold sm:text-3xl">Family Portal</h2>
            <p className="mt-4 text-sm leading-7 text-slate-300 sm:text-base">I designed and developed this platform to help my family manage expenses, contributions, payments, and shared information in one place. It brings our family tools together in a space made for us.</p>
            <Link href="/dashboard" className="developer-action developer-action--secondary group mt-6">Visit the Family Portal <ArrowIcon /></Link>
          </article>
        </section>

        <section id="developer-contact" className="mt-6 rounded-[1.75rem] border border-white/8 bg-[#0b111b]/80 p-6 text-center sm:mt-8 sm:p-9" data-reveal aria-labelledby="contact-heading">
          <p className="developer-eyebrow">Connect / 05</p>
          <h2 id="contact-heading" className="developer-section-heading mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Let&apos;s stay connected</h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-slate-400">Find me on LinkedIn or download my CV to learn more.</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {linkedinUrl && <a href={linkedinUrl} target="_blank" rel="noopener noreferrer" className="developer-action developer-action--secondary group"><LinkedInIcon /><span>Connect on LinkedIn</span><ArrowIcon /></a>}
            {hasCv && <a href="/Niloy-CV.pdf" download className="developer-action developer-action--primary group"><DownloadIcon /><span>Download CV</span><span className="developer-action-shimmer" aria-hidden="true" /></a>}
          </div>
        </section>

        <footer className="mt-6 flex flex-wrap items-center justify-between gap-2 px-2 text-[11px] tracking-wide text-slate-500" data-reveal>
          <span>DESIGNED AND DEVELOPED BY HASIBUL HAQUE NILOY</span>
          <span>COMPUTER SCIENCE &amp; ENGINEERING · NORTH SOUTH UNIVERSITY</span>
        </footer>
      </div>
    </main>
  );
}

function DetailTile({ label, value }: { label: string; value: string }) {
  return <div className="developer-detail-tile"><span className="developer-detail-label">{label}</span><span className="developer-detail-value">{value}</span></div>;
}

function InterestCard({ number, title, detail }: { number: string; title: string; detail: string }) {
  return <article className="developer-interest-card"><span className="text-xs font-semibold tracking-[0.16em] text-cyan-200/55">{number}</span><h3 className="mt-3 font-semibold text-slate-100">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-400">{detail}</p></article>;
}
