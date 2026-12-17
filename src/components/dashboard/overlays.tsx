"use client";

import { Check } from "@phosphor-icons/react";
import { useEffect, useRef, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { useUi } from "@/lib/ui";

/** Centered dialog on a dark scrim (Figma: #18171d at 45%). Esc and scrim click close it. */
export function Modal({
  open,
  onClose,
  labelledBy,
  className,
  top,
  children,
}: {
  open: boolean;
  onClose: () => void;
  labelledBy: string;
  className?: string;
  /** Distance from the top of a 1024px-high frame, to match the design's placement. */
  top?: number;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    // Focus the first control inside the dialog.
    requestAnimationFrame(() => {
      const root = ref.current;
      (root?.querySelector<HTMLElement>("[data-autofocus]") ?? root?.querySelector<HTMLElement>("button, input, textarea"))?.focus();
    });
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      prev?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="fixed inset-0 animate-fade-in bg-[#18171d]/45" onClick={onClose} aria-hidden />
      <div
        className="relative flex min-h-full items-start justify-center px-4 py-6"
        style={top !== undefined ? { paddingTop: `max(24px, calc((100dvh - 1024px) / 2 + ${top}px))` } : { alignItems: "center" }}
      >
        <div
          ref={ref}
          role="dialog"
          aria-modal="true"
          aria-labelledby={labelledBy}
          className={cn("relative w-full animate-pop-in bg-white shadow-[0_8px_24px_rgb(0_0_0/0.2)]", className)}
        >
          {children}
        </div>
      </div>
    </div>
  );
}

const tones = { success: "bg-success-bg", positive: "bg-[#1a9e58]", ink: "bg-ink" };

/** Bottom-centred toast (Figma: 41px high, r12, 12/16 padding, check icon, optional underlined action). */
export function ToastHost() {
  const toast = useUi((s) => s.toast);
  const hide = useUi((s) => s.hideToast);
  if (!toast) return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-8 z-[60] flex justify-center px-4">
      <div
        key={toast.id}
        role="status"
        aria-live="polite"
        className={cn(
          "pointer-events-auto flex animate-toast-in items-center gap-3 rounded-xl px-4 py-3 text-[13px] leading-[17px] font-medium text-white shadow-[0_8px_24px_rgb(0_0_0/0.2)]",
          tones[toast.tone ?? "success"],
        )}
      >
        <Check size={16} weight="bold" className="shrink-0" />
        <span>{toast.text}</span>
        {toast.action ? (
          <button
            type="button"
            onClick={() => {
              toast.action!.run();
              hide();
            }}
            className="font-bold underline underline-offset-2"
          >
            {toast.action.label}
          </button>
        ) : null}
      </div>
    </div>
  );
}
