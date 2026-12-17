"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type Profile = {
  firstName: string;
  lastName: string;
  username: string;
  /** Cropped avatar as a data URL. */
  avatar: string | null;
};

type SessionState = {
  email: string | null;
  phone: string | null;
  profile: Profile | null;
  /** Theme picked on the website preview step. */
  site: { color: string; font: string };
  hydrated: boolean;
  signIn: (who: { email?: string; phone?: string }, profile?: Profile | null) => void;
  saveProfile: (p: Profile) => void;
  setSite: (s: Partial<SessionState["site"]>) => void;
  signOut: () => void;
};

/** The demo account already has a finished profile, so signing in with it lands on the dashboard. */
export const DEMO_PROFILE: Profile = { firstName: "Aanya", lastName: "Kapoor", username: "aanya", avatar: null };

export const useSession = create<SessionState>()(
  persist(
    (set) => ({
      email: null,
      phone: null,
      profile: null,
      site: { color: "purple", font: "Geist" },
      hydrated: false,
      signIn: (who, profile = null) => set({ email: who.email ?? null, phone: who.phone ?? null, profile }),
      saveProfile: (profile) => set({ profile }),
      setSite: (s) => set((st) => ({ site: { ...st.site, ...s } })),
      signOut: () => set({ email: null, phone: null, profile: null }),
    }),
    {
      name: "creators-session",
      partialize: ({ email, phone, profile, site }) => ({ email, phone, profile, site }),
      // localStorage rehydrates synchronously while the store is still being created, so defer the flag.
      onRehydrateStorage: () => () => queueMicrotask(() => useSession.setState({ hydrated: true })),
    },
  ),
);

export function displayName(p: Profile | null) {
  return p ? `${p.firstName} ${p.lastName}`.trim() : "Karina Dang";
}

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0]!.toUpperCase())
    .join("");
}
