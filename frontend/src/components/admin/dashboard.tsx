"use client";

import Link from "next/link";
import type { Dashboard } from "@/lib/admin/types";
import { useAdminQuery } from "@/lib/admin/use-admin-query";
import { EmptyState, Loading, Notice, PageHeader } from "./ui";

const dateFormat = new Intl.DateTimeFormat("en", { dateStyle: "medium" });

export function DashboardView() {
  const query = useAdminQuery<{ data: Dashboard }>("/dashboard");

  return (
    <>
      <PageHeader title="Dashboard" description="Live counts from the database." />
      {query.status === "loading" && <Loading />}
      {query.status === "error" && <Notice>{query.message}</Notice>}
      {query.status === "success" && <Overview dashboard={query.data.data} />}
    </>
  );
}

function Overview({ dashboard }: { dashboard: Dashboard }) {
  const { totals, most_clicked_products: mostClicked, recent_articles: recentArticles } = dashboard;
  const stats = [
    { label: "Published products", value: totals.published_products },
    { label: "Articles", value: totals.articles },
    { label: "Categories", value: totals.categories },
    { label: "Outbound clicks", value: totals.affiliate_clicks },
  ];

  return (
    <div className="flex flex-col gap-8">
      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-lg border border-line bg-white p-5">
            <dt className="text-xs tracking-wide text-muted uppercase">{stat.label}</dt>
            <dd className="mt-2 font-serif text-3xl font-medium">{stat.value.toLocaleString()}</dd>
          </div>
        ))}
      </dl>
      <p className="-mt-4 text-xs text-muted">
        Outbound clicks are visits sent to merchants, not purchases. Commissions come from each affiliate program’s own reports.
      </p>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-lg border border-line bg-white p-6">
          <h2 className="font-serif text-xl font-medium">Most clicked products</h2>
          <p className="text-xs text-muted">Last {mostClicked.period_days} days</p>
          {mostClicked.items.length === 0 ? (
            <div className="mt-4">
              <EmptyState title="No clicks yet" />
            </div>
          ) : (
            <ol className="mt-4 divide-y divide-line text-sm">
              {mostClicked.items.map((product) => (
                <li key={product.id} className="flex justify-between gap-4 py-2">
                  <Link href={`/admin/products/${product.id}`} className="hover:text-olive">
                    {product.name}
                  </Link>
                  <span className="text-muted">{product.clicks.toLocaleString()}</span>
                </li>
              ))}
            </ol>
          )}
        </section>

        <section className="rounded-lg border border-line bg-white p-6">
          <h2 className="font-serif text-xl font-medium">Recently published articles</h2>
          {recentArticles.length === 0 ? (
            <div className="mt-4">
              <EmptyState title="No published articles yet">Article management arrives in Phase 5.</EmptyState>
            </div>
          ) : (
            <ol className="mt-4 divide-y divide-line text-sm">
              {recentArticles.map((article) => (
                <li key={article.id} className="flex justify-between gap-4 py-2">
                  <span>{article.title}</span>
                  <span className="shrink-0 text-muted">{dateFormat.format(new Date(article.published_at))}</span>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </div>
  );
}
