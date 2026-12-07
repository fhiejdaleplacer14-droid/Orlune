import { CircleCheck, CircleX } from "lucide-react";
import { getHealth } from "@/lib/api/system";
import type { HealthStatus } from "@/types/api";

function Row({ label, ok, detail }: { label: string; ok: boolean; detail: string }) {
  const Icon = ok ? CircleCheck : CircleX;
  return (
    <li className="flex items-center justify-between border-b border-line py-3 text-sm">
      <span className="flex items-center gap-2">
        <Icon className={ok ? "size-4 text-olive" : "size-4 text-red-700"} aria-hidden />
        {label}
      </span>
      <span className="text-muted">{detail}</span>
    </li>
  );
}

type Result = { ok: true; health: HealthStatus } | { ok: false; error: string };

async function checkHealth(): Promise<Result> {
  try {
    const { data } = await getHealth();
    return { ok: true, health: data };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "unreachable" };
  }
}

export async function SystemStatus() {
  const result = await checkHealth();

  if (!result.ok) {
    return (
      <ul className="mt-4">
        <Row label="Laravel API" ok={false} detail={result.error} />
      </ul>
    );
  }

  const dbOk = result.health.services.database === "ok";
  return (
    <ul className="mt-4">
      <Row label="Laravel API" ok detail={`reachable · ${result.health.api_version}`} />
      <Row label="PostgreSQL" ok={dbOk} detail={dbOk ? "connected" : "unavailable"} />
    </ul>
  );
}
