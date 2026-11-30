"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { avatarOptions, type AvatarId, type AvatarSelection } from "../member-data";

const storageKey = "family-portal-avatar-selections";
type AvatarMap = Record<string, AvatarSelection>;

const AvatarContext = createContext<{
  avatars: AvatarMap;
  chooseAvatar: (member: string, avatarId: AvatarId) => void;
  currentMember: string;
  setCurrentMember: (member: string) => void;
} | null>(null);

export function AvatarProvider({ children }: { children: ReactNode }) {
  const [avatars, setAvatars] = useState<AvatarMap>({});
  const [currentMember, setCurrentMember] = useState<string>("Niloy");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const stored = window.localStorage.getItem(storageKey);
        if (!stored) return;
        const parsed: unknown = JSON.parse(stored);
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return;

        const validIds = new Set<string>(avatarOptions.map((option) => option.id));
        const validEntries = Object.entries(parsed).filter(
          (entry): entry is [string, AvatarId] =>
            typeof entry[1] === "string" && validIds.has(entry[1]),
        );
        setAvatars(Object.fromEntries(validEntries));
      } catch {
        // If browser storage is unavailable or invalid, use the neutral default avatars.
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  function chooseAvatar(member: string, avatarId: AvatarId) {
    const nextAvatars = { ...avatars, [member]: avatarId };
    setAvatars(nextAvatars);
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(nextAvatars));
    } catch {
      // The selection still applies for this page session if storage is unavailable.
    }
  }

  return (
    <AvatarContext.Provider value={{ avatars, chooseAvatar, currentMember, setCurrentMember }}>
      {children}
    </AvatarContext.Provider>
  );
}

export function useMemberAvatars() {
  const context = useContext(AvatarContext);
  if (!context) {
    throw new Error("useMemberAvatars must be used inside AvatarProvider");
  }
  return context;
}
