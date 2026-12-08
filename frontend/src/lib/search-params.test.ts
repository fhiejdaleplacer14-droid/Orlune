import { describe, expect, it } from "vitest";
import { parseArticleQuery, parseProductQuery } from "./search-params";

describe("parseProductQuery", () => {
  it("keeps valid filters", () => {
    expect(parseProductQuery({ q: "  oak lamp ", category: "home", brand: "ardel", sort: "popular", page: "2" })).toEqual({
      q: "oak lamp",
      category: "home",
      brand: "ardel",
      sort: "popular",
      page: 2,
    });
  });

  it("drops values the API would reject instead of failing the page", () => {
    expect(parseProductQuery({ q: "", category: "Home Decor", brand: "../x", sort: "price", page: "-1" })).toEqual({
      q: undefined,
      category: undefined,
      brand: undefined,
      sort: undefined,
      page: undefined,
    });
  });

  it("ignores page numbers past the API's limit of 1000", () => {
    expect(parseProductQuery({ page: "1000" })).toMatchObject({ page: 1000 });
    expect(parseProductQuery({ page: "1001" })).toMatchObject({ page: undefined });
  });

  it("uses the first value when a parameter repeats, and treats page 1 as the default", () => {
    expect(parseProductQuery({ category: ["home", "tech"], page: "1" })).toMatchObject({ category: "home", page: undefined });
  });
});

describe("parseArticleQuery", () => {
  it("accepts only known article types", () => {
    expect(parseArticleQuery({ type: "buying_guide" }).type).toBe("buying_guide");
    expect(parseArticleQuery({ type: "gossip" }).type).toBeUndefined();
  });
});
