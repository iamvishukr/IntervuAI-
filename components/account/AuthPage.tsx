import { redirect } from "next/navigation";
import AuthForm from "@/components/account/AuthForm";
import SiteHeader from "@/components/menu/SiteHeader";
import { safeNext } from "@/lib/safe-next";
import { authConfigured, getUser } from "@/lib/server/auth";

export default async function AuthPage({ mode, next }: { mode: "login" | "signup"; next?: string | string[] }) {
  const target = safeNext(Array.isArray(next) ? next[0] : next);
  if (await getUser()) redirect(target);
  return (
    <main className="flex min-h-screen flex-col">
      <SiteHeader />
      <div className="flex flex-1 items-center justify-center px-5 py-10">
        <AuthForm mode={mode} next={target} available={authConfigured()} />
      </div>
    </main>
  );
}
