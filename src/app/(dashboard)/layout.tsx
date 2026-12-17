import type { ReactNode } from "react";
import { DashboardShell } from "@/components/dashboard/shell";

// The dashboard is gated on the client-side session (localStorage), so its first paint can't be prerendered.
export const instant = false;

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return <DashboardShell>{children}</DashboardShell>;
}
