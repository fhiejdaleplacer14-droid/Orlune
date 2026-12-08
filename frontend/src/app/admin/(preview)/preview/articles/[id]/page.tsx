import type { Metadata } from "next";
import { Suspense } from "react";
import { ArticlePreview } from "@/components/admin/article-preview";
import { Loading } from "@/components/admin/ui";
import { getSettings } from "@/lib/api/public";

// Admin screens render after the browser confirms the session; see (panel)/layout.tsx.
export const instant = false;

export const metadata: Metadata = { title: "Article preview" };

type Params = PageProps<"/admin/preview/articles/[id]">["params"];

export default function Page({ params }: { params: Params }) {
  return (
    <Suspense fallback={<Loading />}>
      <Screen params={params} />
    </Suspense>
  );
}

async function Screen({ params }: { params: Params }) {
  const [{ id }, settings] = await Promise.all([params, getSettings()]);
  const disclosure = settings.status === "ok" ? settings.data.affiliate_disclosure : null;
  return <ArticlePreview id={id} disclosure={disclosure} />;
}
