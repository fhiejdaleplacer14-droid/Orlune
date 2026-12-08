import { describe, expect, it } from "vitest";
import { cloudinaryUrl } from "./cloudinary";

const stored = "https://res.cloudinary.com/orlune/image/upload/v17/products/lamp.jpg";

describe("cloudinaryUrl", () => {
  it("limits the width and lets Cloudinary pick format and quality", () => {
    expect(cloudinaryUrl(stored, { width: 640 })).toBe(
      "https://res.cloudinary.com/orlune/image/upload/c_limit,w_640,f_auto,q_auto/v17/products/lamp.jpg",
    );
  });

  it("crops to an aspect ratio around the subject", () => {
    expect(cloudinaryUrl(stored, { width: 384, aspect: "4:5", quality: 70 })).toBe(
      "https://res.cloudinary.com/orlune/image/upload/c_fill,g_auto,ar_4:5,w_384,f_auto,q_70/v17/products/lamp.jpg",
    );
  });

  it("leaves other hosts untouched", () => {
    expect(cloudinaryUrl("https://example.com/a.jpg", { width: 640 })).toBe("https://example.com/a.jpg");
  });
});
