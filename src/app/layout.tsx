import type { Metadata } from "next";
import { DM_Sans, Figtree, Inter, Manrope, Urbanist } from "next/font/google";
import { GeistSans } from "geist/font/sans";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter-family" });
const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope-family" });
// Only used for the font picker samples on the website preview step.
const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree-family", weight: ["400", "500", "600"] });
const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-dmsans-family", weight: ["400", "500", "600"] });
const urbanist = Urbanist({ subsets: ["latin"], variable: "--font-urbanist-family", weight: ["400", "500", "600"] });

export const metadata: Metadata = {
  title: "Creators.app",
  description: "Sign in, set up your creator profile and manage 1:1 call bookings.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const fonts = [GeistSans.variable, inter.variable, manrope.variable, figtree.variable, dmSans.variable, urbanist.variable];
  return (
    <html lang="en" className={`${fonts.join(" ")} antialiased`}>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
