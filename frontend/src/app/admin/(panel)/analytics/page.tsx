import type { Metadata } from "next";
import { AnalyticsView } from "@/components/admin/analytics";

// Admin screens render after the browser confirms the session; see (panel)/layout.tsx.
export const instant = false;

export const metadata: Metadata = { title: "Analytics" };

export default function Page() {
  return <AnalyticsView />;
}
