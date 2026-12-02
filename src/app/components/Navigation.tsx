"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useMemberAvatars } from "./AvatarProvider";
import { adminNavItem, isNavActive, portalNavItems } from "./portal-nav";

export default function Navigation() {
  const pathname = usePathname();
  const router = useRouter();
  const { currentMember } = useMemberAvatars();
  const navRef = useRef<HTMLElement>(null);
  const visibleItems = currentMember === "Niloy" ? [...portalNavItems, adminNavItem] : portalNavItems;

  useEffect(() => {
    const activeEl = navRef.current?.querySelector<HTMLElement>('[aria-current="page"]');
    if (activeEl) {
      activeEl.scrollIntoView({ inline: "center", block: "nearest", behavior: "smooth" });
    }
  }, [pathname]);

  return (
    <div className="portal-navigation-wrap">
      <nav ref={navRef} id="portal-main-navigation" aria-label="Main navigation" className="portal-navigation">
        {visibleItems.map((link) => {
          const active = isNavActive(link.href, pathname);
          return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={active ? "page" : undefined}
              onClick={(event) => {
                event.preventDefault();
                router.push(link.href);
              }}
              className={`portal-navigation-link ${
                active
                  ? "font-medium text-violet-100"
                  : "text-gray-400 hover:bg-white/[0.06] hover:text-white"
              }`}
            >
              {link.icon("h-3.5 w-3.5 shrink-0 opacity-85")}
              <span>{link.name}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
