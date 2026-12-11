"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

type MemoryPhoto = { src: string; title: string };

export default function SharedMemories({ photos }: { photos: MemoryPhoto[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [selectedPhoto, setSelectedPhoto] = useState<MemoryPhoto | null>(null);
  const touchStartX = useRef<number | null>(null);

  const safeIndex = photos.length > 0 ? activeIndex % photos.length : 0;
  const activePhoto = photos[safeIndex];

  const goNext = useCallback(() => {
    if (photos.length <= 1) return;
    setActiveIndex((prev) => (prev + 1) % photos.length);
  }, [photos.length]);

  const goPrev = useCallback(() => {
    if (photos.length <= 1) return;
    setActiveIndex((prev) => (prev - 1 + photos.length) % photos.length);
  }, [photos.length]);

  useEffect(() => {
    if (photos.length <= 1 || paused || selectedPhoto) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % photos.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [photos.length, paused, selectedPhoto]);

  useEffect(() => {
    if (!selectedPhoto) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelectedPhoto(null);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [selectedPhoto]);

  return (
    <>
      <section aria-labelledby="memories-heading" className="portal-card rounded-2xl p-3 sm:p-4">
        <div className="flex items-center justify-between gap-2">
          <h2 id="memories-heading" className="scroll-mt-28 text-sm font-semibold sm:text-base">Our Memories</h2>
          {photos.length > 1 && (
            <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[11px] tabular-nums text-gray-300">
              {safeIndex + 1} / {photos.length}
            </span>
          )}
        </div>

        {photos.length === 0 ? (
          <div className="mt-2 flex flex-col items-center justify-center rounded-2xl border border-dashed border-cyan-200/20 bg-gradient-to-br from-cyan-400/[0.05] to-violet-400/[0.04] px-3 py-3 text-center text-gray-400">
            <span className="font-medium text-gray-200">No memories added yet</span>
            <span className="mt-1 text-xs sm:text-sm">
              Add JPG, PNG, or WEBP photos to <code>public/memories</code>, then redeploy the site.
            </span>
          </div>
        ) : (
          <div
            className="mt-2.5 space-y-2.5"
            data-swipe-ignore
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
          >
            <div
              className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl bg-black/40 sm:aspect-[16/10]"
              onTouchStart={(event) => {
                setPaused(true);
                touchStartX.current = event.touches[0]?.clientX ?? null;
              }}
              onTouchEnd={(event) => {
                const startX = touchStartX.current;
                const endX = event.changedTouches[0]?.clientX ?? null;
                touchStartX.current = null;
                setPaused(false);
                if (startX === null || endX === null) return;
                const delta = endX - startX;
                if (Math.abs(delta) < 36) return;
                if (delta < 0) goNext();
                else goPrev();
              }}
            >
              {photos.map((photo, index) => {
                const isActive = index === safeIndex;
                return (
                  <button
                    key={photo.src}
                    type="button"
                    onClick={() => setSelectedPhoto(photo)}
                    aria-label={`Open ${photo.title}`}
                    aria-hidden={!isActive}
                    tabIndex={isActive ? 0 : -1}
                    className={`absolute inset-0 block h-full w-full text-left transition-opacity duration-700 ease-out focus:outline-none focus:ring-2 focus:ring-violet-300 ${
                      isActive ? "z-10 opacity-100" : "pointer-events-none z-0 opacity-0"
                    }`}
                  >
                    <Image
                      src={photo.src}
                      alt={photo.title}
                      fill
                      priority={index === 0}
                      sizes="(max-width: 640px) 100vw, 896px"
                      className={`object-cover ${isActive ? "memory-kenburns" : ""}`}
                    />
                  </button>
                );
              })}

              <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-black/80 via-black/35 to-transparent px-3.5 pb-3 pt-10">
                <p className="truncate text-sm font-semibold text-white drop-shadow sm:text-base">
                  {activePhoto?.title}
                </p>
              </div>

              {photos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="Previous memory"
                    className="absolute left-2.5 top-1/2 z-20 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full border border-white/15 bg-black/50 text-lg text-white backdrop-blur-sm transition hover:bg-black/75 active:scale-95"
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Next memory"
                    className="absolute right-2.5 top-1/2 z-20 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full border border-white/15 bg-black/50 text-lg text-white backdrop-blur-sm transition hover:bg-black/75 active:scale-95"
                  >
                    ›
                  </button>
                </>
              )}
            </div>

            {photos.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-0.5" style={{ touchAction: "pan-x pan-y" }}>
                {photos.map((photo, index) => {
                  const isActive = index === safeIndex;
                  return (
                    <button
                      key={photo.src}
                      type="button"
                      onClick={() => setActiveIndex(index)}
                      aria-label={`Show ${photo.title}`}
                      aria-pressed={isActive}
                      className={`relative h-12 w-16 shrink-0 overflow-hidden rounded-xl border transition duration-300 ${
                        isActive
                          ? "scale-105 border-violet-400 ring-2 ring-violet-400/50"
                          : "border-white/10 opacity-60 hover:opacity-90"
                      }`}
                    >
                      <Image src={photo.src} alt={photo.title} fill sizes="64px" className="object-cover" />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </section>

      {selectedPhoto && (
        <div
          role="presentation"
          className="fixed inset-0 z-[80] flex items-center justify-center bg-black/85 p-3 backdrop-blur-sm sm:p-8"
          onClick={() => setSelectedPhoto(null)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="memory-preview-title"
            className="relative flex max-h-full w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#0d1220] shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              autoFocus
              onClick={() => setSelectedPhoto(null)}
              aria-label="Close photo preview"
              className="absolute right-3 top-3 z-10 rounded-full border border-white/20 bg-black/70 px-4 py-2 text-sm text-white backdrop-blur hover:bg-black/90"
            >
              Close
            </button>
            <div className="relative h-[min(72vh,820px)] w-full shrink-0 bg-black">
              <Image src={selectedPhoto.src} alt={selectedPhoto.title} fill sizes="90vw" className="object-contain" />
            </div>
            <div className="shrink-0 border-t border-white/10 p-4 sm:px-6">
              <h3 id="memory-preview-title" className="text-lg font-semibold text-white">
                {selectedPhoto.title}
              </h3>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
