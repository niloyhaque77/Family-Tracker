"use client";

import { useState } from "react";
import MemberAvatar from "../components/MemberAvatar";
import { useMemberAvatars } from "../components/AvatarProvider";
import { avatarOptions, familyMembers } from "../member-data";

export default function MembersPage() {
  const [selectedMember, setSelectedMember] = useState<string>(familyMembers[0]);
  const { avatars, chooseAvatar } = useMemberAvatars();
  const selectedAvatar = avatars[selectedMember];

  return (
    <main className="min-h-screen bg-[#080b14] text-white">
      <div className="mx-auto max-w-6xl space-y-8 p-4 sm:p-6 lg:p-8">
        <header>
          <h1 className="text-3xl font-bold">Family Members</h1>
          <p className="mt-3 text-gray-400">
            Choose a member to personalize their profile avatar.
          </p>
        </header>

        <section aria-labelledby="family-list-heading" className="rounded-2xl border border-white/10 bg-[#111827] p-5 sm:p-6">
          <h2 id="family-list-heading" className="text-lg font-semibold">Select a family member</h2>
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {familyMembers.map((member, index) => (
              <button
                key={member}
                type="button"
                onClick={() => setSelectedMember(member)}
                aria-pressed={selectedMember === member}
                className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition ${
                  selectedMember === member
                    ? "border-violet-400/50 bg-violet-500/10"
                    : "border-white/10 bg-[#0d1220] hover:border-white/20"
                }`}
              >
                <MemberAvatar name={member} size="lg" />
                <span>
                  <span className="block font-medium">{member}</span>
                  <span className="mt-1 block text-xs text-gray-400">
                    {member === "Niloy" ? "Family Admin" : `Family Member ${index + 1}`}
                  </span>
                </span>
              </button>
            ))}
          </div>
        </section>

        <section aria-labelledby="avatar-picker-heading" className="rounded-2xl border border-white/10 bg-[#111827] p-5 sm:p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-violet-300">Profile appearance</p>
              <h2 id="avatar-picker-heading" className="mt-2 text-xl font-semibold">
                Choose an avatar for {selectedMember}
              </h2>
            </div>
            <div className="flex items-center gap-3 rounded-xl bg-white/5 px-4 py-3">
              <MemberAvatar name={selectedMember} size="lg" />
              <div>
                <p className="text-sm font-medium">Current avatar</p>
                <p className="mt-1 text-xs text-gray-400">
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
                  className={`flex min-h-36 flex-col items-center justify-center gap-3 rounded-2xl border p-3 text-center transition ${
                    selected
                      ? "border-violet-300 bg-violet-500/15 ring-2 ring-violet-400/30"
                      : "border-white/10 bg-[#0d1220] hover:border-violet-300/40 hover:bg-white/[0.04]"
                  }`}
                >
                  <MemberAvatar name={selectedMember} avatarId={option.id} size="lg" />
                  <span className="text-xs font-medium text-gray-200">{option.label}</span>
                  {selected && <span className="text-[10px] uppercase tracking-widest text-violet-200">Selected</span>}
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
