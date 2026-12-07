import type { HealthStatus } from "@/types/api";
import { apiFetch } from "./client";

export function getHealth() {
  return apiFetch<HealthStatus>("/health", { cache: "no-store" });
}
