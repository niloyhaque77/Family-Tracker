"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import MemberAvatar from "./MemberAvatar";
import Navigation from "./Navigation";
import { familyProfiles } from "../member-data";
import { useMemberAvatars } from "./AvatarProvider";

export default function SiteHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { currentMember, clearCurrentMember } = useMemberAvatars();
  const profile = familyProfiles.find((item) => item.name === currentMember);

  if (pathname === "/" || pathname === "/login" || pathname === "/welcome" || !profile) return null;

  function switchMember() {
    clearCurrentMember();
    router.replace("/login");
  }

  return (
    <header className="site-header sticky top-0 z-40 text-white">
      <div className="site-header-inner mx-auto flex max-w-7xl flex-col gap-2.5 px-4 py-2.5 sm:px-5 lg:flex-row lg:items-center lg:justify-between lg:gap-5 lg:px-6 lg:py-3">
        <div className="flex items-center justify-between gap-3">
          <Link href="/welcome" className="group flex shrink-0 items-center gap-2 text-lg font-bold tracking-tight sm:text-xl">
            <span className="grid h-7 w-7 place-items-center rounded-lg border border-violet-400/30 bg-gradient-to-br from-violet-500/25 to-cyan-500/15 text-violet-100">
              <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="h-4 w-4">
                <path d="M3.5 9.2 10 3.8l6.5 5.4v6.3a1.5 1.5 0 0 1-1.5 1.5H5a1.5 1.5 0 0 1-1.5-1.5V9.2Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
                <circle cx="10" cy="11.5" r="1.5" fill="currentColor" />
              </svg>
            </span>
            <span>
              Family<span className="text-violet-400">Port</span>
            </span>
          </Link>
          <ProfilePicker profile={profile} onSwitch={switchMember} switchLabel="Switch" className="flex lg:hidden" />
        </div>

        <div className="hidden min-w-0 flex-1 lg:flex lg:justify-center">
          <Navigation />
        </div>

        <ProfilePicker profile={profile} onSwitch={switchMember} switchLabel="Switch member" className="hidden border-l border-white/10 pl-4 lg:flex" />
      </div>
    </header>
  );
}

function ProfilePicker({
  profile,
  onSwitch,
  switchLabel,
  className,
}: {
  profile: { name: string; role: "Admin" | "Member" };
  onSwitch: () => void;
  switchLabel: string;
  className: string;
}) {
  return (
    <div className={`shrink-0 items-center gap-2 ${className}`}>
      <MemberAvatar name={profile.name} />
      <div className="min-w-0">
        <p className="max-w-28 truncate text-sm font-medium text-white">{profile.name}</p>
        <p className={`text-[10px] font-semibold uppercase tracking-wider ${profile.role === "Admin" ? "text-amber-300" : "text-gray-400"}`}>
          {profile.role}
        </p>
      </div>
      <button
        type="button"
        onClick={onSwitch}
        className="ml-1 rounded-xl border border-white/12 bg-white/[0.04] px-2.5 py-1.5 text-xs font-medium text-gray-300 transition hover:border-violet-300/40 hover:bg-white/10 hover:text-white active:scale-95 focus:outline-none focus:ring-2 focus:ring-violet-400"
      >
        {switchLabel}
      </button>
    </div>
  );
}
