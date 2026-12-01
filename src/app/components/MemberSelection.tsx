"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import MemberAvatar from "./MemberAvatar";
import { useMemberAvatars } from "./AvatarProvider";
import { familyProfiles } from "../member-data";

export default function MemberSelection() {
  const router = useRouter();
  const { currentMember, sessionReady, setCurrentMember } = useMemberAvatars();

  useEffect(() => {
    if (sessionReady && currentMember) router.replace("/dashboard");
  }, [currentMember, router, sessionReady]);

  function chooseMember(name: string) {
    setCurrentMember(name);
    router.replace("/dashboard");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#080b14] px-5 py-10 text-white sm:px-8">
      <section className="w-full max-w-4xl">
        <p className="text-center text-xs font-semibold uppercase tracking-[0.24em] text-violet-300">
          Family Portal
        </p>
        <h1 className="mt-3 text-center text-3xl font-semibold tracking-tight sm:text-4xl">
          Who are you?
        </h1>
        <p className="mt-3 text-center text-sm text-gray-400">
          Choose your family profile to continue.
        </p>

        <div className="mt-9 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {familyProfiles.map(({ name, role }) => (
            <button
              key={name}
              type="button"
              onClick={() => chooseMember(name)}
              className="group flex min-h-28 items-center gap-4 rounded-2xl border border-white/10 bg-[#111827] p-5 text-left transition hover:-translate-y-0.5 hover:border-violet-400/50 hover:bg-[#171f31] focus:outline-none focus:ring-2 focus:ring-violet-400"
            >
              <MemberAvatar name={name} size="lg" />
              <span className="min-w-0">
                <span className="block truncate text-lg font-semibold text-white">{name}</span>
                <span className={`mt-1 block text-sm ${role === "Admin" ? "text-amber-200" : "text-gray-400"}`}>
                  {role}
                </span>
              </span>
              <span aria-hidden="true" className="ml-auto text-gray-500 transition group-hover:translate-x-1 group-hover:text-violet-200">→</span>
            </button>
          ))}
        </div>
        <p className="mt-8 text-center text-xs text-gray-500">
          This device remembers the selected profile. It does not verify identity.
        </p>
      </section>
    </main>
  );
}
