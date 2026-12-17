"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export type CallKind = "video" | "voice";

export type Fan = {
  id: string;
  name: string;
  handle: string;
  avatar: string;
};

export type Request = {
  id: string;
  fan: Fan;
  kind: CallKind;
  minutes: number;
  price: number;
  /** Day of month in the demo month (October 2026). */
  day: number;
  weekday: string;
  start: string;
  end: string;
  respondIn: string;
  note: string;
  message: string;
  fanSince: string;
  conflict?: string;
};

export type Upcoming = {
  id: string;
  fan: Fan;
  kind: CallKind;
  minutes: number;
  price: number;
  day: number;
  weekday: string;
  start: string;
  end: string;
  today?: boolean;
};

/** Where the next call is in time. Drives the "Next call" card, the Upcoming row and the notifications. */
export type CallPhase = "later" | "soon" | "live";

export type Block = { from: number; to: number }; // minutes from midnight
export type Day = { on: boolean; blocks: Block[] };
export type TimeOff = { id: string; from: string; to: string; label: string }; // ISO dates, inclusive
export type Rules = { gap: string; notice: string; horizon: string };

export type Availability = {
  days: Day[]; // Monday first
  timeOff: TimeOff[];
  rules: Rules;
};

export type Price = { kind: CallKind; minutes: number; price: number; on: boolean };

/* ------------------------------------------------------------------ */
/* Demo data (from the Figma file)                                     */
/* ------------------------------------------------------------------ */

export const MONTH = { name: "October", short: "Oct", year: 2026, days: 31, firstWeekday: 3 /* Thu, Monday = 0 */, today: 5 };

const fans = {
  priya: { id: "priya", name: "Priya Sharma", handle: "@priya.wellness", avatar: "/images/avatar-21.png" },
  rohan: { id: "rohan", name: "Rohan Mehta", handle: "@rohan.lifts", avatar: "/images/avatar-3.png" },
  kabir: { id: "kabir", name: "Kabir Singh", handle: "@kabir.s", avatar: "/images/avatar-6.png" },
  ananya: { id: "ananya", name: "Ananya Rao", handle: "@ananya.rao", avatar: "/images/avatar-10.png" },
  meera: { id: "meera", name: "Meera Iyer", handle: "@meera.iyer", avatar: "/images/avatar-20.png" },
} satisfies Record<string, Fan>;

const REQUESTS: Request[] = [
  {
    id: "r-priya",
    fan: fans.priya,
    kind: "video",
    minutes: 30,
    price: 1500,
    day: 8,
    weekday: "Thu",
    start: "4:00",
    end: "4:30 PM",
    respondIn: "22h",
    note: "First-time booking",
    fanSince: "Aug 2026",
    message: "Excited to chat about my wellness routine — first time booking! I’d love tips on building a morning habit.",
    conflict: "1 other request for this time · the first one you accept gets the slot",
  },
  {
    id: "r-rohan",
    fan: fans.rohan,
    kind: "voice",
    minutes: 15,
    price: 800,
    day: 9,
    weekday: "Fri",
    start: "11:00",
    end: "11:15 AM",
    respondIn: "40h",
    note: "Booked 2 calls before",
    fanSince: "Mar 2026",
    message: "Quick fitness Q&A, following up on your last reel.",
  },
];

const UPCOMING: Upcoming[] = [
  { id: "u-kabir", fan: fans.kabir, kind: "video", minutes: 30, price: 1500, day: 5, weekday: "Mon", start: "4:00", end: "4:30 PM", today: true },
  { id: "u-ananya", fan: fans.ananya, kind: "voice", minutes: 15, price: 800, day: 7, weekday: "Wed", start: "6:00", end: "6:15 PM" },
  { id: "u-meera", fan: fans.meera, kind: "video", minutes: 30, price: 1500, day: 10, weekday: "Sat", start: "12:00", end: "12:30 PM" },
];

const h = (hh: number, mm = 0) => hh * 60 + mm;

export const RECOMMENDED_RULES: Rules = { gap: "15 min", notice: "24 hours", horizon: "30 days ahead" };

export const DEFAULT_AVAILABILITY: Availability = {
  days: [
    { on: true, blocks: [{ from: h(10), to: h(13) }, { from: h(15), to: h(18) }] },
    { on: true, blocks: [{ from: h(10), to: h(13) }, { from: h(14), to: h(18) }] },
    { on: true, blocks: [{ from: h(10), to: h(18) }] },
    { on: true, blocks: [{ from: h(11), to: h(13) }, { from: h(14), to: h(18) }] },
    { on: true, blocks: [{ from: h(10), to: h(16) }] },
    { on: true, blocks: [{ from: h(11), to: h(14) }] },
    { on: false, blocks: [] },
  ],
  timeOff: [{ id: "t-travel", from: "2026-10-15", to: "2026-10-18", label: "Travelling" }],
  rules: RECOMMENDED_RULES,
};

export const DEFAULT_PRICES: Price[] = [
  { kind: "video", minutes: 15, price: 900, on: true },
  { kind: "video", minutes: 30, price: 1500, on: true },
  { kind: "voice", minutes: 15, price: 800, on: true },
  { kind: "voice", minutes: 30, price: 1200, on: false },
];

export const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

/** Calls already booked later in the month, used for the "booked calls fall on these days" warning. */
export const BOOKED_LATER = [
  { date: "2026-10-21", who: "Ananya Rao", when: "Wed, Oct 21 · 6:00 PM · Voice" },
  { date: "2026-10-22", who: "Mamaearth", when: "Thu, Oct 22 · 2:00 PM · Video" },
];

/* ------------------------------------------------------------------ */
/* Dates (local, no time zones involved)                               */
/* ------------------------------------------------------------------ */

export const iso = (y: number, m: number, d: number) => `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
export const parseIso = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
};
const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const WD = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
export const monthShort = (s: string) => MON[parseIso(s).getMonth()];
export const longDate = (s: string) => {
  const d = parseIso(s);
  return `${WD[d.getDay()]}, ${MON[d.getMonth()]} ${d.getDate()}`;
};
export const daysBetween = (a: string, b: string) => Math.round((parseIso(b).getTime() - parseIso(a).getTime()) / 86400000) + 1;
/** "15–18", or "30 – 2 Nov" across months. */
export function dayRange(t: { from: string; to: string }) {
  const a = parseIso(t.from);
  const b = parseIso(t.to);
  if (t.from === t.to) return String(a.getDate());
  return a.getMonth() === b.getMonth() ? `${a.getDate()}–${b.getDate()}` : `${a.getDate()} – ${b.getDate()} ${MON[b.getMonth()]}`;
}

/* ------------------------------------------------------------------ */
/* Formatting                                                          */
/* ------------------------------------------------------------------ */

export const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;

export function clock(min: number, withMeridiem = true) {
  const hh = Math.floor(min / 60) % 24;
  const mm = min % 60;
  const h12 = hh % 12 === 0 ? 12 : hh % 12;
  const t = `${h12}:${String(mm).padStart(2, "0")}`;
  return withMeridiem ? `${t} ${hh < 12 ? "AM" : "PM"}` : t;
}

/** "10:00 AM – 1:00 PM", or "3:00 – 6:00 PM" when both ends share AM/PM. */
export function range(b: Block) {
  const same = b.from < 720 === b.to < 720;
  return `${same ? clock(b.from, false) : clock(b.from)} – ${clock(b.to)}`;
}

export const callLabel = (k: CallKind) => (k === "video" ? "Video" : "Voice");

/* ------------------------------------------------------------------ */
/* Store                                                               */
/* ------------------------------------------------------------------ */

type BookingsState = {
  /** Has the creator set their hours yet? New creators see the intro first. */
  setUp: boolean;
  requests: Request[];
  upcoming: Upcoming[];
  phase: CallPhase;
  /** Notification dismissed for this phase. */
  dismissed: CallPhase | null;
  availability: Availability;
  prices: Price[];

  reset: (setUp: boolean) => void;
  accept: (id: string) => void;
  decline: (id: string) => Request | undefined;
  restore: (r: Request) => void;
  cancelAllUpcoming: () => Upcoming[];
  restoreUpcoming: (u: Upcoming[]) => void;
  setPhase: (p: CallPhase) => void;
  dismiss: () => void;
  saveAvailability: (a: Availability) => void;
  savePrices: (p: Price[]) => void;
};

const fresh = (setUp: boolean) => ({
  setUp,
  requests: REQUESTS,
  upcoming: UPCOMING,
  phase: "later" as CallPhase,
  dismissed: null,
  availability: DEFAULT_AVAILABILITY,
  prices: DEFAULT_PRICES,
});

const byDate = (a: { day: number }, b: { day: number }) => a.day - b.day;

export const useBookings = create<BookingsState>()(
  persist(
    (set, get) => ({
      ...fresh(true),
      reset: (setUp) => set(fresh(setUp)),
      accept: (id) => {
        const r = get().requests.find((x) => x.id === id);
        if (!r) return;
        const u: Upcoming = {
          id: `u-${r.fan.id}`,
          fan: r.fan,
          kind: r.kind,
          minutes: r.minutes,
          price: r.price,
          day: r.day,
          weekday: r.weekday,
          start: r.start,
          end: r.end,
        };
        set((s) => ({ requests: s.requests.filter((x) => x.id !== id), upcoming: [...s.upcoming, u].sort(byDate) }));
      },
      decline: (id) => {
        const r = get().requests.find((x) => x.id === id);
        set((s) => ({ requests: s.requests.filter((x) => x.id !== id) }));
        return r;
      },
      restore: (r) => set((s) => ({ requests: [...s.requests, r].sort(byDate) })),
      cancelAllUpcoming: () => {
        const prev = get().upcoming;
        set({ upcoming: [] });
        return prev;
      },
      restoreUpcoming: (u) => set({ upcoming: u }),
      setPhase: (phase) => set({ phase, dismissed: null }),
      dismiss: () => set((s) => ({ dismissed: s.phase })),
      saveAvailability: (availability) => set({ availability, setUp: true }),
      savePrices: (prices) => set({ prices }),
    }),
    { name: "creators-bookings", version: 2, migrate: () => fresh(true) },
  ),
);
