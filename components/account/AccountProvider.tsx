"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { authRequest, fetchAccount, saveCompleted, type Account } from "@/lib/api/client";

interface AccountContextValue {
  status: "loading" | "in" | "out";
  user: Account["user"];
  completed: ReadonlySet<string>;
  /** Ticks or unticks a question, undoing it if saving fails. */
  setCompleted: (slug: string, done: boolean) => Promise<void>;
  /** Shows a tick the server has already saved. */
  noteCompleted: (slug: string) => void;
  logOut: () => Promise<void>;
}

const AccountContext = createContext<AccountContextValue | null>(null);

export function useAccount(): AccountContextValue {
  const value = useContext(AccountContext);
  if (!value) throw new Error("useAccount must be used inside <AccountProvider>");
  return value;
}

export default function AccountProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AccountContextValue["status"]>("loading");
  const [user, setUser] = useState<Account["user"]>(null);
  const [completed, setDone] = useState<ReadonlySet<string>>(new Set());

  useEffect(() => {
    let live = true;
    fetchAccount()
      .then((account) => {
        if (!live) return;
        setUser(account.user);
        setDone(new Set(account.completed));
        setStatus(account.user ? "in" : "out");
      })
      .catch(() => live && setStatus("out"));
    return () => {
      live = false;
    };
  }, []);

  const show = useCallback((slug: string, done: boolean) => {
    setDone((prev) => {
      const next = new Set(prev);
      if (done) next.add(slug);
      else next.delete(slug);
      return next;
    });
  }, []);

  const value = useMemo<AccountContextValue>(
    () => ({
      status,
      user,
      completed,
      setCompleted: async (slug, done) => {
        show(slug, done);
        try {
          await saveCompleted(slug, done);
        } catch (e) {
          show(slug, !done);
          throw e;
        }
      },
      noteCompleted: (slug) => show(slug, true),
      logOut: async () => {
        await authRequest("sign-out");
        // A full page load clears everything held in memory for the old account.
        window.location.assign("/");
      },
    }),
    [status, user, completed, show]
  );

  return <AccountContext.Provider value={value}>{children}</AccountContext.Provider>;
}
