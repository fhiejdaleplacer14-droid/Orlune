"use client";

import { useState, type ReactNode } from "react";
import { adminApi, errorMessage, fieldErrors } from "@/lib/admin/client";
import type { Paginated } from "@/lib/admin/types";
import { useAdminQuery } from "@/lib/admin/use-admin-query";
import { Button, EmptyState, LinkButton, Loading, Notice, Pagination, SearchBox, Table } from "./ui";

/** Loads one record for an edit screen, then renders it. */
export function LoadRecord<T>({ path, children }: { path: string; children: (record: T) => ReactNode }) {
  const query = useAdminQuery<{ data: T }>(path);

  if (query.status === "loading") return <Loading />;
  if (query.status === "error") return <Notice>{query.message}</Notice>;
  return children(query.data.data);
}

/** Submit state shared by every admin form: field errors from a 422, a general error, and a busy flag. */
export function useSave() {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [failure, setFailure] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function save<T>(request: () => Promise<T>): Promise<T | null> {
    setSaving(true);
    setErrors({});
    setFailure(null);
    try {
      return await request();
    } catch (error) {
      const fields = fieldErrors(error);
      setErrors(fields);
      setFailure(Object.keys(fields).length > 0 ? "Please fix the highlighted fields." : errorMessage(error));
      return null;
    } finally {
      setSaving(false);
    }
  }

  return { errors, failure, saving, save };
}

/** Searchable, paginated table for an admin index endpoint. */
export function ResourceTable<T extends { id: number }>({
  endpoint,
  filters = "",
  searchPlaceholder,
  head,
  row,
  empty,
}: {
  endpoint: string;
  filters?: string;
  searchPlaceholder: string;
  head: string[];
  row: (item: T, reload: () => void) => ReactNode;
  empty: ReactNode;
}) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const params = new URLSearchParams({ page: String(page), per_page: "25" });
  if (search.trim()) params.set("q", search.trim());
  const query = useAdminQuery<Paginated<T>>(`${endpoint}?${params}${filters}`);

  return (
    <div className="flex flex-col gap-4">
      <SearchBox
        value={search}
        placeholder={searchPlaceholder}
        onChange={(value) => {
          setSearch(value);
          setPage(1);
        }}
      />
      {query.status === "loading" && <Loading />}
      {query.status === "error" && <Notice>{query.message}</Notice>}
      {query.status === "success" &&
        (query.data.data.length === 0 ? (
          search ? <EmptyState title={`Nothing matches “${search}”.`} /> : empty
        ) : (
          <>
            <Table head={head}>{query.data.data.map((item) => row(item, query.reload))}</Table>
            <Pagination page={page} lastPage={query.data.meta.last_page} total={query.data.meta.total} onChange={setPage} />
          </>
        ))}
    </div>
  );
}

/** Table cell helper so every list uses the same padding. */
export function Cell({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <td className={`px-4 py-3 align-middle ${className}`}>{children}</td>;
}

/**
 * Deletes a record and reloads the list. A refusal (e.g. 409 "still in use") is kept in
 * `notice` so the list can explain why nothing was deleted.
 */
export function useDelete(endpoint: string) {
  const [notice, setNotice] = useState<string | null>(null);

  async function remove(id: number, reload: () => void): Promise<void> {
    try {
      await adminApi.delete(`${endpoint}/${id}`);
      setNotice(null);
      reload();
    } catch (error) {
      setNotice(errorMessage(error));
    }
  }

  return { notice, remove };
}

/** Sticky save bar at the bottom of every admin form. */
export function FormActions({
  saving,
  cancelHref,
  failure,
  saved = false,
}: {
  saving: boolean;
  cancelHref: string;
  failure: string | null;
  /** For forms that stay open after saving: confirms the save next to the button that made it. */
  saved?: boolean;
}) {
  return (
    <div className="sticky bottom-0 -mx-6 flex flex-wrap items-center gap-3 border-t border-line bg-ivory/95 px-6 py-4 backdrop-blur md:-mx-10 md:px-10">
      <Button type="submit" busy={saving}>
        Save
      </Button>
      <LinkButton href={cancelHref} variant="secondary">
        Cancel
      </LinkButton>
      <p role="status" className="text-sm">
        {failure ? <span className="text-red-800">{failure}</span> : saved && <span className="text-olive">Saved.</span>}
      </p>
    </div>
  );
}

/** Turns "" into null so optional fields are stored as empty, not as empty strings. */
export function nullable(value: string): string | null {
  return value.trim() === "" ? null : value;
}

/** ISO timestamp → value for <input type="datetime-local"> in the browser's time zone. */
export function toLocalInput(iso: string | null): string {
  if (!iso) return "";
  const date = new Date(iso);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000).toISOString().slice(0, 16);
}
