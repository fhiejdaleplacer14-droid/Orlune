import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { request } from "./request";

function respond(status: number, body: unknown) {
  vi.mocked(fetch).mockResolvedValueOnce(
    new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } }),
  );
}

describe("request", () => {
  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://api.test/api/v1");
    vi.stubGlobal("fetch", vi.fn());
    vi.spyOn(console, "error").mockImplementation(() => {});
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("unwraps the resource envelope", async () => {
    respond(200, { data: [{ slug: "a" }] });
    await expect(request("/categories")).resolves.toEqual({ status: "ok", data: [{ slug: "a" }] });
  });

  it("keeps only the page numbers from a paginated response", async () => {
    respond(200, {
      data: [],
      links: { next: null },
      meta: { current_page: 2, last_page: 3, per_page: 24, total: 60, from: 25, to: 48, path: "x", links: [] },
    });
    await expect(request("/products?page=2", { paginated: true })).resolves.toEqual({
      status: "ok",
      data: { data: [], meta: { current_page: 2, last_page: 3, per_page: 24, total: 60, from: 25, to: 48 } },
    });
  });

  it("keeps the related block of a detail response", async () => {
    respond(200, { data: { slug: "p" }, related: { products: [] } });
    await expect(request("/products/p", { withRelated: true })).resolves.toEqual({
      status: "ok",
      data: { data: { slug: "p" }, related: { products: [] } },
    });
  });

  it("reports a 404 as not found", async () => {
    respond(404, { message: "Not found." });
    await expect(request("/products/missing")).resolves.toEqual({ status: "not_found" });
  });

  it("reports server errors as unavailable", async () => {
    respond(500, { message: "Server Error" });
    await expect(request("/home")).resolves.toEqual({ status: "unavailable" });
  });

  it("reports an unreachable API as unavailable", async () => {
    vi.mocked(fetch).mockRejectedValueOnce(new TypeError("fetch failed"));
    await expect(request("/home")).resolves.toEqual({ status: "unavailable" });
  });

  it("reports a missing API address as unavailable instead of throwing", async () => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "");
    await expect(request("/home")).resolves.toEqual({ status: "unavailable" });
    expect(fetch).not.toHaveBeenCalled();
  });
});
