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
    router.replace("/");
  }

  return (
    <header className="site-header sticky top-0 z-40 border-b border-white/10 bg-[#0d1220]/95 text-white shadow-lg shadow-black/10 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:gap-6 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          <Link href="/welcome" className="shrink-0 text-lg font-bold tracking-tight sm:text-xl">
            Family<span className="text-violet-400">.</span>
          </Link>
          <ProfilePicker profile={profile} onSwitch={switchMember} switchLabel="Switch" className="flex lg:hidden" />
        </div>

        <div className="min-w-0 flex-1 lg:flex lg:justify-center">
          <Navigation />
        </div>

        <ProfilePicker profile={profile} onSwitch={switchMember} switchLabel="Switch member" className="hidden border-l border-white/10 pl-5 lg:flex" />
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
        <p className="max-w-32 truncate text-sm font-medium text-white">{profile.name}</p>
        <p className={`mt-0.5 text-[10px] font-semibold uppercase tracking-wider ${profile.role === "Admin" ? "text-amber-200" : "text-gray-400"}`}>
          {profile.role}
        </p>
      </div>
      <button type="button" onClick={onSwitch} className="ml-1 rounded-lg border border-white/10 px-2.5 py-2 text-xs text-gray-300 transition hover:border-violet-300/40 hover:text-white focus:outline-none focus:ring-2 focus:ring-violet-400">
        {switchLabel}
      </button>
    </div>
  );
}
