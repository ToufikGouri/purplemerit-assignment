"use client";

import { VideoCamera, X } from "@phosphor-icons/react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { Sidebar } from "@/components/dashboard/sidebar";
import { ToastHost } from "@/components/dashboard/overlays";
import { useBookings, type CallPhase } from "@/lib/bookings";
import { useSession } from "@/lib/session";
import { toast } from "@/lib/ui";

export function DashboardShell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { hydrated, email, phone, profile } = useSession();

  useEffect(() => {
    if (!hydrated) return;
    if (!email && !phone) router.replace("/login");
    else if (!profile) router.replace("/onboarding/profile");
  }, [hydrated, email, phone, profile, router]);

  // Demo hook: ?call=later|soon|live jumps the next call to that state.
  useEffect(() => {
    const p = new URLSearchParams(window.location.search).get("call") as CallPhase | null;
    if (p && ["later", "soon", "live"].includes(p)) useBookings.getState().setPhase(p);
  }, []);

  if (!hydrated || !profile) return <div className="min-h-dvh bg-white" />;

  return (
    <div className="min-h-dvh bg-white">
      <Sidebar />
      <div className="lg:pl-[266px]">{children}</div>
      <CallNotification />
      <ToastHost />
    </div>
  );
}

/** "Any page" notification for the next call (C51 / C51b). The Bookings page shows the same state inline instead. */
function CallNotification() {
  const path = usePathname();
  const { phase, dismissed, dismiss, upcoming } = useBookings();
  const next = upcoming.find((u) => u.today);
  if (!next || phase === "later" || dismissed === phase || path.startsWith("/bookings")) return null;

  const first = next.fan.name.split(" ")[0];
  const live = phase === "live";
  const meta = `${next.fan.name} · ${next.kind === "video" ? "Video" : "Voice"} · ${next.minutes} min`;

  return (
    <div
      role="alertdialog"
      aria-labelledby="call-note-title"
      className="fixed top-6 right-6 left-6 z-40 animate-pop-in rounded-2xl border border-line bg-white p-4 shadow-[0_12px_32px_rgb(0_0_0/0.1)] sm:left-auto sm:w-[360px]"
    >
      <div className="flex gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-full bg-soft text-[15px] leading-5 font-semibold text-heading">
          {first[0]}
        </span>
        <div className="flex min-w-0 flex-1 flex-col gap-[3px]">
          <span className="flex items-center gap-1.5 text-[11px] leading-[14px] font-semibold tracking-[0.04em]">
            {live ? (
              <>
                <span className="size-2 rounded-full bg-[#d94848]" />
                <span className="text-[#be2828]">LIVE NOW</span>
              </>
            ) : (
              <span className="text-body">STARTS IN 10 MIN</span>
            )}
          </span>
          <p id="call-note-title" className="text-[15px] leading-5 font-semibold text-ink">
            {live ? `${first} is waiting — your call has started` : `Your call with ${first} is coming up`}
          </p>
          <span className="text-xs leading-4 text-body">{meta}</span>
        </div>
        <button type="button" onClick={dismiss} aria-label="Dismiss" className="-mt-1 -mr-1 grid size-6 place-items-center self-start text-faint hover:text-ink">
          <X size={13} weight="bold" />
        </button>
      </div>
      <div className="mt-3 flex gap-2">
        <button
          type="button"
          onClick={() => {
            dismiss();
            if (!live) {
              toast({ text: "We’ll remind you again in 5 minutes", tone: "ink" });
              setTimeout(() => useBookings.getState().setPhase("soon"), 5 * 60 * 1000);
            }
          }}
          className="h-[35px] flex-1 rounded-[10px] border border-line bg-white text-[13px] leading-[17px] font-semibold text-ink hover:bg-[#fafafb]"
        >
          {live ? "Dismiss" : "Remind me in 5 min"}
        </button>
        <button
          type="button"
          onClick={() => {
            dismiss();
            joinCall(first, live);
          }}
          className={`flex h-[33px] flex-1 items-center justify-center gap-2 rounded-[10px] text-[13px] leading-[17px] font-semibold text-white ${live ? "bg-[#d94848] hover:bg-[#c73e3e]" : "bg-ink hover:bg-[#2a2930]"}`}
        >
          <VideoCamera size={14} />
          {live ? "Join now" : "Open lobby"}
        </button>
      </div>
    </div>
  );
}

export function joinCall(first: string, live: boolean) {
  toast({ text: live ? `Joining your call with ${first}…` : `Opening the lobby — check your camera and mic`, tone: "ink" }, 3500);
}
