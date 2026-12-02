"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useMemberAvatars } from "./AvatarProvider";

export default function MemberSessionGate({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { currentMember, sessionReady } = useMemberAvatars();
  const isSelectionRoute = pathname === "/" || pathname === "/login";
  const isAdminRoute = pathname.startsWith("/admin");

  useEffect(() => {
    if (!sessionReady) return;
    if (isAdminRoute) return;
    if (pathname === "/login") {
      router.replace("/");
    } else if (!isSelectionRoute && !currentMember) {
      router.replace("/");
    }
  }, [currentMember, isAdminRoute, isSelectionRoute, pathname, router, sessionReady]);

  if (pathname === "/" || isAdminRoute) return children;
  if (!sessionReady || isSelectionRoute || !currentMember) return null;
  return children;
}
