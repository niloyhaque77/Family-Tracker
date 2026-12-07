"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

type MemoryPhoto = { src: string; title: string };

export default function SharedMemories({ photos }: { photos: MemoryPhoto[] }) {
  const [selectedPhoto, setSelectedPhoto] = useState<MemoryPhoto | null>(null);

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
      <section aria-labelledby="memories-heading" className="portal-card rounded-2xl p-4 sm:p-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-violet-300">Little moments, kept close</p>
          <h2 id="memories-heading" className="mt-1.5 text-xl font-semibold">Our Memories</h2>
          <p className="mt-1.5 text-sm text-gray-400">
            Photos from <code>public/memories</code>. The filename becomes each photo&apos;s title.
          </p>
        </div>

        {photos.length === 0 ? (
          <div className="mt-5 flex min-h-36 flex-col items-center justify-center rounded-2xl border border-dashed border-cyan-200/20 bg-gradient-to-br from-cyan-400/[0.05] to-violet-400/[0.04] px-5 py-7 text-center text-gray-400">
            <span className="font-medium text-gray-200">No memories added yet</span>
            <span className="mt-1 text-xs sm:text-sm">
              Add JPG, PNG, or WEBP photos to <code>public/memories</code>, then redeploy the site.
            </span>
          </div>
        ) : (
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {photos.map((photo) => (
              <article key={photo.src} className="portal-card-subtle overflow-hidden rounded-xl p-2">
                <button
                  type="button"
                  onClick={() => setSelectedPhoto(photo)}
                  className="group relative block aspect-[4/3] w-full overflow-hidden rounded-lg bg-black/30 text-left focus:outline-none focus:ring-2 focus:ring-violet-300"
                  aria-label={`Open ${photo.title}`}
                >
                  <Image
                    src={photo.src}
                    alt={photo.title}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition duration-500 group-hover:scale-[1.03]"
                  />
                </button>
                <h3 className="mt-2 truncate text-xs font-medium text-gray-200 sm:text-sm">{photo.title}</h3>
              </article>
            ))}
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
