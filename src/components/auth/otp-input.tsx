"use client";

import { useEffect, useRef, type ClipboardEvent, type KeyboardEvent } from "react";
import { cn } from "@/lib/cn";

const LENGTH = 6;

/** Six 56px boxes. Supports typing, backspace across boxes, arrow keys and pasting the whole code. */
export function OtpInput({
  value,
  onChange,
  onComplete,
  invalid,
}: {
  value: string;
  onChange: (v: string) => void;
  onComplete?: (v: string) => void;
  invalid?: boolean;
}) {
  const refs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => refs.current[0]?.focus(), []);

  const setAt = (i: number, digit: string) => {
    const chars = value.padEnd(LENGTH, " ").split("");
    chars[i] = digit || " ";
    const next = chars.join("").replace(/\s+$/, "");
    onChange(next);
    if (next.replace(/\s/g, "").length === LENGTH) onComplete?.(next);
  };

  const onKey = (i: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace") {
      e.preventDefault();
      if (value[i] && value[i] !== " ") setAt(i, "");
      else if (i > 0) {
        setAt(i - 1, "");
        refs.current[i - 1]?.focus();
      }
    } else if (e.key === "ArrowLeft" && i > 0) refs.current[i - 1]?.focus();
    else if (e.key === "ArrowRight" && i < LENGTH - 1) refs.current[i + 1]?.focus();
  };

  const onPaste = (e: ClipboardEvent<HTMLInputElement>) => {
    const digits = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, LENGTH);
    if (!digits) return;
    e.preventDefault();
    onChange(digits);
    refs.current[Math.min(digits.length, LENGTH - 1)]?.focus();
    if (digits.length === LENGTH) onComplete?.(digits);
  };

  return (
    <div className={cn("flex justify-between gap-2", invalid && "animate-shake")} role="group" aria-label="Verification code">
      {Array.from({ length: LENGTH }, (_, i) => {
        const ch = value[i] && value[i] !== " " ? value[i] : "";
        return (
          <input
            key={i}
            ref={(el) => {
              refs.current[i] = el;
            }}
            aria-label={`Digit ${i + 1}`}
            inputMode="numeric"
            autoComplete={i === 0 ? "one-time-code" : "off"}
            maxLength={1}
            value={ch}
            onPaste={onPaste}
            onKeyDown={(e) => onKey(i, e)}
            onFocus={(e) => e.target.select()}
            onChange={(e) => {
              const d = e.target.value.replace(/\D/g, "").slice(-1);
              if (!d) return;
              setAt(i, d);
              if (i < LENGTH - 1) refs.current[i + 1]?.focus();
            }}
            className={cn(
              "aspect-square w-full max-w-14 min-w-0 rounded-lg border bg-white text-center font-inter text-xl leading-6 font-medium outline-none transition-colors",
              invalid ? "border-error text-error shadow-[inset_0_0_0_0.5px_#db332e]" : "border-line text-[#17171c] focus:border-[#b9b6c0]",
            )}
          />
        );
      })}
    </div>
  );
}
