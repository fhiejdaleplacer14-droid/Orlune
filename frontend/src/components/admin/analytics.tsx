"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import type { Analytics } from "@/lib/admin/types";
import { useAdminQuery } from "@/lib/admin/use-admin-query";
import { Button, EmptyState, Loading, Notice, PageHeader } from "./ui";

const RANGES = [7, 30, 90] as const;
type Range = (typeof RANGES)[number];

const dayFormat = new Intl.DateTimeFormat("en", { month: "short", day: "numeric", timeZone: "UTC" });
const formatDay = (date: string) => dayFormat.format(new Date(`${date}T00:00:00Z`));

/** Click-through rate as a readable percentage, or a dash when there were no views. */
function rate(clicks: number, views: number): string {
  if (views === 0) return "–";
  return `${((clicks / views) * 100).toFixed(1)}%`;
}

export function AnalyticsView() {
  const [days, setDays] = useState<Range>(30);
  const query = useAdminQuery<{ data: Analytics }>(`/analytics?${rangeParams(days)}`);

  return (
    <>
      <PageHeader
        title="Analytics"
        description="Cookie-free page views and outbound clicks. Staff visits are not counted."
        actions={
          <div className="flex gap-2" role="group" aria-label="Date range">
            {RANGES.map((range) => (
              <Button key={range} type="button" variant={days === range ? "primary" : "secondary"} aria-pressed={days === range} onClick={() => setDays(range)}>
                {range} days
              </Button>
            ))}
          </div>
        }
      />
      {query.status === "loading" && <Loading />}
      {query.status === "error" && <Notice>{query.message}</Notice>}
      {query.status === "success" && <Report report={query.data.data} />}
    </>
  );
}

/** from/to as Y-m-d, counted back from today in the browser's calendar. */
function rangeParams(days: number): string {
  const to = new Date();
  const from = new Date(to);
  from.setDate(to.getDate() - (days - 1));
  const ymd = (date: Date) =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  return new URLSearchParams({ from: ymd(from), to: ymd(to) }).toString();
}

function Report({ report }: { report: Analytics }) {
  const { totals } = report;
  // Clicks were counted before page views were (Phase 4 vs Phase 5), so the rate only uses
  // clicks from the first day with any views. Otherwise it compares different periods.
  const firstViewDay = report.daily.find((day) => day.views > 0)?.date;
  const trackedClicks = firstViewDay ? report.daily.filter((day) => day.date >= firstViewDay).reduce((sum, day) => sum + day.clicks, 0) : 0;
  const partial = firstViewDay !== undefined && firstViewDay > report.range.from;
  const stats = [
    { label: "Page views", value: totals.page_views.toLocaleString() },
    { label: "Product page views", value: totals.product_views.toLocaleString() },
    { label: "Outbound clicks", value: totals.clicks.toLocaleString() },
    {
      label: "Click rate",
      value: rate(trackedClicks, totals.page_views),
      hint: partial ? `Clicks per page view since ${formatDay(firstViewDay)}, when views started being counted` : "Outbound clicks per page view",
    },
  ];

  return (
    <div className="flex flex-col gap-8">
      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-lg border border-line bg-white p-5">
            <dt className="text-xs tracking-wide text-muted uppercase">{stat.label}</dt>
            <dd className="mt-2 font-serif text-3xl font-medium tabular-nums">{stat.value}</dd>
            {stat.hint && <dd className="mt-1 text-xs text-muted">{stat.hint}</dd>}
          </div>
        ))}
      </dl>
      <p className="-mt-4 text-xs text-muted">
        A click is a visit sent to a merchant, not a sale. Commissions and sales come from each affiliate program’s own dashboard. Times are{" "}
        {report.range.timezone}.
      </p>

      <div className="grid gap-6 xl:grid-cols-2">
        <DailyChart title="Page views per day" unit="views" points={report.daily.map((day) => ({ date: day.date, value: day.views }))} />
        <DailyChart title="Outbound clicks per day" unit="clicks" points={report.daily.map((day) => ({ date: day.date, value: day.clicks }))} />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <RankedTable
          title="Most viewed products"
          empty="No product views in this period."
          head={["Product", "Views", "Clicks"]}
          rows={report.top_viewed_products.map((product) => ({
            key: product.id,
            cells: [
              <Link key="name" href={`/admin/products/${product.id}`} className="hover:text-olive">
                {product.name}
              </Link>,
              product.views.toLocaleString(),
              product.clicks.toLocaleString(),
            ],
          }))}
        />
        <RankedTable
          title="Most clicked products"
          empty="No clicks in this period."
          head={["Product", "Clicks", "Views"]}
          rows={report.top_clicked_products.map((product) => ({
            key: product.id,
            cells: [
              <Link key="name" href={`/admin/products/${product.id}`} className="hover:text-olive">
                {product.name}
              </Link>,
              product.clicks.toLocaleString(),
              product.views.toLocaleString(),
            ],
          }))}
        />
        <RankedTable
          title="Articles"
          empty="No article views or clicks in this period."
          head={["Article", "Views", "Clicks"]}
          rows={report.articles.map((article) => ({
            key: article.id,
            cells: [
              <Link key="title" href={`/admin/articles/${article.id}`} className="hover:text-olive">
                {article.title}
              </Link>,
              article.views.toLocaleString(),
              article.clicks.toLocaleString(),
            ],
          }))}
        />
        <RankedTable
          title="Where visitors came from"
          empty="No visits in this period."
          head={["Source", "Views", "Clicks"]}
          rows={report.sources.map((source) => ({
            key: source.host ?? "direct",
            cells: [source.host ?? <span className="text-muted">Direct or unknown</span>, source.views.toLocaleString(), source.clicks.toLocaleString()],
          }))}
        />
      </div>
    </div>
  );
}

/**
 * One series per chart (views and clicks differ in scale, so they never share an axis).
 * Bars are decorative for screen readers; the table below carries the same numbers.
 */
function DailyChart({ title, unit, points }: { title: string; unit: string; points: { date: string; value: number }[] }) {
  const max = Math.max(...points.map((point) => point.value), 0);
  const total = points.reduce((sum, point) => sum + point.value, 0);
  const peak = points.find((point) => point.value === max);
  const labelEvery = Math.ceil(points.length / 6);

  return (
    <section className="rounded-lg border border-line bg-white p-6">
      <h2 className="font-serif text-xl font-medium">{title}</h2>
      <p className="text-xs text-muted">
        {total.toLocaleString()} {unit} in total
        {max > 0 && peak && ` · busiest day ${formatDay(peak.date)} (${max.toLocaleString()})`}
      </p>

      {max === 0 ? (
        <div className="mt-4">
          <EmptyState title={`No ${unit} yet in this period`} />
        </div>
      ) : (
        <div className="mt-5" aria-hidden>
          <div className="relative flex h-40 items-end gap-0.5 border-b border-line">
            <span className="absolute top-0 left-0 text-[11px] text-muted tabular-nums">{max.toLocaleString()}</span>
            {points.map((point) => (
              <div key={point.date} className="group relative flex h-full flex-1 items-end">
                <div
                  className="w-full rounded-t bg-olive/80 transition-colors duration-150 group-hover:bg-olive"
                  style={{ height: point.value === 0 ? 0 : `max(${(point.value / max) * 100}%, 2px)` }}
                />
                <span className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 hidden -translate-x-1/2 rounded bg-charcoal px-2 py-1 text-[11px] whitespace-nowrap text-ivory group-hover:block">
                  {formatDay(point.date)}: {point.value.toLocaleString()} {unit}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-1 flex gap-0.5 text-[11px] text-muted">
            {points.map((point, index) => (
              <span key={point.date} className="flex-1 overflow-visible text-center whitespace-nowrap">
                {index % labelEvery === 0 ? formatDay(point.date) : ""}
              </span>
            ))}
          </div>
        </div>
      )}

      <details className="mt-4 text-sm">
        <summary className="cursor-pointer text-xs text-muted hover:text-charcoal">Show as a table</summary>
        <table className="mt-2 w-full text-left text-sm">
          <caption className="sr-only">{title}</caption>
          <thead className="text-xs text-muted">
            <tr>
              <th scope="col" className="py-1 font-medium">
                Day
              </th>
              <th scope="col" className="py-1 text-right font-medium capitalize">
                {unit}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {points.map((point) => (
              <tr key={point.date}>
                <td className="py-1">{formatDay(point.date)}</td>
                <td className="py-1 text-right tabular-nums">{point.value.toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </section>
  );
}

function RankedTable({
  title,
  head,
  rows,
  empty,
}: {
  title: string;
  head: string[];
  rows: { key: number | string; cells: ReactNode[] }[];
  empty: string;
}) {
  return (
    <section className="rounded-lg border border-line bg-white p-6">
      <h2 className="font-serif text-xl font-medium">{title}</h2>
      {rows.length === 0 ? (
        <p className="mt-4 text-sm text-muted">{empty}</p>
      ) : (
        <table className="mt-4 w-full text-left text-sm">
          <thead className="text-xs tracking-wide text-muted uppercase">
            <tr>
              {head.map((heading, index) => (
                <th key={heading} scope="col" className={`pb-2 font-medium ${index > 0 ? "text-right" : ""}`}>
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((row) => (
              <tr key={row.key}>
                {row.cells.map((cell, index) => (
                  <td key={index} className={`py-2 ${index > 0 ? "text-right tabular-nums" : "pr-4"}`}>
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
