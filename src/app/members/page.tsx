"use client";

import { useState } from "react";
import MemberAvatar from "../components/MemberAvatar";
import { useMemberAvatars } from "../components/AvatarProvider";
import { avatarOptions, familyProfiles, familyMembers } from "../member-data";

export default function MembersPage() {
  const [selectedMember, setSelectedMember] = useState<string>(familyMembers[0]);
  const { avatars, chooseAvatar } = useMemberAvatars();
  const selectedAvatar = avatars[selectedMember];

  return (
    <main className="min-h-screen text-white">
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-6 sm:space-y-8 sm:px-6 lg:px-8 lg:py-10">
        <header>
          <span className="inline-flex items-center gap-2 rounded-full border border-violet-400/25 bg-violet-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-violet-200">
            Profiles &amp; Avatars
          </span>
          <h1 className="mt-2.5 text-3xl font-bold tracking-tight sm:text-4xl">
            Family Members<span className="text-violet-400">.</span>
          </h1>
          <p className="mt-1.5 text-sm text-gray-400">
            Choose a member to personalize their profile avatar across the portal.
          </p>
        </header>

        <section aria-labelledby="family-list-heading" className="portal-card rounded-3xl p-5 sm:p-6">
          <h2 id="family-list-heading" className="text-lg font-semibold">
            Select a family member
          </h2>
          <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4">
            {familyProfiles.map(({ name: member, role }) => {
              const active = selectedMember === member;
              return (
                <button
                  key={member}
                  type="button"
                  onClick={() => setSelectedMember(member)}
                  aria-pressed={active}
                  className={`flex items-center gap-3 rounded-2xl border p-3.5 text-left transition active:scale-[0.98] sm:p-4 ${
                    active
                      ? "border-violet-400/60 bg-gradient-to-br from-violet-500/20 to-indigo-500/10 shadow-lg shadow-violet-500/10"
                      : "border-white/10 bg-[#070a13]/80 hover:border-white/20"
                  }`}
                >
                  <MemberAvatar name={member} size="lg" />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold sm:text-base">{member}</span>
                    <span className={`mt-0.5 block text-[11px] font-medium ${role === "Admin" ? "text-amber-300" : "text-gray-400"}`}>
                      {role}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        <section aria-labelledby="avatar-picker-heading" className="portal-card rounded-3xl p-5 sm:p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-violet-300">Profile appearance</p>
              <h2 id="avatar-picker-heading" className="mt-1.5 text-xl font-semibold">
                Choose an avatar for {selectedMember}
              </h2>
            </div>
            <div className="portal-card-subtle flex items-center gap-3 rounded-2xl px-4 py-3">
              <MemberAvatar name={selectedMember} size="lg" />
              <div>
                <p className="text-sm font-medium">Current avatar</p>
                <p className="mt-0.5 text-xs text-gray-400">
                  {avatarOptions.find((option) => option.id === selectedAvatar)?.label ?? "Default illustration"}
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {avatarOptions.map((option) => {
              const selected = selectedAvatar === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => chooseAvatar(selectedMember, option.id)}
                  aria-pressed={selected}
                  className={`flex min-h-32 flex-col items-center justify-center gap-2.5 rounded-2xl border p-3 text-center transition active:scale-[0.97] sm:min-h-36 ${
                    selected
                      ? "border-violet-400 bg-violet-500/15 ring-2 ring-violet-400/30"
                      : "border-white/10 bg-[#070a13]/80 hover:border-violet-300/40 hover:bg-white/[0.04]"
                  }`}
                >
                  <MemberAvatar name={selectedMember} avatarId={option.id} size="lg" />
                  <span className="text-xs font-medium text-gray-200">{option.label}</span>
                  {selected && (
                    <span className="rounded-full bg-violet-500/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-widest text-violet-200">
                      Selected
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          <p className="mt-4 text-xs text-gray-500">
            Each member&apos;s choice is saved separately in this browser and appears on their profile throughout the portal.
          </p>
        </section>
      </div>
    </main>
  );
}
