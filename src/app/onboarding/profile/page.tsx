import type { Metadata } from "next";
import { ProfileForm } from "@/components/onboarding/profile-form";

export const metadata: Metadata = { title: "Complete your profile · Creators.app" };

export default function ProfilePage() {
  return <ProfileForm />;
}
