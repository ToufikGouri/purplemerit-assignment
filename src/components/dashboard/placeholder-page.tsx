"use client";

import { useSession } from "@/lib/session";

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
}

const Bar = ({ w, strong }: { w: number; strong?: boolean }) => (
  <span className={`block h-2.5 rounded-[5px] ${strong ? "bg-[#d8d5cf]" : "bg-line"}`} style={{ width: w }} />
);

/** Skeleton page used for Home and for sections outside this assignment (C51 "placeholder dashboard"). */
export function PlaceholderPage({ title, subtitle }: { title?: string; subtitle?: string }) {
  const profile = useSession((s) => s.profile);
  const heading = title ?? `${greeting()}, ${profile?.firstName || "Aanya"}`;
  return (
    <main className="flex flex-col gap-6 px-5 pt-8 pb-8 lg:pr-10 lg:pl-[34px]">
      <h1 className="text-2xl leading-[31px] font-semibold text-ink">{heading}</h1>
      <p className="text-sm leading-[18px] text-body">{subtitle ?? "Here’s what’s happening with your page today."}</p>
      <div aria-hidden className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="flex h-[110px] flex-col gap-2.5 rounded-[14px] border border-line p-5">
            <Bar w={90} strong />
            <span className="block h-[22px] w-[60px] rounded-md bg-line" />
          </div>
        ))}
      </div>
      <div aria-hidden className="grid gap-4 md:grid-cols-2">
        {[0, 1].map((i) => (
          <div key={i} className="flex h-[380px] flex-col gap-3 overflow-hidden rounded-[14px] border border-line p-5">
            <Bar w={320} strong />
            <Bar w={220} />
            <Bar w={320} />
            <Bar w={220} />
            <Bar w={320} />
            <Bar w={220} />
          </div>
        ))}
      </div>
    </main>
  );
}
