"use client";

import { CaretDown, Check, Plus, ShieldCheck, Trash, X } from "@phosphor-icons/react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { clock, range, WEEKDAYS, type Block, type Day } from "@/lib/bookings";
import { toast } from "@/lib/ui";

const STEP = 30;
const TIMES = Array.from({ length: 48 }, (_, i) => i * STEP); // 12:00 AM … 11:30 PM
const END_TIMES = [...TIMES.slice(1), 1440];

const sameBlocks = (a: Block[], b: Block[]) => a.length === b.length && a.every((x, i) => x.from === b[i].from && x.to === b[i].to);
const overlaps = (b: Block, others: Block[]) => others.some((o) => b.from < o.to && o.from < b.to);

/** Outside-click and Escape handling for popovers. */
function useDismiss(open: boolean, ref: React.RefObject<HTMLElement | null>, close: () => void) {
  useEffect(() => {
    if (!open) return;
    const down = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && close();
    const key = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("pointerdown", down);
    window.addEventListener("keydown", key);
    return () => {
      window.removeEventListener("pointerdown", down);
      window.removeEventListener("keydown", key);
    };
  }, [open, ref, close]);
}

export function Checkbox({
  checked,
  onChange,
  label,
  size = 20,
  disabled,
}: {
  checked: boolean;
  onChange?: (v: boolean) => void;
  label: string;
  size?: 18 | 20;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange?.(!checked)}
      className={cn(
        "grid shrink-0 place-items-center rounded-[5px] transition-colors disabled:cursor-not-allowed",
        size === 20 ? "size-5" : "size-[18px]",
        disabled
          ? "border border-[#d8d5cf] bg-[#f3f2f0]"
          : checked
            ? "bg-ink text-white"
            : cn("bg-white", size === 20 ? "border-[1.5px] border-[#d8d5cf]" : "border border-[#d8d5cf]"),
      )}
    >
      {checked && !disabled ? <Check size={12} weight="bold" /> : null}
    </button>
  );
}

/* ------------------------------------------------------------------ */

type Editing = { day: number; index: number | null; from: number; to: number };

export function WeeklyHours({ days, onChange }: { days: Day[]; onChange: (d: Day[]) => void }) {
  const [editing, setEditing] = useState<Editing | null>(null);
  const [copying, setCopying] = useState<number | null>(null);

  const setDay = (i: number, d: Day) => onChange(days.map((x, j) => (j === i ? d : x)));

  const startAdd = (i: number) => {
    const blocks = days[i].blocks;
    const last = blocks.length ? blocks[blocks.length - 1].to : 9 * 60;
    const from = Math.min(last + 60, 22 * 60);
    setCopying(null);
    setEditing({ day: i, index: null, from, to: Math.min(from + 120, 1440) });
  };

  const commit = () => {
    if (!editing) return;
    const d = days[editing.day];
    const next = { from: editing.from, to: editing.to };
    const others = d.blocks.filter((_, j) => j !== editing.index);
    const blocks = [...others, next].sort((a, b) => a.from - b.from);
    setDay(editing.day, { ...d, blocks });
    setEditing(null);
  };

  return (
    <section className="flex flex-col gap-[18px] rounded-[14px] border border-line p-4 sm:p-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-base leading-[21px] font-semibold text-ink">Weekly hours</h2>
        <p className="text-[13px] leading-[18px] text-body">
          Set when you’re free. Fans and brands book from these hours — you approve every request. Brand calls follow your AI agent’s hours while
          it’s on.
        </p>
      </div>

      <div className="flex flex-col">
        {days.map((d, i) => (
          <div key={WEEKDAYS[i]}>
            {i > 0 ? <div className="h-px bg-line" /> : null}
            <div className="relative flex min-h-[57px] flex-wrap items-center gap-x-4 gap-y-2.5 py-3 sm:flex-nowrap">
              <Checkbox
                checked={d.on}
                label={`Available on ${WEEKDAYS[i]}`}
                onChange={(on) => {
                  setDay(i, { on, blocks: on && !d.blocks.length ? [{ from: 600, to: 1080 }] : d.blocks });
                  if (editing?.day === i) setEditing(null);
                }}
              />
              <span className={cn("w-[100px] shrink-0 text-sm leading-[18px]", d.on ? "font-semibold text-ink" : "font-medium text-faint")}>
                {WEEKDAYS[i]}
              </span>

              <div className="order-last flex min-w-0 basis-full flex-wrap items-center gap-2 pl-9 sm:order-none sm:flex-1 sm:basis-auto sm:pl-0">
                {d.on ? (
                  <>
                    {d.blocks.map((b, j) =>
                      editing?.day === i && editing.index === j ? (
                        <BlockEditor key={j} value={editing} others={d.blocks.filter((_, k) => k !== j)} onChange={setEditing} onSave={commit} onCancel={() => setEditing(null)} onRemove={() => {
                          setDay(i, { ...d, blocks: d.blocks.filter((_, k) => k !== j) });
                          setEditing(null);
                        }} />
                      ) : (
                        <button
                          key={j}
                          type="button"
                          onClick={() => {
                            setCopying(null);
                            setEditing({ day: i, index: j, from: b.from, to: b.to });
                          }}
                          className="h-[33px] rounded-lg border border-[#d8d5cf] bg-white px-3 text-[13px] leading-[17px] font-medium whitespace-nowrap text-ink transition-colors hover:border-[#bdb9b2]"
                        >
                          {range(b)}
                        </button>
                      ),
                    )}
                    {editing?.day === i && editing.index === null ? (
                      <div className="basis-full">
                        <BlockEditor value={editing} others={d.blocks} onChange={setEditing} onSave={commit} onCancel={() => setEditing(null)} />
                      </div>
                    ) : (
                      <button
                        type="button"
                        aria-label={`Add hours on ${WEEKDAYS[i]}`}
                        onClick={() => startAdd(i)}
                        className="grid size-[30px] place-items-center rounded-lg border border-line text-ink transition-colors hover:bg-soft"
                      >
                        <Plus size={12} weight="bold" />
                      </button>
                    )}
                  </>
                ) : (
                  <span className="text-[13px] leading-[17px] text-faint">Unavailable</span>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  setEditing(null);
                  setCopying(copying === i ? null : i);
                }}
                aria-expanded={copying === i}
                className={cn(
                  "ml-auto shrink-0 text-xs leading-4 transition-colors hover:text-ink",
                  copying === i ? "font-semibold text-ink" : "font-medium text-faint",
                )}
              >
                Copy
              </button>
              {copying === i ? (
                <CopyPopover
                  from={i}
                  days={days}
                  onClose={() => setCopying(null)}
                  onCopy={(targets) => {
                    const src = days[i];
                    onChange(days.map((x, j) => (targets.includes(j) ? { on: true, blocks: src.blocks.map((b) => ({ ...b })) } : x)));
                    setCopying(null);
                    toast({ text: `Copied ${WEEKDAYS[i]}’s hours to ${targets.length === 1 ? WEEKDAYS[targets[0]] : `${targets.length} days`}`, tone: "ink" }, 3000);
                  }}
                />
              ) : null}
            </div>
          </div>
        ))}
      </div>

      <p className="flex gap-2.5 rounded-[10px] bg-soft px-3.5 py-3 text-xs leading-[18px] text-heading">
        <ShieldCheck size={14} className="mt-0.5 shrink-0" />
        Changes to your hours only apply to new bookings — calls already booked won’t change. Every request needs your approval, and unanswered
        requests expire after 48h or 2h before the call.
      </p>
    </section>
  );
}

/* ------------------------------------------------------------------ */

function BlockEditor({
  value,
  others,
  onChange,
  onSave,
  onCancel,
  onRemove,
}: {
  value: Editing;
  others: Block[];
  onChange: (e: Editing) => void;
  onSave: () => void;
  onCancel: () => void;
  onRemove?: () => void;
}) {
  const [open, setOpen] = useState<"from" | "to" | null>("from");
  const valid = value.to > value.from && !overlaps(value, others);
  // A start time inside, or at the end of, an existing block counts as in use (the design greys the end time too).
  const inUse = (t: number) => others.some((o) => t >= o.from && t <= o.to);

  return (
    <div className="inline-flex flex-wrap items-center gap-1.5 rounded-[10px] bg-[#f3f2f0] px-1.5 py-1">
      <TimeSelect
        label="Start time"
        value={value.from}
        options={TIMES}
        open={open === "from"}
        setOpen={(o) => setOpen(o ? "from" : null)}
        isDisabled={inUse}
        onPick={(t) => {
          onChange({ ...value, from: t, to: value.to <= t ? Math.min(t + 60, 1440) : value.to });
          setOpen("to");
        }}
      />
      <span className="text-[13px] leading-[17px] text-body">–</span>
      <TimeSelect
        label="End time"
        value={value.to}
        options={END_TIMES}
        open={open === "to"}
        setOpen={(o) => setOpen(o ? "to" : null)}
        isDisabled={(t) => t <= value.from || overlaps({ from: value.from, to: t }, others)}
        onPick={(t) => {
          onChange({ ...value, to: t });
          setOpen(null);
        }}
      />
      <button
        type="button"
        aria-label="Save hours"
        disabled={!valid}
        onClick={onSave}
        className="grid size-7 place-items-center rounded-lg bg-ink text-white disabled:bg-disabled disabled:text-disabled-text"
      >
        <Check size={14} weight="bold" />
      </button>
      {onRemove ? (
        <button type="button" aria-label="Remove these hours" onClick={onRemove} className="grid size-7 place-items-center rounded-lg border border-[#e6e3de] text-body hover:text-danger">
          <Trash size={12} />
        </button>
      ) : null}
      <button type="button" aria-label="Cancel" onClick={onCancel} className="grid size-7 place-items-center rounded-lg border border-[#e6e3de] text-body hover:text-ink">
        <X size={12} />
      </button>
    </div>
  );
}

function TimeSelect({
  label,
  value,
  options,
  open,
  setOpen,
  isDisabled,
  onPick,
}: {
  label: string;
  value: number;
  options: number[];
  open: boolean;
  setOpen: (o: boolean) => void;
  isDisabled: (t: number) => boolean;
  onPick: (t: number) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  useDismiss(open, ref, () => setOpen(false));

  // Show the selected time third from the top, like the design.
  useLayoutEffect(() => {
    if (!open || !listRef.current) return;
    const idx = options.indexOf(value);
    listRef.current.scrollTop = Math.max(0, (idx - 2) * 33);
  }, [open, options, value]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className={cn(
          "flex h-[34px] w-[92px] items-center justify-between gap-1.5 rounded-lg bg-white px-2.5 text-[13px] leading-[17px] font-medium text-ink",
          open ? "border-[1.5px] border-ink px-[9.5px]" : "border border-[#e6e3de]",
        )}
      >
        {value === 1440 ? "12:00 AM" : clock(value)}
        <CaretDown size={11} />
      </button>
      {open ? (
        <div className="absolute top-[calc(100%+45px)] left-0 z-30 w-[190px] animate-pop-in rounded-[10px] border border-[#e6e3de] bg-white px-1.5 pt-1.5 pb-2.5 shadow-[0_8px_24px_rgb(0_0_0/0.14)]">
          <div ref={listRef} role="listbox" aria-label={label} className="flex max-h-[198px] flex-col gap-0.5 overflow-y-auto">
            {options.map((t) => {
              const disabled = isDisabled(t);
              const selected = t === value;
              return (
                <button
                  key={t}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  disabled={disabled}
                  onClick={() => onPick(t)}
                  className={cn(
                    "flex h-[31px] shrink-0 items-center justify-between rounded-md px-2.5 text-left text-[13px] leading-[17px]",
                    selected ? "bg-[#f3f2f0] font-semibold text-ink" : disabled ? "text-[#bebdc4]" : "text-ink hover:bg-[#f7f6f4]",
                  )}
                >
                  {t === 1440 ? "12:00 AM" : clock(t)}
                  {selected ? <Check size={12} /> : disabled ? <span className="text-[10px] leading-[13px] font-medium">In use</span> : null}
                </button>
              );
            })}
          </div>
          <div className="my-0.5 h-px bg-[#e6e3de]" />
          <p className="px-0.5 pt-0.5 text-[11px] leading-[14px] text-faint">Times already in your hours are greyed out.</p>
        </div>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */

const SHORT = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function listNames(idx: number[]) {
  const n = idx.map((i) => SHORT[i]);
  return n.length > 1 ? `${n.slice(0, -1).join(", ")} and ${n[n.length - 1]}` : n[0];
}

function CopyPopover({ from, days, onClose, onCopy }: { from: number; days: Day[]; onClose: () => void; onCopy: (targets: number[]) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  useDismiss(true, ref, onClose);
  const src = days[from];
  const same = days.map((d, i) => i !== from && d.on && sameBlocks(d.blocks, src.blocks));
  const candidates = days.map((d, i) => i !== from && !same[i] && d.on);
  // Weekdays first; if they already match, fall back to the other days that are on.
  const weekdays = candidates.map((c, i) => c && i < 5);
  const initial = weekdays.some(Boolean) ? weekdays : candidates;
  const [picked, setPicked] = useState<boolean[]>(initial);
  const targets = picked.flatMap((p, i) => (p ? [i] : []));
  const sameIdx = same.flatMap((s, i) => (s ? [i] : []));

  return (
    <div
      ref={ref}
      role="dialog"
      aria-label={`Copy ${WEEKDAYS[from]}’s hours`}
      className="absolute top-[calc(100%+27px)] right-0 z-30 flex w-[280px] animate-pop-in flex-col gap-2.5 rounded-xl border border-[#e6e3de] bg-white p-4 shadow-[0_8px_24px_rgb(0_0_0/0.1)]"
    >
      <h3 className="text-sm leading-[18px] font-semibold text-ink">Copy {WEEKDAYS[from]}’s hours to</h3>
      <p className="text-xs leading-4 text-body">{src.on && src.blocks.length ? src.blocks.map(range).join(", ") : "Unavailable"}</p>
      {sameIdx.length ? (
        <p className="rounded-lg bg-[#f3f2f0] px-2.5 py-2 text-xs leading-4 text-heading">
          {listNames(sameIdx)} already {sameIdx.length === 1 ? "has" : "have"} these hours — nothing to copy there.
        </p>
      ) : null}
      <div className="flex flex-col gap-2.5">
        {days.map((d, i) =>
          i === from ? null : (
            <label key={i} className={cn("flex h-[26px] items-center gap-2.5", same[i] ? "cursor-not-allowed" : "cursor-pointer")}>
              <Checkbox
                size={18}
                label={WEEKDAYS[i]}
                checked={picked[i]}
                disabled={same[i]}
                onChange={(v) => setPicked(picked.map((p, j) => (j === i ? v : p)))}
              />
              <span className={cn("flex-1 text-[13px] leading-[17px] font-medium", same[i] ? "text-faint" : "text-heading")}>{WEEKDAYS[i]}</span>
              {same[i] ? (
                <span className="text-[11px] leading-[14px] font-medium text-faint">Same hours</span>
              ) : !d.on ? (
                <span className="text-[11px] leading-[14px] font-medium text-faint">Turns it on</span>
              ) : null}
            </label>
          ),
        )}
      </div>
      <p className="text-[11px] leading-[14px] text-faint">Replaces the hours on the days you pick.</p>
      <div className="flex justify-end gap-2">
        <button type="button" onClick={onClose} className="h-[35px] rounded-[10px] border border-[#e6e3de] bg-white px-3.5 text-[13px] leading-[17px] font-semibold text-ink hover:bg-[#fafafb]">
          Cancel
        </button>
        <button
          type="button"
          disabled={!targets.length}
          onClick={() => onCopy(targets)}
          className="h-[33px] rounded-[10px] bg-ink px-3.5 text-[13px] leading-[17px] font-semibold text-white hover:bg-[#2a2930] disabled:bg-disabled disabled:text-disabled-text"
        >
          {targets.length === 1 ? `Copy to ${WEEKDAYS[targets[0]]}` : `Copy to ${targets.length} days`}
        </button>
      </div>
    </div>
  );
}
