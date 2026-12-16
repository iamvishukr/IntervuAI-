import type { Metadata } from "next";
import AuthPage from "@/components/account/AuthPage";

export const metadata: Metadata = { title: "Sign up — IntervuAI" };

export default function Page({ searchParams }: { searchParams: { next?: string | string[] } }) {
  return <AuthPage mode="signup" next={searchParams.next} />;
}
