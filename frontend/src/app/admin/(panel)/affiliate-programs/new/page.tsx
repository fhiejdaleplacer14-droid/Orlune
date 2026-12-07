import type { Metadata } from "next";
import { AffiliateProgramForm } from "@/components/admin/affiliate-programs";

// Admin screens render after the browser confirms the session; see (panel)/layout.tsx.
export const instant = false;

export const metadata: Metadata = { title: "New affiliate program" };

export default function Page() {
  return <AffiliateProgramForm />;
}
