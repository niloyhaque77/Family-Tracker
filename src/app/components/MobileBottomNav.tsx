"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { familyProfiles } from "../member-data";
import { useMemberAvatars } from "./AvatarProvider";
import { adminNavItem, isNavActive, portalNavItems } from "./portal-nav";

export default function MobileBottomNav() {
  const pathname = usePathname();
  const { currentMember } = useMemberAvatars();
  const profile = familyProfiles.find((item) => item.name === currentMember);

  if (pathname === "/" || pathname === "/login" || pathname === "/welcome" || !profile) {
    return null;
  }

  const visibleItems = profile.role === "Admin" ? [...portalNavItems, adminNavItem] : portalNavItems;

  return (
    <nav
      aria-label="Main sections"
      className="mobile-bottom-dock fixed inset-x-2 bottom-[max(0.5rem,env(safe-area-inset-bottom))] z-40 grid items-center gap-0.5 rounded-xl p-1 lg:hidden"
      style={{ gridTemplateColumns: `repeat(${visibleItems.length}, minmax(0, 1fr))` }}
    >
      {visibleItems.map((item) => {
        const active = isNavActive(item.href, pathname);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            aria-label={item.name}
            className={`flex min-w-0 flex-col items-center justify-center gap-0.5 rounded-lg px-0.5 py-1.5 text-[9px] font-medium leading-tight transition active:scale-95 ${
              active
                ? "bg-gradient-to-b from-violet-500/30 to-cyan-500/15 text-white"
                : "text-gray-400 hover:text-gray-200"
            }`}
          >
            {item.icon("h-4 w-4 shrink-0")}
            <span className="max-w-full truncate">{item.shortName}</span>
          </Link>
        );
      })}
    </nav>
  );
}
