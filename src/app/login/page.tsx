import type { Metadata } from "next";
import { AuthFlow } from "@/components/auth/auth-flow";

export const metadata: Metadata = { title: "Sign in · Creators.app" };

export default function LoginPage() {
  return <AuthFlow />;
}
