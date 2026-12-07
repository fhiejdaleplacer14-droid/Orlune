"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { adminApi } from "@/lib/admin/client";
import type { ActiveStatus, AffiliateProgram, Merchant, Paginated } from "@/lib/admin/types";
import { useAdminQuery } from "@/lib/admin/use-admin-query";
import { Cell, FormActions, LoadRecord, ResourceTable, nullable, useDelete, useSave } from "./resource";
import { Badge, Button, ConfirmButton, EmptyState, Field, LinkButton, Notice, PageHeader, Section, Select, TextArea, TextInput } from "./ui";

export function AffiliateProgramList() {
  const { notice, remove } = useDelete("/affiliate-programs");

  return (
    <>
      <PageHeader
        title="Affiliate programs"
        description="A merchant's affiliate program, with its public tracking identifiers and disclosure."
        actions={
          <LinkButton href="/admin/affiliate-programs/new">
            <Plus className="size-4" aria-hidden />
            New program
          </LinkButton>
        }
      />
      {notice && (
        <div className="mb-4">
          <Notice>{notice}</Notice>
        </div>
      )}
      <ResourceTable<AffiliateProgram>
        endpoint="/affiliate-programs"
        searchPlaceholder="Search programs"
        head={["Program", "Merchant", "Region", "Status", "Links", ""]}
        empty={<EmptyState title="No affiliate programs yet">Add a merchant first, then its program.</EmptyState>}
        row={(program, reload) => (
          <tr key={program.id}>
            <Cell>
              <Link href={`/admin/affiliate-programs/${program.id}`} className="font-medium hover:text-olive">
                {program.program_name}
              </Link>
            </Cell>
            <Cell>{program.merchant?.name}</Cell>
            <Cell className="text-muted">{program.region ?? "—"}</Cell>
            <Cell>
              <Badge value={program.status} />
            </Cell>
            <Cell>{program.affiliate_links_count}</Cell>
            <Cell className="text-right">
              <ConfirmButton label="Delete" confirmLabel="Delete program" onConfirm={() => remove(program.id, reload)} />
            </Cell>
          </tr>
        )}
      />
    </>
  );
}

export function EditAffiliateProgram({ id }: { id: string }) {
  return (
    <LoadRecord<AffiliateProgram> path={`/affiliate-programs/${id}`}>
      {(program) => <AffiliateProgramForm program={program} />}
    </LoadRecord>
  );
}

type TrackingRow = { key: string; name: string; value: string };

export function AffiliateProgramForm({ program }: { program?: AffiliateProgram }) {
  const router = useRouter();
  const merchants = useAdminQuery<Paginated<Merchant>>("/merchants?per_page=100");
  const { errors, failure, saving, save } = useSave();
  const [merchantId, setMerchantId] = useState(program ? String(program.merchant_id) : "");
  const [programName, setProgramName] = useState(program?.program_name ?? "");
  const [region, setRegion] = useState(program?.region ?? "");
  const [disclosure, setDisclosure] = useState(program?.disclosure_text ?? "");
  const [status, setStatus] = useState<ActiveStatus>(program?.status ?? "active");
  const [tracking, setTracking] = useState<TrackingRow[]>(
    Object.entries(program?.tracking_configuration ?? {}).map(([name, value], index) => ({ key: `${index}`, name, value: value ?? "" })),
  );

  function updateRow(key: string, change: Partial<TrackingRow>) {
    setTracking((rows) => rows.map((row) => (row.key === key ? { ...row, ...change } : row)));
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    const payload = {
      merchant_id: merchantId ? Number(merchantId) : null,
      program_name: programName,
      region: nullable(region),
      disclosure_text: nullable(disclosure),
      status,
      tracking_configuration: Object.fromEntries(
        tracking.filter((row) => row.name.trim() !== "").map((row) => [row.name.trim(), nullable(row.value)]),
      ),
    };
    const saved = await save(() =>
      program ? adminApi.put(`/affiliate-programs/${program.id}`, payload) : adminApi.post("/affiliate-programs", payload),
    );
    if (saved) router.push("/admin/affiliate-programs");
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-6">
      <PageHeader title={program ? `Edit ${program.program_name}` : "New affiliate program"} />
      <Section title="Details">
        <Field label="Merchant" htmlFor="merchant_id" error={errors.merchant_id}>
          <Select id="merchant_id" value={merchantId} onChange={(e) => setMerchantId(e.target.value)} invalid={Boolean(errors.merchant_id)}>
            <option value="">Choose a merchant…</option>
            {merchants.status === "success" &&
              merchants.data.data.map((merchant) => (
                <option key={merchant.id} value={merchant.id}>
                  {merchant.name}
                </option>
              ))}
          </Select>
        </Field>
        <Field label="Program name" htmlFor="program_name" error={errors.program_name}>
          <TextInput
            id="program_name"
            value={programName}
            onChange={(e) => setProgramName(e.target.value)}
            invalid={Boolean(errors.program_name)}
          />
        </Field>
        <Field label="Region" htmlFor="region" error={errors.region} hint="Optional, e.g. US or UK.">
          <TextInput id="region" value={region} maxLength={10} onChange={(e) => setRegion(e.target.value)} invalid={Boolean(errors.region)} />
        </Field>
        <Field label="Status" htmlFor="status" error={errors.status} hint="Inactive programs switch off all their product links.">
          <Select id="status" value={status} onChange={(e) => setStatus(e.target.value as ActiveStatus)}>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </Select>
        </Field>
        <Field label="Disclosure" htmlFor="disclosure_text" error={errors.disclosure_text} hint="Shown next to this program's links.">
          <TextArea id="disclosure_text" value={disclosure} onChange={(e) => setDisclosure(e.target.value)} invalid={Boolean(errors.disclosure_text)} />
        </Field>
      </Section>

      <Section
        title="Tracking identifiers"
        description="Public identifiers only, such as a store tag. Never enter API keys or passwords here."
      >
        {errors.tracking_configuration && <Notice>{errors.tracking_configuration}</Notice>}
        {tracking.map((row) => (
          <div key={row.key} className="flex items-end gap-3">
            <Field label="Name" htmlFor={`tracking-name-${row.key}`}>
              <TextInput id={`tracking-name-${row.key}`} value={row.name} onChange={(e) => updateRow(row.key, { name: e.target.value })} />
            </Field>
            <Field label="Value" htmlFor={`tracking-value-${row.key}`}>
              <TextInput id={`tracking-value-${row.key}`} value={row.value} onChange={(e) => updateRow(row.key, { value: e.target.value })} />
            </Field>
            <Button
              type="button"
              variant="secondary"
              aria-label={`Remove ${row.name || "identifier"}`}
              onClick={() => setTracking((rows) => rows.filter((r) => r.key !== row.key))}
            >
              <Trash2 className="size-4" aria-hidden />
            </Button>
          </div>
        ))}
        <div>
          <Button
            type="button"
            variant="secondary"
            onClick={() => setTracking((rows) => [...rows, { key: crypto.randomUUID(), name: "", value: "" }])}
          >
            <Plus className="size-4" aria-hidden />
            Add identifier
          </Button>
        </div>
      </Section>
      <FormActions saving={saving} cancelHref="/admin/affiliate-programs" failure={failure} />
    </form>
  );
}
