import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const revalidateTag = vi.fn();
vi.mock("next/cache", () => ({ revalidateTag: (...args: unknown[]) => revalidateTag(...args) }));

const { POST } = await import("./route");

function call(body: unknown, secret?: string): Promise<Response> {
  return POST(
    new Request("http://site.test/api/revalidate", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(secret ? { "X-Revalidate-Secret": secret } : {}) },
      body: typeof body === "string" ? body : JSON.stringify(body),
    }),
  );
}

describe("POST /api/revalidate", () => {
  beforeEach(() => vi.stubEnv("REVALIDATE_SECRET", "shared-secret"));
  afterEach(() => {
    vi.unstubAllEnvs();
    revalidateTag.mockReset();
  });

  it("refuses requests without the right secret", async () => {
    expect((await call({ tags: ["home"] })).status).toBe(401);
    expect((await call({ tags: ["home"] }, "wrong")).status).toBe(401);
    expect(revalidateTag).not.toHaveBeenCalled();
  });

  it("refuses everything when no secret is configured", async () => {
    vi.stubEnv("REVALIDATE_SECRET", "");
    expect((await call({ tags: ["home"] }, "")).status).toBe(401);
  });

  it("expires only known tags at once", async () => {
    const response = await call({ tags: ["home", "articles", "admin-secrets"] }, "shared-secret");

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ revalidated: ["home", "articles"] });
    expect(revalidateTag).toHaveBeenCalledTimes(2);
    expect(revalidateTag).toHaveBeenCalledWith("home", { expire: 0 });
  });

  it("rejects a body that isn't JSON", async () => {
    expect((await call("not json", "shared-secret")).status).toBe(400);
  });
});
