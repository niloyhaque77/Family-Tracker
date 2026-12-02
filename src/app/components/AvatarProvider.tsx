"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import {
  avatarOptions,
  canMemberLogin,
  memberPasswords,
  memberSessionToken,
  type AvatarId,
  type AvatarSelection,
} from "../member-data";

const storageKey = "family-portal-avatar-selections";
const sessionStorageKey = "family-portal-member-session";
type AvatarMap = Record<string, AvatarSelection>;
type StoredSession = { name: string; token: string };

const AvatarContext = createContext<{
  avatars: AvatarMap;
  chooseAvatar: (member: string, avatarId: AvatarId) => void;
  currentMember: string | null;
  sessionReady: boolean;
  loginMember: (member: string, password: string) => boolean;
  clearCurrentMember: () => void;
} | null>(null);

function readValidSession(): string | null {
  try {
    const raw = window.localStorage.getItem(sessionStorageKey);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
    const { name, token } = parsed as Partial<StoredSession>;
    if (!name || !canMemberLogin(name) || token !== memberSessionToken(name)) return null;
    return name;
  } catch {
    return null;
  }
}

export function AvatarProvider({ children }: { children: ReactNode }) {
  const [avatars, setAvatars] = useState<AvatarMap>({});
  const [currentMember, setSelectedMember] = useState<string | null>(null);
  const [sessionReady, setSessionReady] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        setSelectedMember(readValidSession());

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

  // If the session is changed or cleared in another tab (or tampered with), re-validate it.
  // An invalid session drops the current member, which sends the user back to the login page.
  useEffect(() => {
    function handleStorage(event: StorageEvent) {
      if (event.key !== sessionStorageKey && event.key !== null) return;
      setSelectedMember(readValidSession());
    }
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const loginMember = useCallback((member: string, password: string) => {
    if (!canMemberLogin(member)) return false;
    if (memberPasswords[member] !== password) return false;
    const token = memberSessionToken(member);
    setSelectedMember(member);
    try {
      window.localStorage.setItem(sessionStorageKey, JSON.stringify({ name: member, token }));
    } catch {
      // The selection still applies for this page session if storage is unavailable.
    }
    return true;
  }, []);

  function clearCurrentMember() {
    setSelectedMember(null);
    try {
      window.localStorage.removeItem(sessionStorageKey);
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
      loginMember,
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