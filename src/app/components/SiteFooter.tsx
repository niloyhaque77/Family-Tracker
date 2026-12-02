"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function SiteFooter() {
  const pathname = usePathname();
  if (pathname === "/" || pathname === "/welcome") return null;

  return (
    <footer className="mt-auto border-t border-white/8 bg-[#060810] px-4 pb-24 pt-6 text-center text-xs leading-5 text-gray-400 sm:px-6 lg:pb-6">
      <p className="font-semibold text-gray-200">Hasibul Haque Niloy</p>
      <p className="mt-0.5 text-gray-500">FamilyPort version 1.5</p>
      <p className="mt-0.5 text-gray-400">Computer Science &amp; Engineering (CSE) · North South University (NSU)</p>
      <p className="mt-1.5">
        <Link href="/developer" className="text-violet-300 transition hover:text-violet-200">
          View Developer Portfolio &rarr;
        </Link>
      </p>
    </footer>
  );
}
