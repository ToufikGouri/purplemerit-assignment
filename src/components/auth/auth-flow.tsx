"use client";

import { ArrowLeft, DeviceMobile, Envelope } from "@phosphor-icons/react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { FieldError, PasswordField, TextField } from "@/components/ui/field";
import { OtpInput } from "@/components/auth/otp-input";
import { AuthBackdrop } from "@/components/auth/backdrop";
import { authApi } from "@/lib/api";
import { cn } from "@/lib/cn";
import { DEMO_PROFILE, useSession } from "@/lib/session";
import { useBookings } from "@/lib/bookings";

type Step =
  | { name: "start"; mode: "email" | "phone" }
  | { name: "password" }
  | { name: "create" }
  | { name: "reset" }
  | { name: "inbox" }
  | { name: "otp" };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function AuthFlow() {
  const router = useRouter();
  const signIn = useSession((s) => s.signIn);
  const [step, setStep] = useState<Step>({ name: "start", mode: "email" });
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  const finish = (who: { email?: string; phone?: string }, existing: boolean) => {
    // The demo account already finished onboarding; everyone else completes a profile first.
    signIn(who, existing ? DEMO_PROFILE : null);
    // The demo account already has bookings set up; new creators start from the bookings intro.
    useBookings.getState().reset(existing);
    router.push(existing ? "/bookings" : "/onboarding/profile");
  };

  const close = () => router.push("/");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && router.push("/");
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [router]);

  let card: ReactNode;
  switch (step.name) {
    case "start":
      card = (
        <StartStep
          mode={step.mode}
          email={email}
          phone={phone}
          onEmail={setEmail}
          onPhone={setPhone}
          onMode={(mode) => setStep({ name: "start", mode })}
          onEmailNext={(exists) => setStep(exists ? { name: "password" } : { name: "create" })}
          onPhoneNext={() => setStep({ name: "otp" })}
          onSocial={(provider) => finish({ email: `${provider}.user@example.com` }, false)}
        />
      );
      break;
    case "password":
      card = (
        <PasswordStep
          email={email}
          onBack={() => setStep({ name: "start", mode: "email" })}
          onForgot={() => setStep({ name: "reset" })}
          onDone={() => finish({ email }, true)}
        />
      );
      break;
    case "create":
      card = (
        <CreateStep email={email} onBack={() => setStep({ name: "start", mode: "email" })} onDone={() => finish({ email }, false)} />
      );
      break;
    case "reset":
      card = <ResetStep email={email} onBack={() => setStep({ name: "password" })} onSent={() => setStep({ name: "inbox" })} />;
      break;
    case "inbox":
      card = <InboxStep email={email} onBack={() => setStep({ name: "reset" })} onLogin={() => setStep({ name: "password" })} />;
      break;
    case "otp":
      card = <OtpStep phone={phone} onBack={() => setStep({ name: "start", mode: "phone" })} onDone={() => finish({ phone }, false)} />;
      break;
  }

  return (
    <AuthBackdrop frost={step.name === "start" ? "light" : "heavy"} top={cardTop(step)} onDismiss={close}>
      <div key={step.name === "start" ? `start-${step.mode}` : step.name} className="w-full animate-pop-in">
        {card}
      </div>
    </AuthBackdrop>
  );
}

/** Card top offsets measured from the Figma frames. */
function cardTop(step: Step) {
  switch (step.name) {
    case "start":
      return step.mode === "email" ? 174 : 262;
    case "create":
      return 267;
    case "otp":
      return 287;
    default:
      return 251;
  }
}

/* ---------------------------------------------------------------- shells */

function Card({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      className={cn("w-full overflow-hidden rounded-3xl border border-line bg-white shadow-card", className)}
    >
      {children}
    </div>
  );
}

/** Cards after the first screen: 48px padding, 24px gap, back arrow on top. */
function StepCard({ onBack, children, onSubmit }: { onBack: () => void; children: ReactNode; onSubmit: (e: FormEvent) => void }) {
  return (
    <Card>
      <form onSubmit={onSubmit} noValidate className="flex flex-col gap-6 p-8 sm:p-12">
        <button type="button" onClick={onBack} aria-label="Back" className="-m-1 w-fit p-1 text-body hover:text-ink">
          <ArrowLeft size={16} />
        </button>
        {children}
      </form>
    </Card>
  );
}

function Heading({ title, sub, align = "left" }: { title: string; sub: ReactNode; align?: "left" | "center" }) {
  return (
    <div className={cn("flex flex-col gap-1", align === "center" && "text-center")}>
      {align === "center" ? (
        <h1 className="text-xl leading-7 font-semibold text-heading">{title}</h1>
      ) : (
        <h1 className="text-lg leading-7 font-medium text-heading">{title}</h1>
      )}
      <p className="text-base leading-6 text-body">{sub}</p>
    </div>
  );
}

function EmailChip({ email, onEdit }: { email: string; onEdit: () => void }) {
  return (
    <div className="flex h-14 items-center justify-between gap-4 rounded-lg bg-chip px-4">
      <span className="truncate text-base leading-6 text-heading">{email}</span>
      <button type="button" onClick={onEdit} className="text-base leading-6 font-semibold text-ink hover:underline">
        Edit
      </button>
    </div>
  );
}

/* ---------------------------------------------------------------- 3a */

function StartStep(props: {
  mode: "email" | "phone";
  email: string;
  phone: string;
  onEmail: (v: string) => void;
  onPhone: (v: string) => void;
  onMode: (m: "email" | "phone") => void;
  onEmailNext: (exists: boolean) => void;
  onPhoneNext: () => void;
  onSocial: (provider: "google" | "apple") => void;
}) {
  const { mode } = props;
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const value = mode === "email" ? props.email : props.phone;

  useEffect(() => inputRef.current?.focus(), [mode]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (mode === "email") {
      if (!EMAIL_RE.test(props.email.trim())) return setError("Please enter a valid email address.");
      setLoading(true);
      const res = await authApi<{ exists: boolean }>("lookup", { email: props.email.trim() });
      setLoading(false);
      if (!res.ok) return setError(res.error);
      props.onEmail(props.email.trim().toLowerCase());
      props.onEmailNext(res.exists);
    } else {
      setLoading(true);
      const res = await authApi("otp-send", { phone: props.phone });
      setLoading(false);
      if (!res.ok) return setError(res.error);
      props.onPhoneNext();
    }
  };

  return (
    <Card>
      <form onSubmit={submit} noValidate className="flex flex-col items-center gap-6 px-8 pt-10 pb-8 sm:px-12 sm:pt-[49px]">
        <Image src="/images/brand-mark.png" alt="Creators.app" width={72} height={72} className="size-[72px] rounded-full" priority />
        <Heading align="center" title="Welcome to Creators.app" sub="Please sign in or sign up below." />

        <div className="flex w-full items-center justify-between">
          <label htmlFor="auth-id" className="text-base leading-6 font-semibold text-heading">
            {mode === "email" ? "Email" : "Mobile number"}
          </label>
          <button
            type="button"
            onClick={() => {
              setError(null);
              props.onMode(mode === "email" ? "phone" : "email");
            }}
            className="flex items-center gap-1.5 text-base leading-6 font-semibold text-body hover:text-ink"
          >
            {mode === "email" ? <DeviceMobile size={16} className="text-heading" /> : <Envelope size={16} className="text-heading" />}
            {mode === "email" ? "Use Mobile Number" : "Use Email"}
          </button>
        </div>

        <div className="flex w-full flex-col gap-6">
          <TextField
            ref={inputRef}
            id="auth-id"
            type={mode === "email" ? "email" : "tel"}
            inputMode={mode === "email" ? "email" : "tel"}
            autoComplete={mode === "email" ? "email" : "tel"}
            placeholder={mode === "email" ? "you@email.com" : "+91 00000 00000"}
            value={value}
            invalid={Boolean(error)}
            aria-describedby={error ? "auth-id-error" : undefined}
            onChange={(e) => {
              setError(null);
              if (mode === "email") props.onEmail(e.target.value);
              else props.onPhone(formatPhone(e.target.value));
            }}
          />
          {error ? <FieldError id="auth-id-error">{error}</FieldError> : null}
          <Button type="submit" disabled={!value.trim()} loading={loading}>
            {mode === "email" ? "Continue with Email" : "Send Code"}
          </Button>
        </div>
      </form>

      {mode === "email" ? (
        <>
          <div className="h-px bg-divider" />
          <div className="flex flex-col gap-3 px-8 pt-8 pb-10 sm:px-12 sm:pb-12">
            <SocialButton icon="/icons/google.svg" onClick={() => props.onSocial("google")}>
              Sign in with Google
            </SocialButton>
            <SocialButton icon="/icons/apple.svg" onClick={() => props.onSocial("apple")}>
              Sign in with Apple
            </SocialButton>
          </div>
        </>
      ) : null}
    </Card>
  );
}

function SocialButton({ icon, children, onClick }: { icon: string; children: ReactNode; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-[42px] w-full items-center justify-center gap-2.5 rounded-xl border border-line bg-social px-6 text-base leading-6 font-semibold text-heading transition-colors hover:bg-[#f3f2ef]"
    >
      <Image src={icon} alt="" width={20} height={20} className="size-5" />
      {children}
    </button>
  );
}

/** Formats Indian numbers as "+91 98765 43210" while typing. */
function formatPhone(raw: string) {
  let d = raw.replace(/\D/g, "");
  if (d.startsWith("91") && d.length > 10) d = d.slice(2);
  d = d.slice(0, 10);
  if (!d) return "";
  return `+91 ${d.slice(0, 5)}${d.length > 5 ? " " + d.slice(5) : ""}`;
}

/* ---------------------------------------------------------------- 3b */

function PasswordStep({ email, onBack, onForgot, onDone }: { email: string; onBack: () => void; onForgot: () => void; onDone: () => void }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const res = await authApi("login", { email, password });
    setLoading(false);
    if (!res.ok) return setError(res.error);
    onDone();
  };

  return (
    <StepCard onBack={onBack} onSubmit={submit}>
      <EmailChip email={email} onEdit={onBack} />
      <Heading title="Enter your password" sub="Welcome back! Enter your password to continue." />
      <div className="flex flex-col gap-2">
        <PasswordField
          autoFocus
          aria-label="Password"
          autoComplete="current-password"
          placeholder="Enter your password"
          value={password}
          invalid={Boolean(error)}
          errorWeight={1.5}
          onChange={(e) => {
            setPassword(e.target.value);
            setError(null);
          }}
        />
        {error ? <FieldError>{error}</FieldError> : null}
        <div className="flex justify-end">
          <button type="button" onClick={onForgot} className="text-base leading-6 font-semibold text-ink hover:underline">
            Forgot password?
          </button>
        </div>
      </div>
      <Button type="submit" disabled={!password} loading={loading}>
        Log In
      </Button>
    </StepCard>
  );
}

/* ---------------------------------------------------------------- 3c */

const isStrong = (pw: string) => pw.length >= 8 && /[a-z]/i.test(pw) && /\d/.test(pw) && /[^a-z0-9]/i.test(pw);

function CreateStep({ email, onBack, onDone }: { email: string; onBack: () => void; onDone: () => void }) {
  const [password, setPassword] = useState("");
  const [showError, setShowError] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const weak = !isStrong(password);
  const invalid = (showError && weak) || Boolean(serverError);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (weak) return setShowError(true);
    setLoading(true);
    const res = await authApi("signup", { email, password });
    setLoading(false);
    if (!res.ok) return setServerError(res.error);
    onDone();
  };

  return (
    <StepCard onBack={onBack} onSubmit={submit}>
      <EmailChip email={email} onEdit={onBack} />
      <Heading title="Create a password" sub="You're creating a new Creators.app account." />
      <div className="flex flex-col gap-3">
        <PasswordField
          autoFocus
          aria-label="Create a password"
          autoComplete="new-password"
          placeholder="Create a password"
          value={password}
          invalid={invalid}
          onBlur={() => password && setShowError(true)}
          onChange={(e) => {
            setPassword(e.target.value);
            setServerError(null);
          }}
        />
        {invalid ? (
          <FieldError>{serverError ?? "Password must be 8+ characters and include a letter, a number, and a symbol."}</FieldError>
        ) : (
          <p className="font-inter text-xs leading-[14.5px] text-subtle">Use 8+ characters with a mix of letters, numbers &amp; symbols.</p>
        )}
      </div>
      <Button type="submit" disabled={!password || invalid} loading={loading}>
        Create Account
      </Button>
    </StepCard>
  );
}

/* ---------------------------------------------------------------- recovery */

function ResetStep({ email, onBack, onSent }: { email: string; onBack: () => void; onSent: () => void }) {
  const [loading, setLoading] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setLoading(true);
    await authApi("reset", { email });
    setLoading(false);
    onSent();
  };
  return (
    <StepCard onBack={onBack} onSubmit={submit}>
      <EmailChip email={email} onEdit={onBack} />
      <Heading title="Reset your password" sub="We'll send a reset link to the email above." />
      <Button type="submit" loading={loading} autoFocus>
        Send Reset Link
      </Button>
    </StepCard>
  );
}

function InboxStep({ email, onBack, onLogin }: { email: string; onBack: () => void; onLogin: () => void }) {
  const [resent, setResent] = useState(false);
  return (
    <StepCard
      onBack={onBack}
      onSubmit={(e) => {
        e.preventDefault();
        onLogin();
      }}
    >
      <EmailChip email={email} onEdit={onBack} />
      <Heading title="Check your inbox" sub={`We've sent a password reset link to ${email}.`} />
      <Button type="submit" autoFocus>
        Back to Log In
      </Button>
      <p className="font-inter text-[13px] leading-4 text-subtle" aria-live="polite">
        {resent ? (
          "Link sent again. It can take a minute to arrive."
        ) : (
          <>
            Didn&apos;t get it?{" "}
            <button
              type="button"
              className="hover:text-ink hover:underline"
              onClick={async () => {
                await authApi("reset", { email });
                setResent(true);
              }}
            >
              Resend link
            </button>
          </>
        )}
      </p>
    </StepCard>
  );
}

/* ---------------------------------------------------------------- 3e */

function OtpStep({ phone, onBack, onDone }: { phone: string; onBack: () => void; onDone: () => void }) {
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [seconds, setSeconds] = useState(30);

  useEffect(() => {
    if (seconds <= 0) return;
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [seconds]);

  const verify = async (value = code) => {
    setLoading(true);
    const res = await authApi("otp-verify", { phone, code: value });
    setLoading(false);
    if (!res.ok) return setError(res.error);
    onDone();
  };

  return (
    <StepCard
      onBack={onBack}
      onSubmit={(e) => {
        e.preventDefault();
        verify();
      }}
    >
      <Heading title="Enter verification code" sub={`We sent a 6-digit code to ${phone || "+91 98765 43210"}.`} />
      <OtpInput
        value={code}
        invalid={Boolean(error)}
        onChange={(v) => {
          setCode(v);
          setError(null);
        }}
        onComplete={(v) => verify(v)}
      />
      {error ? <FieldError>{error}</FieldError> : null}
      <p className="flex justify-center gap-1 text-xs leading-4" aria-live="polite">
        <span className="text-body">Didn&apos;t get a code?</span>
        {seconds > 0 ? (
          <span className="text-heading">Resend in 00:{String(seconds).padStart(2, "0")}</span>
        ) : (
          <button
            type="button"
            className="font-medium text-heading hover:underline"
            onClick={async () => {
              await authApi("otp-send", { phone });
              setSeconds(30);
              setCode("");
              setError(null);
            }}
          >
            Resend code
          </button>
        )}
      </p>
      <Button type="submit" disabled={code.length < 6} loading={loading}>
        Verify
      </Button>
    </StepCard>
  );
}
