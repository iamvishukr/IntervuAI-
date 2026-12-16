import type { Metadata } from "next";
import AuthPage from "@/components/account/AuthPage";

export const metadata: Metadata = { title: "Log in — IntervuAI" };

export default function Page({ searchParams }: { searchParams: { next?: string | string[] } }) {
  return <AuthPage mode="login" next={searchParams.next} />;
}
