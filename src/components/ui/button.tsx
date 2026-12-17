"use client";

import { forwardRef, type ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "outline" | "danger" | "brand" | "muted" | "ghost";
type Size = "auth" | "sm" | "md";

const variants: Record<Variant, string> = {
  primary: "bg-ink text-white hover:bg-[#2a2930] disabled:bg-disabled disabled:text-disabled-text",
  brand: "bg-brand text-white hover:bg-[#4c22f0] disabled:bg-disabled disabled:text-disabled-text",
  muted: "bg-[#8a8a94] text-white",
  outline: "border border-line bg-white text-ink hover:bg-[#fafafb] disabled:text-disabled-text",
  danger: "bg-danger text-white hover:bg-[#d93f44]",
  ghost: "text-body hover:text-ink",
};

const sizes: Record<Size, string> = {
  // 48px auth buttons: Geist 16/24 semibold, r8
  auth: "h-12 w-full rounded-lg px-6 text-base leading-6 font-semibold",
  // dashboard buttons: Geist 13/17 semibold, r10, 8x14 padding
  sm: "h-[35px] rounded-[10px] px-3.5 text-[13px] leading-[17px] font-semibold",
  md: "h-10 rounded-[10px] px-4 text-sm leading-[18px] font-semibold",
};

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "primary", size = "auth", loading, className, children, disabled, ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(
        "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap transition-colors disabled:cursor-not-allowed",
        variants[variant],
        sizes[size],
        loading && "disabled:bg-ink disabled:text-white",
        className,
      )}
      {...props}
    >
      {loading ? <Spinner /> : null}
      {children}
    </button>
  );
});

export function Spinner({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("inline-block size-4 animate-spin rounded-full border-2 border-current border-r-transparent", className)}
    />
  );
}
