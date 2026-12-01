"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import MemberSelection from "./MemberSelection";
import PortalIntroduction from "./PortalIntroduction";
import WelcomeScreen from "./WelcomeScreen";
import { useMemberAvatars } from "./AvatarProvider";

export default function FamilyEntryFlow() {
  const router = useRouter();
  const { currentMember, sessionReady } = useMemberAvatars();
  const [showIntroduction, setShowIntroduction] = useState(false);

  function continueFromIntroduction() {
    setShowIntroduction(false);
  }

  if (!sessionReady) return null;
  if (showIntroduction) return <PortalIntroduction onContinue={continueFromIntroduction} />;
  if (!currentMember) return <MemberSelection onOpenIntroduction={() => setShowIntroduction(true)} />;
  return <WelcomeScreen onComplete={() => router.replace("/dashboard")} />;
}
