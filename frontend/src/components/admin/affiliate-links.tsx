"use client";

import { useState, type FormEvent } from "react";
import { Pencil, Plus, Star } from "lucide-react";
import { adminApi } from "@/lib/admin/client";
import type { ActiveStatus, AffiliateLink, AffiliateProgram, Paginated } from "@/lib/admin/types";
import { useAdminQuery } from "@/lib/admin/use-admin-query";
import { nullable, useDelete, useSave } from "./resource";
import { Badge, Button, ConfirmButton, EmptyState, Field, Loading, Notice, Section, Select, TextInput } from "./ui";

/** A product's affiliate destinations (admins only; the API refuses editors). */
export function AffiliateLinksPanel({ productId }: { productId: number }) {
  const links = useAdminQuery<{ data: AffiliateLink[] }>(`/products/${productId}/affiliate-links`);
  const programs = useAdminQuery<Paginated<AffiliateProgram>>("/affiliate-programs?per_page=100");
  const { notice, remove } = useDelete("/affiliate-links");
  const [editing, setEditing] = useState<number | "new" | null>(null);

  const programOptions = programs.status === "success" ? programs.data.data : [];

  return (
    <Section
      title="Affiliate links"
      description="Where the buy buttons go. Links must be https. The primary link is the main button; inactive links are hidden from visitors."
    >
      {notice && <Notice>{notice}</Notice>}
      {links.status === "loading" && <Loading />}
      {links.status === "error" && <Notice>{links.message}</Notice>}
      {links.status === "success" && (
        <>
          {links.data.data.length === 0 && editing !== "new" && (
            <EmptyState title="No affiliate links yet">Add one so visitors can buy this product.</EmptyState>
          )}
          <ul className="flex flex-col gap-3">
            {links.data.data.map((link) =>
              editing === link.id ? (
                <li key={link.id}>
                  <LinkForm
                    productId={productId}
                    link={link}
                    programs={programOptions}
                    onDone={() => {
                      setEditing(null);
                      links.reload();
                    }}
                  />
                </li>
              ) : (
                <li key={link.id} className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-line p-4">
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-2 text-sm font-medium">
                      {link.is_primary && <Star className="size-4 fill-olive text-olive" aria-label="Primary link" />}
                      {link.affiliate_program?.merchant?.name} · {link.affiliate_program?.program_name}
                      <Badge value={link.status} />
                    </p>
                    <p className="truncate text-xs text-muted" title={link.destination_url}>
                      {link.destination_url}
                    </p>
                    <p className="text-xs text-muted">{link.clicks_count ?? 0} outbound clicks</p>
                  </div>
                  <div className="flex gap-2">
                    <Button type="button" variant="secondary" onClick={() => setEditing(link.id)}>
                      <Pencil className="size-4" aria-hidden />
                      Edit
                    </Button>
                    <ConfirmButton label="Delete" confirmLabel="Delete link" onConfirm={() => remove(link.id, links.reload)} />
                  </div>
                </li>
              ),
            )}
          </ul>
          {editing === "new" ? (
            <LinkForm
              productId={productId}
              programs={programOptions}
              onDone={() => {
                setEditing(null);
                links.reload();
              }}
            />
          ) : (
            <div>
              <Button type="button" variant="secondary" onClick={() => setEditing("new")}>
                <Plus className="size-4" aria-hidden />
                Add affiliate link
              </Button>
            </div>
          )}
        </>
      )}
    </Section>
  );
}

function LinkForm({
  productId,
  link,
  programs,
  onDone,
}: {
  productId: number;
  link?: AffiliateLink;
  programs: AffiliateProgram[];
  onDone: () => void;
}) {
  const { errors, failure, saving, save } = useSave();
  const [programId, setProgramId] = useState(link ? String(link.affiliate_program_id) : "");
  const [url, setUrl] = useState(link?.destination_url ?? "");
  const [label, setLabel] = useState(link?.tracking_label ?? "");
  const [isPrimary, setIsPrimary] = useState(link?.is_primary ?? false);
  const [status, setStatus] = useState<ActiveStatus>(link?.status ?? "active");
  const prefix = link ? `link-${link.id}` : "link-new";

  async function submit(event: FormEvent) {
    event.preventDefault();
    const payload = {
      affiliate_program_id: programId ? Number(programId) : null,
      destination_url: url.trim(),
      tracking_label: nullable(label),
      is_primary: isPrimary,
      status,
    };
    const saved = await save(() =>
      link ? adminApi.put(`/affiliate-links/${link.id}`, payload) : adminApi.post(`/products/${productId}/affiliate-links`, payload),
    );
    if (saved) onDone();
  }

  return (
    <form
      onSubmit={submit}
      noValidate
      aria-label={link ? "Edit affiliate link" : "New affiliate link"}
      className="flex flex-col gap-4 rounded-md border border-olive/40 bg-ivory p-4"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Affiliate program" htmlFor={`${prefix}-program`} error={errors.affiliate_program_id}>
          <Select id={`${prefix}-program`} value={programId} onChange={(e) => setProgramId(e.target.value)} invalid={Boolean(errors.affiliate_program_id)}>
            <option value="">Choose a program…</option>
            {programs.map((program) => (
              <option key={program.id} value={program.id}>
                {program.merchant?.name} · {program.program_name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Tracking label" htmlFor={`${prefix}-label`} error={errors.tracking_label} hint="Optional, for your own reporting.">
          <TextInput id={`${prefix}-label`} value={label} onChange={(e) => setLabel(e.target.value)} />
        </Field>
      </div>
      <Field label="Destination URL" htmlFor={`${prefix}-url`} error={errors.destination_url} hint="The exact link from the affiliate program. Must start with https://">
        <TextInput id={`${prefix}-url`} type="url" placeholder="https://" value={url} onChange={(e) => setUrl(e.target.value)} invalid={Boolean(errors.destination_url)} />
      </Field>
      <div className="flex flex-wrap items-center gap-6">
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={isPrimary} onChange={(e) => setIsPrimary(e.target.checked)} className="size-4 accent-olive" />
          Primary link
        </label>
        <Field label="Status" htmlFor={`${prefix}-status`}>
          <Select id={`${prefix}-status`} value={status} onChange={(e) => setStatus(e.target.value as ActiveStatus)}>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </Select>
        </Field>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" busy={saving}>
          {link ? "Save link" : "Add link"}
        </Button>
        <Button type="button" variant="secondary" onClick={onDone} disabled={saving}>
          Cancel
        </Button>
        {failure && <p className="text-sm text-red-800">{failure}</p>}
      </div>
    </form>
  );
}
