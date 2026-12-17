"use client";

import type { ReactNode } from "react";
import { Landing } from "@/components/landing";
import { cn } from "@/lib/cn";

/**
 * The landing page, frosted, with a centred card on top.
 * Figma uses two frostings: a light one on the first sign-in screen
 * (white 80% + 4px blur) and a heavier one everywhere after (white 50% + 18.6px blur).
 */
export function AuthBackdrop({
  children,
  frost = "heavy",
  top,
  onDismiss,
}: {
  children: ReactNode;
  frost?: "light" | "heavy";
  /** Card's top offset inside the 1440×960 Figma frame; the frame itself is centred in the viewport. */
  top: number;
  onDismiss?: () => void;
}) {
  return (
    <div className="relative min-h-dvh">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <Landing inert />
      </div>
      <div
        className={cn(
          "fixed inset-0 transition-[backdrop-filter,background-color] duration-300",
          frost === "light" ? "bg-white/80 backdrop-blur-[4px]" : "bg-white/50 backdrop-blur-[18.6px]",
        )}
        onClick={onDismiss}
        aria-hidden
      />
      <div
        className="pointer-events-none relative z-10 flex min-h-dvh items-start justify-center px-4 pb-10"
        style={{ paddingTop: `max(24px, calc((100dvh - 960px) / 2 + ${top}px))` }}
      >
        <div className="pointer-events-auto flex w-full max-w-[560px] justify-center">{children}</div>
      </div>
    </div>
  );
}
