"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState, useSyncExternalStore, type ChangeEvent } from "react";
import MemberAvatar from "../components/MemberAvatar";
import { familyMembers } from "../member-data";
import { useFinanceRecords } from "../components/FinanceProvider";
import { calculateBackupFund, calculateHouseRent, houseRentTarget, backupFundTarget } from "../finance-data";
import { useRentPayments } from "../components/RentPaymentProvider";

const activities = [
  { title: "Family Portal", detail: "Your shared family space", time: "Welcome" },
  { title: "House rent target", detail: `Monthly target: ${formatTaka(houseRentTarget)}`, time: "Monthly" },
];

type MemoryPhoto = { id: string; title: string; date: string; caption: string; src: string };

const subscribeToClock = (onChange: () => void) => {
  const timer = window.setInterval(onChange, 60_000);
  return () => window.clearInterval(timer);
};
function currentDhakaMonthKey() {
  const parts = new Intl.DateTimeFormat("en-CA", { year: "numeric", month: "2-digit", timeZone: "Asia/Dhaka" }).formatToParts(new Date());
  const year = parts.find((part) => part.type === "year")?.value ?? "";
  const month = parts.find((part) => part.type === "month")?.value ?? "";
  return year && month ? `${year}-${month}` : "";
}

function CameraIcon({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 48 48" fill="none" className={className}>
      <path d="M8 15.5h7l3-4h12l3 4h7a2.5 2.5 0 0 1 2.5 2.5v18A2.5 2.5 0 0 1 40 38.5H8A2.5 2.5 0 0 1 5.5 36V18A2.5 2.5 0 0 1 8 15.5Z" stroke="currentColor" strokeWidth="2" />
      <circle cx="24" cy="26" r="7" stroke="currentColor" strokeWidth="2" />
      <circle cx="37" cy="20" r="1.5" fill="currentColor" />
    </svg>
  );
}

export default function DashboardClient({ familyPhotoAvailable }: { familyPhotoAvailable: boolean }) {
  const { records, ready } = useFinanceRecords();
  const { payments } = useRentPayments();
  const monthKey = useSyncExternalStore(subscribeToClock, currentDhakaMonthKey, () => "");
  const rent = calculateHouseRent(records);
  const backup = calculateBackupFund(records);
  const bazarThisMonth = records.filter((record) => record.kind === "bazar-contribution" && !record.voided && record.monthKey === monthKey).reduce((total, record) => total + record.amount, 0);
  const [currentMonthYear, currentMonthNumber] = monthKey.split("-").map(Number);
  const landlordStatus = payments.find((payment) => payment.payment_year === currentMonthYear && payment.payment_month === currentMonthNumber)?.status === "paid" ? "Paid" : "Unpaid";
  const [photos, setPhotos] = useState<MemoryPhoto[]>([]);
  const photoUrls = useRef(new Set<string>());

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
        title: file.name.replace(/\.[^.]+$/, ""),
        date: new Date().toISOString().slice(0, 10),
        caption: "",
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

  return (
    <main className="min-h-screen bg-[#080b14] text-white">
      <section className="mx-auto max-w-7xl space-y-8 p-4 sm:p-6 lg:space-y-10 lg:p-10">
        <header className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm tracking-wide text-gray-400">A SHARED PLACE FOR US</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
              Our Family Workshop<span className="text-violet-400">.</span>
            </h1>
          </div>
          <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-gray-300">
            <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4 w-4 text-cyan-200"><path d="M16 8.2c0 4.2-6 9.1-6 9.1S4 12.4 4 8.2a6 6 0 1 1 12 0Z" stroke="currentColor" strokeWidth="1.5"/><circle cx="10" cy="8" r="2" stroke="currentColor" strokeWidth="1.5"/></svg>
            <span><span className="text-gray-400">Our Location:</span> Uttara Sector 12</span>
          </div>
        </header>

        <section
          aria-label="Family photograph"
          className="relative aspect-video overflow-hidden rounded-3xl border border-white/10 bg-[#111827] shadow-xl shadow-black/20"
        >
          {familyPhotoAvailable ? (
            <Image
              src="/family-inside.jpg"
              alt="Family gathered together"
              fill
              priority
              sizes="(max-width: 1280px) 100vw, 1200px"
              className="object-cover"
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center px-5 text-center">
              <CameraIcon className="h-11 w-11 text-gray-500" />
              <h2 className="mt-4 text-lg font-medium text-gray-200">Our family photo</h2>
              <p className="mt-1 text-sm text-gray-500">Add family-inside.jpg to the public folder to display it here.</p>
            </div>
          )}
        </section>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4" aria-label="Family shortcuts">
          <Link
            href="/money"
            className="group rounded-2xl border border-amber-300/20 bg-gradient-to-br from-amber-500/15 to-[#111827] p-5 transition hover:-translate-y-0.5 hover:border-amber-200/40"
          >
            <p className="text-xs font-semibold uppercase tracking-widest text-amber-200">Family finances</p>
            <h2 className="mt-3 text-xl font-semibold">House Tracker</h2>
            <p className="mt-2 text-sm text-gray-400">Open rent, Bazar, and Backup records.</p>
            <span className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-amber-100">
              Open tracker <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">&rarr;</span>
            </span>
          </Link>
          <ShortcutCard href="/chat" eyebrow="Stay connected" title="Family Chat" detail="Visit your family conversation." />
          <ShortcutCard href="/rent-calendar" eyebrow="Landlord payments" title="Rent Calendar" detail="Review and update each month’s rent status." />
          <ShortcutCard href="/members" eyebrow="Your people" title="Members" detail="See the family member list." />
        </section>

        <section aria-label="Financial summaries" className="grid gap-5 lg:grid-cols-2">
          <FinanceSummary title="HOUSE RENT" target={houseRentTarget} amountLabel="Total collected" amount={rent.collected} remaining={rent.remaining} progress={rent.progress} status={landlordStatus} ready={ready} />
          <FinanceSummary title="BACKUP FUND" target={backupFundTarget} amountLabel="Total saved" amount={backup.balance} remaining={backup.remaining} progress={backup.progress} ready={ready} />
          <article className="rounded-2xl border border-white/10 bg-[#111827] p-5 sm:p-6"><p className="text-xs font-semibold uppercase tracking-[0.16em] text-violet-300">BAZAR</p><p className="mt-2 text-sm text-gray-400">This month’s contributions</p><p className="mt-2 text-2xl font-semibold">{formatTaka(bazarThisMonth)}</p><p className="mt-1 text-xs text-gray-500">{monthKey || "Loading month"}</p></article>
        </section>

        <section aria-labelledby="memories-heading" className="rounded-3xl border border-white/10 bg-[#111827] p-5 sm:p-7">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-violet-300">Little moments, kept close</p>
              <h2 id="memories-heading" className="mt-2 text-2xl font-semibold">Our Memories</h2>
              <p className="mt-2 text-sm text-gray-400">Add a photo, title, date, and optional caption. Photo previews last for this browser session.</p>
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
            <div className="mt-6">
              <label
                htmlFor="memory-photo-upload"
                className="flex min-h-40 cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-cyan-200/20 bg-gradient-to-br from-cyan-400/[0.04] to-violet-400/[0.03] px-5 py-7 text-center transition hover:border-cyan-200/35 hover:bg-white/[0.04]"
              >
                <CameraIcon className="h-9 w-9 text-cyan-100/60" />
                <span className="mt-3 font-medium text-gray-200">No memories added yet</span>
                <span className="mt-1 text-sm text-gray-400">Choose family photos to start your gallery.</span>
              </label>
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {[1, 2, 3].map((slot) => (
                  <div key={slot} className="overflow-hidden rounded-2xl border border-white/8 bg-[#0d1220] p-3">
                    <div className="flex aspect-[4/3] flex-col items-center justify-center rounded-xl border border-dashed border-white/10 bg-white/[0.015] text-gray-500">
                      <CameraIcon className="h-7 w-7" />
                      <span className="mt-2 text-[10px] font-semibold uppercase tracking-[0.18em]">Photo slot {String(slot).padStart(2, "0")}</span>
                    </div>
                    <p className="mt-3 text-sm text-gray-300">Memory title</p>
                    <p className="mt-1 text-xs text-gray-500">Date · Optional caption</p>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {photos.map((photo) => (
                <article key={photo.id} className="overflow-hidden rounded-2xl border border-white/10 bg-[#0d1220] p-3">
                  <div
                    role="img"
                    aria-label={photo.title || "Family memory"}
                    className="aspect-[4/3] rounded-xl bg-cover bg-center"
                    style={{ backgroundImage: `url("${photo.src}")` }}
                  />
                  <div className="mt-3 space-y-2">
                    <label className="block text-xs text-gray-400">Title
                      <input value={photo.title} onChange={(event) => setPhotos((current) => current.map((item) => item.id === photo.id ? { ...item, title: event.target.value } : item))} className="mt-1 w-full rounded-lg border border-white/10 bg-[#080b14] px-3 py-2 text-sm text-white outline-none focus:border-cyan-200/40" />
                    </label>
                    <label className="block text-xs text-gray-400">Date
                      <input type="date" value={photo.date} onChange={(event) => setPhotos((current) => current.map((item) => item.id === photo.id ? { ...item, date: event.target.value } : item))} className="mt-1 w-full rounded-lg border border-white/10 bg-[#080b14] px-3 py-2 text-sm text-white outline-none focus:border-cyan-200/40" />
                    </label>
                    <label className="block text-xs text-gray-400">Caption (optional)
                      <textarea rows={2} value={photo.caption} onChange={(event) => setPhotos((current) => current.map((item) => item.id === photo.id ? { ...item, caption: event.target.value } : item))} className="mt-1 w-full resize-y rounded-lg border border-white/10 bg-[#080b14] px-3 py-2 text-sm text-white outline-none focus:border-cyan-200/40" />
                    </label>
                    <div className="flex items-center justify-between gap-3 pt-1">
                      <p className="truncate text-xs text-gray-500">{photo.date}</p>
                      <button type="button" onClick={() => removePhoto(photo)} className="shrink-0 rounded-lg px-3 py-2 text-sm text-red-300 transition hover:bg-red-400/10">Remove</button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="grid gap-6 lg:grid-cols-2" aria-label="Family overview">
          <div className="rounded-2xl border border-white/10 bg-[#111827] p-5 sm:p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Family members</h2>
              <span className="text-xs text-gray-500">{familyMembers.length} MEMBERS</span>
            </div>
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {familyMembers.map((member) => (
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
            <h2 className="text-lg font-semibold">Recent activity</h2>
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

      </section>

    </main>
  );
}

function formatTaka(amount: number) {
  return `\u09F3${amount.toLocaleString("en-BD")}`;
}

function FinanceSummary({ title, target, amountLabel, amount, remaining, progress, status, ready }: { title: string; target: number; amountLabel: string; amount: number; remaining: number; progress: number; status?: "Paid" | "Unpaid"; ready: boolean }) {
  return (
    <article className="rounded-2xl border border-white/10 bg-[#111827] p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3"><div><h2 className="font-semibold">{title}</h2><p className="mt-1 text-sm text-gray-400">Target: {formatTaka(target)}</p></div>{status && <span className={`rounded-full px-3 py-1 text-xs ${status === "Paid" ? "bg-green-400/10 text-green-300" : "bg-yellow-300/10 text-yellow-200"}`}>Current month: {status}</span>}</div>
      <div className="mt-5 grid grid-cols-2 gap-3"><div className="rounded-xl bg-white/5 p-3"><p className="text-xs text-gray-400">{amountLabel}</p><p className="mt-1 font-semibold">{formatTaka(amount)}</p></div><div className="rounded-xl bg-white/5 p-3"><p className="text-xs text-gray-400">Remaining</p><p className="mt-1 font-semibold">{formatTaka(remaining)}</p></div></div>
      <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-white/10" role="progressbar" aria-label={`${title} progress`} aria-valuemin={0} aria-valuemax={target} aria-valuenow={Math.min(amount, target)}><div className="h-full rounded-full bg-violet-400 transition-[width] duration-500" style={{ width: `${progress}%` }} /></div>
      {!ready && <p className="mt-2 text-xs text-gray-500">Loading saved totals…</p>}
    </article>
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
        Open <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">&rarr;</span>
      </span>
    </Link>
  );
}
