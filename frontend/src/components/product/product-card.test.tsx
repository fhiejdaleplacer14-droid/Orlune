import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { ProductCard as ProductCardData } from "@/types/public";
import { ProductCard } from "./product-card";

const product: ProductCardData = {
  name: "Linen Table Lamp",
  slug: "linen-table-lamp",
  short_description: "A soft, warm light for reading corners.",
  rating: 8,
  category: { name: "Home", slug: "home" },
  brand: { name: "Ardel", slug: "ardel" },
  image: {
    public_id: "products/lamp",
    url: "https://res.cloudinary.com/orlune/image/upload/products/lamp.jpg",
    alt: "Linen lamp on an oak side table",
    width: 1200,
    height: 1500,
  },
  published_at: "2026-11-01T00:00:00Z",
  offer: { id: 7, merchant: "Amazon", url: "https://www.amazon.com/dp/B000TEST?tag=orlune-20" },
};

describe("ProductCard", () => {
  it("links to the product and shows ORLUNE's own rating", () => {
    render(<ProductCard product={product} />);

    expect(screen.getByRole("link", { name: "Linen Table Lamp" })).toHaveAttribute("href", "/products/linen-table-lamp");
    expect(screen.getByText("Ardel")).toBeInTheDocument();
    expect(screen.getByText(/ORLUNE rating/)).toBeInTheDocument();
    expect(screen.getByRole("img", { name: "Linen lamp on an oak side table" })).toBeInTheDocument();
  });

  it("works without an image, brand or rating", () => {
    render(<ProductCard product={{ ...product, image: null, brand: null, rating: null }} />);

    expect(screen.queryByRole("img")).not.toBeInTheDocument();
    expect(screen.queryByText(/ORLUNE rating/)).not.toBeInTheDocument();
  });

  it("shows its own store button, so readers can go straight to the store", () => {
    render(<ProductCard product={product} context={{ source: "collection" }} />);

    const button = screen.getByRole("link", { name: /Check on Amazon/ });
    expect(button).toHaveAttribute("href", product.offer?.url);
    expect(button).toHaveAttribute("rel", "sponsored noopener");
  });

  it("has no store button when there is no store link or no page context", () => {
    const { rerender } = render(<ProductCard product={{ ...product, offer: null }} context={{ source: "home" }} />);
    expect(screen.queryByRole("link", { name: /Check on/ })).not.toBeInTheDocument();

    rerender(<ProductCard product={product} />);
    expect(screen.queryByRole("link", { name: /Check on/ })).not.toBeInTheDocument();
  });

  it("shows an editor's note when given", () => {
    render(<ProductCard product={product} note="Best overall" />);
    expect(screen.getByText("Best overall")).toBeInTheDocument();
  });

  it("badges the highest-rated products, unless the editor wrote a note", () => {
    const { rerender } = render(<ProductCard product={{ ...product, rating: 9 }} />);
    expect(screen.getByText("Top rated")).toBeInTheDocument();

    rerender(<ProductCard product={{ ...product, rating: 9 }} note="Best budget" />);
    expect(screen.queryByText("Top rated")).not.toBeInTheDocument();

    rerender(<ProductCard product={{ ...product, rating: 8 }} />);
    expect(screen.queryByText("Top rated")).not.toBeInTheDocument();
  });
});
