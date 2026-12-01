"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const links = [
  { name: "Family", href: "/dashboard" },
  { name: "House Tracker", href: "/money" },
  { name: "Rent Calendar", href: "/rent-calendar" },
  { name: "Family Chat", href: "/chat" },
  { name: "Members", href: "/members" },
  { name: "Info", href: "/info" },
  { name: "Developer", href: "/developer" },
];

export default function Navigation() {
  const pathname = usePathname();
  const router = useRouter();

  return (
    <div className="portal-navigation-wrap">
      <nav id="portal-main-navigation" aria-label="Main navigation" className="portal-navigation">
        {links.map((link) => {
          const active = link.name === "Family"
            ? pathname === "/welcome" || pathname === "/dashboard"
            : pathname === link.href;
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
                  ? "bg-violet-500/20 font-medium text-violet-200"
                  : "text-gray-400 hover:bg-white/5 hover:text-white"
              }`}
            >
              {link.name}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
