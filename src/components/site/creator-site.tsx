import {
  CaretDown,
  Image as ImageIcon,
  Lightning,
  Lock,
  PaperPlaneTilt,
  Play,
  PushPin,
  SealCheck,
  VideoCamera,
} from "@phosphor-icons/react";
import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";

export const SITE_COLORS = [
  { id: "purple", label: "Purple", value: "#592eff" },
  { id: "charcoal", label: "Charcoal", value: "#000100" },
  { id: "orange", label: "Orange", value: "#ff4d00" },
  { id: "red", label: "Red", value: "#e9281f" },
] as const;

export const SITE_FONTS = [
  { id: "Geist", family: "var(--font-sans)" },
  { id: "Figtree", family: "var(--font-figtree)" },
  { id: "DM Sans", family: "var(--font-dmsans)" },
  { id: "Urbanist", family: "var(--font-urbanist)" },
] as const;

export function siteColor(id: string) {
  return SITE_COLORS.find((c) => c.id === id)?.value ?? SITE_COLORS[0].value;
}
export function siteFont(id: string) {
  return SITE_FONTS.find((f) => f.id === id)?.family ?? SITE_FONTS[0].family;
}

type Props = {
  name: string;
  username: string;
  avatar: string | null;
  color: string;
  font: string;
};

/**
 * The creator's public website ("1a — Creator Website Home"), laid out at its native 1440px width.
 * The onboarding preview shows it shrunk with CSS zoom.
 */
export function CreatorSite({ name, username, avatar, color, font }: Props) {
  const style = { "--site": siteColor(color), fontFamily: siteFont(font) } as CSSProperties;
  return (
    <div style={style} className="w-[1440px] bg-white text-[#353241]">
      <header className="sticky top-0 z-10 flex h-[72px] items-center border-b border-line bg-white px-10">
        <nav className="flex gap-[31px] self-stretch">
          <a className="relative flex items-center text-base leading-[21px] font-semibold text-[#353241]">
            Home
            <span className="absolute inset-x-0 bottom-[16px] h-0.5 bg-[#353241]" />
          </a>
          <a className="flex items-center text-base leading-[21px] font-semibold text-[#5f5f69]">Exclusive</a>
        </nav>
        <div className="ml-auto flex items-center">
          <a className="text-base leading-[21px] font-semibold">Log In</a>
          <span className="ml-[23px] flex h-[49px] items-center rounded-lg bg-[var(--site)] px-6 text-base leading-6 font-semibold text-white">
            Join
          </span>
          <span className="ml-[15px] grid size-9 place-items-center rounded-full bg-social">
            <PaperPlaneTilt size={16} />
          </span>
        </div>
      </header>

      <div className="mx-auto flex w-[1279px] items-start gap-[23px] pt-[30px] pb-[90px]">
        <Profile name={name} avatar={avatar} />
        <Feed />
        <Sidebar />
      </div>

      <footer className="border-t border-line px-20 pt-[33px] pb-[22px]">
        <div className="flex items-center">
          <Lightning size={16} weight="fill" className="text-[#5f5f69]" />
          <span className="ml-1.5 text-sm leading-[18px] font-semibold text-[#5f5f69]">Powered by Creator-O</span>
          <div className="ml-auto flex items-center gap-3">
            {["instagram", "youtube", "tiktok"].map((s) => (
              <Image key={s} src={`/icons/${s}.svg`} alt="" width={20} height={20} className="size-5" />
            ))}
            <span className="ml-2 text-sm leading-[18px] font-semibold">2.4K Subscribers</span>
          </div>
        </div>
        <div className="my-[22px] h-px bg-divider" />
        <div className="flex items-center justify-between">
          <span className="text-[13px] leading-[17px] text-subtle">
            © 2026 {name} · creators.app/{username}
          </span>
          <span className="rounded-[10px] border border-line bg-chip px-5 py-[11px] text-sm leading-[18px] font-semibold">
            Create your own website
          </span>
        </div>
      </footer>
    </div>
  );
}

function Profile({ name, avatar }: { name: string; avatar: string | null }) {
  return (
    <div className="flex w-[384px] shrink-0 flex-col gap-[25px] py-5">
      <section className="relative overflow-hidden rounded-t-3xl rounded-b-2xl bg-chip">
        <div className="relative h-[400px] overflow-hidden rounded-3xl">
          <Image src="/images/hero-yoga.jpg" alt="" fill sizes="384px" className="object-cover" priority />
          <div className="absolute inset-x-0 top-[205px] h-[346px] bg-gradient-to-b from-transparent to-black/60" />
        </div>
        <div className="relative -mt-[53px] flex flex-col items-center gap-[15px] px-[22px]">
          <div className="flex flex-col items-center gap-1.5">
            <span className="grid size-[108px] place-items-center rounded-full border-[3px] border-[var(--site)] bg-white">
              <Image
                src={avatar ?? "/images/maya-avatar.jpg"}
                alt=""
                width={96}
                height={96}
                unoptimized={Boolean(avatar)}
                className="size-24 rounded-full object-cover"
              />
            </span>
            <span className="flex items-center gap-1.5">
              <span className="text-[22px] leading-[29px] font-semibold">{name}</span>
              <SealCheck size={19} className="text-[#5f5f69]" />
            </span>
          </div>
          <p className="text-center text-sm leading-[18px] text-[#5f5f69]">
            Yoga teacher &amp; wellness coach · slow living advocate. Sharing what’s helping me build a life that feels good, one mindful
            step at a time <span className="font-semibold text-[var(--site)]">see more</span>
          </p>
          <div className="flex w-full gap-2.5">
            <span className="flex h-[49px] flex-1 items-center justify-center rounded-lg bg-[var(--site)] text-base leading-6 font-semibold text-white">
              Send Enquiry
            </span>
            <span className="flex h-12 flex-1 items-center justify-center gap-[5px] rounded-xl border border-line bg-white text-base leading-[21px] font-semibold">
              Connect <CaretDown size={14} />
            </span>
          </div>
        </div>
      </section>

      <section className="flex flex-col gap-[18px] overflow-hidden rounded-2xl bg-chip p-3">
        <h3 className="text-lg leading-6 font-semibold">Highlights</h3>
        <div className="flex gap-2">
          {["Yoga", "Recipes", "Studio", "Q&A", "Travel", "Tips"].map((h) => (
            <div key={h} className="flex w-[60px] shrink-0 flex-col items-center gap-1.5">
              <Image src="/images/hl-placeholder.jpg" alt="" width={60} height={60} className="size-[60px] rounded-xl object-cover" />
              <span className="text-[10px] leading-[13px] font-medium text-[#5f5f69]">{h}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function PostMeta({ children, badge }: { children: ReactNode; badge?: ReactNode }) {
  return (
    <div className="flex min-h-5 items-center justify-between">
      <span className="flex items-center gap-[7px] text-[13px] leading-[17px] text-subtle">{children}</span>
      {badge}
    </div>
  );
}

function Badge({ tone, children }: { tone: "new" | "ppv" | "members"; children: ReactNode }) {
  const tones = { new: "bg-[#e6ecff] text-[#3753ca]", ppv: "bg-[#fce9e9] text-[#9c2227]", members: "bg-[#fcf2e0] text-[#8a5b0a]" };
  return (
    <span className={cn("flex h-[23px] items-center gap-1 rounded-[7px] px-[9px] text-[11px] leading-[14px] font-semibold", tones[tone])}>
      {children}
    </span>
  );
}

function Tile({ className, icon = 20, children }: { className?: string; icon?: number; children?: ReactNode }) {
  return (
    <div className={cn("relative grid place-items-center bg-[#d0cecb]", className)}>
      <ImageIcon size={icon} className="text-[#5f5f69]" />
      {children}
    </div>
  );
}

function Unlock({ small }: { small?: boolean }) {
  return (
    <span className="absolute flex items-center gap-1.5 rounded-[10px] bg-white px-4 py-2.5 text-sm leading-[18px] font-semibold">
      {small ? <Lock size={14} /> : null}
      Unlock · ₹99
    </span>
  );
}

function Duration({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn("absolute rounded-[7px] bg-black/50 px-[9px] py-1 text-xs leading-4 font-semibold text-white", className)}>{children}</span>
  );
}

function Caption({ children }: { children: ReactNode }) {
  return <p className="text-base leading-[21px] font-medium">{children}</p>;
}

const Rule = () => <div className="h-px bg-divider" />;

function Feed() {
  return (
    <div className="flex w-[550px] shrink-0 flex-col gap-3.5 pt-5">
      <div className="flex gap-2.5">
        <span className="rounded-[18px] bg-[#353241] px-4 py-[9px] text-sm leading-[18px] font-semibold text-white">All</span>
        {["Members Only", "Public"].map((f) => (
          <span key={f} className="rounded-[18px] border border-line bg-white px-4 py-[9px] text-sm leading-[18px] font-semibold text-[#5f5f69]">
            {f}
          </span>
        ))}
      </div>
      <h3 className="h-6 text-[15px] leading-5 font-semibold">Recent</h3>

      <article className="flex flex-col gap-3 pb-[9px]">
        <PostMeta>
          <span className="flex items-center gap-[5px] font-semibold">
            <PushPin size={13} /> Pinned
          </span>
          1h ago
        </PostMeta>
        <div className="grid h-[340px] grid-cols-[319px_113px_113px] grid-rows-2 gap-[3px] overflow-hidden rounded-2xl">
          <Tile className="row-span-2" icon={24} />
          <Tile />
          <Tile />
          <Tile />
          <Tile>
            <span className="absolute inset-0 grid place-items-center bg-black/60 text-2xl leading-[31px] font-semibold text-white">+3</span>
          </Tile>
        </div>
        <Caption>Sunday market haul + what’s in my studio bag this week</Caption>
      </article>
      <Rule />

      <article className="flex flex-col gap-2 pb-[9px]">
        <PostMeta>2h ago</PostMeta>
        <Caption>
          Three things I wish someone told me before my first year of teaching yoga: your body will not look like your students’ bodies,
          rest is a practice not a reward, and the…
        </Caption>
        <span className="text-[13px] leading-[17px] font-semibold text-ink">see more</span>
      </article>
      <Rule />

      <article className="flex flex-col gap-2 pb-[9px] [&>p:last-child]:mt-2">
        <PostMeta>5h ago</PostMeta>
        <div className="grid h-[340px] grid-cols-[319px_228px] grid-rows-2 gap-[3px] overflow-hidden rounded-2xl">
          <Tile className="row-span-2" icon={24} />
          <Tile icon={24} />
          <Tile icon={24} />
        </div>
        <Caption>Studio shoot</Caption>
      </article>
      <Rule />

      <article className="flex flex-col gap-2 pb-[9px] [&>p:last-child]:mt-2">
        <PostMeta>18h ago</PostMeta>
        <div className="relative mx-auto grid h-[440px] w-[248px] place-items-center rounded-2xl bg-[#242429]">
          <span className="grid size-[52px] place-items-center rounded-full bg-white">
            <Play size={18} weight="fill" className="text-[#242429]" />
          </span>
          <Duration className="right-[13px] bottom-[13px]">0:48</Duration>
        </div>
        <Caption>Quick tip: reset your breath before a hard set</Caption>
      </article>
      <Rule />

      <article className="flex flex-col gap-[5px] pb-[9px]">
        <PostMeta badge={<Badge tone="new">New Post</Badge>}>20h ago</PostMeta>
        <Caption>“Zone 2 cardio this week — who’s in?”</Caption>
      </article>
      <Rule />

      <article className="flex flex-col gap-[5px] pb-[9px] [&>p:last-child]:mt-[11px]">
        <PostMeta
          badge={
            <Badge tone="ppv">
              <Lock size={11} weight="bold" /> PPV
            </Badge>
          }
        >
          2 days ago
        </PostMeta>
        <div className="relative grid h-[309px] place-items-center overflow-hidden rounded-2xl bg-[#242429]">
          <VideoCamera size={30} className="text-white/40" />
          <div className="absolute inset-0 bg-black/40" />
          <Lock size={24} className="absolute top-[115px] text-white" />
          <Unlock />
          <Duration className="top-4 left-4">16:9</Duration>
          <Duration className="right-[17px] bottom-4">0:32</Duration>
        </div>
        <Caption>Full studio walkthrough + gear list (members bonus cut)</Caption>
      </article>
      <Rule />

      <article className="flex flex-col gap-2.5 pb-[9px] [&>p:last-child]:mt-1.5">
        <PostMeta>2d ago</PostMeta>
        {[
          ["HIIT", 62, 360],
          ["Yoga Flow", 38, 220],
        ].map(([label, pct, w]) => (
          <div key={label} className="relative flex h-10 items-center justify-between overflow-hidden rounded-[10px] bg-divider px-3.5">
            <span className="absolute inset-y-0 left-0 rounded-[10px] bg-[var(--site)] opacity-[0.14]" style={{ width: w as number }} />
            <span className="relative text-sm leading-[18px] font-medium">{label}</span>
            <span className="relative text-[13px] leading-[17px] font-semibold text-[#5f5f69]">{pct}%</span>
          </div>
        ))}
        <Caption>Which workout style should I cover next week?</Caption>
      </article>
      <Rule />

      <article className="flex flex-col gap-[5px] pb-[9px] [&>p:last-child]:mt-[11px]">
        <PostMeta badge={<Badge tone="members">Members</Badge>}>4 days ago</PostMeta>
        <div className="grid h-[340px] grid-cols-[319px_113px_113px] grid-rows-2 gap-[3px] overflow-hidden rounded-2xl">
          <Tile className="row-span-2" icon={24}>
            <span className="absolute inset-0 bg-black/40" />
            <Unlock small />
          </Tile>
          {[0, 1, 2, 3].map((i) => (
            <Tile key={i}>
              <span className="absolute inset-0 bg-black/40" />
            </Tile>
          ))}
        </div>
        <Caption>Behind the scenes prepping for next month’s workshop</Caption>
      </article>
      <Rule />

      <article className="flex flex-col gap-2 pb-[9px] [&>p:last-child]:mt-2">
        <PostMeta>4d ago</PostMeta>
        <div className="flex h-[60px] items-center gap-[15px] rounded-[14px] bg-divider pr-[22px] pl-[11px]">
          <span className="grid size-[38px] place-items-center rounded-full bg-[#353241]">
            <Play size={14} weight="fill" className="text-white" />
          </span>
          <span className="flex items-center gap-[5px]">
            {WAVE.map((h, i) => (
              <span key={i} className="w-[3px] rounded-sm bg-subtle" style={{ height: h }} />
            ))}
          </span>
          <span className="ml-auto text-[13px] leading-[17px] font-semibold text-[#5f5f69]">1:12</span>
        </div>
        <Caption>Voice note: staying consistent when motivation dips</Caption>
      </article>
      <Rule />

      <article className="flex flex-col gap-2 pb-[9px] [&>p:last-child]:mt-2">
        <PostMeta>6d ago</PostMeta>
        <div className="relative h-[280px] overflow-hidden rounded-2xl">
          <Image src="/images/event-2.jpg" alt="" fill sizes="550px" className="object-cover" />
        </div>
        <Caption>Morning routine flatlay</Caption>
      </article>
      <Rule />
    </div>
  );
}

const WAVE = [6, 20, 28, 25, 13, 14, 25, 28, 20, 6, 20, 28, 25, 13, 14, 25, 28, 20, 7, 21, 28, 25, 13, 14, 26, 27, 19, 7, 21, 28, 24, 12, 15, 26];

function Sidebar() {
  return (
    <div className="flex w-[300px] shrink-0 flex-col gap-[25px] pt-5">
      <div className="flex flex-col items-center gap-2">
        <div
          className="relative h-[280px] w-full overflow-hidden rounded-3xl p-5 text-white"
          style={{ background: "linear-gradient(135deg, var(--site) 0%, #1f192f 100%)" }}
        >
          <span className="absolute -top-20 -right-20 size-[220px] rounded-full bg-white/[0.08]" />
          <span className="relative flex w-fit items-center gap-1.5 rounded-lg bg-white/[0.16] px-2.5 py-[5px] text-[11px] leading-[14px] font-semibold">
            <span className="size-1.5 rounded-full bg-[#ff6666]" />
            UPCOMING EVENT
          </span>
          <p className="absolute top-[152px] left-5 text-xl leading-[26px] font-semibold whitespace-pre-line">
            {"Live Q&A: Building a\nSlow Morning Routine"}
          </p>
          <p className="absolute top-[218px] left-5 text-[13px] leading-[17px] text-white/75">Sun, Aug 24 · 7:00 PM</p>
          <span className="absolute top-[225px] left-5 rounded-[10px] bg-white px-4 py-[9px] text-[13px] leading-[17px] font-semibold text-[#353241]">
            Set Reminder
          </span>
        </div>
        <span className="flex gap-1.5">
          <span className="h-1.5 w-4 rounded-full bg-[#353241]" />
          <span className="size-1.5 rounded-full bg-line" />
          <span className="size-1.5 rounded-full bg-line" />
        </span>
      </div>

      <div className="flex flex-col gap-[13px]">
        <div className="flex items-center justify-between">
          <h3 className="text-lg leading-6 font-semibold">Subscriptions</h3>
          <span className="text-[13px] leading-[17px] font-semibold text-ink">View all ›</span>
        </div>
        <Plan name="Community" price="₹199" note="Community posts & Lives" />
        <Plan name="Inner Circle" price="₹599" note="Everything + 1:1 access" />
      </div>

    </div>
  );
}

function Plan({ name, price, note }: { name: string; price: string; note: string }) {
  return (
    <div className="flex flex-col gap-[9px] rounded-2xl border border-line bg-chip p-5">
      <div className="flex flex-col gap-[5px]">
        <span className="text-base leading-[21px] font-semibold">{name}</span>
        <span className="flex items-baseline gap-0.5">
          <span className="text-[22px] leading-[29px] font-semibold">{price}</span>
          <span className="text-[13px] leading-[17px] text-subtle">/mo</span>
        </span>
      </div>
      <span className="text-[13px] leading-[17px] text-[#5f5f69]">{note}</span>
      <span className="flex h-[49px] items-center justify-center rounded-lg bg-[var(--site)] text-base leading-6 font-semibold text-white">
        Subscribe
      </span>
    </div>
  );
}
