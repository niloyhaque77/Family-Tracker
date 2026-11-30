"use client";

import Link from "next/link";
import MemberAvatar from "./MemberAvatar";
import Navigation from "./Navigation";
import { familyMembers } from "../member-data";
import { useMemberAvatars } from "./AvatarProvider";

export default function SiteHeader() {
  const { currentMember, setCurrentMember } = useMemberAvatars();
  const isAdmin = currentMember === "Niloy";

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0d1220]/95 text-white shadow-lg shadow-black/10 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:gap-6 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          <Link href="/" className="shrink-0 text-lg font-bold tracking-tight sm:text-xl">
            Family<span className="text-violet-400">.</span>
          </Link>
          <ProfilePicker
            currentMember={currentMember}
            isAdmin={isAdmin}
            onChange={setCurrentMember}
            className="flex lg:hidden"
          />
        </div>

        <div className="min-w-0 flex-1 lg:flex lg:justify-center">
          <Navigation />
        </div>

        <ProfilePicker
          currentMember={currentMember}
          isAdmin={isAdmin}
          onChange={setCurrentMember}
          className="hidden border-l border-white/10 pl-5 lg:flex"
        />
      </div>
    </header>
  );
}

function ProfilePicker({
  currentMember,
  isAdmin,
  onChange,
  className,
}: {
  currentMember: string;
  isAdmin: boolean;
  onChange: (member: string) => void;
  className: string;
}) {
  return (
    <div className={`shrink-0 items-center gap-2 ${className}`}>
      <MemberAvatar name={currentMember} />
      <div className="min-w-0">
        <label className="sr-only" htmlFor={className.includes("lg:hidden") ? "demo-profile-picker-mobile" : "demo-profile-picker-desktop"}>Demo profile</label>
        <select
          id={className.includes("lg:hidden") ? "demo-profile-picker-mobile" : "demo-profile-picker-desktop"}
          value={currentMember}
          onChange={(event) => onChange(event.target.value)}
          className="max-w-32 rounded-lg border border-white/10 bg-[#0d1220] px-2 py-1.5 text-sm font-medium text-white outline-none focus:border-violet-400"
        >
          {familyMembers.map((member) => <option key={member} value={member}>{member}</option>)}
        </select>
        <p className={`mt-0.5 text-[10px] font-semibold uppercase tracking-wider ${isAdmin ? "text-amber-200" : "text-gray-400"}`}>
          {isAdmin ? "Admin · demo" : "Member · demo"}
        </p>
      </div>
    </div>
  );
}
