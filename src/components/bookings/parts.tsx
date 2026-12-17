"use client";

import { Clock, Phone, VideoCamera } from "@phosphor-icons/react";
import Image from "next/image";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { CallKind, Fan } from "@/lib/bookings";

export function KindIcon({ kind, size = 12, className }: { kind: CallKind; size?: number; className?: string }) {
  const I = kind === "video" ? VideoCamera : Phone;
  return <I size={size} className={className} />;
}

export function FanAvatar({ fan, size = 24 }: { fan: Fan; size?: number }) {
  return <Image src={fan.avatar} alt="" width={size} height={size} className="shrink-0 rounded-full" style={{ width: size, height: size }} />;
}

/** Small rounded chip (Figma "Chip": 22px, 4/10 padding, 11px medium). */
export function Chip({ children, className, icon }: { children: ReactNode; className?: string; icon?: ReactNode }) {
  return (
    <span className={cn("inline-flex h-[22px] shrink-0 items-center gap-1.5 rounded-full px-2.5 text-[11px] leading-[14px] font-medium", className)}>
      {icon}
      {children}
    </span>
  );
}

export function RespondChip({ inHours }: { inHours: string }) {
  return (
    <Chip className="bg-warn-bg text-warn" icon={<Clock size={11} />}>
      Respond in {inHours}
    </Chip>
  );
}

/** Uppercase section label with a count bubble. */
export function SectionHead({ label, count, aside }: { label: string; count: number; aside?: ReactNode }) {
  return (
    <div className="flex min-h-[18px] flex-wrap items-center gap-2">
      <h2 className="text-[11px] leading-[14px] font-semibold tracking-[0.6px] text-body">{label}</h2>
      <span className="grid h-[18px] min-w-[22px] place-items-center rounded-full bg-soft px-[7px] text-[11px] leading-[14px] font-semibold text-heading">
        {count}
      </span>
      {aside ? <span className="ml-auto text-xs leading-4 text-faint">{aside}</span> : null}
    </div>
  );
}

const btn = "inline-flex shrink-0 items-center justify-center gap-2 rounded-[10px] font-semibold transition-colors disabled:cursor-not-allowed";

/** Dashboard buttons: sm = 13px (35/33h), md = 14px (42/40h). Outline buttons are 2px taller because of the border. */
export function DButton({
  variant = "ink",
  size = "sm",
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "ink" | "outline" | "danger" | "danger-outline" | "white" | "dark"; size?: "sm" | "md" }) {
  const v = {
    ink: "bg-ink text-white hover:bg-[#2a2930]",
    outline: "border border-line bg-white text-ink hover:bg-[#fafafb]",
    danger: "bg-[#d94848] text-white hover:bg-[#c73e3e]",
    "danger-outline": "border border-[#d94848] bg-white text-[#d94848] hover:bg-[#fff6f6]",
    white: "bg-white text-ink hover:bg-[#f1f0f3]",
    dark: "bg-dark-2 text-on-dark",
  }[variant];
  const bordered = variant === "outline" || variant === "danger-outline";
  const s =
    size === "sm"
      ? cn("px-3.5 text-[13px] leading-[17px]", bordered ? "h-[35px]" : "h-[33px]")
      : cn("px-[18px] text-sm leading-[18px]", bordered ? "h-[42px]" : "h-10");
  return <button type="button" className={cn(btn, v, s, className)} {...props} />;
}
