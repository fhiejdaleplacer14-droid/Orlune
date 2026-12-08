"use client";

import { ArticleView } from "@/components/article/article-view";
import type { Article } from "@/types/public";
import { useAdminQuery } from "@/lib/admin/use-admin-query";
import { Loading, Notice } from "./ui";

/** The saved article as readers will see it, including drafts and scheduled articles. */
export function ArticlePreview({ id, disclosure }: { id: string; disclosure: string | null }) {
  const query = useAdminQuery<{ data: Article }>(`/articles/${id}/preview`);

  if (query.status === "loading") return <Loading label="Loading preview…" />;
  if (query.status === "error") return <Notice>{query.message}</Notice>;
  return <ArticleView article={query.data.data} related={[]} disclosure={disclosure} />;
}
