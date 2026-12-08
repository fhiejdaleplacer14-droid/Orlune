"use client";

import { createContext, use, useCallback, useEffect, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { ApiError } from "@/lib/api/client";
import { adminApi } from "@/lib/admin/client";
import type { AdminUser } from "@/lib/admin/types";
import { markStaffBrowser } from "@/lib/staff";
import { Loading, Notice } from "./ui";

interface Session {
  user: AdminUser;
  isAdmin: boolean;
  signOut: () => Promise<void>;
}

const SessionContext = createContext<Session | null>(null);

export function useAdminSession(): Session {
  const session = use(SessionContext);
  if (!session) throw new Error("useAdminSession must be used inside <AdminSession>.");
  return session;
}

type State = { status: "checking" } | { status: "signed-in"; user: AdminUser } | { status: "unavailable" };

/**
 * Loads the signed-in user and sends visitors without a session to the login page.
 * This only shapes the UI: every API call is authorized again by Laravel.
 */
export function AdminSession({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [state, setState] = useState<State>({ status: "checking" });

  useEffect(() => {
    adminApi
      .get<{ data: AdminUser }>("/me")
      .then(({ data }) => {
        markStaffBrowser();
        setState({ status: "signed-in", user: data });
      })
      .catch((error) => {
        if (error instanceof ApiError && error.status === 401) {
          router.replace("/admin/login");
        } else {
          setState({ status: "unavailable" });
        }
      });
  }, [router]);

  const signOut = useCallback(async () => {
    await adminApi.post("/logout");
    router.replace("/admin/login");
  }, [router]);

  if (state.status === "unavailable") {
    return (
      <div className="mx-auto max-w-md p-8">
        <Notice>The admin API is unreachable right now. Check that the backend is running, then reload.</Notice>
      </div>
    );
  }

  if (state.status === "checking") {
    return (
      <div className="mx-auto max-w-md p-8">
        <Loading label="Checking your session…" />
      </div>
    );
  }

  return (
    <SessionContext value={{ user: state.user, isAdmin: state.user.role === "admin", signOut }}>{children}</SessionContext>
  );
}
