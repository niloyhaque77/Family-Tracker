"use client";

import MemberAvatar from "./MemberAvatar";
import { useMemberAvatars } from "./AvatarProvider";
import { familyProfiles } from "../member-data";

export default function MemberSelection() {
  const { currentMember, setCurrentMember } = useMemberAvatars();

  function chooseMember(name: string) {
    setCurrentMember(name);
  }

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10 text-white sm:px-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 left-1/2 h-80 w-[min(92vw,42rem)] -translate-x-1/2 rounded-full bg-violet-600/20 blur-[110px]"
      />
      <section className="relative z-10 w-full max-w-4xl">
        <div className="text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-violet-400/25 bg-violet-500/10 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.22em] text-violet-200">
            <span className="h-1.5 w-1.5 rounded-full bg-violet-400" />
            Family Portal
          </span>
          <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-5xl">
            Who are you<span className="text-violet-400">?</span>
          </h1>
          <p className="mt-2.5 text-sm text-gray-400 sm:text-base">
            Select your family profile to enter our shared home space.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-3 sm:mt-10 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
          {familyProfiles.map(({ name, role }) => {
            const active = currentMember === name;
            return (
              <button
                key={name}
                type="button"
                onClick={() => chooseMember(name)}
                aria-pressed={active}
                className={`group flex min-h-24 items-center gap-3.5 rounded-2xl border p-4 text-left transition active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-violet-400 sm:min-h-28 sm:p-5 ${
                  active
                    ? "border-violet-400/60 bg-gradient-to-br from-violet-500/20 to-indigo-500/10 shadow-lg shadow-violet-500/15"
                    : "portal-card hover:-translate-y-0.5 hover:border-violet-400/40"
                }`}
              >
                <MemberAvatar name={name} size="lg" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-base font-semibold text-white sm:text-lg">{name}</span>
                  <span
                    className={`mt-1 inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider ${
                      role === "Admin"
                        ? "bg-amber-400/15 text-amber-200"
                        : "bg-white/[0.06] text-gray-400"
                    }`}
                  >
                    {role}
                  </span>
                </span>
                <span
                  aria-hidden="true"
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-white/10 bg-white/[0.04] text-sm text-gray-400 transition group-hover:translate-x-0.5 group-hover:border-violet-300/40 group-hover:text-violet-200"
                >
                  &rarr;
                </span>
              </button>
            );
          })}
        </div>

        <p className="mt-8 text-center text-xs leading-5 text-gray-500">
          {currentMember
            ? `Current profile on this device: ${currentMember}. `
            : "Your selected profile is remembered on this device. "}
          This is a convenience selector, not identity verification.
        </p>
      </section>
    </main>
  );
}
