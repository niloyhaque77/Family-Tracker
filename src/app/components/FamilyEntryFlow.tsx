"use client";

import { useRouter } from "next/navigation";
import MemberSelection from "./MemberSelection";
import WelcomeScreen from "./WelcomeScreen";
import { useMemberAvatars } from "./AvatarProvider";

export default function FamilyEntryFlow() {
  const router = useRouter();
  const { currentMember, sessionReady } = useMemberAvatars();
  if (!sessionReady) return null;
  if (!currentMember) return <MemberSelection />;
  return <WelcomeScreen onComplete={() => router.replace("/dashboard")} />;
}
