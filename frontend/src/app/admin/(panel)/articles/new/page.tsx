import type { Metadata } from "next";
import { ArticleForm } from "@/components/admin/articles";

// Admin screens render after the browser confirms the session; see (panel)/layout.tsx.
export const instant = false;

export const metadata: Metadata = { title: "New article" };

export default function Page() {
  return <ArticleForm />;
}
