"use client";

import { useRouter } from "next/navigation";
import MemberAvatar from "./MemberAvatar";
import { useMemberAvatars } from "./AvatarProvider";
import { canMemberLogin, familyProfiles } from "../member-data";

export default function LoginForm() {
  const router = useRouter();
  const { loginMember } = useMemberAvatars();

  const loginProfiles = familyProfiles.filter((profile) => canMemberLogin(profile.name));

  function chooseMember(name: string) {
    if (loginMember(name)) router.replace("/");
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
            FamilyPort
          </span>
          <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-5xl">
            Who are you?
            <span className="text-violet-400">!</span>
          </h1>
          <p className="mt-2.5 text-sm text-gray-400 sm:text-base">
            Choose your profile to continue.
          </p>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-2.5 sm:mt-10 sm:grid-cols-3 sm:gap-4">
          {loginProfiles.map(({ name, role }) => (
            <button
              key={name}
              type="button"
              aria-label={`Continue as ${name}`}
              onClick={() => chooseMember(name)}
              className="portal-card flex min-h-28 flex-col items-center justify-center gap-1.5 rounded-2xl p-3 transition hover:-translate-y-0.5 hover:border-violet-400/50 hover:bg-white/[0.06] focus:outline-none focus:ring-2 focus:ring-violet-400 sm:min-h-36 sm:gap-2.5 sm:p-4"
            >
              <MemberAvatar name={name} size="md" />
              <span className="text-sm font-semibold text-white sm:text-base">{name}</span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                  role === "Admin" ? "bg-amber-400/15 text-amber-200" : "bg-white/[0.06] text-gray-400"
                }`}
              >
                {role}
              </span>
            </button>
          ))}
        </div>

        <p className="mt-6 text-center text-xs leading-5 text-gray-500 sm:mt-8">
          Your profile is remembered on this device.
        </p>
      </section>
    </main>
  );
}
