import type { Metadata } from "next";
import { CategoryList } from "@/components/admin/categories";

// Admin screens render after the browser confirms the session; see (panel)/layout.tsx.
export const instant = false;

export const metadata: Metadata = { title: "Categories" };

export default function Page() {
  return <CategoryList />;
}
