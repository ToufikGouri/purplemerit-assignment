import { ArrowUpRight, CalendarBlank, Handshake } from "@phosphor-icons/react";
import Link from "next/link";

/** First-time intro to bookings (C0 alt): dark hero plus a two-step "Get started" card. */
export function BookingsIntro() {
  return (
    <main className="flex flex-col gap-5 px-5 pt-10 pb-12 lg:px-10">
      <header className="flex flex-col gap-1">
        <h1 className="text-[28px] leading-9 font-semibold text-ink">Bookings</h1>
        <p className="text-sm leading-[18px] text-body">Get booked for 1:1 calls by fans and brands.</p>
      </header>

      <section className="relative flex items-center gap-10 overflow-hidden rounded-3xl bg-ink px-8 py-12 sm:px-14 sm:py-[52px]">
        <div className="relative z-10 flex max-w-[582px] flex-col gap-[18px]">
          <p className="text-xs leading-4 font-semibold tracking-[2px] text-[#aaa8b4]">BOOKINGS · 1:1 CALLS</p>
          <h2 className="text-[30px] leading-[38px] font-semibold text-white sm:text-[38px] sm:leading-[46px]">
            Get paid for your time,
            <br />
            and let brands come to you
          </h2>
          <p className="max-w-[520px] text-base leading-[25px] text-on-dark">
            Fans book paid video or voice calls with you. Brands book calls to talk collabs. You set the hours and prices — and approve every request.
          </p>
          <Link
            href="/bookings/availability"
            className="flex h-12 w-fit items-center gap-2 rounded-xl bg-white px-[22px] text-[15px] leading-5 font-semibold text-ink transition-colors hover:bg-[#f1f0f3]"
          >
            Set up bookings <ArrowUpRight size={16} />
          </Link>
          <p className="text-[13px] leading-[17px] text-[#9695a0]">Takes about 3 minutes. Nothing goes live until you share your link.</p>
        </div>

        <div aria-hidden className="relative hidden h-[300px] w-[360px] shrink-0 lg:ml-auto lg:block">
          <span className="absolute top-[-60px] left-5 size-[420px] rounded-full border-[1.5px] border-white/[0.06]" />
          <span className="absolute top-0 left-20 size-[300px] rounded-full border-[1.5px] border-white/[0.08]" />
          <span className="absolute top-[60px] left-[140px] size-[180px] rounded-full border-[1.5px] border-white/10" />
          <div className="absolute top-[70px] left-[34px] flex w-[265px] rotate-[3deg] flex-col gap-2.5 rounded-[14px] bg-white p-4 shadow-[0_8px_24px_rgb(0_0_0/0.2)]">
            <div className="flex items-center gap-2">
              <span className="grid size-[25px] place-items-center rounded-full bg-soft text-[9px] font-semibold text-heading">P</span>
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="text-[13px] leading-[21px] font-semibold text-ink">Priya Sharma</span>
                <span className="text-[11px] leading-[14px] text-body">Video · 30 min · Thu 4:00 PM</span>
              </div>
              <span className="text-[13px] leading-[17px] font-semibold text-ink">₹1,500</span>
            </div>
            <div className="flex gap-1.5">
              <span className="flex h-[41px] flex-1 items-center justify-center rounded-[10px] border border-line text-[13px] font-semibold text-ink">Decline</span>
              <span className="flex h-[39px] flex-1 items-center justify-center self-end rounded-[10px] bg-ink text-[13px] font-semibold text-white">Accept</span>
            </div>
          </div>
          <span className="absolute top-[210px] left-[150px] flex h-[26px] items-center gap-1.5 rounded-full bg-white px-2.5 text-[11px] leading-[14px] font-semibold text-ink shadow-[0_8px_24px_rgb(0_0_0/0.2)]">
            <Handshake size={12} /> Nike wants a collab call
          </span>
        </div>
      </section>

      <section className="overflow-hidden rounded-[20px] border border-line">
        <div className="flex flex-wrap items-center gap-2.5 border-b border-line px-7 py-[18px]">
          <h2 className="text-xs leading-4 font-semibold tracking-[1.6px] text-body">GET STARTED · 2 STEPS + 2 s OPTIONAL</h2>
          <span className="ml-auto flex gap-1" aria-hidden>
            <span className="h-1 w-7 rounded-sm bg-line" />
            <span className="h-1 w-7 rounded-sm bg-line" />
          </span>
          <span className="text-xs leading-4 font-medium text-body">0 of 2 done</span>
        </div>
        <div className="grid md:grid-cols-2">
          <div className="flex flex-col gap-2.5 border-b border-line px-7 pt-6 pb-7 md:border-r md:border-b-0">
            <span className="grid size-[30px] place-items-center rounded-lg bg-soft text-[13px] font-semibold text-ink">1</span>
            <h3 className="text-[17px] leading-[22px] font-semibold text-ink">Set your hours &amp; prices</h3>
            <p className="text-sm leading-[21px] text-body">Pick when people can book you and what each call costs — all on one page.</p>
            <Link
              href="/bookings/availability"
              className="mt-3.5 flex h-[33px] w-fit items-center gap-2 rounded-[10px] bg-ink px-3.5 text-[13px] leading-[17px] font-semibold text-white hover:bg-[#2a2930]"
            >
              <CalendarBlank size={14} /> Set hours &amp; prices
            </Link>
          </div>
          <div className="flex flex-col gap-2.5 px-7 pt-6 pb-7">
            <span className="grid size-[30px] place-items-center rounded-lg bg-soft text-[13px] font-semibold text-ink">2</span>
            <div className="flex items-center gap-2">
              <h3 className="text-[17px] leading-[22px] font-semibold text-ink">Let AI take brand calls</h3>
              <span className="rounded-full bg-soft px-2.5 py-1 text-[11px] leading-[14px] font-medium text-heading">Optional</span>
            </div>
            <p className="text-sm leading-[21px] text-body">Your AI agent talks in your voice, finds out budget and timeline, and sends you a summary.</p>
          </div>
        </div>
      </section>
    </main>
  );
}
