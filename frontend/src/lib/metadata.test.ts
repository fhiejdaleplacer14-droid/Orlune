import { describe, expect, it } from "vitest";
import { pageMetadata } from "./metadata";

const cover = {
  public_id: "a/cover",
  url: "https://res.cloudinary.com/orlune/image/upload/v1/a/cover.jpg",
  alt: "Linen outfit on a chair",
  width: 1600,
  height: 1200,
};

describe("pageMetadata", () => {
  it("sets the title, description, canonical link and share tags together", () => {
    const metadata = pageMetadata({ title: "About", description: "Who we are.", path: "/about" });

    expect(metadata).toMatchObject({
      title: "About",
      description: "Who we are.",
      alternates: { canonical: "/about" },
      openGraph: { type: "website", siteName: "ORLUNE", url: "/about", title: "About · ORLUNE", description: "Who we are." },
      twitter: { card: "summary_large_image", title: "About · ORLUNE", description: "Who we are." },
    });
  });

  it("shares the default ORLUNE card when the page has no picture of its own", () => {
    const metadata = pageMetadata({ title: "About", description: "Who we are.", path: "/about" });
    const card = { url: "/opengraph-image", width: 1200, height: 630, alt: "ORLUNE: Discover More. Choose Better." };

    expect(metadata.openGraph).toMatchObject({ images: [card] });
    expect(metadata.twitter).toMatchObject({ images: [card] });
  });

  it("crops the page's own image to the 1200×630 share size", () => {
    const metadata = pageMetadata({ title: "Capsule", description: "Ten pieces.", path: "/blog/capsule", image: cover });
    const expected = {
      url: "https://res.cloudinary.com/orlune/image/upload/c_fill,g_auto,ar_1200:630,w_1200,f_auto,q_auto/v1/a/cover.jpg",
      width: 1200,
      height: 630,
      alt: "Linen outfit on a chair",
    };

    expect(metadata.openGraph).toMatchObject({ images: [expected] });
    expect(metadata.twitter).toMatchObject({ images: [expected] });
  });

  it("marks articles with their publish date", () => {
    const metadata = pageMetadata({
      title: "Capsule",
      description: "Ten pieces.",
      path: "/blog/capsule",
      article: { publishedTime: "2026-12-02T10:00:00+00:00", author: "Dale" },
    });

    expect(metadata.openGraph).toMatchObject({ type: "article", publishedTime: "2026-12-02T10:00:00+00:00", authors: ["Dale"] });
  });

  it("can use a title as-is, without the site name added", () => {
    const metadata = pageMetadata({ title: "ORLUNE · Choose better", absoluteTitle: true, description: "Home.", path: "/" });

    expect(metadata.title).toEqual({ absolute: "ORLUNE · Choose better" });
    expect(metadata.openGraph).toMatchObject({ title: "ORLUNE · Choose better" });
  });
});
