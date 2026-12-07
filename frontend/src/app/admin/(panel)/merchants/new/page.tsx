import type { Metadata } from "next";
import { MerchantForm } from "@/components/admin/merchants";

// Admin screens render after the browser confirms the session; see (panel)/layout.tsx.
export const instant = false;

export const metadata: Metadata = { title: "New merchant" };

export default function Page() {
  return <MerchantForm />;
}
