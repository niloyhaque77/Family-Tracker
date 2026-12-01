"use client";

import { useRouter } from "next/navigation";
import WelcomeScreen from "../components/WelcomeScreen";

export default function WelcomePage() {
  const router = useRouter();
  return <WelcomeScreen onComplete={() => router.replace("/dashboard")} />;
}
