"use client";

import { useEffect, useRef } from "react";
import { useMemberAvatars } from "./AvatarProvider";

export default function MemberActivityTracker() {
  const { currentMember, sessionReady } = useMemberAvatars();
  const lastRecordedMember = useRef<string | null>(null);

  useEffect(() => {
    if (!sessionReady) return;
    if (!currentMember) {
      lastRecordedMember.current = null;
      return;
    }
    if (lastRecordedMember.current === currentMember) return;

    // Deferring past the effect setup avoids duplicate visits from Strict Mode's
    // development-only setup/cleanup cycle.
    let retryTimer = 0;
    let cancelled = false;
    const timer = window.setTimeout(() => {
      let attempt = 0;
      const recordLogin = async () => {
        attempt += 1;
        try {
          const response = await fetch("/api/admin/activity", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ member_name: currentMember }),
          });
          if (response.ok) {
            lastRecordedMember.current = currentMember;
            return;
          }
          const result: unknown = await response.json().catch(() => null);
          const message = result && typeof result === "object" && "error" in result && typeof result.error === "string"
            ? result.error
            : "Login visit could not be recorded.";
          if (attempt === 3) console.error(message);
        } catch {
          if (attempt === 3) console.error("Login visit could not be recorded. Check the connection.");
        }
        if (!cancelled && attempt < 3) retryTimer = window.setTimeout(() => void recordLogin(), attempt * 2_000);
      };
      void recordLogin();
    }, 0);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      window.clearTimeout(retryTimer);
    };
  }, [currentMember, sessionReady]);

  return null;
}
