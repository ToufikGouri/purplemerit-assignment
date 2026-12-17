"use client";

import { Check, Wallet, X } from "@phosphor-icons/react";
import { useState } from "react";
import { DButton } from "@/components/bookings/parts";
import { Modal } from "@/components/dashboard/overlays";
import { cn } from "@/lib/cn";
import { callLabel, MONTH, rupees, type Request } from "@/lib/bookings";

const REASONS = ["I’m not available then", "Not something I offer", "Fully booked this week", "Other"];
const MAX = 300;

/** Decline a fan request (C36). Keyed by request so each one opens with fresh choices. */
export function DeclineModal({ request, onClose, onConfirm }: { request: Request | null; onClose: () => void; onConfirm: (r: Request) => void }) {
  return request ? <DeclineDialog key={request.id} request={request} onClose={onClose} onConfirm={onConfirm} /> : null;
}

function DeclineDialog({ request: r, onClose, onConfirm }: { request: Request; onClose: () => void; onConfirm: (r: Request) => void }) {
  const [reason, setReason] = useState(REASONS[0]);
  const [message, setMessage] = useState("");
  const [sendLink, setSendLink] = useState(true);
  const [busy, setBusy] = useState(false);

  const first = r.fan.name.split(" ")[0];

  return (
    <Modal open onClose={onClose} labelledBy="decline-title" top={245} className="flex max-w-[560px] flex-col gap-[18px] rounded-[18px] p-6 sm:p-7">
      <div className="flex gap-3">
        <div className="flex min-w-0 flex-1 flex-col gap-[3px]">
          <h2 id="decline-title" className="text-[19px] leading-[25px] font-semibold text-ink">
            Decline {first}’s request?
          </h2>
          <p className="text-[13px] leading-[17px] text-body">
            {r.weekday}, {MONTH.short} {r.day} · {r.start} {r.end.slice(-2)} · {callLabel(r.kind)} · {r.minutes} min · {rupees(r.price)}
          </p>
        </div>
        <button type="button" onClick={onClose} aria-label="Close" className="mt-2 grid size-6 place-items-center self-start text-body hover:text-ink">
          <X size={15} />
        </button>
      </div>

      <fieldset className="flex flex-col gap-2">
        <legend className="mb-2 text-[13px] leading-[17px] font-semibold text-heading">Reason</legend>
        <div className="flex flex-wrap gap-2">
          {REASONS.map((x) => (
            <button
              key={x}
              type="button"
              aria-pressed={reason === x}
              onClick={() => setReason(x)}
              className={cn(
                "h-[33px] rounded-full border px-3 text-[13px] leading-[17px] font-medium transition-colors",
                reason === x ? "border-ink bg-ink text-white" : "border-line bg-white text-heading hover:border-[#c9c7cf]",
              )}
            >
              {x}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="decline-msg" className="flex gap-1.5 text-[13px] leading-[17px]">
          <span className="font-semibold text-heading">Message for {first}</span>
          <span className="text-faint">(optional)</span>
        </label>
        <p className="text-xs leading-[17px] text-body">{first} will see this. A short note on why helps.</p>
        <div className="flex flex-col gap-2.5 rounded-[10px] border border-line px-3.5 pt-3 pb-2.5 transition-colors focus-within:border-[1.5px] focus-within:border-ink focus-within:px-[13.5px] focus-within:pt-[11.5px] focus-within:pb-[9.5px]">
          <textarea
            id="decline-msg"
            data-autofocus
            rows={2}
            maxLength={MAX}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder={`e.g. “So sorry ${first}, I’m travelling that day — would love to chat another time!”`}
            className="resize-none text-sm leading-[21px] text-ink outline-none placeholder:text-[#a09fa8]"
          />
          <span className="self-end text-[11px] leading-[14px] text-faint">
            {message.length} / {MAX}
          </span>
        </div>
      </div>

      <label className="flex cursor-pointer gap-2.5">
        <input type="checkbox" className="peer sr-only" checked={sendLink} onChange={(e) => setSendLink(e.target.checked)} />
        <span
          aria-hidden
          className={cn(
            "grid size-[18px] shrink-0 place-items-center rounded-[5px] border transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ink",
            sendLink ? "border-ink bg-ink text-white" : "border-[#d8d5cf] bg-white",
          )}
        >
          {sendLink ? <Check size={12} weight="bold" /> : null}
        </span>
        <span className="flex flex-col gap-0.5">
          <span className="text-sm leading-[18px] font-medium text-ink">Send my booking link so {first} can pick another time</span>
          <span className="text-xs leading-4 text-body">They’ll see your open times for the next 30 days.</span>
        </span>
      </label>

      <p className="flex items-center gap-2 rounded-[10px] bg-soft px-3 py-2.5 text-xs leading-[17px] text-heading">
        <Wallet size={14} className="shrink-0" />
        {first} gets {first === "Priya" ? "her" : "their"} {rupees(r.price)} back automatically. The slot opens up for others.
      </p>

      <div className="flex justify-end gap-2.5">
        <DButton size="md" variant="outline" onClick={onClose}>
          Cancel
        </DButton>
        <DButton
          size="md"
          variant="danger"
          disabled={busy}
          onClick={() => {
            setBusy(true);
            setTimeout(() => onConfirm(r), 450);
          }}
        >
          {busy ? "Declining…" : "Decline request"}
        </DButton>
      </div>
    </Modal>
  );
}
