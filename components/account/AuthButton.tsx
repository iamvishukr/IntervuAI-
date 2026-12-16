"use client";

import { useState } from "react";
import Link from "next/link";
import { useAccount } from "@/components/account/AccountProvider";

/** "Log in" for visitors, "Log out" for members. */
export default function AuthButton() {
  const { status, user, logOut } = useAccount();
  const [busy, setBusy] = useState(false);
  const className = "btn-secondary whitespace-nowrap !px-4";

  if (status !== "in") {
    return (
      <Link href="/login" className={`${className} ${status === "loading" ? "invisible" : ""}`}>
        Log in
      </Link>
    );
  }
  return (
    <button
      type="button"
      title={`Logged in as ${user?.email}`}
      disabled={busy}
      onClick={() => {
        setBusy(true);
        logOut().catch(() => setBusy(false));
      }}
      className={className}
    >
      {busy ? "Logging out…" : "Log out"}
    </button>
  );
}
