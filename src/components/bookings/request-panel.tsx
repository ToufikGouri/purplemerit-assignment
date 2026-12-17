"use client";

import { CalendarBlank, Check, Wallet, X } from "@phosphor-icons/react";
import { useEffect, useRef, type ReactNode } from "react";
import { Chip, DButton, KindIcon, RespondChip } from "@/components/bookings/parts";
import { callLabel, MONTH, rupees, type Request } from "@/lib/bookings";

function Row({ icon, label, value, extra }: { icon: ReactNode; label: string; value: string; extra?: string }) {
  return (
    <div className="flex gap-3">
      <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-soft text-heading">{icon}</span>
      <div className="flex min-w-0 flex-col gap-0.5">
        <span className="text-xs leading-4 text-body">{label}</span>
        <span className="text-sm leading-[18px] font-semibold text-ink">{value}</span>
        {extra ? <span className="text-xs leading-[17px] text-faint">{extra}</span> : null}
      </div>
    </div>
  );
}

/** Fan request details (C23): 500px panel from the right over a light scrim. */
export function RequestPanel({
  request: r,
  onClose,
  onAccept,
  onDecline,
  busy,
}: {
  request: Request | null;
  onClose: () => void;
  onAccept: () => void;
  onDecline: () => void;
  busy: boolean;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!r) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    closeRef.current?.focus();
    return () => window.removeEventListener("keydown", onKey);
  }, [r, onClose]);

  if (!r) return null;
  const first = r.fan.name.split(" ")[0];

  return (
    <div className="fixed inset-0 z-40">
      <div className="absolute inset-0 animate-fade-in bg-[#18171d]/[0.22]" onClick={onClose} aria-hidden />
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="panel-title"
        className="absolute inset-y-0 right-0 flex w-full max-w-[500px] animate-slide-in flex-col gap-5 overflow-y-auto rounded-l-2xl bg-white p-7 shadow-[-8px_0_32px_rgb(0_0_0/0.16)]"
      >
        <div className="flex gap-3.5 pb-5">
          <span className="grid size-[52px] shrink-0 place-items-center rounded-full bg-soft text-xl leading-[26px] font-semibold text-heading">
            {first[0]}
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <h2 id="panel-title" className="text-[19px] leading-[25px] font-semibold text-ink">
              {r.fan.name}
            </h2>
            <p className="text-[13px] leading-[17px] text-body">
              {r.fan.handle} · Fan since {r.fanSince}
            </p>
            <div className="flex flex-wrap gap-1.5">
              <Chip className="bg-soft text-heading">{r.note}</Chip>
              <RespondChip inHours={r.respondIn} />
            </div>
          </div>
          <button ref={closeRef} type="button" onClick={onClose} aria-label="Close" className="-mt-1 grid size-7 place-items-center self-start rounded-md text-body hover:bg-soft hover:text-ink">
            <X size={16} />
          </button>
        </div>
        <div className="-mt-5 h-px bg-line" />

        <div className="flex flex-col gap-3.5">
          <Row icon={<KindIcon kind={r.kind} size={16} />} label="Call" value={`${callLabel(r.kind)} call · ${r.minutes} min`} />
          <Row
            icon={<CalendarBlank size={16} />}
            label="When"
            value={`${r.weekday}, ${MONTH.short} ${r.day} · ${r.start} – ${r.end} IST`}
            extra={r.conflict?.replace(" · ", " — ")}
          />
          <Row
            icon={<Wallet size={16} />}
            label="Payment"
            value={`${rupees(r.price)} paid`}
            extra={`Held safely until you accept. Refunded to ${first} automatically if you decline.`}
          />
        </div>

        <div className="flex flex-col gap-1.5 rounded-xl bg-soft px-4 py-3.5">
          <span className="text-xs leading-4 font-semibold text-body">Message from {first}</span>
          <p className="text-sm leading-[21px] text-heading">“{r.message}”</p>
        </div>

        <div className="mt-auto flex items-center justify-end gap-2.5 border-t border-line pt-4">
          <DButton size="md" variant="danger-outline" onClick={onDecline}>
            Decline
          </DButton>
          <DButton size="md" onClick={onAccept} disabled={busy}>
            {busy ? <Check size={14} weight="bold" /> : null}
            Accept
          </DButton>
        </div>
      </aside>
    </div>
  );
}
