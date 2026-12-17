"use client";

import {
  BookOpen,
  CalendarBlank,
  CaretDown,
  CaretRight,
  CaretUp,
  ChartBar,
  ChatCircleDots,
  Handshake,
  House,
  Images,
  Lightning,
  List,
  SignOut,
  Wallet,
  X,
  type Icon,
} from "@phosphor-icons/react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { cn } from "@/lib/cn";
import { useBookings, type CallPhase } from "@/lib/bookings";
import { displayName, initials, useSession } from "@/lib/session";
import { useUi } from "@/lib/ui";

type Item = { href: string; label: string; icon: Icon; badge?: number };

export const NAV: { title: string; items: Item[] }[] = [
  {
    title: "OVERVIEW",
    items: [
      { href: "/home", label: "Home", icon: House },
      { href: "/bookings", label: "Bookings", icon: CalendarBlank },
      { href: "/messages", label: "Messages", icon: ChatCircleDots },
      { href: "/analytics", label: "Analytics", icon: ChartBar },
    ],
  },
  {
    title: "MAIN",
    items: [
      { href: "/brands", label: "Brands & Work", icon: Handshake, badge: 3 },
      { href: "/dm-automation", label: "DM Automation", icon: Lightning },
      { href: "/scheduling", label: "Scheduling Posts", icon: Images },
    ],
  },
  {
    title: "MORE",
    items: [
      { href: "/wallet", label: "Wallet & Earnings", icon: Wallet },
      { href: "/learn", label: "Learn & Earn ", icon: BookOpen },
    ],
  },
];

/** Link that lets a page with unsaved changes intercept navigation. */
export function GuardedLink({ href, className, children, onNavigate, ...rest }: Parameters<typeof Link>[0] & { onNavigate?: () => void }) {
  return (
    <Link
      href={href}
      className={className}
      onClick={(e: MouseEvent<HTMLAnchorElement>) => {
        const guard = useUi.getState().guard;
        if (guard && guard(String(href))) e.preventDefault();
        else onNavigate?.();
      }}
      {...rest}
    >
      {children}
    </Link>
  );
}

function Avatar({ text, className }: { text: string; className?: string }) {
  return (
    <span
      className={cn(
        "grid size-8 shrink-0 place-items-center rounded-full bg-[#2b2b2b] font-manrope text-[13px] leading-none font-medium text-white",
        className,
      )}
    >
      {text}
    </span>
  );
}

function SidebarBody({ onNavigate }: { onNavigate?: () => void }) {
  const path = usePathname();
  const { profile, email, phone } = useSession();
  const name = displayName(profile);
  const username = profile?.username || "aanya";
  const site = initials(profile ? `${profile.firstName} ${profile.lastName}` : "Aanya Kapoor");

  return (
    <div className="flex h-full flex-col gap-5 px-5 py-6">
      <div className="flex items-center gap-2">
        <span className="size-6 rounded-md bg-ink" />
        <span className="text-base leading-6 font-semibold text-heading">Creators.app</span>
      </div>

      <div className="flex flex-col gap-2">
        <span className="pt-1 pb-1.5 text-xs leading-4 text-subtle">YOUR WEBSITE</span>
        <a
          href="/onboarding/website"
          target="_blank"
          rel="noreferrer"
          className="flex h-14 items-center gap-2.5 rounded-xl border border-line bg-white px-3 transition-colors hover:border-[#d0ced6]"
        >
          <Avatar text={site} />
          <span className="min-w-0 flex-1 truncate font-manrope text-[13px] leading-[18px] font-medium text-heading">
            creators.app/{username}
          </span>
          <CaretRight size={16} className="shrink-0 text-heading" />
        </a>
      </div>

      <nav className="flex flex-col gap-5" aria-label="Main">
        {NAV.map((group) => (
          <div key={group.title} className="flex flex-col gap-0.5">
            <span className="pt-1 pb-1.5 pl-2.5 text-xs leading-4 text-subtle">{group.title}</span>
            {group.items.map((item) => {
              const active = path === item.href || path.startsWith(`${item.href}/`);
              const I = item.icon;
              return (
                <GuardedLink
                  key={item.href}
                  href={item.href}
                  onNavigate={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-2.5 rounded-lg px-2.5 py-[9px] text-base leading-6 text-heading transition-colors",
                    active ? "border border-line bg-white px-[11px] py-[9px]" : "hover:bg-[#eceef3]",
                  )}
                >
                  <I size={16} className="shrink-0" />
                  <span className="flex-1 whitespace-pre">{item.label}</span>
                  {item.badge ? (
                    <span className="grid size-[18px] place-items-center rounded-full bg-danger text-[11px] leading-none font-medium text-white">
                      {item.badge}
                    </span>
                  ) : null}
                </GuardedLink>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="mt-auto pt-5">
        <AccountMenu name={name} email={email ?? phone ?? "karinadang.design@gmail.com"} />
      </div>
    </div>
  );
}

const PHASES: { id: CallPhase; label: string }[] = [
  { id: "later", label: "In 2h 15m" },
  { id: "soon", label: "In 8 minutes" },
  { id: "live", label: "Started" },
];

function AccountMenu({ name, email }: { name: string; email: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const signOut = useSession((s) => s.signOut);
  const { phase, setPhase } = useBookings();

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
      {open ? (
        <div role="menu" className="absolute inset-x-0 bottom-full mb-2 animate-pop-in rounded-xl border border-line bg-white p-1.5 shadow-pop">
          <p className="px-2.5 pt-1.5 pb-1 text-[11px] leading-[14px] font-semibold tracking-[0.04em] text-body">DEMO · KABIR’S CALL STARTS</p>
          {PHASES.map((p) => (
            <button
              key={p.id}
              type="button"
              role="menuitemradio"
              aria-checked={phase === p.id}
              onClick={() => {
                setPhase(p.id);
                setOpen(false);
              }}
              className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-[13px] leading-[17px] font-medium text-heading hover:bg-soft"
            >
              {p.label}
              {phase === p.id ? <span className="size-1.5 rounded-full bg-ink" /> : null}
            </button>
          ))}
          <div className="my-1 h-px bg-line" />
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              signOut();
              router.push("/");
            }}
            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[13px] leading-[17px] font-medium text-heading hover:bg-soft"
          >
            <SignOut size={14} /> Sign out
          </button>
        </div>
      ) : null}
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="flex h-[63px] w-full items-center gap-3 rounded-xl border border-line bg-white px-2.5 text-left transition-colors hover:border-[#d0ced6]"
      >
        <Avatar text={initials(name)} />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate font-manrope text-sm leading-6 font-semibold text-heading">{name}</span>
          <span className="truncate font-manrope text-[11px] leading-4 text-subtle">{email}</span>
        </span>
        <span className="flex flex-col gap-px text-heading">
          <CaretUp size={16} />
          <CaretDown size={16} />
        </span>
      </button>
    </div>
  );
}

/** 266px sidebar on desktop; a top bar with a drawer below 1024px. */
export function Sidebar() {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  const [shownPath, setShownPath] = useState(path);
  if (path !== shownPath) {
    setShownPath(path);
    setOpen(false);
  }

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[266px] overflow-y-auto border border-black/20 bg-soft lg:block">
        <SidebarBody />
      </aside>

      <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-line bg-soft px-4 lg:hidden">
        <button type="button" onClick={() => setOpen(true)} aria-label="Open menu" className="grid size-9 place-items-center rounded-lg hover:bg-[#eceef3]">
          <List size={20} />
        </button>
        <span className="size-6 rounded-md bg-ink" />
        <span className="text-base leading-6 font-semibold text-heading">Creators.app</span>
      </header>

      {open ? (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 animate-fade-in bg-[#18171d]/30" onClick={() => setOpen(false)} aria-hidden />
          <aside className="absolute inset-y-0 left-0 w-[266px] animate-slide-in-left overflow-y-auto bg-soft shadow-pop">
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close menu"
              className="absolute top-5 right-4 grid size-8 place-items-center rounded-lg hover:bg-[#eceef3]"
            >
              <X size={16} />
            </button>
            <SidebarBody onNavigate={() => setOpen(false)} />
          </aside>
        </div>
      ) : null}
    </>
  );
}
