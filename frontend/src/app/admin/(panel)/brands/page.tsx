import type { Metadata } from "next";
import { BrandList } from "@/components/admin/brands";

// Admin screens render after the browser confirms the session; see (panel)/layout.tsx.
export const instant = false;

export const metadata: Metadata = { title: "Brands" };

export default function Page() {
  return <BrandList />;
}
