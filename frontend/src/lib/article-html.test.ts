import { describe, expect, it } from "vitest";
import { withHeadingAnchors } from "./article-html";

describe("withHeadingAnchors", () => {
  it("adds ids to h2 and h3 headings and lists them in order", () => {
    const { html, headings } = withHeadingAnchors("<h2>Overview</h2><p>x</p><h3>Why it&#39;s good</h3><h4>Skip</h4>");

    expect(html).toBe('<h2 id="overview">Overview</h2><p>x</p><h3 id="why-it-s-good">Why it&#39;s good</h3><h4>Skip</h4>');
    expect(headings).toEqual([
      { id: "overview", text: "Overview", level: 2 },
      { id: "why-it-s-good", text: "Why it's good", level: 3 },
    ]);
  });

  it("keeps repeated headings unique", () => {
    const { headings } = withHeadingAnchors("<h2>Verdict</h2><h2>Verdict</h2><h2>Verdict</h2>");
    expect(headings.map((heading) => heading.id)).toEqual(["verdict", "verdict-2", "verdict-3"]);
  });

  it("keeps an existing id and other attributes, and reads text inside tags", () => {
    const { html, headings } = withHeadingAnchors('<h2 class="x" id="start">The <em>best</em> lamps</h2>');
    expect(html).toBe('<h2 class="x" id="start">The <em>best</em> lamps</h2>');
    expect(headings[0]).toEqual({ id: "start", text: "The best lamps", level: 2 });
  });

  it("ignores empty headings", () => {
    expect(withHeadingAnchors("<h2> </h2>").headings).toEqual([]);
  });
});
