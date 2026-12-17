import type { Metadata } from "next";
import { AvailabilityPage } from "@/components/availability/availability-page";

// Rendered behind the client-side session gate in the dashboard layout.
export const instant = false;

export const metadata: Metadata = { title: "Availability · Creators.app" };

export default function Page() {
  return <AvailabilityPage />;
}
