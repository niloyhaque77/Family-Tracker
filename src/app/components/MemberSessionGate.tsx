"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useMemberAvatars } from "./AvatarProvider";

export default function MemberSessionGate({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { currentMember, sessionReady } = useMemberAvatars();
  const isLoginRoute = pathname === "/login";
  const isAdminRoute = pathname.startsWith("/admin");

  useEffect(() => {
    if (!sessionReady) return;
    if (isAdminRoute) return;
    if (isLoginRoute) {
      if (currentMember) router.replace("/");
      return;
    }
    if (!currentMember) router.replace("/login");
  }, [currentMember, isAdminRoute, isLoginRoute, pathname, router, sessionReady]);

  if (isAdminRoute || isLoginRoute) return children;
  if (!sessionReady || !currentMember) return null;
  return children;
}