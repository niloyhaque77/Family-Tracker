"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import WelcomeScreen from "./WelcomeScreen";
import { useMemberAvatars } from "./AvatarProvider";

export default function FamilyEntryFlow() {
  const router = useRouter();
  const { currentMember, sessionReady } = useMemberAvatars();

  useEffect(() => {
    if (sessionReady && !currentMember) router.replace("/login");
  }, [currentMember, router, sessionReady]);

  if (!sessionReady || !currentMember) return null;
  return <WelcomeScreen onComplete={() => router.replace("/dashboard")} />;
}