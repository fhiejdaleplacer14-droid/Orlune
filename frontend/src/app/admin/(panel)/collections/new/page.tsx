import type { Metadata } from "next";
import { CollectionForm } from "@/components/admin/collections";

// Admin screens render after the browser confirms the session; see (panel)/layout.tsx.
export const instant = false;

export const metadata: Metadata = { title: "New collection" };

export default function Page() {
  return <CollectionForm />;
}
