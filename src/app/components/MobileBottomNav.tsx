"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { familyProfiles } from "../member-data";
import { useMemberAvatars } from "./AvatarProvider";
import MemberAvatar from "./MemberAvatar";
import { adminNavItem, isNavActive, portalNavItems } from "./portal-nav";

const primaryDockHrefs = ["/dashboard", "/money", "/chat", "/request"] as const;

export default function MobileBottomNav() {
  const pathname = usePathname();
  const router = useRouter();
  const { currentMember, clearCurrentMember } = useMemberAvatars();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const profile = familyProfiles.find((item) => item.name === currentMember);
  const visibleItems = profile?.role === "Admin" ? [...portalNavItems, adminNavItem] : portalNavItems;

  useEffect(() => {
    if (!drawerOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [drawerOpen]);

  if (pathname === "/" || pathname === "/login" || pathname === "/welcome" || !profile) {
    return null;
  }

  const primaryItems = primaryDockHrefs
    .map((href) => portalNavItems.find((item) => item.href === href))
    .filter((item): item is NonNullable<typeof item> => Boolean(item));

  const secondaryActive = !primaryItems.some((item) => isNavActive(item.href, pathname));

  function switchMember() {
    setDrawerOpen(false);
    clearCurrentMember();
    router.replace("/login");
  }

  return (
    <>
      {drawerOpen && (
        <div
          role="presentation"
          className="fixed inset-0 z-50 flex items-end bg-black/70 backdrop-blur-sm lg:hidden"
          onClick={() => setDrawerOpen(false)}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-label="All portal sections"
            className="w-full rounded-t-3xl border-t border-white/15 bg-[#0d1220]/95 p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-white/20" />
            <div className="mb-4 flex items-center justify-between gap-3 border-b border-white/10 pb-4">
              <div className="flex min-w-0 items-center gap-3">
                <MemberAvatar name={profile.name} />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-white">{profile.name}</p>
                  <p className="text-xs text-gray-400">{profile.role} profile</p>
                </div>
              </div>
              <button
                type="button"
                onClick={switchMember}
                className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-gray-200 transition active:scale-95"
              >
                Switch profile
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {visibleItems.map((item) => {
                const active = isNavActive(item.href, pathname);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setDrawerOpen(false)}
                    className={`flex items-start gap-2.5 rounded-2xl border p-3 transition active:scale-[0.98] ${
                      active
                        ? "border-violet-400/40 bg-violet-500/15 text-white"
                        : "border-white/10 bg-white/[0.03] text-gray-300 hover:bg-white/[0.06]"
                    }`}
                  >
                    <span className={`mt-0.5 rounded-lg p-1.5 ${active ? "bg-violet-500/25 text-violet-200" : "bg-white/5 text-gray-400"}`}>
                      {item.icon("h-4 w-4")}
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-xs font-semibold">{item.name}</span>
                      <span className="mt-0.5 line-clamp-1 block text-[10px] text-gray-400">{item.description}</span>
                    </span>
                  </Link>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="mt-4 w-full rounded-xl border border-white/10 bg-white/5 py-2.5 text-xs font-medium text-gray-300"
            >
              Close menu
            </button>
          </section>
        </div>
      )}

      <nav
        aria-label="Mobile quick navigation"
        className="mobile-bottom-dock fixed inset-x-3 bottom-[max(0.65rem,env(safe-area-inset-bottom))] z-40 grid grid-cols-5 items-center gap-1 rounded-2xl p-1.5 lg:hidden"
      >
        {primaryItems.map((item) => {
          const active = isNavActive(item.href, pathname);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`flex flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[10px] font-medium transition active:scale-95 ${
                active
                  ? "bg-gradient-to-b from-violet-500/30 to-cyan-500/15 text-white shadow-inner shadow-violet-300/20"
                  : "text-gray-400 hover:text-gray-200"
              }`}
            >
              {item.icon("h-4 w-4")}
              <span className="truncate">{item.shortName}</span>
            </Link>
          );
        })}

        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          aria-expanded={drawerOpen}
          className={`flex flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[10px] font-medium transition active:scale-95 ${
            secondaryActive || drawerOpen
              ? "bg-gradient-to-b from-violet-500/30 to-cyan-500/15 text-white"
              : "text-gray-400 hover:text-gray-200"
          }`}
        >
          <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4 w-4">
            <rect x="3.25" y="3.25" width="5.5" height="5.5" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
            <rect x="11.25" y="3.25" width="5.5" height="5.5" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
            <rect x="3.25" y="11.25" width="5.5" height="5.5" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
            <rect x="11.25" y="11.25" width="5.5" height="5.5" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
          </svg>
          <span>More</span>
        </button>
      </nav>
    </>
  );
}
