import type { Metadata } from "next";
import { Suspense } from "react";
import { EditBrand } from "@/components/admin/brands";
import { Loading } from "@/components/admin/ui";

// Admin screens render after the browser confirms the session; see (panel)/layout.tsx.
export const instant = false;

export const metadata: Metadata = { title: "Edit brand" };

type Params = PageProps<"/admin/brands/[id]">["params"];

/** The id is only known per request: await it inside Suspense so the shell can prerender (cacheComponents). */
export default function Page({ params }: { params: Params }) {
  return (
    <Suspense fallback={<Loading />}>
      <Editor params={params} />
    </Suspense>
  );
}

async function Editor({ params }: { params: Params }) {
  const { id } = await params;
  return <EditBrand id={id} />;
}
