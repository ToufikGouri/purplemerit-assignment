import Link from "next/link";

/** The lo-fi placeholder landing page from the Figma file (Inter, greys). */
export function Landing({ inert = false }: { inert?: boolean }) {
  return (
    <div className="min-h-dvh bg-[#fafafa] font-inter" inert={inert} aria-hidden={inert || undefined}>
      <header className="flex h-[65px] items-center justify-between bg-[#f5f5f5] px-6">
        <div className="h-6 w-[110px] shrink-0 bg-[#bfbfbf]" aria-label="Logo" />
        <nav className="hidden items-center gap-8 bg-white md:flex">
          {["Nav 1", "Nav 2", "Nav 3", "Nav 4"].map((n) => (
            <a key={n} href="#" className="text-sm leading-[17px] text-[#737373]">
              {n}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-6 md:w-[467px] md:justify-between">
          <Link href="/login" className="text-sm leading-[17px] text-[#000100] md:w-[298px] md:text-right">
            Sign In
          </Link>
          <Link href="/login" className="rounded bg-[#1e1e1e] px-4 py-2 text-sm leading-[17px] text-white">
            Join as a Creator
          </Link>
        </div>
      </header>

      <section className="flex flex-col items-center gap-5 px-6 pt-24 pb-24">
        <p className="text-xs leading-[15px] tracking-[1.2px] text-[#8c8c8c]">PLACEHOLDER EYEBROW TEXT</p>
        <h1 className="max-w-[760px] text-center text-[34px] leading-[1.21] font-bold text-[#333333] md:text-5xl md:leading-[58px]">
          Lo-Fi Dummy Headline Goes Here
        </h1>
        <p className="max-w-[560px] text-center text-lg leading-[22px] text-[#737373]">
          Placeholder supporting copy for the dummy landing page. This text stands in for real messaging until content is
          finalized.
        </p>
        <div className="flex gap-3 bg-white">
          <Link href="/login" className="rounded bg-[#4d4d4d] px-6 py-3 text-sm leading-[17px] text-white">
            Get Started
          </Link>
          <a href="#" className="rounded border border-[#b3b3b3] px-6 py-3 text-sm leading-[17px] text-[#4d4d4d]">
            Learn More
          </a>
        </div>
        <div className="grid aspect-[1000/460] w-full max-w-[1000px] place-items-center bg-[#d9d9d9]">
          <span className="text-sm leading-[17px] text-[#8c8c8c]">IMAGE PLACEHOLDER</span>
        </div>
        <div className="h-[392px]" />
      </section>
    </div>
  );
}
