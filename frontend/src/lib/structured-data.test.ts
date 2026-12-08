import { describe, expect, it } from "vitest";
import type { Article, Product, ProductCard } from "@/types/public";
import {
  articleSchema,
  breadcrumbSchema,
  itemListSchema,
  organizationSchema,
  productSchema,
  serializeJsonLd,
  websiteSchema,
} from "./structured-data";

const site = "https://orlune.example";
const image = {
  public_id: "p/shirt",
  url: "https://res.cloudinary.com/orlune/image/upload/v1/p/shirt.jpg",
  alt: "Linen shirt",
  width: 1600,
  height: 2000,
};

const card: ProductCard = {
  name: "Linen Shirt",
  slug: "linen-shirt",
  short_description: "Breathable and easy.",
  rating: 9,
  category: { name: "Shirts", slug: "shirts" },
  brand: { name: "Acme", slug: "acme" },
  image,
  published_at: "2026-12-01T10:00:00+00:00",
  offer: null,
};

const product: Product = {
  ...card,
  description: "Long text",
  editorial_review: "We wore it all summer.",
  specifications: [],
  pros: [],
  cons: [],
  images: [image],
  offers: [],
  seo: { title: "Linen Shirt review", description: "Our verdict" },
};

const article: Article = {
  title: "The capsule wardrobe",
  slug: "capsule-wardrobe",
  excerpt: "Ten pieces, endless outfits.",
  type: "buying_guide",
  cover: image,
  reading_time_minutes: 6,
  author: { name: "Dale" },
  category: null,
  published_at: "2026-12-02T10:00:00+00:00",
  content: "<p>Hi</p>",
  tags: [],
  products: [],
  has_affiliate_links: true,
  seo: { title: "Capsule wardrobe guide", description: "How to build one" },
};

describe("productSchema", () => {
  it("describes the product with ORLUNE's own score as an editor review, not a customer rating", () => {
    const schema = productSchema(product, site);

    expect(schema).toMatchObject({
      "@type": "Product",
      name: "Linen Shirt",
      url: `${site}/products/linen-shirt`,
      brand: { "@type": "Brand", name: "Acme" },
      review: {
        "@type": "Review",
        author: { "@type": "Organization", name: "ORLUNE" },
        reviewRating: { "@type": "Rating", ratingValue: 9, bestRating: 10, worstRating: 1 },
      },
    });
    expect(schema).not.toHaveProperty("aggregateRating");
    expect(schema.image).toEqual(["https://res.cloudinary.com/orlune/image/upload/c_limit,w_1200,f_auto,q_auto/v1/p/shirt.jpg"]);
  });

  it("leaves the review out when the product has no score", () => {
    expect(productSchema({ ...product, rating: null }, site)).not.toHaveProperty("review");
  });
});

describe("articleSchema", () => {
  it("gives the headline, dates, author and publisher", () => {
    expect(articleSchema(article, site)).toMatchObject({
      "@type": "Article",
      headline: "The capsule wardrobe",
      url: `${site}/blog/capsule-wardrobe`,
      datePublished: "2026-12-02T10:00:00+00:00",
      author: { "@type": "Person", name: "Dale" },
      publisher: { "@type": "Organization", name: "ORLUNE" },
    });
  });

  it("credits ORLUNE when the article has no author", () => {
    expect(articleSchema({ ...article, author: null }, site).author).toEqual({ "@type": "Organization", name: "ORLUNE" });
  });
});

describe("itemListSchema", () => {
  it("ranks the products in the order given", () => {
    const list = itemListSchema([card, { ...card, slug: "silk-scarf", name: "Silk Scarf" }], site);

    expect(list.itemListElement).toEqual([
      { "@type": "ListItem", position: 1, url: `${site}/products/linen-shirt`, name: "Linen Shirt" },
      { "@type": "ListItem", position: 2, url: `${site}/products/silk-scarf`, name: "Silk Scarf" },
    ]);
  });
});

describe("breadcrumbSchema", () => {
  it("starts at Home and leaves the current page without a link", () => {
    expect(breadcrumbSchema([{ label: "Explore", href: "/explore" }, { label: "Linen Shirt" }], site).itemListElement).toEqual([
      { "@type": "ListItem", position: 1, name: "Home", item: `${site}/` },
      { "@type": "ListItem", position: 2, name: "Explore", item: `${site}/explore` },
      { "@type": "ListItem", position: 3, name: "Linen Shirt" },
    ]);
  });
});

describe("site schemas", () => {
  it("names the site and lists its social profiles", () => {
    expect(websiteSchema(site)).toMatchObject({ "@type": "WebSite", name: "ORLUNE", url: `${site}/` });
    expect(organizationSchema(site, { instagram: "https://instagram.com/orlune", empty: "" })).toMatchObject({
      "@type": "Organization",
      sameAs: ["https://instagram.com/orlune"],
    });
  });
});

describe("serializeJsonLd", () => {
  it("escapes characters that could close the script tag", () => {
    const text = serializeJsonLd({ headline: "</script><script>alert(1)</script> & more" });

    expect(text).not.toContain("</script>");
    expect(text).not.toContain("<");
    expect(JSON.parse(text)).toEqual({ headline: "</script><script>alert(1)</script> & more" });
  });
});
