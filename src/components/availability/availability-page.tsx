"use client";

import { ArrowLeft, ArrowUpRight, CaretDown, Globe, X } from "@phosphor-icons/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { TimeOffModal } from "@/components/availability/time-off-modal";
import { WeeklyHours } from "@/components/availability/weekly-hours";
import { Modal } from "@/components/dashboard/overlays";
import { cn } from "@/lib/cn";
import { dayRange, monthShort, RECOMMENDED_RULES, useBookings, type Availability, type Rules } from "@/lib/bookings";
import { useSession } from "@/lib/session";
import { toast, useUi } from "@/lib/ui";

const TIMEZONES = ["Asia/Kolkata (IST)", "Asia/Dubai (GST)", "Europe/London (GMT)", "America/New_York (EST)"];
const RULE_OPTIONS: Record<keyof Rules, { label: string; options: string[] }> = {
  gap: { label: "Break between calls", options: ["No break", "5 min", "10 min", "15 min", "30 min"] },
  notice: { label: "Notice before a booking", options: ["2 hours", "12 hours", "24 hours", "48 hours"] },
  horizon: { label: "Book up to", options: ["14 days ahead", "30 days ahead", "60 days ahead", "90 days ahead"] },
};

function Card({ title, children, className }: { title: string; children: ReactNode; className?: string }) {
  return (
    <section className={cn("flex flex-col rounded-[14px] border border-line p-5", className)}>
      <h2 className="text-[15px] leading-5 font-semibold text-ink">{title}</h2>
      {children}
    </section>
  );
}

/** Availability (C5) with its states: inline edit (C25), copy (C26/C26b), time off (C27), saving (C40/C40b), unsaved changes (C41). */
export function AvailabilityPage() {
  const router = useRouter();
  const saved = useBookings((s) => s.availability);
  const setUp = useBookings((s) => s.setUp);
  const save = useBookings((s) => s.saveAvailability);
  const username = useSession((s) => s.profile?.username ?? "aanya");
  const setGuard = useUi((s) => s.setGuard);
  const toastShown = useUi((s) => s.toast !== null);

  const [draft, setDraft] = useState<Availability>(saved);
  const [timezone, setTimezone] = useState(TIMEZONES[0]);
  const [saving, setSaving] = useState(false);
  const [addingTimeOff, setAddingTimeOff] = useState(false);
  const [leaving, setLeaving] = useState<string | null>(null);

  const dirty = JSON.stringify(draft) !== JSON.stringify(saved);
  const canSave = (dirty || !setUp) && !saving;

  const doSave = (then?: () => void) => {
    setSaving(true);
    setTimeout(() => {
      save(draft);
      setSaving(false);
      toast({ text: "Availability saved · Your booked calls stay as they are", tone: "success" });
      then?.();
    }, 900);
  };

  // Catch navigation away with unsaved changes: sidebar links via the guard, reloads via beforeunload.
  const dirtyRef = useRef(dirty);
  useEffect(() => {
    dirtyRef.current = dirty;
  }, [dirty]);
  useEffect(() => {
    setGuard((href) => {
      if (!dirtyRef.current) return false;
      setLeaving(href);
      return true;
    });
    const unload = (e: BeforeUnloadEvent) => {
      if (dirtyRef.current) e.preventDefault();
    };
    window.addEventListener("beforeunload", unload);
    return () => {
      setGuard(null);
      window.removeEventListener("beforeunload", unload);
    };
  }, [setGuard]);

  const leave = (href: string) => {
    setGuard(null);
    setLeaving(null);
    router.push(href);
  };

  const link = `creator.link/${username}`;

  return (
    <main className="flex flex-col gap-6 px-5 pt-7 pb-28 lg:px-10 lg:pb-12">
      <Link
        href="/bookings"
        onClick={(e) => {
          if (dirty) {
            e.preventDefault();
            setLeaving("/bookings");
          }
        }}
        className="flex w-fit items-center gap-1.5 text-[13px] leading-[17px] font-medium text-body hover:text-ink"
      >
        <ArrowLeft size={14} /> Bookings
      </Link>

      <header className="flex flex-wrap items-center gap-3">
        <div className="flex min-w-0 flex-1 basis-[300px] flex-col gap-1.5">
          <h1 className="text-2xl leading-[31px] font-semibold text-ink">Availability</h1>
          <p className="text-sm leading-[18px] text-body">Set when people can book you, and what your calls cost.</p>
        </div>
        <label className="relative flex h-[39px] items-center gap-2 rounded-[10px] border border-line bg-white px-3.5 text-[13px] leading-[17px] font-medium text-heading">
          <Globe size={14} />
          <span className="sr-only">Time zone</span>
          <select value={timezone} onChange={(e) => setTimezone(e.target.value)} className="appearance-none bg-transparent pr-5 outline-none">
            {TIMEZONES.map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
          <CaretDown size={12} className="pointer-events-none absolute right-3.5" />
        </label>
        <button
          type="button"
          disabled={!canSave}
          onClick={() => doSave()}
          className={cn(
            "h-10 rounded-[10px] px-[18px] text-sm leading-[18px] font-semibold transition-colors",
            saving ? "bg-heading text-white" : canSave ? "bg-ink text-white hover:bg-[#2a2930]" : "bg-[#eceae7] text-[#a09fa8]",
          )}
        >
          {saving ? "Saving…" : "Save availability"}
        </button>
      </header>

      <div className="flex flex-col gap-6 xl:flex-row xl:items-start">
        <div className="min-w-0 flex-1">
          <WeeklyHours days={draft.days} onChange={(days) => setDraft({ ...draft, days })} />
        </div>

        <div className="flex flex-col gap-4 xl:w-[360px] xl:shrink-0">
          <Card title="Unavailable days" className="gap-3">
            <p className="text-xs leading-4 text-body">No one can book you on these days. If your AI agent is on, it still takes brand calls.</p>
            {draft.timeOff.map((t) => (
              <div key={t.id} className="flex items-center gap-3 rounded-[10px] bg-soft px-3 py-2.5">
                <span className="flex w-11 shrink-0 flex-col items-center">
                  <span className="text-[10px] leading-[13px] font-semibold text-faint uppercase">{monthShort(t.from)}</span>
                  <span className="text-[15px] leading-5 font-semibold whitespace-nowrap text-ink">{dayRange(t)}</span>
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="truncate text-[13px] leading-[17px] font-semibold text-ink">{t.label || "Unavailable"}</span>
                  <span className="text-xs leading-4 text-body">Unavailable all day</span>
                </span>
                <button
                  type="button"
                  aria-label={`Remove ${t.label || "these days"}`}
                  onClick={() => setDraft({ ...draft, timeOff: draft.timeOff.filter((x) => x.id !== t.id) })}
                  className="grid size-6 place-items-center text-faint hover:text-ink"
                >
                  <X size={12} />
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={() => setAddingTimeOff(true)}
              className="h-[35px] rounded-[10px] border border-line bg-white text-[13px] leading-[17px] font-semibold text-ink transition-colors hover:bg-[#fafafb]"
            >
              Add unavailable days
            </button>
          </Card>

          <Card title="Booking rules" className="gap-3.5">
            <p className="text-xs leading-4 text-body">Recommended settings — most creators keep these.</p>
            {(Object.keys(RULE_OPTIONS) as (keyof Rules)[]).map((k) => (
              <label key={k} className="flex items-center gap-2.5">
                <span className="flex-1 text-[13px] leading-[17px] font-medium text-heading">{RULE_OPTIONS[k].label}</span>
                <span className="relative flex h-[31px] items-center rounded-lg bg-soft">
                  <select
                    value={draft.rules[k]}
                    onChange={(e) => setDraft({ ...draft, rules: { ...draft.rules, [k]: e.target.value } })}
                    className="h-full appearance-none bg-transparent pr-[27px] pl-2.5 text-[13px] leading-[17px] font-medium text-ink outline-none"
                  >
                    {RULE_OPTIONS[k].options.map((o) => (
                      <option key={o}>{o}</option>
                    ))}
                  </select>
                  <CaretDown size={11} className="pointer-events-none absolute right-2.5" />
                </span>
              </label>
            ))}
            <button
              type="button"
              disabled={JSON.stringify(draft.rules) === JSON.stringify(RECOMMENDED_RULES)}
              onClick={() => setDraft({ ...draft, rules: RECOMMENDED_RULES })}
              className="w-fit text-xs leading-4 font-semibold text-heading hover:text-ink disabled:cursor-default"
            >
              Reset to recommended
            </button>
          </Card>

          <Card title="Barter collaborations" className="gap-2.5">
            <p className="text-xs leading-4 text-body">
              Whether brands can offer you a product-exchange deal instead of a paid one — based on your Instagram follower count.
            </p>
            <p className="flex items-center gap-2 text-[13px] leading-[17px] font-semibold text-ink">
              <span className="size-2 shrink-0 rounded-full bg-ink" aria-hidden />
              Available to you — under 10,000 Instagram followers
            </p>
            <p className="text-xs leading-4 text-body">AI never takes a barter call, even if your AI agent is on. You’ll handle those yourself.</p>
          </Card>
        </div>
      </div>

      {/* The design hides the booking-link pill while a toast is showing (C40b). */}
      <div hidden={toastShown} className="fixed right-4 bottom-4 z-30 flex items-center gap-2.5 rounded-full border border-line bg-white py-2 pr-2 pl-4 shadow-[0_8px_24px_rgb(0_0_0/0.12)] lg:right-8 lg:bottom-6">
        <Globe size={16} className="shrink-0 text-heading" />
        <span className="flex flex-col">
          <span className="text-[11px] leading-[14px] font-medium text-body">Your booking page</span>
          <span className="text-[13px] leading-[17px] font-semibold text-ink">{link}</span>
        </span>
        <button
          type="button"
          onClick={() => {
            navigator.clipboard?.writeText(`https://${link}`).catch(() => {});
            toast({ text: "Booking link copied", tone: "ink" }, 3000);
          }}
          className="h-[35px] rounded-full border border-line bg-white px-3.5 text-[13px] leading-[17px] font-semibold text-ink hover:bg-[#fafafb]"
        >
          Copy
        </button>
        <Link
          href="/onboarding/website"
          target="_blank"
          className="flex h-[33px] items-center gap-2 rounded-full bg-ink px-3.5 text-[13px] leading-[17px] font-semibold text-white hover:bg-[#2a2930]"
        >
          <ArrowUpRight size={14} /> Open
        </Link>
      </div>

      <TimeOffModal
        open={addingTimeOff}
        existing={draft.timeOff}
        onClose={() => setAddingTimeOff(false)}
        onAdd={(t) => setDraft({ ...draft, timeOff: [...draft.timeOff, t].sort((a, b) => a.from.localeCompare(b.from)) })}
      />

      <Modal open={leaving !== null} onClose={() => setLeaving(null)} labelledBy="unsaved-title" top={405} className="flex max-w-[440px] flex-col gap-3.5 rounded-[18px] p-6">
        <h2 id="unsaved-title" className="text-lg leading-[23px] font-semibold text-ink">
          Save changes to availability?
        </h2>
        <p className="text-sm leading-[21px] text-body">You changed your weekly hours. If you leave now, these changes won’t be saved.</p>
        <div className="flex gap-2.5">
          <button
            type="button"
            onClick={() => {
              setDraft(saved);
              if (leaving) leave(leaving);
            }}
            className="h-[42px] flex-1 rounded-[10px] border border-line bg-white text-sm leading-[18px] font-semibold text-ink hover:bg-[#fafafb]"
          >
            Discard
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => {
              const href = leaving;
              doSave(() => href && leave(href));
            }}
            className="h-10 flex-1 self-start rounded-[10px] bg-ink text-sm leading-[18px] font-semibold text-white hover:bg-[#2a2930] disabled:bg-heading"
          >
            {saving ? "Saving…" : "Save and leave"}
          </button>
        </div>
        <button type="button" data-autofocus onClick={() => setLeaving(null)} className="text-[13px] leading-[17px] font-semibold text-heading hover:text-ink">
          Keep editing
        </button>
      </Modal>
    </main>
  );
}
