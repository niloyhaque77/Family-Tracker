"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";

function ArrowIcon() {
  return <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="developer-arrow"><path d="M3.5 10h12m-5-5 5 5-5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

function LinkedInIcon() {
  return <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor" className="developer-icon"><path d="M4.2 6.8a1.55 1.55 0 1 0 0-3.1 1.55 1.55 0 0 0 0 3.1ZM2.9 8h2.6v8.8H2.9V8Zm4.3 0h2.5v1.2h.04c.35-.67 1.2-1.38 2.46-1.38 2.63 0 3.12 1.73 3.12 3.98v5h-2.6v-4.44c0-1.06-.02-2.42-1.47-2.42-1.47 0-1.7 1.15-1.7 2.34v4.52H7.2V8Z" /></svg>;
}

function DownloadIcon() {
  return <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="developer-icon"><path d="M10 2.75v9m0 0 3.25-3.25M10 11.75 6.75 8.5M3.5 13.5v2.75h13V13.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

export default function DeveloperPortfolio({ hasPhoto, hasCv, linkedinUrl }: { hasPhoto: boolean; hasCv: boolean; linkedinUrl: string | null }) {
  const pageRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const page = pageRef.current;
    if (!page) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      page.querySelectorAll<HTMLElement>("[data-reveal]").forEach((item) => item.classList.add("is-revealed"));
      return;
    }

    const observer = new IntersectionObserver((entries, activeObserver) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-revealed");
        activeObserver.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -36px 0px" });

    page.querySelectorAll("[data-reveal]").forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  return (
    <main ref={pageRef} className="developer-page">
      <div className="developer-backdrop" aria-hidden="true"><span /><span /><span /></div>
      <div className="developer-shell">
        <header className="developer-topbar" data-reveal>
          <Link href="/dashboard" className="developer-wordmark" aria-label="Family Portal home">N<span>.</span></Link>
          <p className="developer-topbar-label">Portfolio <span>2026</span></p>
          <nav className="developer-nav" aria-label="Portfolio sections">
            <a href="#about">About</a><a href="#project">Project</a><a href="#contact">Contact</a>
          </nav>
        </header>

        <section className="developer-hero" aria-labelledby="developer-heading">
          <div className="developer-hero-copy" data-reveal>
            <p className="developer-affiliation" aria-label="Computer Science and Engineering, North South University">
              <span>CSE</span><span className="developer-affiliation-separator" aria-hidden="true">·</span><span>North South University <b>NSU</b></span>
            </p>
            <h1 id="developer-heading" className="developer-hero-title">Hasibul Haque Niloy</h1>
            <div className="developer-hero-actions">
              {linkedinUrl && <a href={linkedinUrl} target="_blank" rel="noopener noreferrer" className="developer-button developer-button--light"><LinkedInIcon /> LinkedIn <ArrowIcon /></a>}
              {hasCv && <a href="/Niloy-CV.pdf" download className="developer-button developer-button--quiet"><DownloadIcon /> Download CV</a>}
              {!hasCv && <span className="developer-cv-note">CV coming soon</span>}
            </div>
          </div>

          <div className="developer-portrait-wrap" data-reveal>
            <div className="developer-portrait-glow" aria-hidden="true" />
            <div className="developer-portrait-frame">
              {hasPhoto ? <Image src="/profile-photo.jpg" alt="Hasibul Haque Niloy" fill priority sizes="(max-width: 760px) 88vw, 42vw" className="developer-portrait" /> : <div className="developer-portrait-fallback" aria-label="Portrait unavailable">HHN</div>}
            </div>
            <div className="developer-portrait-caption"><span>HASIBUL HAQUE NILOY</span><span>FIG. 01 — DHAKA, BD</span></div>
            <div className="developer-portrait-index" aria-hidden="true">HHN<br /><span>01</span></div>
          </div>
        </section>

        <div className="developer-section-rule" aria-hidden="true"><span>SCROLL TO EXPLORE</span><span /></div>

        <section id="about" className="developer-content-section" data-reveal aria-labelledby="about-heading">
          <div className="developer-section-label"><span>01</span><span>ABOUT ME</span></div>
          <div className="developer-about-grid">
            <h2 id="about-heading" className="developer-section-title">About Me</h2>
            <div className="developer-about-copy"><p>I&apos;m a Computer Science &amp; Engineering student at North South University. I enjoy exploring technology, creative ideas, and ways to turn useful concepts into thoughtful digital experiences.</p><p>For me, good work starts with curiosity and ends with something people can actually use.</p></div>
          </div>
          <div className="developer-interest-block"><h3 className="developer-interest-heading">Skills &amp; Interests</h3><div className="developer-interest-list" aria-label="Skills and interests"><span>Programming</span><span>Web development</span><span>Problem solving</span><span>Technology &amp; innovation</span></div></div>
        </section>

        <section id="project" className="developer-project-section" data-reveal aria-labelledby="project-heading">
          <div className="developer-section-label"><span>02</span><span>SELECTED WORK</span></div>
          <article className="developer-project">
            <div className="developer-project-art" aria-hidden="true"><div className="developer-project-orbit developer-project-orbit--one" /><div className="developer-project-orbit developer-project-orbit--two" /><span>FP<span>.</span></span><small>FAMILY / SHARED SPACE</small></div>
            <div className="developer-project-copy"><p className="developer-project-type">PERSONAL PROJECT <i /> 2026</p><h2 id="project-heading">Family Portal</h2><p>I designed and developed this platform to help my family manage expenses, contributions, payments, and shared information in one place. A shared digital home built around the needs of the people closest to me.</p><div className="developer-project-tags"><span>Web application</span><span>Family tools</span><span>Product design</span></div><Link href="/dashboard" className="developer-text-link">Explore the portal <ArrowIcon /></Link></div>
          </article>
        </section>

        <section id="contact" className="developer-contact" data-reveal aria-labelledby="contact-heading">
          <div className="developer-section-label"><span>03</span><span>CONTACT</span></div>
          <div className="developer-contact-row"><div><p className="developer-kicker">HAVE A GOOD IDEA?</p><h2 id="contact-heading" className="developer-contact-title">Let&apos;s make it<br /><em>meaningful.</em></h2></div><div className="developer-contact-links">{linkedinUrl && <a href={linkedinUrl} target="_blank" rel="noopener noreferrer" className="developer-contact-link"><LinkedInIcon /> Connect on LinkedIn <ArrowIcon /></a>}{hasCv && <a href="/Niloy-CV.pdf" download className="developer-contact-link"><DownloadIcon /> Download my CV <ArrowIcon /></a>}</div></div>
        </section>

        <footer className="developer-footer"><span>HASIBUL HAQUE NILOY</span><span>COMPUTER SCIENCE &amp; ENGINEERING · NSU</span><a href="#top" onClick={(event) => { event.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); }}>BACK TO TOP ↑</a></footer>
      </div>
    </main>
  );
}
