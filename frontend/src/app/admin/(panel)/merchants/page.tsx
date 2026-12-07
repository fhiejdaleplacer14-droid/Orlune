import type { Metadata } from "next";
import { MerchantList } from "@/components/admin/merchants";

// Admin screens render after the browser confirms the session; see (panel)/layout.tsx.
export const instant = false;

export const metadata: Metadata = { title: "Merchants" };

export default function Page() {
  return <MerchantList />;
}
