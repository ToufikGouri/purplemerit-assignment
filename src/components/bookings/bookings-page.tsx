"use client";

import { BookingsDashboard } from "@/components/bookings/dashboard";
import { BookingsIntro } from "@/components/bookings/intro";
import { useBookings } from "@/lib/bookings";

export function BookingsPage() {
  const setUp = useBookings((s) => s.setUp);
  return setUp ? <BookingsDashboard /> : <BookingsIntro />;
}
