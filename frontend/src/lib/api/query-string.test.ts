import { describe, expect, it, vi } from "vitest";

vi.mock("next/cache", () => ({ cacheLife: vi.fn(), cacheTag: vi.fn() }));

const { queryString } = await import("./public");

describe("queryString", () => {
  it("skips empty values and sorts keys so equal queries share a cache entry", () => {
    expect(queryString({ sort: "newest", q: "", category: "home", page: undefined })).toBe("?category=home&sort=newest");
    expect(queryString({ category: "home", sort: "newest" })).toBe("?category=home&sort=newest");
  });

  it("returns nothing for an empty query", () => {
    expect(queryString({})).toBe("");
  });

  it("encodes search text", () => {
    expect(queryString({ q: "linen & oak" })).toBe("?q=linen+%26+oak");
  });
});
