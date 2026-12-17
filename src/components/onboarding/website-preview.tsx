"use client";

import { CreditCard, Image as ImageIcon, LinkSimple } from "@phosphor-icons/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CreatorSite, SITE_COLORS, SITE_FONTS } from "@/components/site/creator-site";
import { Spinner } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { useSession } from "@/lib/session";

/** The site is designed at 1440px and shown at 791px inside the browser mock-up. */
const ZOOM = 791 / 1440;

export function WebsitePreview() {
  const router = useRouter();
  const { hydrated, email, phone, profile, site, setSite } = useSession();
  const [busy, setBusy] = useState<"build" | "skip" | null>(null);

  useEffect(() => {
    if (!hydrated) return;
    if (!email && !phone) router.replace("/login");
    else if (!profile) router.replace("/onboarding/profile");
  }, [hydrated, email, phone, profile, router]);

  const username = profile?.username || "aanya";
  const name = profile ? `${profile.firstName} ${profile.lastName}`.trim() : "Maya Chen";

  const go = (which: "build" | "skip") => {
    setBusy(which);
    router.push("/bookings");
  };

  return (
    <main className="min-h-dvh bg-white px-6 pt-10 pb-16 font-inter">
      <div className="mx-auto flex max-w-[1335px] flex-col">
        <header className="flex flex-col items-center gap-1 text-center">
          <h1 className="text-[30px] leading-9 font-bold text-heading">Here’s your website</h1>
          <p className="text-[15px] leading-[18px] text-body">Preview and customize the look — you can always change this later.</p>
        </header>

        <div className="mt-[42px] flex flex-col items-start gap-[23px] lg:flex-row">
          <div className="flex w-full max-w-[800px] flex-col">
            {/* Browser mock-up */}
            <section
              aria-label="Website preview"
              className="flex h-[763px] w-full flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-[0_8px_24px_rgb(0_0_0/0.08)]"
            >
              <div className="flex h-11 shrink-0 items-center gap-2 bg-chip pl-4">
                <span className="size-2 rounded-full bg-[#d1d1d1]" />
                <span className="size-2 rounded-full bg-[#d1d1d1]" />
                <span className="size-2 rounded-full bg-[#d1d1d1]" />
                <span className="rounded-full bg-white px-3 py-[5px] text-xs leading-[15px] text-subtle">creators.app/{username}</span>
              </div>
              <div className="site-scroll min-h-0 flex-1 overflow-x-hidden overflow-y-auto">
                <div style={{ zoom: ZOOM }}>
                  <CreatorSite name={name} username={username} avatar={profile?.avatar ?? null} color={site.color} font={site.font} />
                </div>
              </div>
            </section>

            <div className="mt-[42px] flex flex-wrap gap-[17px]">
              <button
                type="button"
                onClick={() => go("build")}
                disabled={busy !== null}
                className="inline-flex h-16 items-center justify-center gap-2 rounded-lg bg-brand px-6 text-base leading-[19px] font-medium text-white transition-colors hover:bg-[#4c22f0] disabled:cursor-wait"
              >
                {busy === "build" ? <Spinner /> : null}
                Complete Building the Website
              </button>
              <button
                type="button"
                onClick={() => go("skip")}
                disabled={busy !== null}
                className="inline-flex h-16 items-center justify-center gap-2 rounded-lg border border-line bg-social px-[39px] text-base leading-[19px] text-heading transition-colors hover:bg-[#f3f3f0] disabled:cursor-wait"
              >
                {busy === "skip" ? <Spinner /> : null}
                Skip to Dashboard
              </button>
            </div>
          </div>

          <div className="flex w-full flex-col gap-[13px] lg:mt-1 lg:w-[512px]">
            <section className="flex flex-col gap-6 rounded-2xl border border-line bg-white p-7 shadow-[0_4px_16px_rgb(0_0_0/0.06)] lg:h-[574px]">
              <h2 className="text-xl leading-6 font-bold text-heading">Make it yours</h2>
              <p className="text-[13px] leading-4 text-body">Pick a look for your site. You can change this anytime.</p>

              <span id="color-label" className="text-[13px] leading-4 font-medium text-body">
                Color
              </span>
              <div role="radiogroup" aria-labelledby="color-label" className="flex gap-4">
                {SITE_COLORS.map((c) => {
                  const on = site.color === c.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      onClick={() => setSite({ color: c.id })}
                      className="group flex w-12 flex-col items-center gap-1.5"
                    >
                      <span
                        className={cn(
                          "grid size-12 place-items-center rounded-full border-2 transition-colors",
                          on ? "border-[#17171c]" : "border-transparent group-hover:border-line",
                        )}
                      >
                        <span className="size-9 rounded-full" style={{ background: c.value }} />
                      </span>
                      <span className="text-[11px] leading-[13px] whitespace-nowrap text-subtle">{c.label}</span>
                    </button>
                  );
                })}
              </div>

              <span id="font-label" className="text-[13px] leading-4 font-medium text-body">
                Font
              </span>
              <div role="radiogroup" aria-labelledby="font-label" className="flex flex-col gap-2.5">
                {SITE_FONTS.map((f) => {
                  const on = site.font === f.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      onClick={() => setSite({ font: f.id })}
                      className={cn(
                        "flex items-center gap-3 rounded-[10px] bg-chip px-3.5 text-left transition-colors",
                        on ? "h-[46px] border-[1.5px] border-[#17171c]" : "h-11 border border-line hover:border-[#c9c7cf]",
                      )}
                    >
                      <span className="w-[22px] text-lg leading-[23px] text-heading" style={{ fontFamily: f.family }}>
                        Aa
                      </span>
                      <span className="text-[13px] leading-4 text-heading">{f.id}</span>
                    </button>
                  );
                })}
              </div>
            </section>

            <section className="flex flex-col gap-6 rounded-2xl border border-line bg-white p-7 shadow-[0_4px_16px_rgb(0_0_0/0.06)]">
              {[
                [ImageIcon, "Post exclusive content for your subscribers"],
                [CreditCard, "Sell memberships & one-off unlocks"],
                [LinkSimple, "Replace every other bio link with this one"],
              ].map(([Icon, text]) => {
                const I = Icon as typeof ImageIcon;
                return (
                  <p key={text as string} className="flex items-center gap-3 text-base leading-[19px] text-body">
                    <I size={19} className="shrink-0 text-heading" />
                    {text as string}
                  </p>
                );
              })}
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
