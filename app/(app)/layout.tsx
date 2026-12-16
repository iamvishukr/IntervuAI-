import type { ReactNode } from "react";
import { requireUser } from "@/lib/server/auth";

// Checked on every request, never pre-built.
export const dynamic = "force-dynamic";

/** Everything in this group needs an account. */
export default async function AppLayout({ children }: { children: ReactNode }) {
  await requireUser();
  return children;
}
