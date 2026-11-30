
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { name: "Dashboard", href: "/", icon: "⌂" },
  { name: "Group Chat", href: "/chat", icon: "◉" },
  { name: "Money", href: "/money", icon: "৳" },
  { name: "History", href: "/history", icon: "◷" },
  { name: "Members", href: "/members", icon: "♧" },
];

export default function Navigation() {
  const pathname = usePathname();

  return (
    <nav className="flex flex-wrap items-center gap-2 border-b border-white/10 bg-[#0d1220] p-3">
      {links.map((link) => {
        const active = pathname === link.href;

        return (
          <Link
            key={link.href}
            href={link.href}
            className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-3 py-3 text-sm transition-colors ${
              active
                ? "bg-violet-500/20 text-violet-300"
                : "text-gray-400 hover:bg-white/5 hover:text-white"
            }`}
          >
            <span>{link.icon}</span>
            <span>{link.name}</span>
          </Link>
        );
      })}
    </nav>
  );
}
