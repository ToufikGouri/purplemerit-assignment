"use client";

import { create } from "zustand";

export type Toast = {
  id: number;
  text: string;
  /** Background colour; the design uses two greens and the ink colour. */
  tone?: "success" | "positive" | "ink";
  action?: { label: string; run: () => void };
};

type UiState = {
  toast: Toast | null;
  showToast: (t: Omit<Toast, "id">, ms?: number) => void;
  hideToast: () => void;
  /**
   * A page with unsaved work registers a guard. Sidebar links call it before navigating;
   * returning true means the page took over (e.g. opened an "unsaved changes" modal).
   */
  guard: ((href: string) => boolean) | null;
  setGuard: (g: UiState["guard"]) => void;
};

let timer: ReturnType<typeof setTimeout> | undefined;

export const useUi = create<UiState>()((set) => ({
  toast: null,
  showToast: (t, ms = 5000) => {
    clearTimeout(timer);
    set({ toast: { ...t, id: Date.now() } });
    timer = setTimeout(() => set({ toast: null }), ms);
  },
  hideToast: () => {
    clearTimeout(timer);
    set({ toast: null });
  },
  guard: null,
  setGuard: (guard) => set({ guard }),
}));

export const toast = (t: Omit<Toast, "id">, ms?: number) => useUi.getState().showToast(t, ms);
