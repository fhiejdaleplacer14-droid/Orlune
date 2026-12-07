import type { Metadata } from "next";
import { MediaLibrary } from "@/components/admin/media-library";

// Admin screens render after the browser confirms the session; see (panel)/layout.tsx.
export const instant = false;

export const metadata: Metadata = { title: "Media library" };

export default function Page() {
  return <MediaLibrary />;
}
