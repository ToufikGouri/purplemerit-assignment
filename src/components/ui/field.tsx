"use client";

import { Eye, EyeSlash, Warning } from "@phosphor-icons/react";
import { forwardRef, useId, useState, type InputHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/cn";

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  invalid?: boolean;
  /** Figma uses a 1.5px red stroke on some error states and 1px on others. */
  errorWeight?: 1 | 1.5;
  trailing?: ReactNode;
  font?: "geist" | "inter";
};

/** The 56px text field used across the auth and onboarding screens. */
export const TextField = forwardRef<HTMLInputElement, TextFieldProps>(function TextField(
  { invalid, errorWeight = 1, trailing, className, font = "geist", ...props },
  ref,
) {
  return (
    <div
      className={cn(
        "flex h-14 w-full items-center rounded-lg border bg-white px-4 transition-colors",
        invalid ? "border-error" : "border-line focus-within:border-[#b9b6c0]",
        className,
      )}
      style={invalid && errorWeight === 1.5 ? { boxShadow: "inset 0 0 0 0.5px #db332e" } : undefined}
    >
      <input
        ref={ref}
        aria-invalid={invalid || undefined}
        className={cn(
          "h-full w-full min-w-0 bg-transparent text-base leading-6 text-heading outline-none placeholder:text-subtle",
          font === "inter" && "font-inter",
        )}
        {...props}
      />
      {trailing}
    </div>
  );
});

export function PasswordField(props: Omit<TextFieldProps, "type" | "trailing">) {
  const [visible, setVisible] = useState(false);
  return (
    <TextField
      {...props}
      type={visible ? "text" : "password"}
      trailing={
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={visible ? "Hide password" : "Show password"}
          className="ml-3 grid size-5 shrink-0 place-items-center text-heading"
        >
          {visible ? <EyeSlash size={20} /> : <Eye size={20} />}
        </button>
      }
    />
  );
}

/** Red helper line under a field: warning icon + Inter 12px message. */
export function FieldError({
  children,
  id,
  tone = "error",
  iconSize = 14,
  className,
}: {
  children: ReactNode;
  id?: string;
  tone?: "error" | "deep";
  iconSize?: number;
  className?: string;
}) {
  return (
    <p
      id={id}
      role="alert"
      className={cn(
        "flex items-center gap-1.5 font-inter text-xs leading-[14.5px]",
        tone === "deep" ? "text-error-deep" : "text-error",
        className,
      )}
    >
      <Warning size={iconSize} className={cn("shrink-0", tone === "deep" ? "text-error" : "text-heading")} />
      <span>{children}</span>
    </p>
  );
}

/** Labelled field used on the profile card (Inter 13px label, 6px gap). */
export function LabeledField({ label, children }: { label: string; children: (id: string) => ReactNode }) {
  const id = useId();
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
      <label htmlFor={id} className="font-inter text-[13px] leading-4 font-medium text-body">
        {label}
      </label>
      {children(id)}
    </div>
  );
}
