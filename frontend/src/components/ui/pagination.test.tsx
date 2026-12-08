import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { pageHref, pageWindow, Pagination } from "./pagination";

const meta = (current_page: number, last_page: number) => ({
  current_page,
  last_page,
  per_page: 24,
  total: last_page * 24,
  from: 1,
  to: 24,
});

describe("pageWindow", () => {
  it("shows every page when there are few", () => {
    expect(pageWindow(2, 3)).toEqual([1, 2, 3]);
  });

  it("collapses distant pages into gaps", () => {
    expect(pageWindow(5, 10)).toEqual([1, null, 4, 5, 6, null, 10]);
    expect(pageWindow(1, 10)).toEqual([1, 2, null, 10]);
  });
});

describe("pageHref", () => {
  it("keeps the filters and gives page one a single URL", () => {
    expect(pageHref("/explore", { q: "lamp", category: undefined, page: "3" }, 1)).toBe("/explore?q=lamp");
    expect(pageHref("/explore", { q: "lamp" }, 2)).toBe("/explore?q=lamp&page=2");
  });
});

describe("Pagination", () => {
  it("renders nothing for a single page", () => {
    const { container } = render(<Pagination meta={meta(1, 1)} path="/explore" />);
    expect(container).toBeEmptyDOMElement();
  });

  it("marks the current page and links to its neighbours", () => {
    render(<Pagination meta={meta(2, 3)} path="/blog" params={{ type: "review" }} />);

    expect(screen.getByRole("link", { name: "Page 2" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Previous" })).toHaveAttribute("href", "/blog?type=review");
    expect(screen.getByRole("link", { name: "Next" })).toHaveAttribute("href", "/blog?type=review&page=3");
  });
});
