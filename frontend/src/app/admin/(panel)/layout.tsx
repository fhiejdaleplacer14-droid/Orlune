import { AdminSession } from "@/components/admin/admin-session";
import { AdminShell } from "@/components/admin/admin-shell";

/*
 * Admin screens render only after the browser confirms the Laravel session (which Laravel owns,
 * on the API origin), so there is no prerenderable page content to validate. Each page under this
 * layout therefore exports `instant = false`: validation is per page segment, so it can't be set
 * once here (Next.js docs: route-segment-config/instant, "Authentication with Cache Components").
 */

/** Every admin screen except login: requires a session and shares the admin navigation. */
export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminSession>
      <AdminShell>{children}</AdminShell>
    </AdminSession>
  );
}
