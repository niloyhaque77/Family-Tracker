"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import MemberAvatar from "../components/MemberAvatar";
import MemberProfileSelect from "../components/MemberProfileSelect";
import { useMemberAvatars } from "../components/AvatarProvider";
import { familyMembers } from "../member-data";
import { createClient } from "../../lib/supabase/client";

type Notice = {
  id: string;
  member_name: string;
  title: string;
  notice_text: string;
  created_at: string;
};

export default function NoticeBoardPage() {
  const { currentMember } = useMemberAvatars();
  const [notices, setNotices] = useState<Notice[]>([]);
  const [title, setTitle] = useState("");
  const [noticeText, setNoticeText] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const clientRef = useRef<ReturnType<typeof createClient> | null>(null);

  useEffect(() => {
    let active = true;
    let channel: ReturnType<ReturnType<typeof createClient>["channel"]> | null = null;
    try {
      const client = createClient();
      clientRef.current = client;
      const loadNotices = async () => {
        const { data, error: queryError } = await client
          .from("fp_online_notices")
          .select("id,member_name,title,notice_text,created_at")
          .order("created_at", { ascending: false })
          .limit(100);
        if (!active) return;
        if (queryError) setError("The notice board could not load. Apply the notice board SQL from supabase/family-portal-online.sql, then refresh.");
        else {
          setNotices((data ?? []) as Notice[]);
          setError("");
        }
        setLoading(false);
      };
      void loadNotices();
      channel = client
        .channel("fp-online-notices")
        .on("postgres_changes", { event: "*", schema: "public", table: "fp_online_notices" }, () => void loadNotices())
        .subscribe();
    } catch {
      queueMicrotask(() => {
        if (active) {
          setError("The notice service is not configured. Check the Supabase setup and refresh.");
          setLoading(false);
        }
      });
    }
    return () => {
      active = false;
      if (channel && clientRef.current) void clientRef.current.removeChannel(channel);
    };
  }, []);

  async function postNotice(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanTitle = title.trim();
    const cleanText = noticeText.trim();
    if (!cleanTitle || !cleanText) return;
    const client = clientRef.current;
    if (!client || saving) return;
    setSaving(true);
    setMessage("");
    const { data, error: insertError } = await client
      .from("fp_online_notices")
      .insert({ member_name: currentMember ?? "Family member", title: cleanTitle, notice_text: cleanText })
      .select("id,member_name,title,notice_text,created_at")
      .single();
    setSaving(false);
    if (insertError || !data) {
      setError("Could not post this notice. Check the Supabase setup and try again.");
      return;
    }
    setNotices((existing) => [data as Notice, ...existing].slice(0, 100));
    setTitle("");
    setNoticeText("");
    setError("");
    setMessage("Notice posted for the family.");
  }

  return (
    <main className="min-h-screen text-white">
      <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8 lg:py-10">
        <header>
          <span className="inline-flex items-center gap-2 rounded-full border border-violet-400/25 bg-violet-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-violet-200">
            Family Announcements
          </span>
          <h1 className="mt-2.5 text-3xl font-bold tracking-tight sm:text-4xl">
            Notice Board<span className="text-violet-400">.</span>
          </h1>
          <p className="mt-1.5 text-sm text-gray-400">Post family updates and read notices shared by everyone.</p>
        </header>

        <div className="portal-card mt-6 overflow-hidden rounded-3xl">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-white/[0.02] p-4 sm:p-5">
            <div>
              <h2 className="font-semibold text-white">Family Notice Board</h2>
              <p className="mt-0.5 text-xs text-gray-400">{familyMembers.length} family profiles · newest first</p>
            </div>
            <div className="flex -space-x-2">
              {familyMembers.slice(0, 5).map((member) => (
                <div key={member} className="rounded-full ring-2 ring-[#0d1220]"><MemberAvatar name={member} size="sm" /></div>
              ))}
            </div>
          </div>

          <form onSubmit={postNotice} className="border-b border-white/10 p-4 sm:p-5">
            <MemberProfileSelect label="Posting as" id="notice-member" className="mb-3" />
            <label htmlFor="notice-title" className="text-sm font-medium text-gray-200">Post a notice</label>
            <input
              id="notice-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={120}
              required
              placeholder="Short title"
              className="mt-2 w-full rounded-xl border border-white/10 bg-[#070a13] px-4 py-3 text-sm text-white outline-none placeholder:text-gray-500 focus:border-violet-400/50"
            />
            <textarea
              value={noticeText}
              onChange={(event) => setNoticeText(event.target.value)}
              maxLength={2000}
              rows={3}
              required
              placeholder="Write the details for your family..."
              className="mt-2 w-full resize-y rounded-xl border border-white/10 bg-[#070a13] px-4 py-3 text-sm leading-6 text-white outline-none placeholder:text-gray-500 focus:border-violet-400/50"
            />
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <p aria-live="polite" className={`text-sm ${error ? "text-amber-200" : "text-emerald-300"}`}>{error || message}</p>
              <button disabled={saving || loading} className="rounded-xl bg-gradient-to-r from-violet-500 to-indigo-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:brightness-110 disabled:opacity-50">
                {saving ? "Posting..." : "Post notice"}
              </button>
            </div>
          </form>

          <section aria-label="Family notices" className="p-4 sm:p-5">
            {loading ? <p className="py-8 text-center text-sm text-gray-400">Loading notices...</p> : notices.length === 0 ? (
              <p className="py-8 text-center text-sm text-gray-400">No notices yet. Share the first family update.</p>
            ) : (
              <ul className="space-y-3">
                {notices.map((notice) => (
                  <li key={notice.id} className="rounded-2xl border border-white/10 bg-white/[0.025] p-4 sm:p-5">
                    <h3 className="font-semibold text-white">{notice.title}</h3>
                    <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-gray-300">{notice.notice_text}</p>
                    <div className="mt-4 flex items-center justify-between gap-3 border-t border-white/10 pt-3">
                      <div className="flex min-w-0 items-center gap-2"><MemberAvatar name={notice.member_name} size="sm" /><span className="truncate text-xs font-medium text-gray-200">{notice.member_name}</span></div>
                      <time className="shrink-0 text-[11px] text-gray-500" dateTime={notice.created_at}>
                        {new Date(notice.created_at).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Dhaka" })}
                      </time>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
