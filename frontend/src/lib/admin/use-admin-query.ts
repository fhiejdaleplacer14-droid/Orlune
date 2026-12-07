"use client";

import { useCallback, useEffect, useState } from "react";
import { adminApi, errorMessage } from "./client";

export type QueryState<T> =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "success"; data: T };

/** GETs an admin endpoint whenever `path` changes. `reload()` fetches it again (e.g. after a delete). */
export function useAdminQuery<T>(path: string | null): QueryState<T> & { reload: () => void } {
  const [state, setState] = useState<{ path: string | null; result: QueryState<T> }>({ path, result: { status: "loading" } });
  const [version, setVersion] = useState(0);

  useEffect(() => {
    if (path === null) return;
    let cancelled = false;

    adminApi
      .get<T>(path)
      .then((data) => !cancelled && setState({ path, result: { status: "success", data } }))
      .catch((error) => !cancelled && setState({ path, result: { status: "error", message: errorMessage(error) } }));

    return () => {
      cancelled = true;
    };
  }, [path, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);

  // A new path shows "loading" right away instead of the previous path's data.
  const result: QueryState<T> = state.path === path ? state.result : { status: "loading" };
  return { ...result, reload };
}
