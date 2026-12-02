"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import MemberAvatar from "./MemberAvatar";
import { useMemberAvatars } from "./AvatarProvider";
import { canMemberLogin, familyProfiles } from "../member-data";

export default function LoginForm() {
  const router = useRouter();
  const { loginMember } = useMemberAvatars();
  const [selectedMember, setSelectedMember] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [invalid, setInvalid] = useState(false);

  const loginProfiles = familyProfiles.filter((profile) => canMemberLogin(profile.name));
  const selectedProfile = loginProfiles.find(({ name }) => name === selectedMember);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedMember || !password) return;
    if (loginMember(selectedMember, password)) {
      setInvalid(false);
      router.replace("/");
      return;
    }
    setInvalid(true);
  }

  function chooseMember(name: string) {
    setSelectedMember(name);
    setPassword("");
    setInvalid(false);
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
            {selectedProfile ? `Hi, ${selectedProfile.name}` : "Who are you?"}
            <span className="text-violet-400">!</span>
          </h1>
          <p className="mt-2.5 text-sm text-gray-400 sm:text-base">
            {selectedProfile ? "Enter your password to continue." : "Choose your profile to log in."}
          </p>
        </div>

        {!selectedProfile ? (
          <div className="mt-8 grid grid-cols-2 gap-3 sm:mt-10 sm:grid-cols-3 sm:gap-4">
            {loginProfiles.map(({ name, role }) => (
              <button
                key={name}
                type="button"
                onClick={() => chooseMember(name)}
                className="portal-card flex min-h-36 flex-col items-center justify-center gap-2.5 rounded-2xl p-4 transition hover:-translate-y-0.5 hover:border-violet-400/50 hover:bg-white/[0.06] focus:outline-none focus:ring-2 focus:ring-violet-400"
              >
                <MemberAvatar name={name} size="lg" />
                <span className="text-base font-semibold text-white">{name}</span>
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
        ) : (
          <form onSubmit={handleSubmit} className="portal-card mx-auto mt-8 w-full max-w-md rounded-2xl p-5 sm:mt-10 sm:p-6">
            <div className="mb-5 flex items-center gap-3.5">
              <MemberAvatar name={selectedProfile.name} size="lg" />
              <div className="min-w-0">
                <p className="truncate text-lg font-semibold text-white">{selectedProfile.name}</p>
                <p className="text-sm text-gray-400">{selectedProfile.role}</p>
              </div>
              <button
                type="button"
                onClick={() => chooseMember("")}
                className="ml-auto rounded-lg px-3 py-2 text-sm text-violet-200 transition hover:bg-white/[0.06] focus:outline-none focus:ring-2 focus:ring-violet-400"
              >
                Change
              </button>
            </div>

            <label htmlFor="member-password" className="block text-[11px] font-medium uppercase tracking-wider text-gray-400">
              Password
            </label>
            <input
              id="member-password"
              type="password"
              value={password}
              autoComplete="current-password"
              autoFocus
              onChange={(event) => {
                setPassword(event.target.value);
                setInvalid(false);
              }}
              placeholder="Enter your password"
              className={`mt-1.5 w-full rounded-xl border bg-[#070a13] px-3.5 py-3 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 ${
                invalid
                  ? "border-rose-400/60 focus:border-rose-400 focus:ring-rose-400/20"
                  : "border-white/12 focus:border-violet-400/50 focus:ring-violet-400/20"
              }`}
            />
            {invalid && (
              <p role="alert" className="mt-2 text-xs text-rose-300">
                Incorrect password. Please try again.
              </p>
            )}
            <button
              type="submit"
              className="mt-4 w-full rounded-xl bg-gradient-to-r from-violet-500 to-indigo-500 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-500/20 transition hover:from-violet-400 hover:to-indigo-400 active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-violet-400"
            >
              Log in
            </button>
            <p className="mt-4 text-center text-xs leading-5 text-gray-400">
              Forgot your password? Please contact the Developer for help.
            </p>
          </form>
        )}

        <p className="mt-8 text-center text-xs leading-5 text-gray-500">
          Your login is remembered on this device. If your session is changed, you will be asked to log in again.
        </p>
      </section>
    </main>
  );
}
