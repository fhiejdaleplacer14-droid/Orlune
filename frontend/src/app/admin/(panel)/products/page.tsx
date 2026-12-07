import type { Metadata } from "next";
import { ProductList } from "@/components/admin/products";

// Admin screens render after the browser confirms the session; see (panel)/layout.tsx.
export const instant = false;

export const metadata: Metadata = { title: "Products" };

export default function Page() {
  return <ProductList />;
}
