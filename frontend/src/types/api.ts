/** Standard success envelope returned by the Laravel API (see docs/03-api-reference.md). */
export interface ApiResponse<T> {
  data: T;
  meta?: Record<string, unknown>;
}

/** Standard error body returned by the Laravel API. */
export interface ApiErrorBody {
  message: string;
  errors?: Record<string, string[]>;
}

export interface HealthStatus {
  status: "ok" | "degraded";
  api_version: string;
  services: {
    database: "ok" | "unavailable";
  };
}
