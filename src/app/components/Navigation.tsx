"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { name: "Family", href: "/welcome" },
  { name: "House Tracker", href: "/money" },
  { name: "Rent Calendar", href: "/rent-calendar" },
  { name: "Family Chat", href: "/chat" },
  { name: "History", href: "/history" },
  { name: "Members", href: "/members" },
  { name: "Info", href: "/info" },
  { name: "Developer", href: "/developer" },
];

export default function Navigation() {
  const pathname = usePathname();

  return (
    <nav aria-label="Main navigation" className="flex min-w-0 items-center gap-1 overflow-x-auto">
      {links.map((link) => {
        const active = link.name === "Family"
          ? pathname === "/welcome" || pathname === "/dashboard"
          : pathname === link.href;
        return (
          <Link
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={`shrink-0 rounded-xl px-3 py-2.5 text-sm transition-colors sm:px-4 ${
              active
                ? "bg-violet-500/20 font-medium text-violet-200"
                : "text-gray-400 hover:bg-white/5 hover:text-white"
            }`}
          >
            {link.name}
          </Link>
        );
      })}
    </nav>
  );
}
