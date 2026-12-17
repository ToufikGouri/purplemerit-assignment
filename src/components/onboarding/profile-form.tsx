"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { AuthBackdrop } from "@/components/auth/backdrop";
import { CropModal } from "@/components/onboarding/crop-modal";
import { Button } from "@/components/ui/button";
import { FieldError, LabeledField, TextField } from "@/components/ui/field";
import { authApi } from "@/lib/api";
import { cn } from "@/lib/cn";
import { useSession } from "@/lib/session";

const MAX_BYTES = 5 * 1024 * 1024;

export function ProfileForm() {
  const router = useRouter();
  const { hydrated, email, phone, profile, saveProfile } = useSession();
  const fileRef = useRef<HTMLInputElement>(null);

  const [first, setFirst] = useState("");
  const [last, setLast] = useState("");
  const [username, setUsername] = useState("");
  const [avatar, setAvatar] = useState<string | null>(null);
  const [cropSrc, setCropSrc] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [userError, setUserError] = useState<{ suggestions: string[] } | null>(null);
  const [loading, setLoading] = useState(false);

  // Not signed in? Back to the start of the flow.
  useEffect(() => {
    if (hydrated && !email && !phone) router.replace("/login");
  }, [hydrated, email, phone, router]);

  // Prefill if the user comes back to this step.
  useEffect(() => {
    if (!profile) return;
    // The persisted profile only arrives after hydration, so the prefill has to run here.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFirst(profile.firstName);
    setLast(profile.lastName);
    setUsername(profile.username);
    setAvatar(profile.avatar);
  }, [profile]);

  const filled = first.trim() && last.trim() && username.trim();

  const pickFile = (file: File | undefined) => {
    if (!file) return;
    if (!["image/png", "image/jpeg"].includes(file.type)) return setPhotoError("Please use a PNG or JPG image.");
    if (file.size > MAX_BYTES) return setPhotoError("This file is too large. Please use a PNG or JPG under 5MB.");
    setPhotoError(null);
    setCropSrc(URL.createObjectURL(file));
  };

  const checkUsername = async () => {
    const res = await authApi<{ available: boolean; reason?: string; suggestions: string[] }>("username", {
      username,
      firstName: first,
      lastName: last,
    });
    if (!res.ok) return false;
    if (!res.available) {
      setUserError({ suggestions: res.suggestions });
      return false;
    }
    return true;
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!filled) return;
    setLoading(true);
    const ok = await checkUsername();
    setLoading(false);
    if (!ok) return;
    if (!avatar) return setPhotoError("A profile photo is required");
    saveProfile({ firstName: first.trim(), lastName: last.trim(), username: username.trim().toLowerCase(), avatar });
    router.push("/onboarding/website");
  };

  // Button colours follow the Figma states: grey (incomplete), muted (photo error), black (ready, no photo yet), purple (all set).
  const variant = !filled ? "primary" : photoError ? "muted" : avatar && !userError ? "brand" : "primary";

  return (
    <AuthBackdrop top={222}>
      <form
        onSubmit={submit}
        noValidate
        className="flex w-full max-w-[440px] animate-pop-in flex-col items-center gap-6 rounded-2xl border border-line bg-white px-6 py-10 font-inter shadow-card-soft sm:px-10 sm:py-12"
      >
        <div className="flex flex-col items-center gap-6 text-center">
          <h1 className="text-[28px] leading-[34px] font-bold text-heading">Complete your profile</h1>
          <p className="text-sm leading-[17px] text-body">This is how fans will see you.</p>
        </div>

        <input
          ref={fileRef}
          type="file"
          accept="image/png,image/jpeg"
          className="sr-only"
          tabIndex={-1}
          aria-hidden
          onChange={(e) => {
            pickFile(e.target.files?.[0]);
            e.target.value = "";
          }}
        />

        {avatar ? (
          <div className="flex flex-col items-center gap-1.5">
            <button type="button" onClick={() => fileRef.current?.click()} className="grid size-[90px] place-items-center rounded-full">
              <Image src={avatar} alt="Your profile photo" width={85} height={85} unoptimized className="size-[85px] rounded-full object-cover" />
            </button>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="text-[13px] leading-4 font-medium text-body underline underline-offset-2 hover:text-ink"
            >
              Replace Photo
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            aria-label="Upload a profile photo"
            aria-describedby={photoError ? "photo-error" : undefined}
            className="relative size-[90px] shrink-0"
          >
            <span
              className={cn(
                "grid size-[90px] place-items-center rounded-full bg-[#d9d9d9] transition-colors hover:bg-[#d2d2d2]",
                photoError && "border-2 border-danger",
              )}
            >
              <Image src="/icons/user-01.svg" alt="" width={45} height={45} className="size-[45px]" />
            </span>
            <span className="absolute right-0 bottom-0 grid size-[22px] place-items-center rounded-full bg-heading text-sm leading-none font-bold text-white">
              +
            </span>
          </button>
        )}

        {photoError ? (
          <FieldError id="photo-error" tone="deep" iconSize={16} className="-my-0.5 justify-center text-center">
            {photoError}
          </FieldError>
        ) : null}

        <div className="flex w-full max-w-[358px] gap-3">
          <LabeledField label="First Name">
            {(id) => (
              <TextField id={id} font="inter" placeholder="First name" autoComplete="given-name" value={first} onChange={(e) => setFirst(e.target.value)} />
            )}
          </LabeledField>
          <LabeledField label="Last Name">
            {(id) => (
              <TextField id={id} font="inter" placeholder="Last name" autoComplete="family-name" value={last} onChange={(e) => setLast(e.target.value)} />
            )}
          </LabeledField>
        </div>

        <div className="flex w-full max-w-[358px] flex-col gap-1.5">
          <LabeledField label="Username">
            {(id) => (
              <TextField
                id={id}
                font="inter"
                placeholder="Choose a username"
                autoComplete="username"
                autoCapitalize="none"
                spellCheck={false}
                value={username}
                invalid={Boolean(userError)}
                errorWeight={1.5}
                aria-describedby={userError ? "username-error" : undefined}
                onChange={(e) => {
                  setUsername(e.target.value.replace(/\s/g, "").toLowerCase());
                  setUserError(null);
                }}
              />
            )}
          </LabeledField>
          {userError ? (
            <>
              <FieldError id="username-error">This username is already taken.</FieldError>
              {userError.suggestions.length ? (
                <div className="flex flex-wrap items-start gap-2">
                  <span className="text-xs leading-[15px] text-[#73737a]">Try:</span>
                  {userError.suggestions.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => {
                        setUsername(s);
                        setUserError(null);
                      }}
                      className="rounded-full bg-[#f2f2f5] px-2.5 py-1 text-xs leading-[15px] text-[#17171c] hover:bg-[#e8e8ee]"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              ) : null}
            </>
          ) : null}
        </div>

        <p className="text-xs leading-[15px] text-subtle">creators.app/{username || "username"}</p>

        <Button type="submit" variant={variant} disabled={!filled} loading={loading} className="max-w-[358px] font-inter font-medium!">
          Continue
        </Button>
      </form>

      {cropSrc ? (
        <CropModal
          src={cropSrc}
          onCancel={() => setCropSrc(null)}
          onSave={(url) => {
            setAvatar(url);
            setPhotoError(null);
            setCropSrc(null);
          }}
        />
      ) : null}
    </AuthBackdrop>
  );
}
