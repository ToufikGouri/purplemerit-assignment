import type { Metadata } from "next";
import { PlaceholderPage } from "@/components/dashboard/placeholder-page";

// Rendered behind the client-side session gate in the dashboard layout.
export const instant = false;

export const metadata: Metadata = { title: "Analytics · Creators.app" };

export default function AnalyticsPage() {
  return <PlaceholderPage title="Analytics" subtitle="This section isn’t part of the assignment — it’s here so the navigation works end to end." />;
}
