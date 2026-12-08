import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { pageViewFor, recordPageView } from "./page-view";

describe("pageViewFor", () => {
  it.each([
    ["/", { type: "home" }],
    ["/explore", { type: "explore" }],
    ["/blog", { type: "blog" }],
    ["/blog/linen-guide", { type: "article", slug: "linen-guide" }],
    ["/products/linen-shirt", { type: "product", slug: "linen-shirt" }],
    ["/collections", { type: "collections" }],
    ["/collections/summer", { type: "collection", slug: "summer" }],
    ["/categories/tops", { type: "category", slug: "tops" }],
    ["/brands/acme", { type: "brand", slug: "acme" }],
    ["/about", { type: "page", slug: "about" }],
  ])("maps %s", (path, expected) => {
    expect(pageViewFor(path)).toEqual(expected);
  });

  it("ignores paths it doesn't know", () => {
    expect(pageViewFor("/products")).toBeNull();
    expect(pageViewFor("/blog/a/b")).toBeNull();
    expect(pageViewFor("/about/team")).toBeNull();
  });
});

describe("recordPageView", () => {
  const sendBeacon = vi.fn(() => true);

  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_API_URL", "http://api.test/api/v1");
    Object.defineProperty(navigator, "sendBeacon", { value: sendBeacon, configurable: true });
  });
  afterEach(() => {
    vi.unstubAllEnvs();
    sendBeacon.mockClear();
    localStorage.clear();
    sessionStorage.clear();
  });

  it("sends the page with a beacon and no identifiers", () => {
    recordPageView({ type: "product", slug: "linen-shirt" });

    const [url, body] = sendBeacon.mock.calls[0] as unknown as [string, URLSearchParams];
    expect(url).toBe("http://api.test/api/v1/page-views");
    expect(Object.fromEntries(body)).toEqual({ type: "product", slug: "linen-shirt" });
  });

  it("sends another site's referrer on the first page of a tab only", () => {
    vi.spyOn(document, "referrer", "get").mockReturnValue("https://www.pinterest.com/pin/1");

    recordPageView({ type: "home" });
    recordPageView({ type: "explore" });

    const bodies = sendBeacon.mock.calls.map((call) => Object.fromEntries((call as unknown as [string, URLSearchParams])[1]));
    expect(bodies[0].referrer).toBe("https://www.pinterest.com/pin/1");
    expect(bodies[1].referrer).toBeUndefined();
  });

  it("skips browsers that signed in to the admin", () => {
    localStorage.setItem("orlune:staff", "1");
    recordPageView({ type: "home" });
    expect(sendBeacon).not.toHaveBeenCalled();
  });
});
