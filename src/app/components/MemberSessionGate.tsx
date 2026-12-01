"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useMemberAvatars } from "./AvatarProvider";

export default function MemberSessionGate({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { currentMember, sessionReady } = useMemberAvatars();
  const isSelectionRoute = pathname === "/" || pathname === "/login";

  useEffect(() => {
    if (!sessionReady) return;
    if (pathname === "/login") {
      router.replace("/");
    } else if (!isSelectionRoute && !currentMember) {
      router.replace("/");
    }
  }, [currentMember, isSelectionRoute, pathname, router, sessionReady]);

  if (pathname === "/") return children;
  if (!sessionReady || isSelectionRoute || !currentMember) return null;
  return children;
}
