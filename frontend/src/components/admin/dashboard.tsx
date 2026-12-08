"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { Activity, Dashboard } from "@/lib/admin/types";
import { useAdminQuery } from "@/lib/admin/use-admin-query";
import { useAdminSession } from "./admin-session";
import { EmptyState, Loading, Notice, PageHeader } from "./ui";

const dateFormat = new Intl.DateTimeFormat("en", { dateStyle: "medium" });
const timeFormat = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" });

/** Admin screens for each logged subject type; settings has no id. */
const SUBJECT_PATHS: Record<string, string> = {
  product: "/admin/products",
  article: "/admin/articles",
  collection: "/admin/collections",
  category: "/admin/categories",
  brand: "/admin/brands",
  merchant: "/admin/merchants",
  affiliate_program: "/admin/affiliate-programs",
};

const SUBJECT_NAMES: Record<string, string> = {
  product: "product",
  article: "article",
  collection: "collection",
  category: "category",
  brand: "brand",
  tag: "tag",
  merchant: "merchant",
  affiliate_program: "program",
  affiliate_link: "affiliate link",
  media: "image",
  site_settings: "settings",
};

export function DashboardView() {
  const query = useAdminQuery<{ data: Dashboard }>("/dashboard");

  return (
    <>
      <PageHeader title="Dashboard" description="How the site is doing, and what changed lately." />
      {query.status === "loading" && <Loading />}
      {query.status === "error" && <Notice>{query.message}</Notice>}
      {query.status === "success" && <Overview dashboard={query.data.data} />}
    </>
  );
}

function Overview({ dashboard }: { dashboard: Dashboard }) {
  const { isAdmin } = useAdminSession();
  const { totals, most_clicked_products: mostClicked, recent_articles: recentArticles, recent_activity: activity } = dashboard;
  const stats = [
    { label: "Page views (30 days)", value: totals.page_views_30_days, href: "/admin/analytics" },
    { label: "Outbound clicks", value: totals.affiliate_clicks, href: "/admin/analytics" },
    { label: "Published products", value: totals.published_products, href: "/admin/products" },
    { label: "Articles", value: totals.articles, href: "/admin/articles" },
    ...(isAdmin ? [{ label: "Unread messages", value: totals.unread_messages, href: "/admin/messages" }] : []),
  ];

  return (
    <div className="flex flex-col gap-8">
      <dl className={`grid grid-cols-2 gap-4 ${isAdmin ? "lg:grid-cols-5" : "lg:grid-cols-4"}`}>
        {stats.map((stat) => (
          <div key={stat.label} className="relative rounded-lg border border-line bg-white p-5 transition-colors duration-150 hover:border-olive">
            <dt className="text-xs tracking-wide text-muted uppercase">
              <Link href={stat.href} className="after:absolute after:inset-0 focus-visible:outline-none after:rounded-lg focus-visible:after:outline-2 focus-visible:after:outline-olive">
                {stat.label}
              </Link>
            </dt>
            <dd className="mt-2 font-serif text-3xl font-medium tabular-nums">{stat.value.toLocaleString()}</dd>
          </div>
        ))}
      </dl>
      <p className="-mt-4 text-xs text-muted">
        Outbound clicks are visits sent to merchants, not purchases. Commissions come from each affiliate program’s own reports.
      </p>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-lg border border-line bg-white p-6">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="font-serif text-xl font-medium">Most clicked products</h2>
            <Link href="/admin/analytics" className="flex items-center gap-1 text-xs text-muted hover:text-charcoal">
              Analytics <ArrowRight className="size-3" aria-hidden />
            </Link>
          </div>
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
                  <span className="text-muted tabular-nums">{product.clicks.toLocaleString()}</span>
                </li>
              ))}
            </ol>
          )}
        </section>

        <section className="rounded-lg border border-line bg-white p-6">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="font-serif text-xl font-medium">Recently published articles</h2>
            <Link href="/admin/articles/new" className="flex items-center gap-1 text-xs text-muted hover:text-charcoal">
              Write one <ArrowRight className="size-3" aria-hidden />
            </Link>
          </div>
          {recentArticles.length === 0 ? (
            <div className="mt-4">
              <EmptyState title="No published articles yet" />
            </div>
          ) : (
            <ol className="mt-4 divide-y divide-line text-sm">
              {recentArticles.map((article) => (
                <li key={article.id} className="flex justify-between gap-4 py-2">
                  <Link href={`/admin/articles/${article.id}`} className="hover:text-olive">
                    {article.title}
                  </Link>
                  <span className="shrink-0 text-muted">{dateFormat.format(new Date(article.published_at))}</span>
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>

      <section className="rounded-lg border border-line bg-white p-6">
        <h2 className="font-serif text-xl font-medium">Recent changes</h2>
        {activity.length === 0 ? (
          <div className="mt-4">
            <EmptyState title="Nothing changed yet" />
          </div>
        ) : (
          <ol className="mt-4 divide-y divide-line text-sm">
            {activity.map((entry) => (
              <li key={entry.id} className="flex flex-wrap justify-between gap-x-4 gap-y-1 py-2">
                <ActivityLine entry={entry} />
                <span className="shrink-0 text-muted">{timeFormat.format(new Date(entry.created_at))}</span>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}

function ActivityLine({ entry }: { entry: Activity }) {
  const base = SUBJECT_PATHS[entry.subject_type];
  const label =
    base && entry.subject_id && entry.action !== "deleted" ? (
      <Link href={`${base}/${entry.subject_id}`} className="font-medium hover:text-olive">
        {entry.subject_label}
      </Link>
    ) : (
      <span className="font-medium">{entry.subject_label}</span>
    );

  return (
    <span>
      {entry.user ?? "Someone"} {entry.action} {entry.subject_type === "site_settings" ? "" : `${SUBJECT_NAMES[entry.subject_type] ?? "item"} `}
      {label}
    </span>
  );
}
