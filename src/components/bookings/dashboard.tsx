"use client";

import { CalendarBlank, CaretRight, Check, Clock, Sparkle, VideoCamera } from "@phosphor-icons/react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { DeclineModal } from "@/components/bookings/decline-modal";
import { Chip, DButton, FanAvatar, KindIcon, RespondChip, SectionHead } from "@/components/bookings/parts";
import { RequestPanel } from "@/components/bookings/request-panel";
import { joinCall } from "@/components/dashboard/shell";
import { cn } from "@/lib/cn";
import { callLabel, MONTH, rupees, useBookings, type Request, type Upcoming } from "@/lib/bookings";
import { toast } from "@/lib/ui";

const STATS = ["Total live streams", "Total video calls", "Total audio calls", "Total bookings"];

export function BookingsDashboard() {
  const { requests, upcoming, accept, decline, restore } = useBookings();
  const [viewing, setViewing] = useState<string | null>(null);
  const [declining, setDeclining] = useState<Request | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const viewed = requests.find((r) => r.id === viewing) ?? null;

  const onAccept = (r: Request) => {
    setBusy(r.id);
    setTimeout(() => {
      accept(r.id);
      setBusy(null);
      setViewing(null);
      toast({ text: `Request accepted · ${r.fan.name.split(" ")[0]} is booked for ${r.weekday}, ${MONTH.short} ${r.day}` });
    }, 450);
  };

  const onDecline = (r: Request) => {
    decline(r.id);
    setDeclining(null);
    setViewing(null);
    toast(
      {
        text: `Request declined · ${r.fan.name.split(" ")[0]} is refunded ${rupees(r.price)}`,
        tone: "positive",
        action: { label: "Undo", run: () => restore(r) },
      },
      7000,
    );
  };

  return (
    <main className="flex flex-col gap-8 px-5 pt-8 pb-12 lg:pr-10 lg:pl-[34px]">
      <header className="flex flex-wrap items-center gap-3">
        <div className="flex min-w-0 flex-1 basis-[280px] flex-col gap-1.5">
          <h1 className="text-2xl leading-[31px] font-semibold text-ink">Bookings</h1>
          <p className="text-sm leading-[18px] text-body">Manage 1:1 call requests from fans and brands, and your upcoming calls.</p>
        </div>
        <Link
          href="/bookings/availability"
          className="inline-flex h-[42px] items-center gap-2 rounded-[10px] border border-line bg-white px-[18px] text-sm leading-[18px] font-semibold text-ink transition-colors hover:bg-[#fafafb]"
        >
          <CalendarBlank size={16} />
          Manage availability &amp; Pricing
        </Link>
      </header>

      <section aria-label="Stats" className="flex flex-col gap-6">
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-[repeat(4,255px)]">
          {STATS.map((s) => (
            <div key={s} className="flex h-[134px] flex-col gap-5 rounded-[7px] border border-[#ededed] bg-white px-2.5 pt-2.5">
              <div className="flex h-16 shrink-0 gap-[5px] rounded bg-[#f5f5f5] p-1.5">
                <span className="grid size-[19px] shrink-0 place-items-center rounded bg-[#e5deeb]">
                  <Image src="/icons/broadcast.svg" alt="" width={15} height={15} />
                </span>
                <div className="flex flex-col gap-[3px]">
                  <span className="text-[15px] leading-[21px] text-[#757575]">{s}</span>
                  <span className="h-5 text-lg leading-[25px] font-semibold text-black">1,000</span>
                </div>
              </div>
              <span className="flex h-[22px] items-center gap-1 text-base leading-[22px]">
                <Image src="/icons/trend-up.svg" alt="" width={21} height={21} />
                <span className="text-success">+12</span>
                <span className="text-[#8c8c8c]">from last week</span>
              </span>
            </div>
          ))}
        </div>
        <div className="h-px bg-[#ededed] xl:w-[1093px]" />
      </section>

      <div className="flex flex-col gap-6 xl:flex-row">
        <div className="flex min-w-0 flex-col gap-6 xl:w-[736px]">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => toast({ text: "No past calls yet — they’ll show up here after your first call", tone: "ink" }, 3500)}
              className="flex items-center gap-1 text-sm leading-[18px] font-medium text-heading hover:text-ink"
            >
              Past calls <CaretRight size={12} />
            </button>
          </div>

          <section className="flex flex-col gap-3">
            <SectionHead label="NEEDS YOUR RESPONSE" count={requests.length} aside="Unanswered requests expire after 48h, or 2h before the call" />
            {requests.length ? (
              requests.map((r) => (
                <RequestCard
                  key={r.id}
                  r={r}
                  selected={viewing === r.id}
                  busy={busy === r.id}
                  onView={() => setViewing(r.id)}
                  onAccept={() => onAccept(r)}
                  onDecline={() => setDeclining(r)}
                />
              ))
            ) : (
              <Empty title="You’re all caught up" body="New call requests from fans and brands will show up here." />
            )}
          </section>

          <section className="flex flex-col gap-3">
            <SectionHead label="UPCOMING" count={upcoming.length} />
            {upcoming.length ? (
              <div className="overflow-hidden rounded-[14px] border border-line">
                {upcoming.map((u, i) => (
                  <div key={u.id}>
                    {i > 0 ? <div className="h-px bg-line" /> : null}
                    <UpcomingRow u={u} />
                  </div>
                ))}
              </div>
            ) : (
              <Empty title="No upcoming calls" body="Accepted requests land here. Share your booking link to get more." />
            )}
          </section>
        </div>

        <aside className="flex flex-col gap-4 xl:w-[340px]">
          <NextCallCard />
          <div className="flex items-center gap-3 rounded-xl border border-line px-4 py-3">
            <Sparkle size={16} className="shrink-0 text-ink" />
            <p className="min-w-0 flex-1 text-[13px] leading-[17px] font-medium text-ink">Your AI agent spoke with 2 brands — Zomato and Lenskart</p>
            <Link href="/brands" className="flex shrink-0 items-center gap-1 text-[13px] leading-[17px] font-semibold text-ink hover:underline">
              View all <CaretRight size={12} />
            </Link>
          </div>
        </aside>
      </div>

      <RequestPanel
        request={viewed}
        onClose={() => setViewing(null)}
        onAccept={() => viewed && onAccept(viewed)}
        onDecline={() => viewed && setDeclining(viewed)}
        busy={busy === viewed?.id}
      />
      <DeclineModal request={declining} onClose={() => setDeclining(null)} onConfirm={onDecline} />
    </main>
  );
}

function Empty({ title, body }: { title: string; body: string }) {
  return (
    <div className="flex flex-col items-center gap-1 rounded-[14px] border border-dashed border-line px-6 py-10 text-center">
      <p className="text-sm leading-[18px] font-semibold text-ink">{title}</p>
      <p className="text-[13px] leading-[17px] text-body">{body}</p>
    </div>
  );
}

function RequestCard({
  r,
  selected,
  busy,
  onView,
  onAccept,
  onDecline,
}: {
  r: Request;
  selected: boolean;
  busy: boolean;
  onView: () => void;
  onAccept: () => void;
  onDecline: () => void;
}) {
  return (
    <article
      className={cn(
        "flex flex-col gap-3.5 rounded-[14px] border p-5 transition-colors",
        selected ? "border-ink shadow-[inset_0_0_0_1px_#18171d]" : "border-line",
      )}
    >
      <div className="flex flex-wrap gap-3.5">
        <div className="flex min-w-0 flex-1 gap-2">
          <FanAvatar fan={r.fan} />
          <div className="flex min-w-0 flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-[15px] leading-5 font-semibold text-ink">{r.fan.name}</h3>
              <Chip className="bg-white text-heading" icon={<KindIcon kind={r.kind} />}>
                {callLabel(r.kind)} · {r.minutes} min
              </Chip>
            </div>
            <p className="text-[13px] leading-[17px] text-body">
              {r.fan.handle} · {r.note}
            </p>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1.5">
          <span className="text-[15px] leading-5 font-semibold text-ink">{rupees(r.price)}</span>
          <RespondChip inHours={r.respondIn} />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <span className="flex items-center gap-1.5 text-[13px] leading-[17px] font-medium text-heading">
          <CalendarBlank size={14} />
          {r.weekday}, {MONTH.short} {r.day} · {r.start} – {r.end}
        </span>
        {r.conflict ? (
          <span className="flex w-fit items-center gap-1.5 rounded-md bg-soft px-2 py-1 text-[11px] leading-[14px] font-medium text-heading">
            <Clock size={11} />
            {r.conflict}
          </span>
        ) : null}
      </div>

      <div className="flex items-center gap-2.5">
        <button type="button" onClick={onView} className="flex items-center gap-1 text-[13px] leading-[17px] font-medium text-heading hover:text-ink">
          View details <CaretRight size={12} />
        </button>
        <span className="flex-1" />
        <DButton variant="outline" onClick={onDecline} disabled={busy}>
          Decline
        </DButton>
        <DButton onClick={onAccept} disabled={busy} aria-busy={busy || undefined}>
          {busy ? <Check size={14} weight="bold" /> : null}
          Accept
        </DButton>
      </div>
    </article>
  );
}

function UpcomingRow({ u }: { u: Upcoming }) {
  const phase = useBookings((s) => s.phase);
  const first = u.fan.name.split(" ")[0];
  return (
    <div className="flex flex-wrap items-center gap-4 px-5 py-4 sm:flex-nowrap">
      <div
        className={cn(
          "flex size-[54px] shrink-0 flex-col items-center justify-center gap-0.5 rounded-[10px]",
          u.today ? "bg-ink text-white" : "bg-soft text-ink",
        )}
      >
        <span className={cn("text-[10px] leading-[13px] font-semibold tracking-[0.5px]", u.today ? "text-on-dark" : "text-faint")}>
          {u.today ? "TODAY" : u.weekday.toUpperCase()}
        </span>
        <span className="text-lg leading-[23px] font-semibold">{u.day}</span>
      </div>
      <div className="flex min-w-0 flex-1 gap-2">
        <FanAvatar fan={u.fan} />
        <div className="flex min-w-0 flex-col gap-1">
          <span className="text-sm leading-[18px] font-semibold text-ink">{u.fan.name}</span>
          <span className="flex items-center gap-2 text-[13px] leading-[17px] text-body">
            <KindIcon kind={u.kind} size={13} className="shrink-0" />
            <span className="truncate">
              {u.start} – {u.end} · {callLabel(u.kind)} · {u.minutes} min · {rupees(u.price)}
            </span>
          </span>
        </div>
      </div>

      {u.today && phase === "later" ? (
        <span className="flex h-7 items-center gap-1.5 rounded-full bg-white px-2.5 text-xs leading-4 font-medium text-heading">
          <Clock size={12} /> Starts in 2h 15m
        </span>
      ) : u.today && phase === "soon" ? (
        <>
          <span className="flex h-7 items-center gap-1.5 rounded-full bg-[#eafaf0] px-2.5 text-xs leading-4 font-medium text-success-bg">
            <Clock size={12} /> Starts in 8 min
          </span>
          <DButton onClick={() => joinCall(first, false)}>
            <VideoCamera size={14} /> Join
          </DButton>
        </>
      ) : u.today && phase === "live" ? (
        <>
          <span className="flex h-7 items-center gap-1.5 rounded-full bg-[#ffebeb] px-2.5 text-xs leading-4 font-medium text-[#be2828]">
            <span className="size-1.5 rounded-full bg-[#d94848]" /> Live
          </span>
          <DButton variant="danger" onClick={() => joinCall(first, true)}>
            <VideoCamera size={14} /> Join now
          </DButton>
        </>
      ) : (
        <DButton variant="outline" onClick={() => toast({ text: `${u.fan.name} · ${u.weekday}, ${MONTH.short} ${u.day} · ${u.start} – ${u.end}`, tone: "ink" }, 3500)}>
          Details
        </DButton>
      )}
      <MoreMenu />
    </div>
  );
}

/** ⋯ menu on an upcoming call (C49): a single destructive action. */
function MoreMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const { cancelAllUpcoming, restoreUpcoming } = useBookings();

  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("pointerdown", close);
    window.addEventListener("keydown", esc);
    return () => {
      window.removeEventListener("pointerdown", close);
      window.removeEventListener("keydown", esc);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-label="More actions"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="grid size-[34px] place-items-center rounded-lg text-base leading-5 font-bold text-heading hover:bg-soft"
      >
        ⋯
      </button>
      {open ? (
        <div role="menu" className="absolute top-full right-0 z-20 mt-1 w-[200px] animate-pop-in rounded-xl border border-line bg-danger p-1.5 shadow-pop">
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              setOpen(false);
              const prev = cancelAllUpcoming();
              toast(
                {
                  text: `${prev.length} upcoming ${prev.length === 1 ? "call" : "calls"} cancelled · Fans are refunded`,
                  tone: "ink",
                  action: { label: "Undo", run: () => restoreUpcoming(prev) },
                },
                7000,
              );
            }}
            className="flex h-[35px] w-full items-center justify-center rounded-lg px-2.5 text-[13px] leading-[17px] font-medium text-white hover:bg-white/10"
          >
            Cancel all upcoming calls
          </button>
        </div>
      ) : null}
    </div>
  );
}

function NextCallCard() {
  const { upcoming, phase } = useBookings();
  const next = upcoming[0];
  if (!next) return null;
  const first = next.fan.name.split(" ")[0];
  const when = next.today ? "Today" : `${next.weekday}, ${MONTH.short} ${next.day}`;
  const live = next.today && phase === "live";
  const soon = next.today && phase === "soon";

  return (
    <section aria-label="Next call" className="flex flex-col gap-3.5 rounded-[14px] bg-ink p-5">
      <div className="flex items-center gap-2">
        <Chip className="bg-dark-2 text-on-dark">{live ? "Live now" : "Next call"}</Chip>
        <span className="ml-auto text-xs leading-4 font-medium text-on-dark">
          {live ? "Started 2 min ago" : soon ? "in 8 min" : next.today ? "in 2h 15m" : `on ${when}`}
        </span>
      </div>
      <div className="flex items-center gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-dark-2 text-[15px] leading-5 font-semibold text-white">{first[0]}</span>
        <div className="flex min-w-0 flex-col gap-[3px]">
          <span className="text-[15px] leading-5 font-semibold text-white">{next.fan.name}</span>
          <span className="text-xs leading-4 text-on-dark">
            {when} · {next.start} {next.end.slice(-2)} · {callLabel(next.kind)} · {next.minutes} min
          </span>
        </div>
      </div>
      {live ? (
        <DButton variant="danger" className="w-full" onClick={() => joinCall(first, true)}>
          Join now
        </DButton>
      ) : soon ? (
        <DButton variant="white" className="w-full" onClick={() => joinCall(first, false)}>
          Join call
        </DButton>
      ) : (
        <DButton variant="dark" className="w-full" disabled>
          Opens at 3:50 PM
        </DButton>
      )}
      <p className="text-[11px] leading-[14px] text-faint">
        {live
          ? `${first} is waiting for you.`
          : soon
            ? `Check your camera and mic in the lobby before ${first} joins.`
            : "You can join 10 minutes before the call."}
      </p>
    </section>
  );
}
