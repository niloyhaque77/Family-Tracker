"use client";

import { usePathname } from "next/navigation";

export default function SiteFooter() {
  const pathname = usePathname();
  if (pathname === "/" || pathname === "/welcome") return null;

  return (
    <footer className="mt-auto border-t border-white/8 bg-[#080b14] px-4 py-5 text-center text-xs leading-5 text-gray-400 sm:px-6">
      <p className="font-medium text-gray-300">Hasibul Haque Niloy</p>
      <p>Computer Science &amp; Engineering (CSE)</p>
      <p>North South University (NSU)</p>
    </footer>
  );
}
