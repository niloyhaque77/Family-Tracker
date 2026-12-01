"use client";

import MemberAvatar from "../components/MemberAvatar";
import { familyMembers } from "../member-data";

export default function ChatPage() {
  return (
    <main className="min-h-screen text-white">
      <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
        <header>
          <span className="inline-flex items-center gap-2 rounded-full border border-violet-400/25 bg-violet-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-violet-200">
            Shared Conversation
          </span>
          <h1 className="mt-2.5 text-3xl font-bold tracking-tight sm:text-4xl">
            Family Chat<span className="text-violet-400">.</span>
          </h1>
          <p className="mt-1.5 text-sm text-gray-400">
            Your shared family group conversation space.
          </p>
        </header>

        <div className="portal-card mt-6 flex min-h-[420px] flex-col overflow-hidden rounded-3xl">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-white/[0.02] p-4 sm:p-5">
            <div>
              <h2 className="font-semibold text-white">Family Group</h2>
              <p className="mt-0.5 text-xs text-gray-400">{familyMembers.length} family members</p>
            </div>
            <div className="flex -space-x-2">
              {familyMembers.slice(0, 5).map((member) => (
                <div key={member} className="rounded-full ring-2 ring-[#0d1220]">
                  <MemberAvatar name={member} size="sm" />
                </div>
              ))}
            </div>
          </div>

          <div className="flex flex-1 flex-col items-center justify-center p-6 text-center">
            <div className="grid h-12 w-12 place-items-center rounded-2xl border border-violet-400/25 bg-violet-500/10 text-violet-200">
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-6 w-6">
                <path
                  d="M4.5 6.5A2.5 2.5 0 0 1 7 4h10a2.5 2.5 0 0 1 2.5 2.5v7A2.5 2.5 0 0 1 17 16H9.5l-4.2 3.5a.5.5 0 0 1-.8-.4V16A2.5 2.5 0 0 1 4.5 13.5v-7Z"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <p className="mt-4 max-w-md text-sm leading-6 text-gray-400">
              No messages yet. Your family conversation will appear here after we connect the database.
            </p>
          </div>

          <div className="border-t border-white/10 bg-white/[0.02] p-3.5 sm:p-4">
            <input
              type="text"
              placeholder="Messaging is not available yet"
              disabled
              className="w-full rounded-2xl border border-white/10 bg-[#070a13] px-4 py-3 text-sm text-gray-400 outline-none"
            />
          </div>
        </div>
      </div>
    </main>
  );
}
