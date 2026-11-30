"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ChangeEvent } from "react";
import MemberAvatar from "./components/MemberAvatar";

const members = ["Muku", "Mishapu", "Isu", "Borapu", "Niloy", "Maiza", "Ammu"];
const activities = [
  { title: "Family Portal", detail: "Your shared family space", time: "Welcome" },
  { title: "House rent target", detail: "Monthly target: ৳44,000", time: "Monthly" },
];

type MemoryPhoto = { id: string; name: string; src: string };

const navItems = [
  { label: "Dashboard", href: "/" },
  { label: "Family Chat", href: "/chat" },
  { label: "House Tracker", href: "/money" },
  { label: "History", href: "/history" },
  { label: "Members", href: "/members" },
];

function CameraIcon({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 48 48" fill="none" className={className}>
      <path d="M8 15.5h7l3-4h12l3 4h7a2.5 2.5 0 0 1 2.5 2.5v18A2.5 2.5 0 0 1 40 38.5H8A2.5 2.5 0 0 1 5.5 36V18A2.5 2.5 0 0 1 8 15.5Z" stroke="currentColor" strokeWidth="2" />
      <circle cx="24" cy="26" r="7" stroke="currentColor" strokeWidth="2" />
      <circle cx="37" cy="20" r="1.5" fill="currentColor" />
    </svg>
  );
}

export default function Home() {
  const [welcomeVisible, setWelcomeVisible] = useState(true);
  const [welcomeFading, setWelcomeFading] = useState(false);
  const [photos, setPhotos] = useState<MemoryPhoto[]>([]);
  const photoUrls = useRef(new Set<string>());

  useEffect(() => {
    const fadeTimer = window.setTimeout(() => setWelcomeFading(true), 4300);
    const hideTimer = window.setTimeout(() => setWelcomeVisible(false), 5000);
    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(hideTimer);
    };
  }, []);

  useEffect(() => {
    const urls = photoUrls.current;
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, []);

  function addPhotos(event: ChangeEvent<HTMLInputElement>) {
    const selectedFiles = Array.from(event.target.files ?? []).filter((file) =>
      file.type.startsWith("image/"),
    );
    const newPhotos = selectedFiles.map((file) => {
      const src = URL.createObjectURL(file);
      photoUrls.current.add(src);
      return {
        id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        name: file.name,
        src,
      };
    });

    if (newPhotos.length > 0) setPhotos((current) => [...current, ...newPhotos]);
    event.target.value = "";
  }

  function removePhoto(photo: MemoryPhoto) {
    URL.revokeObjectURL(photo.src);
    photoUrls.current.delete(photo.src);
    setPhotos((current) => current.filter((item) => item.id !== photo.id));
  }

  function skipWelcome() {
    setWelcomeVisible(false);
  }

  return (
    <main className="min-h-screen bg-[#080b14] text-white">
      <div className="flex min-h-screen">
        <aside className="hidden w-72 shrink-0 border-r border-white/10 bg-[#0d1220] p-5 md:flex md:flex-col lg:p-6">
          <ProfileSummary />

          <div className="mb-10 mt-8">
            <h1 className="text-2xl font-bold tracking-tight">
              Family<span className="text-violet-400">.</span>
            </h1>
            <p className="mt-1 text-xs tracking-widest text-gray-500">YOUR PRIVATE SPACE</p>
          </div>

          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-gray-500">
            Workspace
          </p>
          <nav aria-label="Dashboard navigation" className="space-y-2">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={item.href === "/" ? "page" : undefined}
                className={`block rounded-xl px-4 py-3 text-sm transition-colors ${
                  item.href === "/"
                    ? "bg-violet-500/15 font-medium text-violet-300"
                    : item.href === "/money"
                      ? "text-amber-200 hover:bg-amber-400/10"
                      : "text-gray-400 hover:bg-white/5 hover:text-white"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="mt-auto rounded-2xl border border-white/10 bg-white/[0.03] p-4">
            <p className="text-xs text-gray-500">FAMILY MEMBERS</p>
            <p className="mt-2 text-2xl font-semibold">07</p>
            <p className="mt-1 text-xs text-gray-500">One private family space</p>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <div className="border-b border-white/10 bg-[#0d1220] p-4 md:hidden">
            <ProfileSummary />
            <nav aria-label="Mobile dashboard navigation" className="mt-4 flex gap-2 overflow-x-auto pb-1">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`shrink-0 rounded-xl px-3 py-2 text-sm ${
                    item.href === "/money"
                      ? "bg-amber-400/10 text-amber-200"
                      : item.href === "/"
                        ? "bg-violet-500/15 text-violet-300"
                        : "bg-white/5 text-gray-300"
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>

          <section className="mx-auto max-w-7xl space-y-8 p-4 sm:p-6 lg:space-y-10 lg:p-10">
            <header className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-sm tracking-wide text-gray-400">YOUR FAMILY WORKSPACE</p>
                <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                  Dashboard<span className="text-violet-400">.</span>
                </h2>
              </div>
              <div className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-gray-300">
                Private family space
              </div>
            </header>

            <section
              aria-label="Family photo placeholder"
              className="relative flex min-h-[300px] overflow-hidden rounded-3xl border border-violet-300/15 bg-gradient-to-br from-indigo-950 via-[#20253c] to-[#322735] sm:min-h-[390px]"
            >
              <div className="absolute inset-0 opacity-30" aria-hidden="true">
                <div className="absolute -right-12 -top-20 h-72 w-72 rounded-full bg-violet-400/30 blur-3xl" />
                <div className="absolute -bottom-24 left-1/4 h-72 w-72 rounded-full bg-amber-300/20 blur-3xl" />
              </div>
              <div className="relative m-auto flex max-w-xl flex-col items-center px-6 py-10 text-center">
                <div className="rounded-2xl border border-white/15 bg-white/5 p-4 text-violet-100">
                  <CameraIcon className="h-12 w-12" />
                </div>
                <p className="mt-5 text-xs font-semibold uppercase tracking-[0.25em] text-violet-200/80">
                  A place for your family photo
                </p>
                <h3 className="mt-3 text-2xl font-semibold sm:text-3xl">Our family, together</h3>
                <p className="mt-2 text-sm text-gray-300">
                  Your family photo will appear here when you are ready to add it.
                </p>
                <span className="mt-5 rounded-full border border-white/15 px-4 py-1.5 text-xs text-gray-300">
                  Photo placeholder
                </span>
              </div>
            </section>

            <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4" aria-label="Family shortcuts">
              <Link
                href="/money"
                className="group rounded-2xl border border-amber-300/20 bg-gradient-to-br from-amber-500/15 to-[#111827] p-5 transition hover:-translate-y-0.5 hover:border-amber-200/40"
              >
                <p className="text-xs font-semibold uppercase tracking-widest text-amber-200">Home finances</p>
                <h3 className="mt-3 text-xl font-semibold">House Tracker</h3>
                <p className="mt-2 text-sm text-gray-400">Open rent, Bazar, and Backup records.</p>
                <span className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-amber-100">
                  Open tracker <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
                </span>
              </Link>
              <ShortcutCard href="/chat" eyebrow="Stay connected" title="Family Chat" detail="Visit your family conversation." />
              <ShortcutCard href="/history" eyebrow="Look back" title="History" detail="Review family activity and records." />
              <ShortcutCard href="/members" eyebrow="Your people" title="Members" detail="See the family member list." />
            </section>

            <section aria-labelledby="memories-heading" className="rounded-3xl border border-white/10 bg-[#111827] p-5 sm:p-7">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-violet-300">Little moments, kept close</p>
                  <h3 id="memories-heading" className="mt-2 text-2xl font-semibold">Our Memories</h3>
                  <p className="mt-2 text-sm text-gray-400">Add family photos to preview them here. They stay in this browser session for now.</p>
                </div>
                <label
                  htmlFor="memory-photo-upload"
                  className="inline-flex cursor-pointer items-center justify-center rounded-xl border border-violet-300/20 bg-violet-500/15 px-4 py-3 text-sm font-medium text-violet-200 transition hover:bg-violet-500/25"
                >
                  Add Photo
                  <input
                    id="memory-photo-upload"
                    type="file"
                    accept="image/*"
                    multiple
                    className="sr-only"
                    onChange={addPhotos}
                  />
                </label>
              </div>

              {photos.length === 0 ? (
                <label
                  htmlFor="memory-photo-upload"
                  className="mt-6 flex min-h-48 cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-white/[0.02] px-5 py-8 text-center transition hover:border-violet-300/30 hover:bg-white/[0.04]"
                >
                  <CameraIcon className="h-9 w-9 text-gray-500" />
                  <span className="mt-3 font-medium text-gray-300">Your gallery starts here</span>
                  <span className="mt-1 text-sm text-gray-500">Choose one or more photos to preview them.</span>
                </label>
              ) : (
                <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {photos.map((photo) => (
                    <article key={photo.id} className="overflow-hidden rounded-2xl border border-white/10 bg-[#0d1220]">
                      <div
                        role="img"
                        aria-label={photo.name}
                        className="aspect-[4/3] bg-cover bg-center"
                        style={{ backgroundImage: `url("${photo.src}")` }}
                      />
                      <div className="flex items-center justify-between gap-3 p-3">
                        <p className="truncate text-sm text-gray-300" title={photo.name}>{photo.name}</p>
                        <button
                          type="button"
                          onClick={() => removePhoto(photo)}
                          className="shrink-0 rounded-lg px-3 py-2 text-sm text-red-300 transition hover:bg-red-400/10"
                        >
                          Remove
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>

            <section className="grid gap-6 lg:grid-cols-2" aria-label="Family overview">
              <div className="rounded-2xl border border-white/10 bg-[#111827] p-5 sm:p-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold">Family members</h3>
                  <span className="text-xs text-gray-500">07 MEMBERS</span>
                </div>
                <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {members.map((member) => (
                    <div key={member} className="flex items-center gap-3">
                      <MemberAvatar name={member} />
                      <div>
                        <p className="text-sm font-medium">{member}</p>
                        <p className="mt-1 text-xs text-gray-500">{member === "Niloy" ? "Admin" : "Family member"}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#111827] p-5 sm:p-6">
                <h3 className="text-lg font-semibold">Recent activity</h3>
                <p className="mt-1 text-xs text-gray-500">Your family workspace overview</p>
                <div className="mt-6 space-y-6">
                  {activities.map((activity) => (
                    <div key={activity.title} className="flex gap-4">
                      <div className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-violet-400" />
                      <div>
                        <p className="text-sm font-medium">{activity.title}</p>
                        <p className="mt-1 text-xs text-gray-400">{activity.detail}</p>
                        <p className="mt-2 text-xs text-gray-600">{activity.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            <footer className="border-t border-white/10 pt-6 text-center text-xs tracking-wide text-gray-600">
              FAMILY PORTAL · YOUR PRIVATE FAMILY SPACE
            </footer>
          </section>
        </div>
      </div>

      {welcomeVisible && (
        <div
          className={`fixed inset-0 z-50 flex min-h-screen flex-col items-center justify-center overflow-y-auto bg-[#080b14] px-5 py-8 text-white transition-opacity duration-700 ease-out motion-reduce:transition-none ${
            welcomeFading ? "pointer-events-none opacity-0" : "opacity-100"
          }`}
          aria-label="Family Portal welcome screen"
        >
          <div className="w-full max-w-5xl">
            <div className="flex min-h-[42vh] flex-col items-center justify-center rounded-3xl border border-violet-200/15 bg-gradient-to-br from-indigo-950 via-[#20253c] to-[#302735] p-6 text-center sm:min-h-[52vh] sm:p-12">
              <div className="rounded-2xl border border-white/15 bg-white/5 p-4 text-violet-100">
                <CameraIcon className="h-12 w-12 sm:h-14 sm:w-14" />
              </div>
              <p className="mt-5 text-xs font-semibold uppercase tracking-[0.25em] text-violet-200/80">
                Family photo placeholder
              </p>
              <p className="mt-2 text-sm text-gray-300">Your photo will go here</p>
            </div>

            <blockquote className="welcome-quote mx-auto mt-8 max-w-3xl text-center text-xl font-medium leading-relaxed text-white sm:mt-10 sm:text-3xl">
              “Through every storm and every sunshine, sticking together is what makes us a family.”
            </blockquote>
            <div className="mt-8 flex flex-col items-center gap-4">
              <div className="h-1 w-24 overflow-hidden rounded-full bg-white/10">
                <div className="welcome-progress h-full rounded-full bg-violet-300/70" />
              </div>
              <button
                type="button"
                onClick={skipWelcome}
                className="rounded-full border border-white/20 px-5 py-2.5 text-sm text-gray-200 transition hover:border-violet-200/50 hover:bg-white/5 focus:outline-none focus:ring-2 focus:ring-violet-300"
              >
                Skip to Dashboard
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

function ProfileSummary() {
  return (
    <div className="flex items-center gap-3">
      <MemberAvatar name="Niloy" size="lg" />
      <div className="min-w-0">
        <p className="truncate font-semibold text-white">Niloy</p>
        <p className="mt-1 text-xs font-medium uppercase tracking-wider text-amber-200">Admin</p>
        <p className="mt-1 text-[10px] text-gray-500">Demo profile</p>
      </div>
    </div>
  );
}

function ShortcutCard({ href, eyebrow, title, detail }: { href: string; eyebrow: string; title: string; detail: string }) {
  return (
    <Link
      href={href}
      className="group rounded-2xl border border-white/10 bg-[#111827] p-5 transition hover:-translate-y-0.5 hover:border-violet-300/30 hover:bg-[#151b2b]"
    >
      <p className="text-xs font-semibold uppercase tracking-widest text-violet-300">{eyebrow}</p>
      <h3 className="mt-3 text-xl font-semibold">{title}</h3>
      <p className="mt-2 text-sm text-gray-400">{detail}</p>
      <span className="mt-5 inline-flex items-center gap-2 text-sm text-gray-300">
        Open <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
      </span>
    </Link>
  );
}
