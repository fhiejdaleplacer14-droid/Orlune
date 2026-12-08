import type { Metadata } from "next";
import { MessageList } from "@/components/admin/messages";

// Admin screens render after the browser confirms the session; see (panel)/layout.tsx.
export const instant = false;

export const metadata: Metadata = { title: "Messages" };

export default function Page() {
  return <MessageList />;
}
