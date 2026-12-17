import type { Metadata } from "next";
import { BookingsPage } from "@/components/bookings/bookings-page";

// Rendered behind the client-side session gate in the dashboard layout.
export const instant = false;

export const metadata: Metadata = { title: "Bookings · Creators.app" };

export default function Page() {
  return <BookingsPage />;
}
