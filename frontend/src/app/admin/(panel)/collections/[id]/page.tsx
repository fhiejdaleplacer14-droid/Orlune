import type { Metadata } from "next";
import { Suspense } from "react";
import { EditCollection } from "@/components/admin/collections";
import { Loading } from "@/components/admin/ui";

// Admin screens render after the browser confirms the session; see (panel)/layout.tsx.
export const instant = false;

export const metadata: Metadata = { title: "Edit collection" };

type Params = PageProps<"/admin/collections/[id]">["params"];

/** The id is only known per request: await it inside Suspense so the shell can prerender (cacheComponents). */
export default function Page({ params }: { params: Params }) {
  return (
    <Suspense fallback={<Loading />}>
      <Screen params={params} />
    </Suspense>
  );
}

async function Screen({ params }: { params: Params }) {
  const { id } = await params;
  return <EditCollection id={id} />;
}
