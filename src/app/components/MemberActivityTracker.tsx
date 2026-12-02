"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { createClient } from "../../lib/supabase/client";
import { useMemberAvatars } from "./AvatarProvider";

const activityTable = "fp_member_activity_events";
const heartbeatMs = 10_000;

export default function MemberActivityTracker() {
  const { currentMember, sessionReady } = useMemberAvatars();
  const pathname = usePathname();
  const isAdminRoute = pathname.startsWith("/admin");

  useEffect(() => {
    if (!sessionReady || !currentMember || isAdminRoute) return;

    let supabase: ReturnType<typeof createClient>;
    try {
      supabase = createClient();
    } catch {
      return;
    }

    const sessionId = crypto.randomUUID();
    let stopped = false;
    const record = (eventType: "login" | "heartbeat" | "logout") => {
      void supabase.from(activityTable).insert({
        session_id: sessionId,
        member_name: currentMember,
        event_type: eventType,
        occurred_at: new Date().toISOString(),
      });
    };

    const heartbeat = () => {
      if (stopped || document.visibilityState === "hidden") return;
      record("heartbeat");
    };

    const finish = () => {
      if (stopped) return;
      stopped = true;
      record("logout");
    };

    record("login");
    heartbeat();
    const interval = window.setInterval(heartbeat, heartbeatMs);
    const onVisibilityChange = () => {
      if (document.visibilityState === "visible") heartbeat();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("pagehide", finish);

    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("pagehide", finish);
      finish();
    };
  }, [currentMember, isAdminRoute, sessionReady]);

  return null;
}
