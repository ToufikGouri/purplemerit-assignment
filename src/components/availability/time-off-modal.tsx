"use client";

import { CalendarBlank, CaretLeft, CaretRight, Warning, X } from "@phosphor-icons/react";
import { useState } from "react";
import { DButton } from "@/components/bookings/parts";
import { Modal } from "@/components/dashboard/overlays";
import { cn } from "@/lib/cn";
import { BOOKED_LATER, dayRange, daysBetween, iso, longDate, monthShort, MONTH, type TimeOff } from "@/lib/bookings";

const WEEK = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
/** Earliest pickable day: the design greys out the first week after today. */
const FIRST_OPEN = iso(MONTH.year, 9, MONTH.today + 7);

/** Add unavailable days (C27): range calendar, note, and a warning for booked calls in the range. */
export function TimeOffModal({ open, existing, onClose, onAdd }: { open: boolean; existing: TimeOff[]; onClose: () => void; onAdd: (t: TimeOff) => void }) {
  const [view, setView] = useState({ y: MONTH.year, m: 9 });
  const [start, setStart] = useState<string | null>(null);
  const [end, setEnd] = useState<string | null>(null);
  const [note, setNote] = useState("");

  const close = () => {
    setStart(null);
    setEnd(null);
    setNote("");
    setView({ y: MONTH.year, m: 9 });
    onClose();
  };

  const taken = (d: string) => existing.some((t) => d >= t.from && d <= t.to);
  const blocked = (d: string) => d < FIRST_OPEN || taken(d);

  const pick = (d: string) => {
    if (!start || end) {
      setStart(d);
      setEnd(null);
      return;
    }
    const [a, b] = d < start ? [d, start] : [start, d];
    // A range can't swallow days that are already unavailable.
    if (existing.some((t) => t.from <= b && t.to >= a)) {
      setStart(d);
      return;
    }
    setStart(a);
    setEnd(b);
  };

  const from = start;
  const to = end ?? start;
  const affected = from && to ? BOOKED_LATER.filter((c) => c.date >= from && c.date <= to) : [];

  // Calendar grid, Monday first.
  const first = new Date(view.y, view.m, 1);
  const lead = (first.getDay() + 6) % 7;
  const count = new Date(view.y, view.m + 1, 0).getDate();
  const cells: (number | null)[] = [...Array(lead).fill(null), ...Array.from({ length: count }, (_, i) => i + 1)];
  while (cells.length % 7) cells.push(null);
  const weeks = Array.from({ length: cells.length / 7 }, (_, i) => cells.slice(i * 7, i * 7 + 7));
  const atFirstMonth = view.y === MONTH.year && view.m === 9;
  const shiftMonth = (n: number) => setView(({ y, m }) => ({ y: y + Math.floor((m + n) / 12), m: (((m + n) % 12) + 12) % 12 }));
  const hint = existing.find((t) => t.from.startsWith(iso(view.y, view.m, 1).slice(0, 7)));

  return (
    <Modal open={open} onClose={close} labelledBy="timeoff-title" top={60} className="flex max-w-[560px] flex-col gap-[18px] rounded-[18px] p-5 sm:p-7">
      <div className="flex gap-3">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h2 id="timeoff-title" className="text-xl leading-[26px] font-semibold text-ink">
            Add unavailable days
          </h2>
          <p className="text-[13px] leading-[17px] text-body">Pick the days you’re not available. No one can book you on these days.</p>
        </div>
        <button type="button" onClick={close} aria-label="Close" className="grid size-6 place-items-center self-start text-body hover:text-ink">
          <X size={15} />
        </button>
      </div>

      <div className="flex flex-col gap-1.5 rounded-xl border border-[#e6e3de] p-4">
        <div className="flex h-[18px] items-center">
          <button type="button" aria-label="Previous month" disabled={atFirstMonth} onClick={() => shiftMonth(-1)} className="grid size-5 place-items-center text-body hover:text-ink disabled:opacity-40">
            <CaretLeft size={14} />
          </button>
          <span className="flex-1 text-center text-sm leading-[18px] font-semibold text-ink" aria-live="polite">
            {MONTHS[view.m]} {view.y}
          </span>
          <button type="button" aria-label="Next month" onClick={() => shiftMonth(1)} className="grid size-5 place-items-center text-body hover:text-ink">
            <CaretRight size={14} />
          </button>
        </div>
        <div role="grid" aria-label={`${MONTHS[view.m]} ${view.y}`} className="flex flex-col gap-1.5">
          <div role="row" className="grid h-6 grid-cols-7">
            {WEEK.map((w) => (
              <span key={w} role="columnheader" className="grid place-items-center text-[11px] leading-[14px] font-medium text-faint">
                {w}
              </span>
            ))}
          </div>
          {weeks.map((wk, i) => (
            <div key={i} role="row" className="grid h-9 grid-cols-7">
              {wk.map((d, j) => {
                if (d === null) return <span key={j} role="gridcell" />;
                const day = iso(view.y, view.m, d);
                const off = blocked(day);
                const isStart = day === from;
                const isEnd = day === to;
                const inside = !!from && !!to && day > from && day < to;
                return (
                  <span key={j} role="gridcell" className={cn(inside && "bg-line")}>
                    <button
                      type="button"
                      disabled={off}
                      aria-pressed={isStart || isEnd || inside}
                      aria-label={longDate(day)}
                      onClick={() => pick(day)}
                      className={cn(
                        "grid size-full place-items-center text-[13px] leading-[17px]",
                        isStart || isEnd
                          ? cn("bg-ink font-semibold text-white", isStart && "rounded-l-lg", isEnd && "rounded-r-lg")
                          : inside
                            ? "font-semibold text-ink"
                            : off
                              ? "text-[#bebdc4]"
                              : "rounded-lg text-ink hover:bg-[#f3f2f0]",
                      )}
                    >
                      {d}
                    </button>
                  </span>
                );
              })}
            </div>
          ))}
        </div>
        {hint ? (
          <p className="text-[11px] leading-[14px] text-faint">
            {monthShort(hint.from)} {dayRange(hint)} is already unavailable{hint.label ? ` (${hint.label})` : ""}
          </p>
        ) : null}
      </div>

      {from && to ? (
        <p className="flex items-center gap-2 rounded-[10px] bg-[#f3f2f0] px-3 py-2.5 text-[13px] leading-[17px] font-semibold text-ink">
          <CalendarBlank size={14} className="shrink-0" />
          {from === to ? longDate(from) : `${longDate(from)} – ${longDate(to)}`} · {daysBetween(from, to)} {daysBetween(from, to) === 1 ? "day" : "days"} unavailable
        </p>
      ) : null}

      <div className="flex flex-col gap-1.5">
        <label htmlFor="timeoff-note" className="text-xs leading-4 font-semibold text-heading">
          Note for yourself (optional)
        </label>
        <input
          id="timeoff-note"
          value={note}
          maxLength={40}
          onChange={(e) => setNote(e.target.value)}
          className="h-10 rounded-[10px] border border-[#e6e3de] px-3 text-sm leading-[18px] text-ink outline-none focus:border-ink"
        />
      </div>

      {affected.length ? (
        <div className="flex flex-col gap-2.5 rounded-xl bg-warn-bg px-4 py-3.5">
          <p className="flex items-center gap-2 text-[13px] leading-[17px] font-semibold text-warn">
            <Warning size={14} />
            {affected.length} booked {affected.length === 1 ? "call falls" : "calls fall"} on these days
          </p>
          {affected.map((c) => (
            <p key={c.who} className="flex items-center gap-2">
              <span className="text-[13px] leading-[17px] font-semibold text-ink">{c.who}</span>
              <span className="text-xs leading-4 text-body">{c.when}</span>
            </p>
          ))}
          <p className="text-[13px] leading-[19px] text-warn">
            These calls stay booked. If you can’t make one, cancel it from Upcoming — they’ll get your booking link to pick another time.
          </p>
        </div>
      ) : null}

      <div className="flex justify-end gap-2.5">
        <DButton size="md" variant="outline" onClick={close}>
          Cancel
        </DButton>
        <DButton
          size="md"
          disabled={!from || !to}
          onClick={() => {
            if (!from || !to) return;
            onAdd({ id: `t-${Date.now()}`, from, to, label: note.trim() });
            close();
          }}
        >
          Add unavailable days
        </DButton>
      </div>
    </Modal>
  );
}
