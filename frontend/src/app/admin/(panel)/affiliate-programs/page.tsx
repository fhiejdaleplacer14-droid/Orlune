import type { Metadata } from "next";
import { AffiliateProgramList } from "@/components/admin/affiliate-programs";

// Admin screens render after the browser confirms the session; see (panel)/layout.tsx.
export const instant = false;

export const metadata: Metadata = { title: "Affiliate programs" };

export default function Page() {
  return <AffiliateProgramList />;
}
