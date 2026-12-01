"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { avatarOptions, familyProfiles, type AvatarId, type AvatarSelection } from "../member-data";

const storageKey = "family-portal-avatar-selections";
const memberStorageKey = "family-portal-selected-member";
type AvatarMap = Record<string, AvatarSelection>;

const AvatarContext = createContext<{
  avatars: AvatarMap;
  chooseAvatar: (member: string, avatarId: AvatarId) => void;
  currentMember: string | null;
  sessionReady: boolean;
  setCurrentMember: (member: string) => void;
  clearCurrentMember: () => void;
} | null>(null);

export function AvatarProvider({ children }: { children: ReactNode }) {
  const [avatars, setAvatars] = useState<AvatarMap>({});
  const [currentMember, setSelectedMember] = useState<string | null>(null);
  const [sessionReady, setSessionReady] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const savedMember = window.localStorage.getItem(memberStorageKey);
        if (familyProfiles.some((profile) => profile.name === savedMember)) {
          setSelectedMember(savedMember);
        }

        const stored = window.localStorage.getItem(storageKey);
        if (stored) {
          const parsed: unknown = JSON.parse(stored);
          if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
            const validIds = new Set<string>(avatarOptions.map((option) => option.id));
            const validEntries = Object.entries(parsed).filter(
              (entry): entry is [string, AvatarId] =>
                typeof entry[1] === "string" && validIds.has(entry[1]),
            );
            setAvatars(Object.fromEntries(validEntries));
          }
        }
      } catch {
        // Continue with no selected member if browser storage is unavailable or invalid.
      } finally {
        setSessionReady(true);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  function setCurrentMember(member: string) {
    if (!familyProfiles.some((profile) => profile.name === member)) return;
    setSelectedMember(member);
    try {
      window.localStorage.setItem(memberStorageKey, member);
    } catch {
      // The selection still applies for this page session if storage is unavailable.
    }
  }

  function clearCurrentMember() {
    setSelectedMember(null);
    try {
      window.localStorage.removeItem(memberStorageKey);
    } catch {
      // The selection still clears for this page session if storage is unavailable.
    }
  }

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
    <AvatarContext.Provider value={{
      avatars,
      chooseAvatar,
      currentMember,
      sessionReady,
      setCurrentMember,
      clearCurrentMember,
    }}>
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
